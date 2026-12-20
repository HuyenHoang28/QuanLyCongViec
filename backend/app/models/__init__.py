# Import mọi model để SQLAlchemy resolve relationship và Alembic autogenerate thấy bảng.
from app.models.checklist_item import ChecklistItem
from app.models.comment import Comment
from app.models.notification import Notification
from app.models.project import Project, ProjectMember
from app.models.task import Task
from app.models.user import User

__all__ = ["ChecklistItem", "Comment", "Notification", "Project", "ProjectMember", "Task", "User"]
