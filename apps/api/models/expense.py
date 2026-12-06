import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Literal
from sqlalchemy import Column, String, DateTime, Text, Float, Boolean
from pydantic import BaseModel, ConfigDict, Field

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class ExpenseModel(Base):
    __tablename__ = "expenses"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    amount = Column(Float, nullable=False)
    category = Column(String, nullable=False)
    merchant = Column(String, nullable=True)
    expense_date = Column(String, nullable=False)  # YYYY-MM-DD
    notes = Column(Text, nullable=True)
    is_anomaly = Column(Boolean, default=False, nullable=False)
    anomaly_score = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)


# Pydantic Schemas
ExpenseCategoryType = Literal[
    "Food",
    "Transport",
    "Utilities",
    "Shopping",
    "Entertainment",
    "Health",
    "Subscriptions",
    "Other"
]


class ExpenseCreate(BaseModel):
    amount: float = Field(..., gt=0)
    category: str = Field(..., min_length=1, max_length=100)
    merchant: Optional[str] = None
    expense_date: Optional[str] = None  # YYYY-MM-DD
    notes: Optional[str] = None


class ExpenseUpdate(BaseModel):
    amount: Optional[float] = Field(default=None, gt=0)
    category: Optional[str] = None
    merchant: Optional[str] = None
    expense_date: Optional[str] = None
    notes: Optional[str] = None
    is_anomaly: Optional[bool] = None


class ExpenseResponse(BaseModel):
    id: str
    amount: float
    category: str
    merchant: Optional[str] = None
    expense_date: str
    notes: Optional[str] = None
    is_anomaly: bool = False
    anomaly_score: float = 0.0
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ExpenseSummaryResponse(BaseModel):
    total_spent: float
    daily_average: float
    total_transactions: int
    anomalies_count: int
    category_totals: Dict[str, float]
    top_category: Optional[str] = None


class AnomalyDiagnostic(BaseModel):
    expense_id: str
    amount: float
    category: str
    merchant: Optional[str] = None
    expense_date: str
    is_anomaly: bool
    anomaly_score: float
    detection_method: str  # "ml_isolation_forest", "baseline_zscore", "insufficient_data"
    baseline_mean: float
    baseline_std: float
    training_sample_size: int
    explanation: str
