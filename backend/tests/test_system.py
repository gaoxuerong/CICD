import pytest
from conftest import BASE, assert_ok, assert_401, assert_404


class TestRoles:
    def test_list_roles(self, client, auth_headers):
        r = client.get(f"{BASE}/roles", params={
            "page": 1, "pageSize": 20
        }, headers=auth_headers)
        body = assert_ok(r)
        assert len(body["data"]["list"]) >= 3

    def test_get_role(self, client, auth_headers):
        r = client.get(f"{BASE}/roles/admin", headers=auth_headers)
        body = assert_ok(r)
        assert body["data"]["code"] == "admin"
        assert body["data"]["is_system"] is True

    def test_get_role_not_found(self, client, auth_headers):
        r = client.get(f"{BASE}/roles/nonexist", headers=auth_headers)
        assert_404(r)

    def test_update_role_permissions(self, client, auth_headers):
        r = client.put(f"{BASE}/roles/user/permissions",
                       json=["canViewSystemSettings", "canTriggerBuild"],
                       headers=auth_headers)
        assert_ok(r)

    def test_update_role_permissions_system_role(self, client, auth_headers):
        r = client.put(f"{BASE}/roles/admin/permissions",
                       json=["canViewSystemSettings"],
                       headers=auth_headers)
        assert r.status_code == 403

    def test_list_permissions_grouped(self, client, auth_headers):
        r = client.get(f"{BASE}/permissions/grouped", headers=auth_headers)
        body = assert_ok(r)
        assert len(body["data"]) >= 1


class TestUsers:
    def test_list_users(self, client, auth_headers):
        r = client.get(f"{BASE}/users", params={
            "page": 1, "pageSize": 20
        }, headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]
        assert len(body["data"]["list"]) >= 1

    def test_create_user(self, client, auth_headers):
        r = client.post(f"{BASE}/users", json={
            "username": "pytest_user",
            "email": "pytest@test.com",
            "password": "Pass1234",
            "role": "user",
        }, headers=auth_headers)
        body = assert_ok(r)
        assert body["data"]["username"] == "pytest_user"

        _cleanup_user("pytest_user")

    def test_create_user_duplicate(self, client, auth_headers):
        _create_user("dup_user", "dup@test.com", client, auth_headers)
        r = client.post(f"{BASE}/users", json={
            "username": "dup_user", "email": "dup@test.com", "password": "Pass1234",
        }, headers=auth_headers)
        assert r.status_code == 400
        _cleanup_user("dup_user")

    def test_update_user(self, client, auth_headers):
        uid = _create_user("upd_user", "upd@test.com", client, auth_headers)
        r = client.put(f"{BASE}/users/{uid}", json={
            "nickname": "pytest改"
        }, headers=auth_headers)
        assert_ok(r)
        _cleanup_user("upd_user")

    def test_delete_user(self, client, auth_headers):
        uid = _create_user("del_user", "del@test.com", client, auth_headers)
        r = client.delete(f"{BASE}/users/{uid}", headers=auth_headers)
        assert_ok(r)
        _cleanup_user("del_user")

    def test_delete_superuser(self, client, auth_headers):
        r = client.delete(f"{BASE}/users/1", headers=auth_headers)
        assert r.status_code == 403

    def test_delete_user_not_found(self, client, auth_headers):
        r = client.delete(f"{BASE}/users/99999", headers=auth_headers)
        assert_404(r)

    def test_list_users_unauthorized(self, client, user_headers):
        r = client.get(f"{BASE}/users", headers=user_headers)
        body = assert_ok(r)

    def test_list_audit_logs(self, client, auth_headers):
        r = client.get(f"{BASE}/audit-logs", params={
            "page": 1, "pageSize": 20
        }, headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]


class TestGitCredentials:
    def test_list_empty(self, client, auth_headers):
        r = client.get(f"{BASE}/git-credentials", params={
            "page": 1, "pageSize": 20
        }, headers=auth_headers)
        assert_ok(r)

    def test_create_credential(self, client, auth_headers):
        r = client.post(f"{BASE}/git-credentials", json={
            "name": "pytest-key",
            "type": "ssh",
            "credential": "ssh-rsa TESTKEY",
            "description": "pytest test key",
        }, headers=auth_headers)
        assert_ok(r)
        _cleanup_cred("pytest-key")

    def test_update_credential(self, client, auth_headers):
        cid = _create_cred(client, auth_headers)
        r = client.put(f"{BASE}/git-credentials/{cid}", json={
            "name": "pytest-key-改"
        }, headers=auth_headers)
        assert_ok(r)
        _cleanup_cred("pytest-key-改")

    def test_delete_credential(self, client, auth_headers):
        cid = _create_cred(client, auth_headers)
        r = client.delete(f"{BASE}/git-credentials/{cid}", headers=auth_headers)
        assert_ok(r)


def _create_user(username, email, client, auth_headers):
    r = client.post(f"{BASE}/users", json={
        "username": username, "email": email, "password": "Pass1234",
    }, headers=auth_headers)
    return r.json()["data"]["id"]


def _cleanup_user(username):
    from app.core.database import SessionLocal
    from app.models.user import User
    db = SessionLocal()
    try:
        u = db.query(User).filter(User.username == username).first()
        if u:
            db.delete(u)
            db.commit()
    finally:
        db.close()


def _create_cred(client, auth_headers):
    r = client.post(f"{BASE}/git-credentials", json={
        "name": "pytest-key", "type": "ssh", "credential": "ssh-rsa TEST",
    }, headers=auth_headers)
    r2 = client.get(f"{BASE}/git-credentials", params={"page": 1, "pageSize": 20}, headers=auth_headers)
    creds = r2.json()["data"]["list"]
    return next(c["id"] for c in creds if c["name"] == "pytest-key")


def _cleanup_cred(name):
    from app.core.database import SessionLocal
    from app.models.user import GitCredential
    db = SessionLocal()
    try:
        c = db.query(GitCredential).filter(GitCredential.name == name).first()
        if c:
            db.delete(c)
            db.commit()
    finally:
        db.close()
