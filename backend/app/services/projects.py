from fastapi import HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models import Project, ProjectMember, Task, User
from app.models.enums import ProjectRole
from app.schemas.project import MemberAdd, ProjectCreate, ProjectUpdate
from app.services.auth import get_user_by_email


def list_projects(db: Session, user: User) -> list[tuple[Project, str]]:
    rows = db.execute(
        select(Project, ProjectMember.role)
        .join(ProjectMember, ProjectMember.project_id == Project.id)
        .where(ProjectMember.user_id == user.id)
        .order_by(Project.created_at.desc(), Project.id.desc())
    ).all()
    return [(p, role) for p, role in rows]


def create_project(db: Session, user: User, data: ProjectCreate) -> Project:
    project = Project(name=data.name, description=data.description, created_by=user.id)
    project.members.append(ProjectMember(user_id=user.id, role=ProjectRole.owner.value))
    db.add(project)
    db.commit()
    return project


def update_project(db: Session, project: Project, data: ProjectUpdate) -> Project:
    for field, value in data.model_dump(exclude_unset=True).items():
        if field == "name" and value is None:
            continue
        setattr(project, field, value)
    db.commit()
    return project


def delete_project(db: Session, project: Project) -> None:
    db.delete(project)
    db.commit()


def list_members(db: Session, project_id: int) -> list[ProjectMember]:
    return list(
        db.scalars(
            select(ProjectMember)
            .where(ProjectMember.project_id == project_id)
            .order_by(ProjectMember.joined_at, ProjectMember.user_id)
        )
    )


def add_member(db: Session, project_id: int, data: MemberAdd) -> ProjectMember:
    user = get_user_by_email(db, data.email)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy người dùng với email này")
    if db.get(ProjectMember, (project_id, user.id)) is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "Người này đã là thành viên dự án")
    member = ProjectMember(project_id=project_id, user_id=user.id, role=data.role.value)
    db.add(member)
    db.commit()
    return member


def _owner_count(db: Session, project_id: int) -> int:
    return db.scalar(
        select(func.count())
        .select_from(ProjectMember)
        .where(
            ProjectMember.project_id == project_id,
            ProjectMember.role == ProjectRole.owner.value,
        )
    )


def _get_target(db: Session, project_id: int, user_id: int) -> ProjectMember:
    target = db.get(ProjectMember, (project_id, user_id))
    if target is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Người này không thuộc dự án")
    return target


def change_role(db: Session, project_id: int, user_id: int, role: ProjectRole) -> ProjectMember:
    target = _get_target(db, project_id, user_id)
    demoting_owner = target.role == ProjectRole.owner.value and role != ProjectRole.owner
    if demoting_owner and _owner_count(db, project_id) <= 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Dự án phải có ít nhất một chủ dự án")
    target.role = role.value
    db.commit()
    return target


def remove_member(db: Session, project_id: int, user_id: int) -> None:
    target = _get_target(db, project_id, user_id)
    if target.role == ProjectRole.owner.value and _owner_count(db, project_id) <= 1:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Dự án phải có ít nhất một chủ dự án")
    # Task đang giao cho người này trở về chưa giao.
    db.execute(
        update(Task)
        .where(Task.project_id == project_id, Task.assignee_id == user_id)
        .values(assignee_id=None)
    )
    db.delete(target)
    db.commit()
