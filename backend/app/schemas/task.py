from datetime import datetime

from pydantic import BaseModel

from app.models.enums import TaskPriority, TaskStatus
from app.schemas.common import ORMModel, Text300, Title200, UserBrief


class TaskCreate(BaseModel):
    title: Title200
    description: str | None = None
    status: TaskStatus = TaskStatus.todo
    priority: TaskPriority = TaskPriority.medium
    due_date: datetime | None = None
    assignee_id: int | None = None


class TaskUpdate(BaseModel):
    """Chỉ trường nào gửi lên mới được cập nhật. Gửi `null` để xoá assignee / due_date."""

    title: Title200 | None = None
    description: str | None = None
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_date: datetime | None = None
    assignee_id: int | None = None


class ChecklistOut(ORMModel):
    id: int
    content: str
    is_done: bool
    position: int


class ChecklistCreate(BaseModel):
    content: Text300


class ChecklistUpdate(BaseModel):
    content: Text300 | None = None
    is_done: bool | None = None


class TaskOut(ORMModel):
    id: int
    project_id: int
    title: str
    description: str | None
    status: TaskStatus
    priority: TaskPriority
    due_date: datetime | None
    assignee: UserBrief | None
    created_by: int
    created_at: datetime
    updated_at: datetime
    completed_at: datetime | None


class TaskDetail(TaskOut):
    checklist: list[ChecklistOut]
