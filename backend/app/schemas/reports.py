"""Schema phản hồi Reports. KPI và dòng task dùng chung với Dashboard."""

from pydantic import BaseModel

from app.schemas.dashboard import AppliedFilters, KpiSummary, TaskRow


class ReportOut(BaseModel):
    """Danh sách đầy đủ theo bộ lọc. API hiện không phân trang, giống list task."""

    filters: AppliedFilters
    summary: KpiSummary
    tasks: list[TaskRow]
    total: int
