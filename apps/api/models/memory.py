import uuid
from datetime import datetime, timezone
from typing import Optional, Literal
from sqlalchemy import Column, String, Float, DateTime, Text
from pydantic import BaseModel, ConfigDict, Field

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class MemoryModel(Base):
    __tablename__ = "memories"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    type = Column(String, default="fact", nullable=False)  # fact, preference, decision, goal, event, context
    content = Column(Text, nullable=False)
    source = Column(String, default="user", nullable=False)  # user, agent, system
    confidence = Column(Float, default=1.0, nullable=False)
    expiry_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)


MemoryType = Literal["fact", "preference", "decision", "goal", "event", "context"]


class MemoryCreate(BaseModel):
    type: MemoryType = "fact"
    content: str = Field(..., min_length=1)
    source: Optional[str] = "user"
    confidence: Optional[float] = 1.0
    expiry_at: Optional[datetime] = None


class MemoryResponse(BaseModel):
    id: str
    type: str
    content: str
    source: str
    confidence: float
    expiry_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
