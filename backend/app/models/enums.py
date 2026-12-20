import enum


class ProjectRole(str, enum.Enum):
    owner = "owner"
    member = "member"


class TaskStatus(str, enum.Enum):
    todo = "todo"
    doing = "doing"
    done = "done"


class TaskPriority(str, enum.Enum):
    low = "low"
    medium = "medium"
    high = "high"


class NotificationType(str, enum.Enum):
    task_assigned = "task_assigned"
    task_due_soon = "task_due_soon"
    task_overdue = "task_overdue"


def enum_values(enum_cls: type[enum.Enum]) -> list[str]:
    """Lưu giá trị ('todo') thay vì tên enum vào DB."""
    return [e.value for e in enum_cls]
