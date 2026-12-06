import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

api_path = Path(__file__).resolve().parent.parent / "apps" / "api"
sys.path.insert(0, str(api_path))

from main import app
from database import init_db

# Ensure database tables are created before running tests
init_db()

client = TestClient(app)


def test_tasks_crud_flow():
    # 1. Create a task
    create_payload = {
        "title": "Test Task 1",
        "description": "Integration test task",
        "priority": "high",
        "status": "pending",
        "project": "testing"
    }
    res_create = client.post("/api/tasks", json=create_payload)
    assert res_create.status_code == 201
    task = res_create.json()
    task_id = task["id"]
    assert task["title"] == "Test Task 1"
    assert task["priority"] == "high"

    # 2. Get task by ID
    res_get = client.get(f"/api/tasks/{task_id}")
    assert res_get.status_code == 200
    assert res_get.json()["id"] == task_id

    # 3. Update task
    res_update = client.put(f"/api/tasks/{task_id}", json={"title": "Updated Task Title"})
    assert res_update.status_code == 200
    assert res_update.json()["title"] == "Updated Task Title"

    # 4. Complete task
    res_complete = client.patch(f"/api/tasks/{task_id}/complete")
    assert res_complete.status_code == 200
    assert res_complete.json()["status"] == "completed"

    # 5. List tasks with filter
    res_list = client.get("/api/tasks?status_filter=completed")
    assert res_list.status_code == 200
    task_ids = [t["id"] for t in res_list.json()]
    assert task_id in task_ids

    # 6. Delete task
    res_delete = client.delete(f"/api/tasks/{task_id}")
    assert res_delete.status_code == 204

    # 7. Verify deleted
    res_verify = client.get(f"/api/tasks/{task_id}")
    assert res_verify.status_code == 404
