from datetime import datetime, timezone
from typing import Optional, List, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models.commute import (
    CommuteLogModel,
    CommuteCreate,
    CommuteUpdate,
    CommuteResponse,
    CommutePredictionRequest,
    CommutePredictionResponse,
    CommuteSummaryResponse
)
from services.commute_ml import predict_commute_duration

router = APIRouter(prefix="/api/commute", tags=["Commute"])


@router.get("/logs", response_model=List[CommuteResponse])
def list_commute_logs(
    route_name_filter: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(CommuteLogModel)
    if route_name_filter and route_name_filter != "all":
        query = query.filter(CommuteLogModel.route_name == route_name_filter)
    return query.order_by(desc(CommuteLogModel.commute_date), desc(CommuteLogModel.created_at)).all()


@router.post("/logs", response_model=CommuteResponse, status_code=status.HTTP_201_CREATED)
def log_commute(commute_in: CommuteCreate, db: Session = Depends(get_db)):
    data = commute_in.model_dump()
    if not data.get("commute_date"):
        data["commute_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    commute = CommuteLogModel(**data)
    db.add(commute)
    db.commit()
    db.refresh(commute)
    return commute


@router.post("/predict", response_model=CommutePredictionResponse)
def predict_travel_time(req: CommutePredictionRequest, db: Session = Depends(get_db)):
    route_logs = db.query(CommuteLogModel).filter(CommuteLogModel.route_name == req.route_name).all()
    prediction = predict_commute_duration(
        route_name=req.route_name,
        departure_time=req.departure_time,
        day_of_week=req.day_of_week,
        weather_condition=req.weather_condition,
        route_logs=route_logs
    )
    return prediction


@router.get("/summary", response_model=CommuteSummaryResponse)
def get_commute_summary(db: Session = Depends(get_db)):
    logs = db.query(CommuteLogModel).all()
    if not logs:
        return CommuteSummaryResponse(
            total_logs=0,
            active_routes_count=0,
            average_duration_minutes=0.0,
            best_route=None,
            routes_summary={}
        )

    routes_dict: Dict[str, List[float]] = {}
    for log in logs:
        routes_dict.setdefault(log.route_name, []).append(log.actual_duration_minutes)

    routes_summary: Dict[str, Dict[str, float]] = {}
    for r_name, times in routes_dict.items():
        routes_summary[r_name] = {
            "avg_duration": round(float(sum(times) / len(times)), 1),
            "logs_count": float(len(times))
        }

    total_avg = sum(l.actual_duration_minutes for l in logs) / len(logs)
    best_route = min(routes_summary.items(), key=lambda item: item[1]["avg_duration"])[0] if routes_summary else None

    return CommuteSummaryResponse(
        total_logs=len(logs),
        active_routes_count=len(routes_summary),
        average_duration_minutes=round(total_avg, 1),
        best_route=best_route,
        routes_summary=routes_summary
    )


@router.delete("/logs/{log_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_commute_log(log_id: str, db: Session = Depends(get_db)):
    log = db.query(CommuteLogModel).filter(CommuteLogModel.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Commute log not found")

    db.delete(log)
    db.commit()
    return None
