"""Kiểm tra quyền theo dự án. Quy tắc nằm ở docs/permissions.md.

Người ngoài dự án nhận 404 (không lộ dự án có tồn tại hay không).
Là thành viên nhưng thiếu quyền nhận 403.
"""

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models import Comment, ProjectMember, Task, User
from app.models.enums import ProjectRole

PROJECT_NOT_FOUND = "Không tìm thấy dự án"
TASK_NOT_FOUND = "Không tìm thấy công việc"


def get_membership(db: Session, project_id: int, user_id: int) -> ProjectMember | None:
    return db.get(ProjectMember, (project_id, user_id))


def require_member(db: Session, project_id: int, user: User) -> ProjectMember:
    membership = get_membership(db, project_id, user.id)
    if membership is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, PROJECT_NOT_FOUND)
    return membership


def require_owner(db: Session, project_id: int, user: User) -> ProjectMember:
    membership = require_member(db, project_id, user)
    if membership.role != ProjectRole.owner.value:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Chỉ chủ dự án mới làm được việc này")
    return membership


def get_task_as_member(db: Session, task_id: int, user: User) -> tuple[Task, ProjectMember]:
    task = db.get(Task, task_id)
    if task is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, TASK_NOT_FOUND)
    membership = get_membership(db, task.project_id, user.id)
    if membership is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, TASK_NOT_FOUND)
    return task, membership


def get_comment_as_member(
    db: Session, comment_id: int, user: User
) -> tuple[Comment, ProjectMember]:
    comment = db.get(Comment, comment_id)
    if comment is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy bình luận")
    membership = get_membership(db, comment.task.project_id, user.id)
    if membership is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy bình luận")
    return comment, membership
