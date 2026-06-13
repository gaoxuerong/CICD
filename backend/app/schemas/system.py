from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class PermissionBase(BaseModel):
    code: str
    name: str
    resource: str
    action: str
    description: Optional[str] = None

class PermissionResponse(PermissionBase):
    id: int
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class PermissionGroup(BaseModel):
    resource: str
    resourceName: str
    permissions: List[PermissionResponse]

class RoleBase(BaseModel):
    code: str
    name: str
    description: Optional[str] = None
    level: Optional[int] = 0
    is_system: Optional[bool] = False

class RoleCreate(RoleBase):
    permissions: Optional[List[str]] = []

class RoleUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    permissions: Optional[List[str]] = None

class RoleResponse(RoleBase):
    id: int
    permissions: List[str]
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int]
    username: Optional[str]
    action: str
    target_type: Optional[str]
    target_name: Optional[str]
    ip: Optional[str]
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class GitCredentialBase(BaseModel):
    name: str
    type: str
    username: Optional[str] = None
    description: Optional[str] = None

class GitCredentialCreate(GitCredentialBase):
    credential: str

class GitCredentialUpdate(BaseModel):
    name: Optional[str] = None
    type: Optional[str] = None
    username: Optional[str] = None
    credential: Optional[str] = None
    description: Optional[str] = None

class GitCredentialResponse(GitCredentialBase):
    id: int
    created_by: Optional[int]
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)
