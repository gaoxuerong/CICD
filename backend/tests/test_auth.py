import pytest
from conftest import BASE, assert_ok, assert_401


class TestAuth:
    def test_login_success(self, client):
        r = client.post(f"{BASE}/auth/login", json={
            "username": "admin", "password": "admin123"
        })
        body = assert_ok(r)
        assert "token" in body["data"]
        assert "refreshToken" in body["data"]
        assert "userInfo" in body["data"]
        assert body["data"]["userInfo"]["username"] == "admin"

    def test_login_wrong_password(self, client):
        r = client.post(f"{BASE}/auth/login", json={
            "username": "admin", "password": "wrong"
        })
        assert_401(r)

    def test_login_wrong_user(self, client):
        r = client.post(f"{BASE}/auth/login", json={
            "username": "nonexist", "password": "xxx"
        })
        assert_401(r)

    def test_login_empty_body(self, client):
        r = client.post(f"{BASE}/auth/login", json={})
        assert r.status_code == 422

    def test_register(self, client):
        r = client.post(f"{BASE}/auth/register", json={
            "username": "tmp_test_user",
            "email": "tmp_test@test.com",
            "password": "Test123456",
        })
        body = assert_ok(r)
        assert body["data"]["username"] == "tmp_test_user"
        assert body["data"]["status"] == "active"

        # cleanup
        from app.core.database import SessionLocal
        from app.models.user import User
        db = SessionLocal()
        try:
            u = db.query(User).filter(User.username == "tmp_test_user").first()
            if u:
                db.delete(u)
                db.commit()
        finally:
            db.close()

    def test_register_duplicate(self, client):
        client.post(f"{BASE}/auth/register", json={
            "username": "dup_test_user", "email": "dup@test.com", "password": "Test123456",
        })
        r = client.post(f"{BASE}/auth/register", json={
            "username": "dup_test_user", "email": "dup@test.com", "password": "Test123456",
        })
        assert r.status_code == 400

        from app.core.database import SessionLocal
        from app.models.user import User
        db = SessionLocal()
        try:
            u = db.query(User).filter(User.username == "dup_test_user").first()
            if u:
                db.delete(u)
                db.commit()
        finally:
            db.close()

    def test_refresh_token(self, client):
        r = client.post(f"{BASE}/auth/login", json={
            "username": "admin", "password": "admin123"
        })
        refresh_token = r.json()["data"]["refreshToken"]
        r2 = client.post(f"{BASE}/auth/refresh", json={
            "refreshToken": refresh_token
        })
        body = assert_ok(r2)
        assert "token" in body["data"]

    def test_refresh_invalid(self, client):
        r = client.post(f"{BASE}/auth/refresh", json={
            "refreshToken": "invalid_token"
        })
        assert r.status_code == 401

    def test_get_profile(self, client, auth_headers):
        r = client.get(f"{BASE}/auth/profile", headers=auth_headers)
        body = assert_ok(r)
        assert body["data"]["username"] == "admin"

    def test_get_profile_unauthorized(self, client):
        r = client.get(f"{BASE}/auth/profile")
        assert_401(r)

    def test_update_profile(self, client, auth_headers):
        r = client.put(f"{BASE}/auth/profile", json={
            "nickname": "管理员test"
        }, headers=auth_headers)
        body = assert_ok(r)
        assert body["data"]["nickname"] == "管理员test"
        # restore
        client.put(f"{BASE}/auth/profile", json={
            "nickname": "管理员"
        }, headers=auth_headers)

    def test_get_profile_as_user(self, client, user_headers):
        r = client.get(f"{BASE}/auth/profile", headers=user_headers)
        body = assert_ok(r)
        assert body["data"]["username"] == "user"

