import uuid
from datetime import datetime, timezone
from typing import Optional, Literal
from sqlalchemy import Column, String, DateTime, Text
from pydantic import BaseModel, ConfigDict, Field

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class TaskModel(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    priority = Column(String, default="medium", nullable=False)  # low, medium, high, urgent
    status = Column(String, default="pending", nullable=False)   # pending, in_progress, completed
    due_date = Column(String, nullable=True)
    estimated_effort = Column(String, nullable=True)
    project = Column(String, nullable=True, default="general")
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)


# Pydantic Schemas
PriorityType = Literal["low", "medium", "high", "urgent"]
StatusType = Literal["pending", "in_progress", "completed"]


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    priority: PriorityType = "medium"
    status: StatusType = "pending"
    due_date: Optional[str] = None
    estimated_effort: Optional[str] = None
    project: Optional[str] = "general"


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[PriorityType] = None
    status: Optional[StatusType] = None
    due_date: Optional[str] = None
    estimated_effort: Optional[str] = None
    project: Optional[str] = None


class TaskResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    priority: str
    status: str
    due_date: Optional[str] = None
    estimated_effort: Optional[str] = None
    project: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
