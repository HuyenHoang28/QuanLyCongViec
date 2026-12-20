from fastapi import APIRouter, Query, Response, status

from app.core.deps import CurrentUser, DbSession
from app.schemas.notification import NotificationList, NotificationOut
from app.services import notifications as notification_service

router = APIRouter()


@router.get("", response_model=NotificationList)
def list_notifications(
    db: DbSession,
    user: CurrentUser,
    unread_only: bool = False,
    limit: int = Query(50, ge=1, le=100),
):
    items, unread = notification_service.list_notifications(
        db, user, unread_only=unread_only, limit=limit
    )
    return {"items": items, "unread_count": unread}


@router.post("/read-all", status_code=status.HTTP_204_NO_CONTENT)
def mark_all_read(db: DbSession, user: CurrentUser) -> Response:
    notification_service.mark_all_read(db, user)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{notification_id}/read", response_model=NotificationOut)
def mark_read(notification_id: int, db: DbSession, user: CurrentUser):
    return notification_service.mark_read(db, user, notification_id)
