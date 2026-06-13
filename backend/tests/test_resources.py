from conftest import BASE, assert_ok, assert_404


class TestResources:
    """项目、流水线、构建、环境、通知"""

    def test_list_projects(self, client, auth_headers):
        r = client.get(f"{BASE}/projects", params={
            "page": 1, "pageSize": 10
        }, headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]
        assert "total" in body["data"]

    def test_get_project_not_found(self, client, auth_headers):
        r = client.get(f"{BASE}/projects/99999", headers=auth_headers)
        assert_404(r)

    def test_list_projects_unauthorized(self, client):
        r = client.get(f"{BASE}/projects")
        assert r.status_code == 401

    def test_list_pipelines(self, client, auth_headers):
        r = client.get(f"{BASE}/pipelines", params={
            "page": 1, "pageSize": 10
        }, headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]

    def test_get_pipeline_not_found(self, client, auth_headers):
        r = client.get(f"{BASE}/pipelines/99999", headers=auth_headers)
        assert_404(r)

    def test_list_builds(self, client, auth_headers):
        r = client.get(f"{BASE}/builds", params={
            "page": 1, "pageSize": 10
        }, headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]
        assert "total" in body["data"]

    def test_list_builds_filter(self, client, auth_headers):
        r = client.get(f"{BASE}/builds", params={
            "page": 1, "pageSize": 10, "status": "success"
        }, headers=auth_headers)
        assert_ok(r)

    def test_get_build_not_found(self, client, auth_headers):
        r = client.get(f"{BASE}/builds/99999", headers=auth_headers)
        assert_404(r)

    def test_list_environments(self, client, auth_headers):
        r = client.get(f"{BASE}/environments", params={
            "page": 1, "pageSize": 10
        }, headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]

    def test_get_notifications(self, client, auth_headers):
        r = client.get(f"{BASE}/notifications", headers=auth_headers)
        body = assert_ok(r)
        assert "list" in body["data"]

    def test_mark_notification_read_not_found(self, client, auth_headers):
        r = client.put(f"{BASE}/notifications/99999/read", headers=auth_headers)
        assert_404(r)

    def test_mark_all_notifications_read(self, client, auth_headers):
        r = client.put(f"{BASE}/notifications/read-all", headers=auth_headers)
        assert_ok(r)
