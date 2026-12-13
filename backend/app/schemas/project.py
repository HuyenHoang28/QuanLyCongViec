from datetime import datetime

from pydantic import BaseModel, EmailStr

from app.models.enums import ProjectRole
from app.schemas.common import Name150, ORMModel, UserBrief


class ProjectCreate(BaseModel):
    name: Name150
    description: str | None = None


class ProjectUpdate(BaseModel):
    name: Name150 | None = None
    description: str | None = None


class ProjectOut(ORMModel):
    id: int
    name: str
    description: str | None
    created_at: datetime
    my_role: ProjectRole


class MemberOut(ORMModel):
    user: UserBrief
    role: ProjectRole
    joined_at: datetime


class MemberAdd(BaseModel):
    email: EmailStr
    role: ProjectRole = ProjectRole.member


class MemberRoleUpdate(BaseModel):
    role: ProjectRole
