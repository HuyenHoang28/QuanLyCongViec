"""Thông báo trong app.

Nhắc hạn được tạo khi người dùng mở danh sách thông báo (không cần cron,
server miễn phí ngủ đông vẫn chạy đúng).
"""

from datetime import timedelta

from fastapi import HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core.time import utcnow
from app.models import Notification, ProjectMember, Task, User
from app.models.enums import NotificationType, TaskStatus

DUE_SOON = timedelta(hours=24)


def notify_assigned(db: Session, task: Task, actor: User) -> None:
    """Gọi trước khi commit. Tự giao cho mình thì không báo."""
    if task.assignee_id is None or task.assignee_id == actor.id:
        return
    db.add(
        Notification(
            task=task,
            user_id=task.assignee_id,
            type=NotificationType.task_assigned,
            message=f'{actor.full_name} đã giao cho bạn công việc "{task.title}"',
        )
    )


def _visible(user: User):
    """Chỉ thông báo của mình, thuộc dự án mình còn là thành viên."""
    return (
        select(Notification)
        .join(Task, Task.id == Notification.task_id)
        .join(
            ProjectMember,
            (ProjectMember.project_id == Task.project_id) & (ProjectMember.user_id == user.id),
        )
        .where(Notification.user_id == user.id)
    )


def _create_deadline_reminders(db: Session, user: User) -> None:
    now = utcnow()
    tasks = db.scalars(
        select(Task)
        .join(
            ProjectMember,
            (ProjectMember.project_id == Task.project_id) & (ProjectMember.user_id == user.id),
        )
        .where(
            Task.assignee_id == user.id,
            Task.status != TaskStatus.done,
            Task.due_date.is_not(None),
            Task.due_date <= now + DUE_SOON,
        )
    ).all()
    if not tasks:
        return

    sent = {
        (n.task_id, n.type, n.due_date)
        for n in db.scalars(
            select(Notification).where(
                Notification.user_id == user.id, Notification.due_date.is_not(None)
            )
        )
    }
    added = False
    for task in tasks:
        # SQLite trả datetime không múi giờ, coi là UTC.
        due = task.due_date if task.due_date.tzinfo else task.due_date.replace(tzinfo=now.tzinfo)
        if due < now:
            kind, text = NotificationType.task_overdue, "đã quá hạn"
        else:
            kind, text = NotificationType.task_due_soon, "sắp đến hạn"
        if (task.id, kind, task.due_date) in sent:
            continue
        db.add(
            Notification(
                task=task,
                user_id=user.id,
                type=kind,
                message=f'Công việc "{task.title}" {text}',
                due_date=task.due_date,
            )
        )
        added = True
    if added:
        try:
            db.commit()
        except IntegrityError:  # hai request cùng lúc đã tạo cùng một nhắc nhở
            db.rollback()


def list_notifications(
    db: Session, user: User, *, unread_only: bool, limit: int
) -> tuple[list[Notification], int]:
    _create_deadline_reminders(db, user)
    stmt = _visible(user).options(joinedload(Notification.task))
    if unread_only:
        stmt = stmt.where(Notification.read_at.is_(None))
    stmt = stmt.order_by(Notification.created_at.desc(), Notification.id.desc()).limit(limit)
    items = list(db.scalars(stmt))
    unread = db.scalar(
        select(func.count()).select_from(
            _visible(user).where(Notification.read_at.is_(None)).subquery()
        )
    )
    return items, unread


def mark_read(db: Session, user: User, notification_id: int) -> Notification:
    notification = db.scalar(_visible(user).where(Notification.id == notification_id))
    if notification is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy thông báo")
    if notification.read_at is None:
        notification.read_at = utcnow()
        db.commit()
    return notification


def mark_all_read(db: Session, user: User) -> None:
    db.execute(
        update(Notification)
        .where(Notification.user_id == user.id, Notification.read_at.is_(None))
        .values(read_at=utcnow())
    )
    db.commit()
