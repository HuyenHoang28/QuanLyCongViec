"""Schema phản hồi Dashboard. Reports dùng lại các kiểu KPI và dòng task."""

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field

from app.models.enums import TaskPriority, TaskStatus


class TimePreset(str, Enum):
    """Khoảng thời gian tính theo lịch Việt Nam (UTC+7)."""

    all = "all"
    today = "today"
    week = "week"
    month = "month"


class WindowKind(str, Enum):
    """Preset đã giải, kể cả khoảng ngày do client gửi."""

    all = "all"
    today = "today"
    week = "week"
    month = "month"
    custom = "custom"


class TaskOutcome(str, Enum):
    """Nhãn phân loại. `early` vẫn được tính là đúng hạn ở KPI."""

    early = "early"
    on_time = "on_time"
    late = "late"
    missing_dates = "missing_dates"
    overdue = "overdue"
    not_due = "not_due"


class AppliedFilters(BaseModel):
    """Bộ lọc thực sự đã áp dụng. `due_from`/`due_to` là mốc inclusive, hoặc null."""

    project_id: int | None
    priority: TaskPriority | None
    assignee_id: int | None
    preset: WindowKind
    due_from: datetime | None
    due_to: datetime | None


class StatusCounts(BaseModel):
    todo: int
    doing: int
    done: int


class KpiSummary(BaseModel):
    """KPI dùng chung cho Dashboard và Reports.

    `on_time_rate` = `on_time` / `on_time_eligible`.
    `on_time_eligible` chỉ gồm task `done` có đủ `due_date` và `completed_at`.
    `early` là tập con của `on_time` (`completed_at` < `due_date`).
    Task done thiếu một trong hai mốc nằm ở `missing_dates`, không vào mẫu số và không tính trễ.
    Tỷ lệ là `null` khi mẫu số bằng 0.
    """

    total: int
    by_status: StatusCounts
    on_time: int
    early: int
    late: int
    on_time_eligible: int
    on_time_rate: float | None = Field(
        description="on_time / on_time_eligible. null khi mẫu số bằng 0."
    )
    overdue: int
    missing_dates: int
    not_due: int


class ProjectStat(BaseModel):
    project_id: int
    project_name: str
    total: int
    by_status: StatusCounts
    on_time: int
    early: int
    late: int
    on_time_eligible: int
    on_time_rate: float | None
    overdue: int
    missing_dates: int
    not_due: int


class MemberStat(BaseModel):
    """`user_id` null là nhóm task chưa giao."""

    user_id: int | None
    full_name: str | None
    total: int
    by_status: StatusCounts
    on_time: int
    early: int
    late: int
    on_time_eligible: int
    on_time_rate: float | None
    overdue: int
    missing_dates: int
    not_due: int


class TaskRow(BaseModel):
    id: int
    project_id: int
    project_name: str
    title: str
    status: TaskStatus
    priority: TaskPriority
    assignee_id: int | None
    assignee_name: str | None
    created_at: datetime
    due_date: datetime | None
    completed_at: datetime | None
    outcome: TaskOutcome
    outcome_label: str


class DashboardOut(BaseModel):
    filters: AppliedFilters
    kpi: KpiSummary
    by_project: list[ProjectStat]
    by_member: list[MemberStat]
    overdue_tasks: list[TaskRow]
    today_tasks: list[TaskRow]
    upcoming_tasks: list[TaskRow]
