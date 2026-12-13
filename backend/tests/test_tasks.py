def _create(actor, pid, **body):
    body.setdefault("title", "Việc")
    res = actor.post(f"/api/projects/{pid}/tasks", body)
    assert res.status_code == 201, res.text
    return res.json()


def test_create_task_defaults(alice, project):
    task = _create(alice, project["id"], title="  Viết báo cáo  ")
    assert task["title"] == "Viết báo cáo"
    assert task["status"] == "todo"
    assert task["priority"] == "medium"
    assert task["assignee"] is None
    assert task["completed_at"] is None


def test_task_validation(alice, project):
    pid = project["id"]
    assert alice.post(f"/api/projects/{pid}/tasks", {"title": ""}).status_code == 422
    assert alice.post(f"/api/projects/{pid}/tasks", {"title": "x", "status": "bad"}).status_code == 422
    assert alice.post(f"/api/projects/{pid}/tasks", {"title": "x" * 201}).status_code == 422


def test_assignee_must_be_project_member(alice, eve, project):
    pid = project["id"]
    res = alice.post(f"/api/projects/{pid}/tasks", {"title": "x", "assignee_id": eve.id})
    assert res.status_code == 400
    task = _create(alice, pid)
    assert alice.patch(f"/api/tasks/{task['id']}", {"assignee_id": eve.id}).status_code == 400


def test_member_can_create_update_task(bob, project):
    task = _create(bob, project["id"], title="của bob")
    res = bob.patch(f"/api/tasks/{task['id']}", {"title": "đổi", "priority": "high"})
    assert res.status_code == 200
    assert res.json()["title"] == "đổi"
    assert res.json()["priority"] == "high"


def test_completed_at_follows_status(alice, project):
    task = _create(alice, project["id"])
    tid = task["id"]
    done = alice.patch(f"/api/tasks/{tid}", {"status": "done"}).json()
    assert done["completed_at"] is not None
    reopened = alice.patch(f"/api/tasks/{tid}", {"status": "doing"}).json()
    assert reopened["completed_at"] is None
    created_done = _create(alice, project["id"], status="done")
    assert created_done["completed_at"] is not None


def test_patch_only_changes_sent_fields_and_can_clear(alice, bob, project):
    task = _create(alice, project["id"], assignee_id=bob.id, due_date="2030-01-01T00:00:00Z")
    tid = task["id"]
    res = alice.patch(f"/api/tasks/{tid}", {"title": "mới"}).json()
    assert res["assignee"]["id"] == bob.id
    assert res["due_date"] is not None
    cleared = alice.patch(f"/api/tasks/{tid}", {"assignee_id": None, "due_date": None}).json()
    assert cleared["assignee"] is None
    assert cleared["due_date"] is None


def test_required_fields_cannot_be_null(alice, project):
    task = _create(alice, project["id"])
    assert alice.patch(f"/api/tasks/{task['id']}", {"title": None}).status_code == 422
    assert alice.patch(f"/api/tasks/{task['id']}", {"status": None}).status_code == 422


def test_list_filters(alice, bob, project):
    pid = project["id"]
    _create(alice, pid, title="Viết API", status="todo", assignee_id=alice.id,
            due_date="2030-01-10T00:00:00Z")
    _create(alice, pid, title="Làm giao diện", status="doing", assignee_id=bob.id,
            due_date="2030-02-10T00:00:00Z")
    _create(alice, pid, title="Test", status="done")

    def titles(qs):
        res = alice.get(f"/api/projects/{pid}/tasks{qs}")
        assert res.status_code == 200
        return {t["title"] for t in res.json()}

    assert len(titles("")) == 3
    assert titles("?status=doing") == {"Làm giao diện"}
    assert titles(f"?assignee_id={alice.id}") == {"Viết API"}
    assert titles("?q=api") == {"Viết API"}
    assert titles("?due_from=2030-02-01T00:00:00Z") == {"Làm giao diện"}
    assert titles("?due_to=2030-01-31T00:00:00Z") == {"Viết API"}
    assert alice.get(f"/api/projects/{pid}/tasks?status=bad").status_code == 422


def test_tasks_are_isolated_between_projects(alice, eve, project):
    task = _create(alice, project["id"])
    other = eve.post("/api/projects", {"name": "Của eve"}).json()
    assert eve.get(f"/api/projects/{other['id']}/tasks").json() == []
    assert eve.get(f"/api/tasks/{task['id']}").status_code == 404
    assert eve.patch(f"/api/tasks/{task['id']}", {"title": "hack"}).status_code == 404
    assert eve.delete(f"/api/tasks/{task['id']}").status_code == 404


def test_delete_task_permissions(alice, bob, project):
    pid = project["id"]
    by_alice = _create(alice, pid)
    by_bob = _create(bob, pid)
    assert bob.delete(f"/api/tasks/{by_alice['id']}").status_code == 403  # member, không phải người tạo
    assert bob.delete(f"/api/tasks/{by_bob['id']}").status_code == 204  # người tạo
    assert alice.delete(f"/api/tasks/{by_alice['id']}").status_code == 204  # owner
    assert alice.get(f"/api/tasks/{by_alice['id']}").status_code == 404


def test_deleting_project_removes_tasks(alice, project):
    task = _create(alice, project["id"])
    alice.post(f"/api/tasks/{task['id']}/comments", {"content": "hi"})
    alice.post(f"/api/tasks/{task['id']}/checklist", {"content": "b1"})
    assert alice.delete(f"/api/projects/{project['id']}").status_code == 204
    assert alice.get(f"/api/tasks/{task['id']}").status_code == 404


def test_checklist_flow(alice, bob, eve, project):
    task = _create(alice, project["id"])
    tid = task["id"]
    a = alice.post(f"/api/tasks/{tid}/checklist", {"content": "Bước 1"}).json()
    b = bob.post(f"/api/tasks/{tid}/checklist", {"content": "Bước 2"}).json()
    assert (a["position"], b["position"]) == (0, 1)
    assert eve.post(f"/api/tasks/{tid}/checklist", {"content": "x"}).status_code == 404
    assert eve.patch(f"/api/checklist/{a['id']}", {"is_done": True}).status_code == 404
    assert eve.delete(f"/api/checklist/{a['id']}").status_code == 404

    res = bob.patch(f"/api/checklist/{a['id']}", {"is_done": True})
    assert res.json()["is_done"] is True
    detail = alice.get(f"/api/tasks/{tid}").json()
    assert [i["content"] for i in detail["checklist"]] == ["Bước 1", "Bước 2"]
    assert alice.delete(f"/api/checklist/{a['id']}").status_code == 204
    assert len(alice.get(f"/api/tasks/{tid}").json()["checklist"]) == 1
