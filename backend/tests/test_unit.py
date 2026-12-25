"""Unit tests for security, project permissions, dashboard and CSV helpers."""

from datetime import UTC, datetime, timedelta
from unittest.mock import Mock

import jwt
import pytest
from fastapi import HTTPException

from app.core.config import settings
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.models import ProjectMember, Task, User
from app.models.enums import ProjectRole, TaskStatus
from app.schemas.dashboard import TaskOutcome
from app.services.dashboard import classify_task, summarize
from app.services.permissions import require_member, require_owner
from app.services.reports import _excel_safe

NOW = datetime(2026, 12, 20, 12, tzinfo=UTC)
DUE = NOW - timedelta(days=1)


@pytest.fixture
def password_hash():
    return hash_password("UnitTest@123")


def test_unit_password_matches(password_hash):
    assert password_hash != "UnitTest@123"
    assert verify_password("UnitTest@123", password_hash) is True


def test_unit_wrong_password_rejected(password_hash):
    assert verify_password("WrongPassword", password_hash) is False


def test_unit_missing_password_hash_rejected():
    assert verify_password("dummy-password-for-timing", None) is False


def test_unit_jwt_roundtrip():
    token = create_access_token(42)
    assert decode_access_token(token) == 42


def test_unit_expired_jwt_rejected():
    token = jwt.encode(
        {"sub": "42", "exp": datetime.now(UTC) - timedelta(minutes=1)},
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )
    assert decode_access_token(token) is None


def test_unit_bad_signature_rejected():
    other_secret = settings.jwt_secret + "-wrong-signing-key"
    token = jwt.encode(
        {"sub": "42", "exp": datetime.now(UTC) + timedelta(minutes=5)},
        other_secret,
        algorithm=settings.jwt_algorithm,
    )
    assert decode_access_token(token) is None


@pytest.mark.parametrize(
    ("status", "due_date", "completed_at", "expected"),
    [
        (TaskStatus.done, DUE, DUE - timedelta(hours=1), TaskOutcome.early),
        (TaskStatus.done, DUE, DUE, TaskOutcome.on_time),
        (TaskStatus.done, DUE, DUE + timedelta(hours=1), TaskOutcome.late),
        (TaskStatus.done, None, DUE, TaskOutcome.missing_dates),
        (TaskStatus.doing, DUE, None, TaskOutcome.overdue),
        (TaskStatus.todo, NOW + timedelta(days=1), None, TaskOutcome.not_due),
    ],
    ids=["early", "on_time", "late", "missing_dates", "overdue", "not_due"],
)
def test_unit_classify_task(status, due_date, completed_at, expected):
    task = Task(status=status, due_date=due_date, completed_at=completed_at)
    assert classify_task(task, NOW) == expected


def test_unit_kpi_counts_and_rate():
    classified = [
        (Task(status=TaskStatus.done), TaskOutcome.early),
        (Task(status=TaskStatus.done), TaskOutcome.on_time),
        (Task(status=TaskStatus.done), TaskOutcome.late),
        (Task(status=TaskStatus.done), TaskOutcome.missing_dates),
        (Task(status=TaskStatus.doing), TaskOutcome.overdue),
        (Task(status=TaskStatus.todo), TaskOutcome.not_due),
    ]
    result = summarize(classified)
    assert result.total == 6
    assert (result.by_status.todo, result.by_status.doing, result.by_status.done) == (1, 1, 4)
    assert (result.early, result.on_time, result.late) == (1, 2, 1)
    assert result.on_time_eligible == 3
    assert result.on_time_rate == pytest.approx(2 / 3)
    assert (result.overdue, result.missing_dates, result.not_due) == (1, 1, 1)


def test_unit_kpi_empty_has_no_rate():
    result = summarize([])
    assert result.total == 0
    assert result.on_time_eligible == 0
    assert result.on_time_rate is None


def test_unit_owner_permission_allowed():
    db = Mock()
    membership = ProjectMember(project_id=7, user_id=3, role=ProjectRole.owner.value)
    db.get.return_value = membership
    assert require_owner(db, 7, User(id=3)) is membership
    db.get.assert_called_once_with(ProjectMember, (7, 3))


def test_unit_member_cannot_act_as_owner():
    db = Mock()
    db.get.return_value = ProjectMember(project_id=7, user_id=3, role=ProjectRole.member.value)
    with pytest.raises(HTTPException) as exc:
        require_owner(db, 7, User(id=3))
    assert exc.value.status_code == 403


def test_unit_outsider_cannot_access_project():
    db = Mock()
    db.get.return_value = None
    with pytest.raises(HTTPException) as exc:
        require_member(db, 7, User(id=3))
    assert exc.value.status_code == 404


def test_unit_csv_formula_escaped():
    assert _excel_safe("=1+1") == "'=1+1"
    assert _excel_safe("+1") == "'+1"
    assert _excel_safe("-1") == "'-1"
    assert _excel_safe("@SUM(A1)") == "'@SUM(A1)"


def test_unit_csv_normal_text_preserved():
    assert _excel_safe("Báo cáo công việc") == "Báo cáo công việc"
