from fastapi import APIRouter, HTTPException, Response, status

from app.core.deps import CurrentUser, DbSession
from app.models import ChecklistItem
from app.models.enums import ProjectRole
from app.schemas.comment import CommentCreate, CommentOut, CommentUpdate
from app.schemas.task import (
    ChecklistCreate,
    ChecklistOut,
    ChecklistUpdate,
    TaskDetail,
    TaskUpdate,
)
from app.services import comments as comment_service
from app.services import tasks as task_service
from app.services.permissions import (
    get_comment_as_member,
    get_membership,
    get_task_as_member,
)

router = APIRouter()


# ---- Task ----


@router.get("/tasks/{task_id}", response_model=TaskDetail)
def get_task(task_id: int, db: DbSession, user: CurrentUser):
    task, _ = get_task_as_member(db, task_id, user)
    return task


@router.patch("/tasks/{task_id}", response_model=TaskDetail)
def update_task(task_id: int, data: TaskUpdate, db: DbSession, user: CurrentUser):
    task, _ = get_task_as_member(db, task_id, user)
    return task_service.update_task(db, task, user, data)


@router.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, db: DbSession, user: CurrentUser) -> Response:
    task, membership = get_task_as_member(db, task_id, user)
    if membership.role != ProjectRole.owner.value and task.created_by != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Chỉ chủ dự án hoặc người tạo mới xoá được")
    task_service.delete_task(db, task)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---- Checklist ----


def _get_item_as_member(db, item_id: int, user) -> ChecklistItem:
    item = db.get(ChecklistItem, item_id)
    if item is None or get_membership(db, item.task.project_id, user.id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy mục checklist")
    return item


@router.post(
    "/tasks/{task_id}/checklist", response_model=ChecklistOut, status_code=status.HTTP_201_CREATED
)
def add_checklist_item(task_id: int, data: ChecklistCreate, db: DbSession, user: CurrentUser):
    task, _ = get_task_as_member(db, task_id, user)
    return task_service.add_checklist_item(db, task, data)


@router.patch("/checklist/{item_id}", response_model=ChecklistOut)
def update_checklist_item(item_id: int, data: ChecklistUpdate, db: DbSession, user: CurrentUser):
    item = _get_item_as_member(db, item_id, user)
    return task_service.update_checklist_item(db, item, data)


@router.delete("/checklist/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_checklist_item(item_id: int, db: DbSession, user: CurrentUser) -> Response:
    item = _get_item_as_member(db, item_id, user)
    db.delete(item)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---- Bình luận ----


@router.get("/tasks/{task_id}/comments", response_model=list[CommentOut])
def list_comments(task_id: int, db: DbSession, user: CurrentUser):
    task, _ = get_task_as_member(db, task_id, user)
    return task.comments


@router.post(
    "/tasks/{task_id}/comments", response_model=CommentOut, status_code=status.HTTP_201_CREATED
)
def add_comment(task_id: int, data: CommentCreate, db: DbSession, user: CurrentUser):
    task, _ = get_task_as_member(db, task_id, user)
    return comment_service.add_comment(db, task, user, data)


@router.patch("/comments/{comment_id}", response_model=CommentOut)
def edit_comment(comment_id: int, data: CommentUpdate, db: DbSession, user: CurrentUser):
    comment, _ = get_comment_as_member(db, comment_id, user)
    if comment.author_id != user.id:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Chỉ tác giả mới sửa được bình luận")
    return comment_service.edit_comment(db, comment, data)


@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(comment_id: int, db: DbSession, user: CurrentUser) -> Response:
    comment, membership = get_comment_as_member(db, comment_id, user)
    if comment.author_id != user.id and membership.role != ProjectRole.owner.value:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Chỉ tác giả hoặc chủ dự án mới xoá được")
    db.delete(comment)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
