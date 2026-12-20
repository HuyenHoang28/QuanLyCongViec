from datetime import datetime

from fastapi import APIRouter, Query

from app.core.deps import CurrentUser, DbSession
from app.models.enums import TaskPriority
from app.schemas.dashboard import DashboardOut, TimePreset
from app.services.dashboard import build_dashboard

router = APIRouter()


@router.get("", response_model=DashboardOut)
def get_dashboard(
    db: DbSession,
    user: CurrentUser,
    project_id: int | None = Query(
        default=None, description="Chỉ một dự án. Không tham gia thì 404."
    ),
    priority: TaskPriority | None = Query(default=None, description="low, medium hoặc high."),
    due_from: datetime | None = Query(
        default=None, description="Đầu khoảng due_date, tính cả mốc."
    ),
    due_to: datetime | None = Query(default=None, description="Cuối khoảng due_date, tính cả mốc."),
    preset: TimePreset | None = Query(
        default=None,
        description="all (mặc định), today, week, month. Không kèm due_from/due_to.",
    ),
) -> DashboardOut:
    """KPI, thống kê và danh sách quá hạn / hôm nay / sắp tới."""
    return build_dashboard(
        db,
        user,
        project_id=project_id,
        priority=priority,
        due_from=due_from,
        due_to=due_to,
        preset=preset,
    )
