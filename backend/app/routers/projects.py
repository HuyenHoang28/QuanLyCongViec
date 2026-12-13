from datetime import datetime

from fastapi import APIRouter, Query, Response, status

from app.core.deps import CurrentUser, DbSession
from app.models.enums import ProjectRole, TaskStatus
from app.schemas.project import (
    MemberAdd,
    MemberOut,
    MemberRoleUpdate,
    ProjectCreate,
    ProjectOut,
    ProjectUpdate,
)
from app.schemas.task import TaskCreate, TaskOut
from app.services import projects as project_service
from app.services import tasks as task_service
from app.services.permissions import require_member, require_owner

router = APIRouter()


def _project_out(project, role: str) -> ProjectOut:
    return ProjectOut(
        id=project.id,
        name=project.name,
        description=project.description,
        created_at=project.created_at,
        my_role=ProjectRole(role),
    )


@router.get("", response_model=list[ProjectOut])
def list_my_projects(db: DbSession, user: CurrentUser) -> list[ProjectOut]:
    return [_project_out(p, role) for p, role in project_service.list_projects(db, user)]


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(data: ProjectCreate, db: DbSession, user: CurrentUser) -> ProjectOut:
    project = project_service.create_project(db, user, data)
    return _project_out(project, ProjectRole.owner.value)


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: DbSession, user: CurrentUser) -> ProjectOut:
    membership = require_member(db, project_id, user)
    return _project_out(membership.project, membership.role)


@router.patch("/{project_id}", response_model=ProjectOut)
def update_project(
    project_id: int, data: ProjectUpdate, db: DbSession, user: CurrentUser
) -> ProjectOut:
    membership = require_owner(db, project_id, user)
    project = project_service.update_project(db, membership.project, data)
    return _project_out(project, membership.role)


@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: DbSession, user: CurrentUser) -> Response:
    membership = require_owner(db, project_id, user)
    project_service.delete_project(db, membership.project)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---- Thành viên ----


@router.get("/{project_id}/members", response_model=list[MemberOut])
def list_members(project_id: int, db: DbSession, user: CurrentUser):
    require_member(db, project_id, user)
    return project_service.list_members(db, project_id)


@router.post(
    "/{project_id}/members", response_model=MemberOut, status_code=status.HTTP_201_CREATED
)
def add_member(project_id: int, data: MemberAdd, db: DbSession, user: CurrentUser):
    require_owner(db, project_id, user)
    return project_service.add_member(db, project_id, data)


@router.patch("/{project_id}/members/{member_id}", response_model=MemberOut)
def change_member_role(
    project_id: int, member_id: int, data: MemberRoleUpdate, db: DbSession, user: CurrentUser
):
    require_owner(db, project_id, user)
    return project_service.change_role(db, project_id, member_id, data.role)


@router.delete("/{project_id}/members/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_member(project_id: int, member_id: int, db: DbSession, user: CurrentUser) -> Response:
    if member_id == user.id:
        require_member(db, project_id, user)  # tự rời dự án
    else:
        require_owner(db, project_id, user)
    project_service.remove_member(db, project_id, member_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ---- Task của dự án ----


@router.get("/{project_id}/tasks", response_model=list[TaskOut])
def list_project_tasks(
    project_id: int,
    db: DbSession,
    user: CurrentUser,
    status_: TaskStatus | None = Query(None, alias="status"),
    assignee_id: int | None = None,
    due_from: datetime | None = None,
    due_to: datetime | None = None,
    q: str | None = Query(None, max_length=100),
):
    require_member(db, project_id, user)
    return task_service.list_tasks(
        db,
        project_id,
        status_=status_,
        assignee_id=assignee_id,
        due_from=due_from,
        due_to=due_to,
        q=q,
    )


@router.post("/{project_id}/tasks", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(project_id: int, data: TaskCreate, db: DbSession, user: CurrentUser):
    require_member(db, project_id, user)
    return task_service.create_task(db, project_id, user, data)
