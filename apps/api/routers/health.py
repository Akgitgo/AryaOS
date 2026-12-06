from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from database import get_db
from config import settings
from providers.llm.factory import get_llm_provider

router = APIRouter(prefix="/api/health", tags=["Health"])


@router.get("")
async def get_health(db: Session = Depends(get_db)):
    # Database check
    db_status = "connected"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"error: {str(e)}"

    # LLM Provider health check
    provider = get_llm_provider()
    llm_health = await provider.check_health()

    return {
        "status": "healthy" if db_status == "connected" else "degraded",
        "version": settings.VERSION,
        "environment": settings.ENV,
        "database": {
            "status": db_status,
            "engine": "sqlite"
        },
        "llm": llm_health
    }
