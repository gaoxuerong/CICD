from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User, Role, Permission, AuditLog, GitCredential
from app.schemas.system import (
    RoleCreate, RoleUpdate, RoleResponse,
    PermissionGroup, PermissionResponse,
    AuditLogResponse,
    GitCredentialCreate, GitCredentialUpdate, GitCredentialResponse
)
from app.schemas.user import UserResponse
from datetime import datetime

router = APIRouter(prefix="/api", tags=["系统管理"])

def create_audit_log(db: Session, user_id: int, username: str, action: str, 
                      target_type: str = None, target_name: str = None, ip: str = None):
    log = AuditLog(
        user_id=user_id,
        username=username,
        action=action,
        target_type=target_type,
        target_name=target_name,
        ip=ip
    )
    db.add(log)
    db.commit()

@router.get("/roles", response_model=dict)
async def get_roles(
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skip = (page - 1) * pageSize
    roles = db.query(Role).offset(skip).limit(pageSize).all()
    total = db.query(Role).count()
    
    return {
        "code": 0,
        "data": {
            "list": [RoleResponse.model_validate(role) for role in roles],
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.get("/roles/{role_code}", response_model=dict)
async def get_role(
    role_code: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    role = db.query(Role).filter(Role.code == role_code).first()
    
    if not role:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    return {
        "code": 0,
        "data": RoleResponse.model_validate(role)
    }

@router.put("/roles/{role_code}/permissions", response_model=dict)
async def update_role_permissions(
    role_code: str,
    permissions: List[str],
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    role = db.query(Role).filter(Role.code == role_code).first()
    
    if not role:
        raise HTTPException(status_code=404, detail="角色不存在")
    
    if role.is_system:
        raise HTTPException(status_code=403, detail="系统内置角色不可修改")
    
    role.permissions = permissions
    db.commit()
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "update_role_permissions", "role", role.name
    )
    
    return {"code": 0, "message": "更新成功"}

@router.get("/permissions/grouped", response_model=dict)
async def get_permissions_grouped(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    permissions = db.query(Permission).all()
    
    grouped = {}
    for perm in permissions:
        if perm.resource not in grouped:
            grouped[perm.resource] = {
                "resource": perm.resource,
                "resourceName": f"{perm.resource.title()}模块",
                "permissions": []
            }
        grouped[perm.resource]["permissions"].append(PermissionResponse.model_validate(perm))
    
    return {
        "code": 0,
        "data": list(grouped.values())
    }

@router.get("/users", response_model=dict)
async def get_users(
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    keyword: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(User)
    
    if keyword:
        query = query.filter(
            (User.username.contains(keyword)) | 
            (User.email.contains(keyword)) |
            (User.nickname.contains(keyword))
        )
    
    total = query.count()
    skip = (page - 1) * pageSize
    users = query.offset(skip).limit(pageSize).all()
    
    return {
        "code": 0,
        "data": {
            "list": [UserResponse.model_validate(user) for user in users],
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.post("/users", response_model=dict)
async def create_user(
    user_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    existing = db.query(User).filter(
        (User.username == user_data["username"]) | 
        (User.email == user_data["email"])
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="用户名或邮箱已存在")
    
    from app.core.security import get_password_hash
    user = User(
        username=user_data["username"],
        email=user_data["email"],
        password_hash=get_password_hash(user_data["password"]),
        nickname=user_data.get("nickname"),
        role=user_data.get("role", "user"),
        status=user_data.get("status", "active")
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "create_user", "user", user.username
    )
    
    return {"code": 0, "message": "创建成功", "data": UserResponse.model_validate(user)}

@router.put("/users/{user_id}", response_model=dict)
async def update_user(
    user_id: int,
    user_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    for key, value in user_data.items():
        if hasattr(user, key) and value is not None:
            if key == "password":
                from app.core.security import get_password_hash
                setattr(user, "password_hash", get_password_hash(value))
            else:
                setattr(user, key, value)
    
    db.commit()
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "update_user", "user", user.username
    )
    
    return {"code": 0, "message": "更新成功"}

@router.delete("/users/{user_id}", response_model=dict)
async def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")
    
    if user.is_superuser:
        raise HTTPException(status_code=403, detail="不能删除超级管理员")
    
    db.delete(user)
    db.commit()
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "delete_user", "user", user.username
    )
    
    return {"code": 0, "message": "删除成功"}

@router.get("/audit-logs", response_model=dict)
async def get_audit_logs(
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    action: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(AuditLog)
    
    if action:
        query = query.filter(AuditLog.action == action)
    
    total = query.count()
    skip = (page - 1) * pageSize
    logs = query.order_by(AuditLog.created_at.desc()).offset(skip).limit(pageSize).all()
    
    return {
        "code": 0,
        "data": {
            "list": [AuditLogResponse.model_validate(log) for log in logs],
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.get("/git-credentials", response_model=dict)
async def get_git_credentials(
    page: int = Query(1, ge=1),
    pageSize: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skip = (page - 1) * pageSize
    credentials = db.query(GitCredential).offset(skip).limit(pageSize).all()
    total = db.query(GitCredential).count()
    
    return {
        "code": 0,
        "data": {
            "list": [GitCredentialResponse.model_validate(cred) for cred in credentials],
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.post("/git-credentials", response_model=dict)
async def create_git_credential(
    credential_data: GitCredentialCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    credential = GitCredential(
        **credential_data.model_dump(),
        created_by=current_user.id
    )
    
    db.add(credential)
    db.commit()
    db.refresh(credential)
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "create_git_credential", "git_credential", credential.name
    )
    
    return {"code": 0, "message": "创建成功"}

@router.put("/git-credentials/{credential_id}", response_model=dict)
async def update_git_credential(
    credential_id: int,
    credential_data: GitCredentialUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    credential = db.query(GitCredential).filter(GitCredential.id == credential_id).first()
    
    if not credential:
        raise HTTPException(status_code=404, detail="凭据不存在")
    
    for key, value in credential_data.model_dump().items():
        if value is not None:
            setattr(credential, key, value)
    
    db.commit()
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "update_git_credential", "git_credential", credential.name
    )
    
    return {"code": 0, "message": "更新成功"}

@router.delete("/git-credentials/{credential_id}", response_model=dict)
async def delete_git_credential(
    credential_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    credential = db.query(GitCredential).filter(GitCredential.id == credential_id).first()
    
    if not credential:
        raise HTTPException(status_code=404, detail="凭据不存在")
    
    db.delete(credential)
    db.commit()
    
    create_audit_log(
        db, current_user.id, current_user.username,
        "delete_git_credential", "git_credential", credential.name
    )
    
    return {"code": 0, "message": "删除成功"}
