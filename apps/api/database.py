import os
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from config import settings

# Parse database path and ensure directory exists
if settings.DATABASE_URL.startswith("sqlite:///"):
    db_path_str = settings.DATABASE_URL.replace("sqlite:///", "")
    db_path = Path(db_path_str).resolve()
    db_path.parent.mkdir(parents=True, exist_ok=True)

engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    from models.task import TaskModel
    from models.memory import MemoryModel
    from models.learning import LearningGoalModel, LearningResourceModel, LearningSessionModel
    from models.expense import ExpenseModel
    from models.commute import CommuteLogModel
    from models.automation import ActivityEventModel, AutomationProposalModel, AutomationAuditLogModel
    Base.metadata.create_all(bind=engine)




