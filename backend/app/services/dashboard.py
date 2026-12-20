"""Nghiệp vụ Dashboard. Reports và CSV gọi cùng các hàm lọc, phân loại và KPI."""

from dataclasses import dataclass
from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import ProjectMember, Task, User
from app.models.enums import TaskPriority, TaskStatus
from app.schemas.dashboard import (
    AppliedFilters,
    DashboardOut,
    KpiSummary,
    MemberStat,
    ProjectStat,
    StatusCounts,
    TaskOutcome,
    TaskRow,
    TimePreset,
    WindowKind,
)
from app.services.permissions import require_member

VN_TZ = ZoneInfo("Asia/Ho_Chi_Minh")

OUTCOME_LABELS: dict[TaskOutcome, str] = {
    TaskOutcome.early: "Hoàn thành sớm",
    TaskOutcome.on_time: "Đúng hạn",
    TaskOutcome.late: "Trễ hạn",
    TaskOutcome.missing_dates: "Thiếu dữ liệu ngày",
    TaskOutcome.overdue: "Quá hạn",
    TaskOutcome.not_due: "Chưa đến hạn",
}


@dataclass(frozen=True)
class TimeWindow:
    kind: WindowKind
    due_from: datetime | None
    due_to: datetime | None
    now: datetime


def _as_utc(value: datetime) -> datetime:
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def _start_of_vn_day(day: date) -> datetime:
    return datetime.combine(day, time.min, tzinfo=VN_TZ).astimezone(UTC)


def _end_of_vn_day(day: date) -> datetime:
    return datetime.combine(day, time.max, tzinfo=VN_TZ).astimezone(UTC)


def _vn_today(now: datetime) -> date:
    return _as_utc(now).astimezone(VN_TZ).date()


def classify_task(task: Task, now: datetime) -> TaskOutcome:
    """Phân loại một task. Task hoàn thành sớm vẫn là đúng hạn khi tính tỷ lệ."""
    moment = _as_utc(now)
    if TaskStatus(task.status) == TaskStatus.done:
        if task.due_date is None or task.completed_at is None:
            return TaskOutcome.missing_dates
        completed = _as_utc(task.completed_at)
        due = _as_utc(task.due_date)
        if completed < due:
            return TaskOutcome.early
        if completed == due:
            return TaskOutcome.on_time
        return TaskOutcome.late
    if task.due_date is not None and _as_utc(task.due_date) < moment:
        return TaskOutcome.overdue
    return TaskOutcome.not_due


def _preset_bounds(preset: TimePreset, now: datetime) -> tuple[datetime | None, datetime | None]:
    if preset == TimePreset.all:
        return None, None
    today = _vn_today(now)
    if preset == TimePreset.today:
        return _start_of_vn_day(today), _end_of_vn_day(today)
    if preset == TimePreset.week:
        monday = today - timedelta(days=today.weekday())
        sunday = monday + timedelta(days=6)
        return _start_of_vn_day(monday), _end_of_vn_day(sunday)
    first = today.replace(day=1)
    if first.month == 12:
        next_month = date(first.year + 1, 1, 1)
    else:
        next_month = date(first.year, first.month + 1, 1)
    last = next_month - timedelta(days=1)
    return _start_of_vn_day(first), _end_of_vn_day(last)


def resolve_window(
    *,
    preset: TimePreset | None,
    due_from: datetime | None,
    due_to: datetime | None,
    default_preset: TimePreset,
    now: datetime | None = None,
) -> TimeWindow:
    """Xác định khoảng due_date. Hai đầu đều được tính. Lịch preset theo UTC+7."""
    moment = _as_utc(now or datetime.now(UTC))
    has_range = due_from is not None or due_to is not None
    if preset is not None and has_range:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            "Chỉ được dùng preset hoặc khoảng due_from/due_to",
        )
    if has_range:
        start = _as_utc(due_from) if due_from is not None else None
        end = _as_utc(due_to) if due_to is not None else None
        if start is not None and end is not None and start > end:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST, "due_from không được sau due_to"
            )
        return TimeWindow(kind=WindowKind.custom, due_from=start, due_to=end, now=moment)
    chosen = preset if preset is not None else default_preset
    start, end = _preset_bounds(chosen, moment)
    return TimeWindow(kind=WindowKind(chosen.value), due_from=start, due_to=end, now=moment)


@dataclass
class _Counts:
    total: int = 0
    todo: int = 0
    doing: int = 0
    done: int = 0
    on_time: int = 0
    early: int = 0
    late: int = 0
    overdue: int = 0
    missing_dates: int = 0
    not_due: int = 0

    def add(self, task_status: TaskStatus, outcome: TaskOutcome) -> None:
        self.total += 1
        status_value = TaskStatus(task_status)
        if status_value == TaskStatus.todo:
            self.todo += 1
        elif status_value == TaskStatus.doing:
            self.doing += 1
        elif status_value == TaskStatus.done:
            self.done += 1
        if outcome == TaskOutcome.early:
            self.early += 1
            self.on_time += 1
        elif outcome == TaskOutcome.on_time:
            self.on_time += 1
        elif outcome == TaskOutcome.late:
            self.late += 1
        elif outcome == TaskOutcome.missing_dates:
            self.missing_dates += 1
        elif outcome == TaskOutcome.overdue:
            self.overdue += 1
        elif outcome == TaskOutcome.not_due:
            self.not_due += 1

    def as_kpi(self) -> KpiSummary:
        eligible = self.on_time + self.late
        rate = None if eligible == 0 else self.on_time / eligible
        return KpiSummary(
            total=self.total,
            by_status=StatusCounts(todo=self.todo, doing=self.doing, done=self.done),
            on_time=self.on_time,
            early=self.early,
            late=self.late,
            on_time_eligible=eligible,
            on_time_rate=rate,
            overdue=self.overdue,
            missing_dates=self.missing_dates,
            not_due=self.not_due,
        )

    def stat_fields(self) -> dict[str, object]:
        kpi = self.as_kpi()
        return kpi.model_dump()


def summarize(classified: list[tuple[Task, TaskOutcome]]) -> KpiSummary:
    counts = _Counts()
    for task, outcome in classified:
        counts.add(task.status, outcome)
    return counts.as_kpi()


def fetch_visible_tasks(
    db: Session,
    user: User,
    *,
    project_id: int | None,
    priority: TaskPriority | None,
    assignee_id: int | None,
    window: TimeWindow,
) -> list[Task]:
    """Task thuộc dự án user đang là thành viên. Dự án không tham gia thì 404."""
    if project_id is not None:
        require_member(db, project_id, user)
    membership = (ProjectMember.project_id == Task.project_id) & (
        ProjectMember.user_id == user.id
    )
    stmt = (
        select(Task)
        .join(ProjectMember, membership)
        .options(joinedload(Task.project), joinedload(Task.assignee))
        .order_by(Task.id.asc())
    )
    if project_id is not None:
        stmt = stmt.where(Task.project_id == project_id)
    if priority is not None:
        stmt = stmt.where(Task.priority == priority)
    if assignee_id is not None:
        stmt = stmt.where(Task.assignee_id == assignee_id)
    if window.due_from is not None:
        stmt = stmt.where(Task.due_date >= window.due_from)
    if window.due_to is not None:
        stmt = stmt.where(Task.due_date <= window.due_to)
    return list(db.scalars(stmt).unique())


def to_applied_filters(
    window: TimeWindow,
    *,
    project_id: int | None,
    priority: TaskPriority | None,
    assignee_id: int | None,
) -> AppliedFilters:
    return AppliedFilters(
        project_id=project_id,
        priority=priority,
        assignee_id=assignee_id,
        preset=window.kind,
        due_from=window.due_from,
        due_to=window.due_to,
    )


def to_task_row(task: Task, outcome: TaskOutcome) -> TaskRow:
    assignee = task.assignee
    return TaskRow(
        id=task.id,
        project_id=task.project_id,
        project_name=task.project.name,
        title=task.title,
        status=TaskStatus(task.status),
        priority=TaskPriority(task.priority),
        assignee_id=task.assignee_id,
        assignee_name=assignee.full_name if assignee is not None else None,
        created_at=task.created_at,
        due_date=task.due_date,
        completed_at=task.completed_at,
        outcome=outcome,
        outcome_label=OUTCOME_LABELS[outcome],
    )


def due_sort_key(task: Task) -> tuple[int, datetime, int]:
    if task.due_date is None:
        return (1, datetime.max.replace(tzinfo=UTC), task.id)
    return (0, _as_utc(task.due_date), task.id)


def format_vn_datetime(value: datetime | None) -> str:
    if value is None:
        return ""
    return _as_utc(value).astimezone(VN_TZ).strftime("%d/%m/%Y %H:%M")


def collect_classified(
    db: Session,
    user: User,
    *,
    project_id: int | None,
    priority: TaskPriority | None,
    assignee_id: int | None,
    due_from: datetime | None,
    due_to: datetime | None,
    preset: TimePreset | None,
    default_preset: TimePreset,
) -> tuple[TimeWindow, list[tuple[Task, TaskOutcome]]]:
    window = resolve_window(
        preset=preset,
        due_from=due_from,
        due_to=due_to,
        default_preset=default_preset,
    )
    tasks = fetch_visible_tasks(
        db,
        user,
        project_id=project_id,
        priority=priority,
        assignee_id=assignee_id,
        window=window,
    )
    classified = [(task, classify_task(task, window.now)) for task in tasks]
    return window, classified


def _project_stats(classified: list[tuple[Task, TaskOutcome]]) -> list[ProjectStat]:
    grouped: dict[int, tuple[str, _Counts]] = {}
    for task, outcome in classified:
        bucket = grouped.get(task.project_id)
        if bucket is None:
            bucket = (task.project.name, _Counts())
            grouped[task.project_id] = bucket
        bucket[1].add(task.status, outcome)
    stats = [
        ProjectStat(project_id=project_id, project_name=name, **counts.stat_fields())
        for project_id, (name, counts) in grouped.items()
    ]
    stats.sort(key=lambda item: (item.project_name.casefold(), item.project_id))
    return stats


def _member_stats(classified: list[tuple[Task, TaskOutcome]]) -> list[MemberStat]:
    grouped: dict[int | None, tuple[str | None, _Counts]] = {}
    for task, outcome in classified:
        bucket = grouped.get(task.assignee_id)
        if bucket is None:
            name = task.assignee.full_name if task.assignee is not None else None
            bucket = (name, _Counts())
            grouped[task.assignee_id] = bucket
        bucket[1].add(task.status, outcome)
    stats = [
        MemberStat(user_id=user_id, full_name=name, **counts.stat_fields())
        for user_id, (name, counts) in grouped.items()
    ]
    stats.sort(
        key=lambda item: (
            item.full_name is None,
            (item.full_name or "").casefold(),
            item.user_id or 0,
        )
    )
    return stats


def _list_rows(pairs: list[tuple[Task, TaskOutcome]]) -> list[TaskRow]:
    ordered = sorted(pairs, key=lambda pair: due_sort_key(pair[0]))
    return [to_task_row(task, outcome) for task, outcome in ordered]


def _attention_lists(
    classified: list[tuple[Task, TaskOutcome]], now: datetime
) -> tuple[list[TaskRow], list[TaskRow], list[TaskRow]]:
    """Quá hạn, hôm nay, sắp tới. Ba danh sách không trùng task."""
    today = _vn_today(now)
    overdue: list[tuple[Task, TaskOutcome]] = []
    due_today: list[tuple[Task, TaskOutcome]] = []
    upcoming: list[tuple[Task, TaskOutcome]] = []
    for task, outcome in classified:
        if outcome == TaskOutcome.overdue:
            overdue.append((task, outcome))
            continue
        if TaskStatus(task.status) == TaskStatus.done or task.due_date is None:
            continue
        due_day = _as_utc(task.due_date).astimezone(VN_TZ).date()
        if due_day == today:
            due_today.append((task, outcome))
        elif due_day > today:
            upcoming.append((task, outcome))
    return _list_rows(overdue), _list_rows(due_today), _list_rows(upcoming)


def build_dashboard(
    db: Session,
    user: User,
    *,
    project_id: int | None = None,
    priority: TaskPriority | None = None,
    due_from: datetime | None = None,
    due_to: datetime | None = None,
    preset: TimePreset | None = None,
) -> DashboardOut:
    window, classified = collect_classified(
        db,
        user,
        project_id=project_id,
        priority=priority,
        assignee_id=None,
        due_from=due_from,
        due_to=due_to,
        preset=preset,
        default_preset=TimePreset.all,
    )
    overdue, today, upcoming = _attention_lists(classified, window.now)
    return DashboardOut(
        filters=to_applied_filters(
            window, project_id=project_id, priority=priority, assignee_id=None
        ),
        kpi=summarize(classified),
        by_project=_project_stats(classified),
        by_member=_member_stats(classified),
        overdue_tasks=overdue,
        today_tasks=today,
        upcoming_tasks=upcoming,
    )
