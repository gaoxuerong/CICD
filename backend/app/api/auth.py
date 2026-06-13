from fastapi import APIRouter, Depends, HTTPException, status

from sqlalchemy.orm import Session
from datetime import datetime
from app.core.database import get_db
from app.core.security import (
    verify_password, 
    get_password_hash, 
    create_access_token, 
    create_refresh_token,
    verify_token,
    get_current_user
)
from app.models.user import User
from app.schemas.user import (
    LoginRequest, 
    TokenResponse, 
    UserResponse, 
    UserCreate,
    ProfileUpdate,
    RefreshTokenRequest
)

router = APIRouter(prefix="/api/auth", tags=["认证"])

@router.post("/login")
async def login(
    form_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.username == form_data.username).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名或密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if user.status == "locked":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="账号已锁定"
        )
    
    if user.status == "inactive":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="账号已停用"
        )
    
    user.last_login_at = datetime.utcnow()
    db.commit()
    
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return {
        "code": 0,
        "data": {
            "token": access_token,
            "refreshToken": refresh_token,
            "userInfo": UserResponse.model_validate(user)
        }
    }

@router.post("/register")
async def register(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        (User.username == user_data.username) | (User.email == user_data.email)
    ).first()
    
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="用户名或邮箱已存在"
        )
    
    user = User(
        username=user_data.username,
        email=user_data.email,
        nickname=user_data.nickname,
        password_hash=get_password_hash(user_data.password),
        avatar=user_data.avatar,
        role=user_data.role
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    return {
        "code": 0,
        "data": UserResponse.model_validate(user)
    }

@router.post("/refresh")
async def refresh_token(
    request: RefreshTokenRequest,
    db: Session = Depends(get_db)
):
    payload = verify_token(request.refreshToken, "refresh")
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效的刷新令牌"
        )
    
    user_id = payload.get("sub")
    user = db.query(User).filter(User.id == user_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户不存在"
        )
    
    access_token = create_access_token(data={"sub": str(user.id)})
    new_refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return {
        "code": 0,
        "data": {
            "token": access_token,
            "refreshToken": new_refresh_token,
            "userInfo": UserResponse.model_validate(user)
        }
    }

@router.get("/profile")
async def get_profile(
    current_user: User = Depends(get_current_user)
):
    return {
        "code": 0,
        "data": UserResponse.model_validate(current_user)
    }

@router.put("/profile")
async def update_profile(
    profile_data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if profile_data.nickname is not None:
        current_user.nickname = profile_data.nickname
    if profile_data.email is not None:
        current_user.email = profile_data.email
    if profile_data.avatar is not None:
        current_user.avatar = profile_data.avatar
    if profile_data.password is not None:
        current_user.password_hash = get_password_hash(profile_data.password)
    
    db.commit()
    db.refresh(current_user)
    
    return {
        "code": 0,
        "data": UserResponse.model_validate(current_user)
    }
