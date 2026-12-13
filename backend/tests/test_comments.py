def _task(actor, pid):
    return actor.post(f"/api/projects/{pid}/tasks", {"title": "t"}).json()


def test_comment_flow(alice, bob, project):
    task = _task(alice, project["id"])
    tid = task["id"]
    c = bob.post(f"/api/tasks/{tid}/comments", {"content": "  Ok nhé  "})
    assert c.status_code == 201
    assert c.json()["content"] == "Ok nhé"
    assert c.json()["author"]["id"] == bob.id
    alice.post(f"/api/tasks/{tid}/comments", {"content": "Cảm ơn"})
    listed = alice.get(f"/api/tasks/{tid}/comments").json()
    assert [x["content"] for x in listed] == ["Ok nhé", "Cảm ơn"]


def test_comment_validation(alice, project):
    task = _task(alice, project["id"])
    assert alice.post(f"/api/tasks/{task['id']}/comments", {"content": "  "}).status_code == 422


def test_outsider_cannot_touch_comments(alice, eve, project):
    task = _task(alice, project["id"])
    tid = task["id"]
    cid = alice.post(f"/api/tasks/{tid}/comments", {"content": "bí mật"}).json()["id"]
    assert eve.get(f"/api/tasks/{tid}/comments").status_code == 404
    assert eve.post(f"/api/tasks/{tid}/comments", {"content": "x"}).status_code == 404
    assert eve.patch(f"/api/comments/{cid}", {"content": "x"}).status_code == 404
    assert eve.delete(f"/api/comments/{cid}").status_code == 404


def test_only_author_edits_comment(alice, bob, project):
    task = _task(alice, project["id"])
    cid = bob.post(f"/api/tasks/{task['id']}/comments", {"content": "gốc"}).json()["id"]
    assert alice.patch(f"/api/comments/{cid}", {"content": "sửa hộ"}).status_code == 403
    res = bob.patch(f"/api/comments/{cid}", {"content": "đã sửa"})
    assert res.status_code == 200
    assert res.json()["content"] == "đã sửa"


def test_delete_comment_author_or_owner_only(alice, bob, make_user, project):
    pid = project["id"]
    carol = make_user("carol")
    alice.post(f"/api/projects/{pid}/members", {"email": carol.email})
    tid = _task(alice, pid)["id"]
    by_bob = bob.post(f"/api/tasks/{tid}/comments", {"content": "1"}).json()["id"]
    by_bob2 = bob.post(f"/api/tasks/{tid}/comments", {"content": "2"}).json()["id"]
    assert carol.delete(f"/api/comments/{by_bob}").status_code == 403  # member khác
    assert bob.delete(f"/api/comments/{by_bob}").status_code == 204  # tác giả
    assert alice.delete(f"/api/comments/{by_bob2}").status_code == 204  # owner
    assert alice.get(f"/api/tasks/{tid}/comments").json() == []
