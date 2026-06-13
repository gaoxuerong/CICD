import pytest
from fastapi.testclient import TestClient
from app.main import app

BASE = "/api"
ADMIN = {"username": "admin", "password": "admin123"}
USER = {"username": "user", "password": "user123"}


@pytest.fixture(scope="session")
def client():
    return TestClient(app)


@pytest.fixture(scope="session")
def admin_token(client):
    r = client.post(f"{BASE}/auth/login", json=ADMIN)
    assert r.status_code == 200
    return r.json()["data"]["token"]


@pytest.fixture(scope="session")
def user_token(client):
    r = client.post(f"{BASE}/auth/login", json=USER)
    assert r.status_code == 200
    return r.json()["data"]["token"]


@pytest.fixture(scope="session")
def auth_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture(scope="session")
def user_headers(user_token):
    return {"Authorization": f"Bearer {user_token}"}


def assert_ok(res, code=0):
    assert res.status_code in (200, 201), f"status={res.status_code}, body={res.text}"
    body = res.json()
    if "code" in body:
        assert body["code"] == code, f"body={body}"
    return body


def assert_404(res):
    assert res.status_code == 404


def assert_401(res):
    assert res.status_code == 401
