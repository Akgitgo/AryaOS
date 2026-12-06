import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict
from sqlalchemy import Column, String, DateTime, Text, Float
from pydantic import BaseModel, ConfigDict, Field

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class CommuteLogModel(Base):
    __tablename__ = "commute_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    route_name = Column(String, nullable=False)
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    departure_time = Column(String, nullable=False)  # HH:MM format e.g. "08:30"
    day_of_week = Column(String, nullable=False)    # Monday, Tuesday, etc.
    distance_km = Column(Float, default=10.0, nullable=False)
    actual_duration_minutes = Column(Float, nullable=False)
    weather_condition = Column(String, default="Clear", nullable=False)  # Clear, Rainy, Foggy, Heavy Rain
    commute_date = Column(String, nullable=False)   # YYYY-MM-DD
    created_at = Column(DateTime, default=utc_now, nullable=False)


# Pydantic Schemas
class CommuteCreate(BaseModel):
    route_name: str = Field(..., min_length=1, max_length=100)
    origin: str = Field(..., min_length=1, max_length=200)
    destination: str = Field(..., min_length=1, max_length=200)
    departure_time: str = Field(..., pattern=r"^\d{2}:\d{2}$")  # HH:MM
    day_of_week: str = Field(default="Monday")
    distance_km: float = Field(default=10.0, gt=0)
    actual_duration_minutes: float = Field(..., gt=0)
    weather_condition: str = Field(default="Clear")
    commute_date: Optional[str] = None  # YYYY-MM-DD


class CommuteUpdate(BaseModel):
    route_name: Optional[str] = None
    origin: Optional[str] = None
    destination: Optional[str] = None
    departure_time: Optional[str] = None
    day_of_week: Optional[str] = None
    distance_km: Optional[float] = None
    actual_duration_minutes: Optional[float] = None
    weather_condition: Optional[str] = None
    commute_date: Optional[str] = None


class CommuteResponse(BaseModel):
    id: str
    route_name: str
    origin: str
    destination: str
    departure_time: str
    day_of_week: str
    distance_km: float
    actual_duration_minutes: float
    weather_condition: str
    commute_date: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CommutePredictionRequest(BaseModel):
    route_name: str = Field(..., min_length=1)
    departure_time: str = Field(default="08:30", pattern=r"^\d{2}:\d{2}$")
    day_of_week: str = Field(default="Monday")
    weather_condition: str = Field(default="Clear")


class CommutePredictionResponse(BaseModel):
    route_name: str
    origin: str
    destination: str
    predicted_duration_minutes: float
    baseline_mae_minutes: float
    model_mae_minutes: float
    model_deployed: bool
    model_type: str  # "hist_gradient_boosting", "baseline_mean", "insufficient_data"
    training_sample_size: int
    google_maps_url: str
    explanation: str


class CommuteSummaryResponse(BaseModel):
    total_logs: int
    active_routes_count: int
    average_duration_minutes: float
    best_route: Optional[str] = None
    routes_summary: Dict[str, Dict[str, float]]
