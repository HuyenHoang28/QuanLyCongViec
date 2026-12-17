from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import Content, ORMModel, UserBrief


class CommentCreate(BaseModel):
    content: Content


class CommentUpdate(BaseModel):
    content: Content


class CommentOut(ORMModel):
    id: int
    task_id: int
    content: str
    author: UserBrief
    created_at: datetime
    updated_at: datetime
