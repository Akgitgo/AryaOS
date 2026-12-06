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


def test_memory_crud_and_search_flow():
    # 1. Create Memory Item
    mem_payload = {
        "type": "fact",
        "content": "User prefers dark mode and local LLM execution",
        "source": "user_preferences",
        "confidence": 0.95
    }
    res_create = client.post("/api/memory", json=mem_payload)
    assert res_create.status_code == 201
    mem = res_create.json()
    mem_id = mem["id"]
    assert mem["type"] == "fact"

    # 2. Search Memory
    res_search = client.get("/api/memory?q=dark%20mode")
    assert res_search.status_code == 200
    results = res_search.json()
    assert len(results) >= 1
    assert any(m["id"] == mem_id for m in results)

    # 3. Filter by type
    res_type = client.get("/api/memory?type_filter=fact")
    assert res_type.status_code == 200
    assert any(m["id"] == mem_id for m in res_type.json())

    # 4. Delete Memory
    res_delete = client.delete(f"/api/memory/{mem_id}")
    assert res_delete.status_code == 204

    # 5. Verify deleted
    res_verify = client.get(f"/api/memory/{mem_id}")
    assert res_verify.status_code == 404
