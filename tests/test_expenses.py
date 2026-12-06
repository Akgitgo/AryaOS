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


def test_expense_agent_crud_and_anomaly_flow():
    # 1. Log routine expenses
    e1 = client.post("/api/expenses", json={
        "amount": 15.50,
        "category": "Food",
        "merchant": "Chipotle",
        "expense_date": "2026-08-10",
        "notes": "Lunch"
    }).json()

    e2 = client.post("/api/expenses", json={
        "amount": 18.00,
        "category": "Food",
        "merchant": "Starbucks",
        "expense_date": "2026-08-11",
        "notes": "Breakfast"
    }).json()

    e3 = client.post("/api/expenses", json={
        "amount": 25.00,
        "category": "Transport",
        "merchant": "Uber",
        "expense_date": "2026-08-11",
        "notes": "Commute"
    }).json()

    assert e1["amount"] == 15.50
    assert e2["category"] == "Food"

    # 2. Check summary aggregation
    res_sum = client.get("/api/expenses/summary")
    assert res_sum.status_code == 200
    summary = res_sum.json()
    assert summary["total_spent"] >= 58.50
    assert "Food" in summary["category_totals"]

    # 3. Log a high-value anomalous transaction
    anomalous = client.post("/api/expenses", json={
        "amount": 950.00,
        "category": "Food",
        "merchant": "Luxury Catering",
        "expense_date": "2026-08-12",
        "notes": "Unusual high expense"
    }).json()

    assert anomalous["is_anomaly"] is True

    # 4. Fetch anomaly diagnostics
    res_diag = client.get("/api/expenses/anomalies")
    assert res_diag.status_code == 200
    diagnostics = res_diag.json()
    flagged_ids = [d["expense_id"] for d in diagnostics]
    assert anomalous["id"] in flagged_ids

    # Check diagnostic structure
    target_diag = next(d for d in diagnostics if d["expense_id"] == anomalous["id"])
    assert target_diag["detection_method"] in ["ml_isolation_forest", "baseline_zscore", "insufficient_data"]
    assert target_diag["training_sample_size"] > 0
    assert "explanation" in target_diag

    # 5. Clean up test expenses
    for item in [e1, e2, e3, anomalous]:
        client.delete(f"/api/expenses/{item['id']}")
