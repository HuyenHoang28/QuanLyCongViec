from datetime import datetime

from fastapi import APIRouter, Query, Response

from app.core.deps import CurrentUser, DbSession
from app.models.enums import TaskPriority
from app.schemas.dashboard import TimePreset
from app.schemas.reports import ReportOut
from app.services.reports import CSV_FILENAME, build_report, render_csv

router = APIRouter()


def _filters(
    project_id: int | None,
    priority: TaskPriority | None,
    assignee_id: int | None,
    due_from: datetime | None,
    due_to: datetime | None,
    preset: TimePreset | None,
) -> dict[str, object]:
    return {
        "project_id": project_id,
        "priority": priority,
        "assignee_id": assignee_id,
        "due_from": due_from,
        "due_to": due_to,
        "preset": preset,
    }


@router.get("", response_model=ReportOut)
def get_report(
    db: DbSession,
    user: CurrentUser,
    project_id: int | None = Query(
        default=None, description="Chỉ một dự án. Không tham gia thì 404."
    ),
    priority: TaskPriority | None = Query(default=None, description="low, medium hoặc high."),
    assignee_id: int | None = Query(default=None, description="Chỉ task giao cho người này."),
    due_from: datetime | None = Query(
        default=None, description="Đầu khoảng due_date, tính cả mốc."
    ),
    due_to: datetime | None = Query(default=None, description="Cuối khoảng due_date, tính cả mốc."),
    preset: TimePreset | None = Query(
        default=None,
        description="Mặc định week (thứ Hai–Chủ nhật, UTC+7). Không kèm due_from/due_to.",
    ),
) -> ReportOut:
    """Tổng hợp và danh sách task theo bộ lọc. Mặc định là tuần lịch hiện tại."""
    return build_report(db, user, **_filters(
        project_id, priority, assignee_id, due_from, due_to, preset
    ))


@router.get("/export.csv")
def export_report_csv(
    db: DbSession,
    user: CurrentUser,
    project_id: int | None = Query(default=None),
    priority: TaskPriority | None = Query(default=None),
    assignee_id: int | None = Query(default=None),
    due_from: datetime | None = Query(default=None),
    due_to: datetime | None = Query(default=None),
    preset: TimePreset | None = Query(default=None),
) -> Response:
    """CSV UTF-8 BOM, dấu chấm phẩy, cùng bộ lọc với GET /api/reports."""
    content = render_csv(db, user, **_filters(
        project_id, priority, assignee_id, due_from, due_to, preset
    ))
    disposition = f'attachment; filename="{CSV_FILENAME}"'
    return Response(
        content=content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": disposition},
    )
