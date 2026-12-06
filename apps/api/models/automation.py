import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any, Literal
from sqlalchemy import Column, String, DateTime, Text, Float, Integer, ForeignKey
from pydantic import BaseModel, ConfigDict, Field

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class ActivityEventModel(Base):
    __tablename__ = "activity_events"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    action_type = Column(String, nullable=False)  # e.g., "create_task", "log_commute", "log_expense", "log_session"
    payload = Column(Text, nullable=True)         # JSON payload string
    timestamp = Column(DateTime, default=utc_now, nullable=False)


class AutomationProposalModel(Base):
    __tablename__ = "automation_proposals"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    pattern_count = Column(Integer, default=1, nullable=False)
    estimated_time_saved_mins_per_week = Column(Float, default=15.0, nullable=False)
    trigger_config = Column(Text, nullable=False)    # JSON string e.g. {"trigger": "weekday_morning"}
    condition_config = Column(Text, nullable=False)  # JSON string
    action_config = Column(Text, nullable=False)     # JSON string
    verification_config = Column(Text, nullable=False) # JSON string
    status = Column(String, default="proposed", nullable=False)  # proposed, approved, rejected
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)


class AutomationAuditLogModel(Base):
    __tablename__ = "automation_audit_logs"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    proposal_id = Column(String, ForeignKey("automation_proposals.id", ondelete="CASCADE"), nullable=False)
    executed_at = Column(DateTime, default=utc_now, nullable=False)
    status = Column(String, nullable=False)  # success, failed, verification_failed
    action_summary = Column(Text, nullable=False)
    verification_result = Column(Text, nullable=False)
    error_message = Column(Text, nullable=True)


# Pydantic Schemas
ProposalStatusType = Literal["proposed", "approved", "rejected"]


class ActivityEventCreate(BaseModel):
    action_type: str = Field(..., min_length=1, max_length=100)
    payload: Optional[Dict[str, Any]] = None


class ActivityEventResponse(BaseModel):
    id: str
    action_type: str
    payload: Optional[str] = None
    timestamp: datetime

    model_config = ConfigDict(from_attributes=True)


class ProposalResponse(BaseModel):
    id: str
    title: str
    description: str
    pattern_count: int
    estimated_time_saved_mins_per_week: float
    trigger_config: str
    condition_config: str
    action_config: str
    verification_config: str
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AuditLogResponse(BaseModel):
    id: str
    proposal_id: str
    executed_at: datetime
    status: str
    action_summary: str
    verification_result: str
    error_message: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class AutomationSummaryResponse(BaseModel):
    total_proposals: int
    pending_approvals_count: int
    approved_count: int
    total_time_saved_mins_per_week: float
    total_executions: int
