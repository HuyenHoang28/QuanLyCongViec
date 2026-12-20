from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.time import utcnow
from app.db.session import Base
from app.models.enums import NotificationType, enum_values


class Notification(Base):
    __tablename__ = "notifications"
    # Mỗi mốc hạn chỉ nhắc một lần. Thông báo giao việc có due_date = NULL nên không bị ràng buộc.
    __table_args__ = (
        UniqueConstraint("user_id", "task_id", "type", "due_date", name="uq_notification_deadline"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    task_id: Mapped[int] = mapped_column(ForeignKey("tasks.id", ondelete="CASCADE"), index=True)
    type: Mapped[NotificationType] = mapped_column(
        Enum(NotificationType, native_enum=False, length=30, values_callable=enum_values)
    )
    message: Mapped[str] = mapped_column(String(400))
    due_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), default=None)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    task: Mapped["Task"] = relationship(back_populates="notifications")  # noqa: F821

    @property
    def project_id(self) -> int:
        return self.task.project_id
