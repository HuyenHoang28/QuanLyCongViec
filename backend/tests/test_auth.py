def test_register_returns_token_and_user(client):
    res = client.post(
        "/api/auth/register",
        json={"email": "A@Example.com", "full_name": "  An  ", "password": "Password123"},
    )
    assert res.status_code == 201
    body = res.json()
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == "a@example.com"
    assert body["user"]["full_name"] == "An"
    assert "password" not in str(body).lower()


def test_register_duplicate_email(client, alice):
    res = client.post(
        "/api/auth/register",
        json={"email": alice.email, "full_name": "X", "password": "Password123"},
    )
    assert res.status_code == 409


def test_register_validation(client):
    bad_pw = client.post(
        "/api/auth/register", json={"email": "a@b.com", "full_name": "A", "password": "short"}
    )
    bad_email = client.post(
        "/api/auth/register", json={"email": "nope", "full_name": "A", "password": "Password123"}
    )
    assert bad_pw.status_code == 422
    assert bad_email.status_code == 422


def test_login_ok_and_me(client, alice):
    res = client.post("/api/auth/login", json={"email": alice.email, "password": "Password123"})
    assert res.status_code == 200
    token = res.json()["access_token"]
    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["email"] == alice.email


def test_login_wrong_password_and_unknown_email(client, alice):
    wrong = client.post("/api/auth/login", json={"email": alice.email, "password": "x" * 10})
    unknown = client.post("/api/auth/login", json={"email": "no@one.com", "password": "x" * 10})
    assert wrong.status_code == 401
    assert unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_protected_routes_require_token(client):
    for path in ["/api/auth/me", "/api/projects", "/api/tasks/1", "/api/projects/1/tasks"]:
        assert client.get(path).status_code == 401, path


def test_invalid_token_rejected(client):
    res = client.get("/api/auth/me", headers={"Authorization": "Bearer abc.def.ghi"})
    assert res.status_code == 401
