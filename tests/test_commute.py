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


def test_commute_agent_full_flow():
    # 1. Log multiple commute records for a route
    logs_data = [
        {"route_name": "Home -> Office", "origin": "Koramangala, Bengaluru", "destination": "Indiranagar, Bengaluru", "departure_time": "08:30", "day_of_week": "Monday", "distance_km": 8.5, "actual_duration_minutes": 28.0, "weather_condition": "Clear", "commute_date": "2026-08-03"},
        {"route_name": "Home -> Office", "origin": "Koramangala, Bengaluru", "destination": "Indiranagar, Bengaluru", "departure_time": "08:35", "day_of_week": "Tuesday", "distance_km": 8.5, "actual_duration_minutes": 32.0, "weather_condition": "Rainy", "commute_date": "2026-08-04"},
        {"route_name": "Home -> Office", "origin": "Koramangala, Bengaluru", "destination": "Indiranagar, Bengaluru", "departure_time": "08:30", "day_of_week": "Wednesday", "distance_km": 8.5, "actual_duration_minutes": 30.0, "weather_condition": "Clear", "commute_date": "2026-08-05"},
        {"route_name": "Home -> Office", "origin": "Koramangala, Bengaluru", "destination": "Indiranagar, Bengaluru", "departure_time": "08:45", "day_of_week": "Thursday", "distance_km": 8.5, "actual_duration_minutes": 36.0, "weather_condition": "Heavy Rain", "commute_date": "2026-08-06"},
        {"route_name": "Home -> Office", "origin": "Koramangala, Bengaluru", "destination": "Indiranagar, Bengaluru", "departure_time": "08:30", "day_of_week": "Friday", "distance_km": 8.5, "actual_duration_minutes": 29.0, "weather_condition": "Clear", "commute_date": "2026-08-07"},
    ]

    created_ids = []
    for data in logs_data:
        res = client.post("/api/commute/logs", json=data)
        assert res.status_code == 201
        created_ids.append(res.json()["id"])

    # 2. Check Commute Summary
    res_sum = client.get("/api/commute/summary")
    assert res_sum.status_code == 200
    summary = res_sum.json()
    assert summary["total_logs"] >= 5
    assert "Home -> Office" in summary["routes_summary"]

    # 3. Predict Travel Duration for scenario
    pred_req = {
        "route_name": "Home -> Office",
        "departure_time": "08:30",
        "day_of_week": "Monday",
        "weather_condition": "Clear"
    }
    res_pred = client.post("/api/commute/predict", json=pred_req)
    assert res_pred.status_code == 200
    pred = res_pred.json()

    assert pred["route_name"] == "Home -> Office"
    assert pred["predicted_duration_minutes"] > 0
    assert pred["google_maps_url"].startswith("https://www.google.com/maps/dir/")
    assert "baseline_mae_minutes" in pred
    assert "model_mae_minutes" in pred
    assert pred["training_sample_size"] >= 5

    # 4. Clean up test logs
    for log_id in created_ids:
        client.delete(f"/api/commute/logs/{log_id}")
