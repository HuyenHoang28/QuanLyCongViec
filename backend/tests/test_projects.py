def test_create_and_list_only_my_projects(alice, bob, eve, project):
    ids_alice = [p["id"] for p in alice.get("/api/projects").json()]
    ids_bob = [p["id"] for p in bob.get("/api/projects").json()]
    assert ids_alice == ids_bob == [project["id"]]
    assert eve.get("/api/projects").json() == []
    assert alice.get(f"/api/projects/{project['id']}").json()["my_role"] == "owner"
    assert bob.get(f"/api/projects/{project['id']}").json()["my_role"] == "member"


def test_outsider_gets_404_everywhere(eve, project):
    pid = project["id"]
    assert eve.get(f"/api/projects/{pid}").status_code == 404
    assert eve.patch(f"/api/projects/{pid}", {"name": "hack"}).status_code == 404
    assert eve.delete(f"/api/projects/{pid}").status_code == 404
    assert eve.get(f"/api/projects/{pid}/members").status_code == 404
    assert eve.post(f"/api/projects/{pid}/members", {"email": eve.email}).status_code == 404
    assert eve.get(f"/api/projects/{pid}/tasks").status_code == 404
    assert eve.post(f"/api/projects/{pid}/tasks", {"title": "x"}).status_code == 404


def test_member_cannot_modify_or_delete_project(bob, project):
    pid = project["id"]
    assert bob.patch(f"/api/projects/{pid}", {"name": "đổi tên"}).status_code == 403
    assert bob.delete(f"/api/projects/{pid}").status_code == 403


def test_owner_updates_and_deletes_project(alice, project):
    pid = project["id"]
    res = alice.patch(f"/api/projects/{pid}", {"name": "Tên mới"})
    assert res.status_code == 200
    assert res.json()["name"] == "Tên mới"
    assert res.json()["description"] == "mô tả"  # không gửi thì giữ nguyên
    assert alice.delete(f"/api/projects/{pid}").status_code == 204
    assert alice.get(f"/api/projects/{pid}").status_code == 404


def test_project_name_required(alice):
    assert alice.post("/api/projects", {"name": "   "}).status_code == 422


def test_add_member_rules(alice, bob, eve, project):
    pid = project["id"]
    assert alice.post(f"/api/projects/{pid}/members", {"email": bob.email}).status_code == 409
    assert alice.post(f"/api/projects/{pid}/members", {"email": "no@one.com"}).status_code == 404
    # member không được thêm người
    assert bob.post(f"/api/projects/{pid}/members", {"email": eve.email}).status_code == 403
    res = alice.post(f"/api/projects/{pid}/members", {"email": eve.email})
    assert res.status_code == 201
    assert eve.get(f"/api/projects/{pid}").status_code == 200


def test_list_members(alice, bob, project):
    res = bob.get(f"/api/projects/{project['id']}/members")
    assert res.status_code == 200
    roles = {m["user"]["email"]: m["role"] for m in res.json()}
    assert roles == {alice.email: "owner", bob.email: "member"}


def test_remove_member_and_self_leave(alice, bob, eve, project):
    pid = project["id"]
    alice.post(f"/api/projects/{pid}/members", {"email": eve.email})
    # member không xoá được người khác
    assert bob.delete(f"/api/projects/{pid}/members/{eve.id}").status_code == 403
    # owner xoá được
    assert alice.delete(f"/api/projects/{pid}/members/{eve.id}").status_code == 204
    assert eve.get(f"/api/projects/{pid}").status_code == 404
    # member tự rời
    assert bob.delete(f"/api/projects/{pid}/members/{bob.id}").status_code == 204
    assert bob.get(f"/api/projects/{pid}").status_code == 404


def test_cannot_remove_or_demote_last_owner(alice, bob, project):
    pid = project["id"]
    assert alice.delete(f"/api/projects/{pid}/members/{alice.id}").status_code == 400
    assert alice.patch(f"/api/projects/{pid}/members/{alice.id}", {"role": "member"}).status_code == 400
    # nâng bob lên owner thì alice mới rời được
    assert alice.patch(f"/api/projects/{pid}/members/{bob.id}", {"role": "owner"}).status_code == 200
    assert alice.delete(f"/api/projects/{pid}/members/{alice.id}").status_code == 204


def test_removing_member_unassigns_their_tasks(alice, bob, project):
    pid = project["id"]
    task = alice.post(f"/api/projects/{pid}/tasks", {"title": "t", "assignee_id": bob.id}).json()
    alice.delete(f"/api/projects/{pid}/members/{bob.id}")
    assert alice.get(f"/api/tasks/{task['id']}").json()["assignee"] is None
