"""Báo cáo và CSV. Cùng tập task, cùng phân loại với Dashboard."""

import csv
import io
from datetime import datetime

from sqlalchemy.orm import Session

from app.models import User
from app.models.enums import TaskPriority, TaskStatus
from app.schemas.dashboard import TaskRow, TimePreset
from app.schemas.reports import ReportOut
from app.services.dashboard import (
    collect_classified,
    due_sort_key,
    format_vn_datetime,
    summarize,
    to_applied_filters,
    to_task_row,
)

CSV_FILENAME = "bao_cao_cong_viec.csv"

_HEADERS = [
    "Dự án",
    "Công việc",
    "Người được giao",
    "Trạng thái",
    "Ưu tiên",
    "Ngày tạo",
    "Hạn hoàn thành",
    "Ngày hoàn thành",
    "Tình trạng",
]

_STATUS_LABELS = {
    TaskStatus.todo: "Cần làm",
    TaskStatus.doing: "Đang làm",
    TaskStatus.done: "Hoàn thành",
}

_PRIORITY_LABELS = {
    TaskPriority.low: "Thấp",
    TaskPriority.medium: "Trung bình",
    TaskPriority.high: "Cao",
}


def build_report(
    db: Session,
    user: User,
    *,
    project_id: int | None = None,
    priority: TaskPriority | None = None,
    assignee_id: int | None = None,
    due_from: datetime | None = None,
    due_to: datetime | None = None,
    preset: TimePreset | None = None,
) -> ReportOut:
    window, classified = collect_classified(
        db,
        user,
        project_id=project_id,
        priority=priority,
        assignee_id=assignee_id,
        due_from=due_from,
        due_to=due_to,
        preset=preset,
        default_preset=TimePreset.week,
    )
    classified.sort(key=lambda pair: due_sort_key(pair[0]))
    rows = [to_task_row(task, outcome) for task, outcome in classified]
    return ReportOut(
        filters=to_applied_filters(
            window,
            project_id=project_id,
            priority=priority,
            assignee_id=assignee_id,
        ),
        summary=summarize(classified),
        tasks=rows,
        total=len(rows),
    )


def _excel_safe(value: str) -> str:
    if value.startswith(("=", "+", "-", "@")):
        return "'" + value
    return value


def _csv_bytes(rows: list[TaskRow]) -> bytes:
    buffer = io.StringIO()
    buffer.write("\ufeff")
    writer = csv.writer(buffer, delimiter=";", lineterminator="\r\n")
    writer.writerow(_HEADERS)
    for row in rows:
        writer.writerow(
            [
                _excel_safe(row.project_name),
                _excel_safe(row.title),
                _excel_safe(row.assignee_name or "Chưa giao"),
                _excel_safe(_STATUS_LABELS[TaskStatus(row.status)]),
                _excel_safe(_PRIORITY_LABELS[TaskPriority(row.priority)]),
                format_vn_datetime(row.created_at),
                format_vn_datetime(row.due_date),
                format_vn_datetime(row.completed_at),
                _excel_safe(row.outcome_label),
            ]
        )
    return buffer.getvalue().encode("utf-8")


def render_csv(
    db: Session,
    user: User,
    *,
    project_id: int | None = None,
    priority: TaskPriority | None = None,
    assignee_id: int | None = None,
    due_from: datetime | None = None,
    due_to: datetime | None = None,
    preset: TimePreset | None = None,
) -> bytes:
    """CSV của đúng tập task mà build_report trả về với cùng bộ lọc."""
    report = build_report(
        db,
        user,
        project_id=project_id,
        priority=priority,
        assignee_id=assignee_id,
        due_from=due_from,
        due_to=due_to,
        preset=preset,
    )
    return _csv_bytes(report.tasks)
