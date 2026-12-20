from datetime import UTC, datetime, timedelta


def _create(actor, pid, **body):
    body.setdefault("title", "Việc")
    res = actor.post(f"/api/projects/{pid}/tasks", body)
    assert res.status_code == 201, res.text
    return res.json()


def _list(actor, qs=""):
    res = actor.get(f"/api/notifications{qs}")
    assert res.status_code == 200, res.text
    return res.json()


def _in(hours):
    return (datetime.now(UTC) + timedelta(hours=hours)).isoformat()


def test_assigning_notifies_only_the_assignee(alice, bob, project):
    task = _create(alice, project["id"], assignee_id=bob.id)
    got = _list(bob)
    assert got["unread_count"] == 1
    item = got["items"][0]
    assert item["type"] == "task_assigned"
    assert (item["task_id"], item["project_id"]) == (task["id"], project["id"])
    assert _list(alice)["items"] == []


def test_reassign_notifies_once_and_self_assign_does_not(alice, bob, project):
    task = _create(alice, project["id"], assignee_id=alice.id)
    assert _list(alice)["items"] == []
    alice.patch(f"/api/tasks/{task['id']}", {"assignee_id": bob.id})
    alice.patch(f"/api/tasks/{task['id']}", {"assignee_id": bob.id, "title": "đổi"})
    assert len(_list(bob)["items"]) == 1


def test_deadline_reminders_created_once(alice, bob, project):
    pid = project["id"]
    _create(bob, pid, title="trễ", assignee_id=bob.id, due_date=_in(-2))
    _create(bob, pid, title="gấp", assignee_id=bob.id, due_date=_in(5))
    _create(bob, pid, title="xa", assignee_id=bob.id, due_date=_in(100))
    _create(bob, pid, title="xong", assignee_id=bob.id, due_date=_in(-2), status="done")
    types = sorted(i["type"] for i in _list(bob)["items"])
    assert types == ["task_due_soon", "task_overdue"]
    assert len(_list(bob)["items"]) == 2


def test_mark_read_and_read_all(alice, bob, project):
    _create(alice, project["id"], assignee_id=bob.id)
    _create(alice, project["id"], assignee_id=bob.id)
    first = _list(bob)["items"][0]
    res = bob.post(f"/api/notifications/{first['id']}/read")
    assert res.status_code == 200 and res.json()["read_at"] is not None
    assert _list(bob)["unread_count"] == 1
    assert len(_list(bob, "?unread_only=true")["items"]) == 1
    assert bob.post("/api/notifications/read-all").status_code == 204
    assert _list(bob)["unread_count"] == 0


def test_cannot_read_others_notification(alice, bob, eve, project):
    _create(alice, project["id"], assignee_id=bob.id)
    nid = _list(bob)["items"][0]["id"]
    assert eve.post(f"/api/notifications/{nid}/read").status_code == 404
    assert alice.post(f"/api/notifications/{nid}/read").status_code == 404
    assert eve.client.get("/api/notifications").status_code == 401


def test_removed_member_no_longer_sees_notifications(alice, bob, project):
    _create(alice, project["id"], assignee_id=bob.id)
    alice.delete(f"/api/projects/{project['id']}/members/{bob.id}")
    assert _list(bob) == {"items": [], "unread_count": 0}


def test_deleting_task_removes_notifications(alice, bob, project):
    task = _create(alice, project["id"], assignee_id=bob.id)
    assert alice.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert _list(bob)["items"] == []
