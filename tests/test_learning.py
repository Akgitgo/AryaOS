import sys
from pathlib import Path
import pytest
from fastapi.testclient import TestClient

api_path = Path(__file__).resolve().parent.parent / "apps" / "api"
sys.path.insert(0, str(api_path))

from main import app
from database import init_db

init_db()

client = TestClient(app)


def test_learning_agent_full_flow():
    # 1. Create a Learning Goal
    goal_payload = {
        "title": "Learn System Design",
        "description": "Master distributed systems architecture",
        "category": "Engineering",
        "target_hours": 10.0,
        "status": "active"
    }
    res_goal = client.post("/api/learning/goals", json=goal_payload)
    assert res_goal.status_code == 201
    goal = res_goal.json()
    goal_id = goal["id"]
    assert goal["title"] == "Learn System Design"
    assert goal["logged_hours"] == 0.0

    # 2. Add a Resource to the Goal
    resource_payload = {
        "goal_id": goal_id,
        "title": "Designing Data-Intensive Applications",
        "url": "https://example.com/ddia",
        "resource_type": "book",
        "status": "in_progress"
    }
    res_resource = client.post("/api/learning/resources", json=resource_payload)
    assert res_resource.status_code == 201
    resource = res_resource.json()
    resource_id = resource["id"]
    assert resource["title"] == "Designing Data-Intensive Applications"

    # 3. Log a 90-minute study session
    session_payload = {
        "goal_id": goal_id,
        "resource_id": resource_id,
        "duration_minutes": 90,
        "notes": "Read chapters 1 and 2 on reliability and scalability",
        "session_date": "2026-08-15"
    }
    res_session = client.post("/api/learning/sessions", json=session_payload)
    assert res_session.status_code == 201
    session = res_session.json()
    assert session["duration_minutes"] == 90

    # 4. Verify updated goal progress (logged hours = 1.5)
    res_updated_goal = client.get(f"/api/learning/goals/{goal_id}")
    assert res_updated_goal.status_code == 200
    updated_goal = res_updated_goal.json()
    assert updated_goal["logged_hours"] == 1.5
    assert len(updated_goal["resources"]) == 1
    assert len(updated_goal["sessions"]) == 1

    # 5. Request AI Recommendation for 30 minutes
    rec_payload = {"available_minutes": 30}
    res_rec = client.post("/api/learning/recommendation", json=rec_payload)
    assert res_rec.status_code == 200
    rec = res_rec.json()
    assert rec["goal_id"] == goal_id
    assert "System Design" in rec["goal_title"]
    assert rec["suggested_duration_minutes"] == 30

    # 6. Delete goal (cascade check)
    res_delete = client.delete(f"/api/learning/goals/{goal_id}")
    assert res_delete.status_code == 204

    # 7. Verify goal is gone
    res_verify = client.get(f"/api/learning/goals/{goal_id}")
    assert res_verify.status_code == 404
