from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User, Project, Pipeline, Build, Environment, Notification
from pydantic import BaseModel, ConfigDict

router = APIRouter(prefix="/api", tags=["资源管理"])

class ProjectResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    git_url: Optional[str]
    language: Optional[str]
    status: str
    created_by: Optional[int]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class PipelineResponse(BaseModel):
    id: int
    name: str
    project_id: int
    projectName: Optional[str] = None
    trigger_type: str
    branch_filter: Optional[str]
    status: str
    last_build_at: Optional[datetime]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class BuildResponse(BaseModel):
    id: int
    build_number: int
    pipeline_id: int
    project_id: int
    projectName: Optional[str] = None
    pipelineName: Optional[str] = None
    branch: Optional[str]
    commit_message: Optional[str]
    status: str
    trigger_by: Optional[int]
    duration: Optional[int]
    started_at: Optional[datetime]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class EnvironmentResponse(BaseModel):
    id: int
    name: str
    type: str
    project_id: int
    projectName: Optional[str] = None
    deploy_url: Optional[str]
    description: Optional[str]
    status: str
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class NotificationResponse(BaseModel):
    id: int
    title: str
    content: Optional[str]
    is_read: bool
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

@router.get("/projects", response_model=dict)
async def get_projects(
    page: int = Query(1, ge=1),
    pageSize: int = Query(10, ge=1, le=100),
    keyword: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Project)
    
    if keyword:
        query = query.filter(
            (Project.name.contains(keyword)) |
            (Project.description.contains(keyword))
        )
    
    total = query.count()
    skip = (page - 1) * pageSize
    projects = query.order_by(Project.created_at.desc()).offset(skip).limit(pageSize).all()
    
    return {
        "code": 0,
        "data": {
            "list": [ProjectResponse.model_validate(p) for p in projects],
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.get("/projects/{project_id}", response_model=dict)
async def get_project(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    
    if not project:
        raise HTTPException(status_code=404, detail="项目不存在")
    
    return {
        "code": 0,
        "data": ProjectResponse.model_validate(project)
    }

@router.get("/pipelines", response_model=dict)
async def get_pipelines(
    page: int = Query(1, ge=1),
    pageSize: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skip = (page - 1) * pageSize
    pipelines = db.query(Pipeline).offset(skip).limit(pageSize).all()
    total = db.query(Pipeline).count()
    
    result = []
    for p in pipelines:
        project = db.query(Project).filter(Project.id == p.project_id).first()
        data = PipelineResponse.model_validate(p)
        data.projectName = project.name if project else None
        result.append(data)
    
    return {
        "code": 0,
        "data": {
            "list": result,
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.get("/pipelines/{pipeline_id}", response_model=dict)
async def get_pipeline(
    pipeline_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    pipeline = db.query(Pipeline).filter(Pipeline.id == pipeline_id).first()
    
    if not pipeline:
        raise HTTPException(status_code=404, detail="流水线不存在")
    
    project = db.query(Project).filter(Project.id == pipeline.project_id).first()
    data = PipelineResponse.model_validate(pipeline)
    data.projectName = project.name if project else None
    
    return {
        "code": 0,
        "data": data
    }

@router.get("/builds", response_model=dict)
async def get_builds(
    page: int = Query(1, ge=1),
    pageSize: int = Query(10, ge=1, le=100),
    status: Optional[str] = None,
    project_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Build)
    
    if status:
        query = query.filter(Build.status == status)
    if project_id:
        query = query.filter(Build.project_id == project_id)
    
    total = query.count()
    skip = (page - 1) * pageSize
    builds = query.order_by(Build.created_at.desc()).offset(skip).limit(pageSize).all()
    
    result = []
    for b in builds:
        pipeline = db.query(Pipeline).filter(Pipeline.id == b.pipeline_id).first()
        project = db.query(Project).filter(Project.id == b.project_id).first()
        data = BuildResponse.model_validate(b)
        data.projectName = project.name if project else None
        data.pipelineName = pipeline.name if pipeline else None
        result.append(data)
    
    return {
        "code": 0,
        "data": {
            "list": result,
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.get("/builds/{build_id}", response_model=dict)
async def get_build(
    build_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    build = db.query(Build).filter(Build.id == build_id).first()
    
    if not build:
        raise HTTPException(status_code=404, detail="构建不存在")
    
    pipeline = db.query(Pipeline).filter(Pipeline.id == build.pipeline_id).first()
    project = db.query(Project).filter(Project.id == build.project_id).first()
    data = BuildResponse.model_validate(build)
    data.projectName = project.name if project else None
    data.pipelineName = pipeline.name if pipeline else None
    
    return {
        "code": 0,
        "data": data
    }

@router.get("/environments", response_model=dict)
async def get_environments(
    page: int = Query(1, ge=1),
    pageSize: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    skip = (page - 1) * pageSize
    environments = db.query(Environment).offset(skip).limit(pageSize).all()
    total = db.query(Environment).count()
    
    result = []
    for e in environments:
        project = db.query(Project).filter(Project.id == e.project_id).first()
        data = EnvironmentResponse.model_validate(e)
        data.projectName = project.name if project else None
        result.append(data)
    
    return {
        "code": 0,
        "data": {
            "list": result,
            "total": total,
            "page": page,
            "pageSize": pageSize
        }
    }

@router.get("/notifications", response_model=dict)
async def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notifications = db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).limit(50).all()
    
    return {
        "code": 0,
        "data": {
            "list": [NotificationResponse.model_validate(n) for n in notifications]
        }
    }

@router.put("/notifications/{notification_id}/read", response_model=dict)
async def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    
    if not notification:
        raise HTTPException(status_code=404, detail="通知不存在")
    
    notification.is_read = True
    db.commit()
    
    return {"code": 0, "message": "标记成功"}

@router.put("/notifications/read-all", response_model=dict)
async def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    
    return {"code": 0, "message": "全部已读"}
