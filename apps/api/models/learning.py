import uuid
from datetime import datetime, timezone
from typing import Optional, List, Literal
from sqlalchemy import Column, String, DateTime, Text, Float, Integer, ForeignKey
from sqlalchemy.orm import relationship
from pydantic import BaseModel, ConfigDict, Field

from database import Base


def utc_now():
    return datetime.now(timezone.utc)


class LearningGoalModel(Base):
    __tablename__ = "learning_goals"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, default="General", nullable=False)
    target_hours = Column(Float, default=10.0, nullable=False)
    status = Column(String, default="active", nullable=False)  # active, completed, paused
    created_at = Column(DateTime, default=utc_now, nullable=False)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)

    resources = relationship("LearningResourceModel", back_populates="goal", cascade="all, delete-orphan")
    sessions = relationship("LearningSessionModel", back_populates="goal", cascade="all, delete-orphan")


class LearningResourceModel(Base):
    __tablename__ = "learning_resources"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    goal_id = Column(String, ForeignKey("learning_goals.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    url = Column(String, nullable=True)
    resource_type = Column(String, default="course", nullable=False)  # book, course, article, video, doc, other
    status = Column(String, default="pending", nullable=False)        # pending, in_progress, completed
    created_at = Column(DateTime, default=utc_now, nullable=False)

    goal = relationship("LearningGoalModel", back_populates="resources")


class LearningSessionModel(Base):
    __tablename__ = "learning_sessions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    goal_id = Column(String, ForeignKey("learning_goals.id", ondelete="CASCADE"), nullable=False)
    resource_id = Column(String, ForeignKey("learning_resources.id", ondelete="SET NULL"), nullable=True)
    duration_minutes = Column(Integer, nullable=False)
    notes = Column(Text, nullable=True)
    session_date = Column(String, nullable=False)
    created_at = Column(DateTime, default=utc_now, nullable=False)

    goal = relationship("LearningGoalModel", back_populates="sessions")


# Pydantic Schemas
GoalStatusType = Literal["active", "completed", "paused"]
ResourceType = Literal["book", "course", "article", "video", "doc", "other"]
ResourceStatusType = Literal["pending", "in_progress", "completed"]


class GoalCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: str = Field(default="General", max_length=100)
    target_hours: float = Field(default=10.0, gt=0)
    status: GoalStatusType = "active"


class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    target_hours: Optional[float] = Field(default=None, gt=0)
    status: Optional[GoalStatusType] = None


class ResourceCreate(BaseModel):
    goal_id: str
    title: str = Field(..., min_length=1, max_length=255)
    url: Optional[str] = None
    resource_type: ResourceType = "course"
    status: ResourceStatusType = "pending"


class ResourceUpdate(BaseModel):
    title: Optional[str] = None
    url: Optional[str] = None
    resource_type: Optional[ResourceType] = None
    status: Optional[ResourceStatusType] = None


class ResourceResponse(BaseModel):
    id: str
    goal_id: str
    title: str
    url: Optional[str] = None
    resource_type: str
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SessionCreate(BaseModel):
    goal_id: str
    resource_id: Optional[str] = None
    duration_minutes: int = Field(..., gt=0)
    notes: Optional[str] = None
    session_date: Optional[str] = None


class SessionResponse(BaseModel):
    id: str
    goal_id: str
    resource_id: Optional[str] = None
    duration_minutes: int
    notes: Optional[str] = None
    session_date: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class GoalResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    category: str
    target_hours: float
    status: str
    created_at: datetime
    updated_at: datetime
    logged_hours: float = 0.0
    resources: List[ResourceResponse] = []
    sessions: List[SessionResponse] = []

    model_config = ConfigDict(from_attributes=True)


class RecommendationRequest(BaseModel):
    available_minutes: int = Field(default=30, gt=0, le=480)


class RecommendationResponse(BaseModel):
    goal_id: Optional[str] = None
    goal_title: str
    recommended_action: str
    reasoning: str
    resource_title: Optional[str] = None
    suggested_duration_minutes: int
