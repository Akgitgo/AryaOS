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


def test_automation_meta_agent_full_flow():
    # 0. Clean up existing proposals for clean test idempotency
    existing_proposals = client.get("/api/automations/proposals").json()
    for p in existing_proposals:
        client.delete(f"/api/automations/proposals/{p['id']}")

    # 1. Log activity events
    res_ev1 = client.post("/api/automations/events", json={"action_type": "log_commute", "payload": {"route": "Home -> Office"}})
    res_ev2 = client.post("/api/automations/events", json={"action_type": "log_commute", "payload": {"route": "Home -> Office"}})
    assert res_ev1.status_code == 201
    assert res_ev2.status_code == 201

    # 2. Run Meta-Agent Pattern Detector Scan
    res_scan = client.post("/api/automations/scan-patterns")
    assert res_scan.status_code == 200
    proposals = res_scan.json()
    assert len(proposals) > 0

    commute_proposal = next(p for p in proposals if "Commute" in p["title"])
    prop_id = commute_proposal["id"]
    assert commute_proposal["status"] == "proposed"
    assert commute_proposal["estimated_time_saved_mins_per_week"] > 0

    # 3. Security Check: Try executing unapproved proposal (MUST fail HTTP 403)
    res_unapproved_exec = client.post(f"/api/automations/proposals/{prop_id}/execute")
    assert res_unapproved_exec.status_code == 403

    # 4. Human Approval Flow: Approve proposal
    res_approve = client.post(f"/api/automations/proposals/{prop_id}/approve")
    assert res_approve.status_code == 200
    assert res_approve.json()["status"] == "approved"

    # 5. Execute Approved Proposal
    res_exec = client.post(f"/api/automations/proposals/{prop_id}/execute")
    assert res_exec.status_code == 200
    audit = res_exec.json()
    assert audit["status"] == "success"
    assert "Verification PASSED" in audit["verification_result"]

    # 6. Check Automations Summary & Audit Logs
    res_summary = client.get("/api/automations/summary")
    assert res_summary.status_code == 200
    summary = res_summary.json()
    assert summary["approved_count"] >= 1
    assert summary["total_executions"] >= 1

    res_audit = client.get("/api/automations/audit-logs")
    assert res_audit.status_code == 200
    audit_ids = [a["id"] for a in res_audit.json()]
    assert audit["id"] in audit_ids

    # 7. Clean up test proposal
    client.delete(f"/api/automations/proposals/{prop_id}")
