from datetime import datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.time import utcnow
from app.models import ChecklistItem, Task, User
from app.models.enums import TaskStatus
from app.schemas.task import ChecklistCreate, ChecklistUpdate, TaskCreate, TaskUpdate
from app.services.notifications import notify_assigned
from app.services.permissions import get_membership


def _check_assignee(db: Session, project_id: int, assignee_id: int | None) -> None:
    if assignee_id is not None and get_membership(db, project_id, assignee_id) is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST, "Người được giao phải là thành viên của dự án"
        )


def list_tasks(
    db: Session,
    project_id: int,
    *,
    status_: TaskStatus | None = None,
    assignee_id: int | None = None,
    due_from: datetime | None = None,
    due_to: datetime | None = None,
    q: str | None = None,
) -> list[Task]:
    stmt = select(Task).where(Task.project_id == project_id)
    if status_ is not None:
        stmt = stmt.where(Task.status == status_)
    if assignee_id is not None:
        stmt = stmt.where(Task.assignee_id == assignee_id)
    if due_from is not None:
        stmt = stmt.where(Task.due_date >= due_from)
    if due_to is not None:
        stmt = stmt.where(Task.due_date <= due_to)
    if q:
        stmt = stmt.where(Task.title.ilike(f"%{q}%"))
    stmt = stmt.order_by(Task.created_at.desc(), Task.id.desc())
    return list(db.scalars(stmt))


def create_task(db: Session, project_id: int, user: User, data: TaskCreate) -> Task:
    _check_assignee(db, project_id, data.assignee_id)
    task = Task(
        project_id=project_id,
        created_by=user.id,
        title=data.title,
        description=data.description,
        status=data.status,
        priority=data.priority,
        due_date=data.due_date,
        assignee_id=data.assignee_id,
        completed_at=utcnow() if data.status == TaskStatus.done else None,
    )
    db.add(task)
    notify_assigned(db, task, user)
    db.commit()
    return task


def update_task(db: Session, task: Task, user: User, data: TaskUpdate) -> Task:
    changes = data.model_dump(exclude_unset=True)
    # Các trường bắt buộc không được set null.
    for required in ("title", "status", "priority"):
        if required in changes and changes[required] is None:
            raise HTTPException(422, f"{required} không được null")
    if "assignee_id" in changes:
        _check_assignee(db, task.project_id, changes["assignee_id"])
    previous_assignee = task.assignee_id
    for field, value in changes.items():
        setattr(task, field, value)
    if task.assignee_id != previous_assignee:
        notify_assigned(db, task, user)
    if "status" in changes:
        # Chỉ ghi nhận thời điểm hoàn thành khi thực sự chuyển sang done.
        task.completed_at = utcnow() if task.status == TaskStatus.done else None
    db.commit()
    return task


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.commit()


def add_checklist_item(db: Session, task: Task, data: ChecklistCreate) -> ChecklistItem:
    position = max((i.position for i in task.checklist), default=-1) + 1
    item = ChecklistItem(task_id=task.id, content=data.content, position=position)
    db.add(item)
    db.commit()
    return item


def update_checklist_item(db: Session, item: ChecklistItem, data: ChecklistUpdate) -> ChecklistItem:
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(item, field, value)
    db.commit()
    return item
