from collections.abc import Generator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.session import Base, get_db
from app.main import app


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    """DB SQLite trong bộ nhớ, mỗi test một DB sạch."""
    engine = create_engine(
        "sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool
    )
    Base.metadata.create_all(engine)
    TestSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def override_get_db():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    Base.metadata.drop_all(engine)


class Actor:
    """Một người dùng đã đăng nhập, tiện gọi API."""

    def __init__(self, client: TestClient, email: str, token: str, user_id: int):
        self.client = client
        self.email = email
        self.id = user_id
        self.headers = {"Authorization": f"Bearer {token}"}

    def get(self, url, **kw):
        return self.client.get(url, headers=self.headers, **kw)

    def post(self, url, json=None, **kw):
        return self.client.post(url, json=json, headers=self.headers, **kw)

    def patch(self, url, json=None, **kw):
        return self.client.patch(url, json=json, headers=self.headers, **kw)

    def delete(self, url, **kw):
        return self.client.delete(url, headers=self.headers, **kw)


@pytest.fixture
def make_user(client: TestClient):
    def _make(name: str) -> Actor:
        email = f"{name}@example.com"
        res = client.post(
            "/api/auth/register",
            json={"email": email, "full_name": name.title(), "password": "Password123"},
        )
        assert res.status_code == 201, res.text
        body = res.json()
        return Actor(client, email, body["access_token"], body["user"]["id"])

    return _make


@pytest.fixture
def alice(make_user) -> Actor:
    return make_user("alice")


@pytest.fixture
def bob(make_user) -> Actor:
    return make_user("bob")


@pytest.fixture
def eve(make_user) -> Actor:
    """Người ngoài, không thuộc dự án nào."""
    return make_user("eve")


@pytest.fixture
def project(alice: Actor, bob: Actor) -> dict:
    """Dự án của alice (owner), bob là member."""
    res = alice.post("/api/projects", {"name": "Dự án A", "description": "mô tả"})
    assert res.status_code == 201
    proj = res.json()
    res = alice.post(f"/api/projects/{proj['id']}/members", {"email": bob.email})
    assert res.status_code == 201
    return proj
