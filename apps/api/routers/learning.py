from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models.learning import (
    LearningGoalModel,
    LearningResourceModel,
    LearningSessionModel,
    GoalCreate,
    GoalUpdate,
    GoalResponse,
    ResourceCreate,
    ResourceUpdate,
    ResourceResponse,
    SessionCreate,
    SessionResponse,
    RecommendationRequest,
    RecommendationResponse,
)
from providers.llm.factory import get_llm_provider

router = APIRouter(prefix="/api/learning", tags=["Learning"])


def _calculate_goal_logged_hours(goal: LearningGoalModel) -> float:
    total_minutes = sum(s.duration_minutes for s in goal.sessions)
    return round(total_minutes / 60.0, 2)


def _build_goal_response(goal: LearningGoalModel) -> GoalResponse:
    logged_hours = _calculate_goal_logged_hours(goal)
    res_list = [ResourceResponse.model_validate(r) for r in goal.resources]
    sess_list = [SessionResponse.model_validate(s) for s in goal.sessions]
    
    return GoalResponse(
        id=goal.id,
        title=goal.title,
        description=goal.description,
        category=goal.category,
        target_hours=goal.target_hours,
        status=goal.status,
        created_at=goal.created_at,
        updated_at=goal.updated_at,
        logged_hours=logged_hours,
        resources=res_list,
        sessions=sess_list,
    )


# --- GOALS ---

@router.get("/goals", response_model=List[GoalResponse])
def list_goals(status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(LearningGoalModel)
    if status_filter:
        query = query.filter(LearningGoalModel.status == status_filter)
    goals = query.order_by(desc(LearningGoalModel.created_at)).all()
    return [_build_goal_response(g) for g in goals]


@router.post("/goals", response_model=GoalResponse, status_code=status.HTTP_201_CREATED)
def create_goal(goal_in: GoalCreate, db: Session = Depends(get_db)):
    goal = LearningGoalModel(**goal_in.model_dump())
    db.add(goal)
    db.commit()
    db.refresh(goal)
    return _build_goal_response(goal)


@router.get("/goals/{goal_id}", response_model=GoalResponse)
def get_goal(goal_id: str, db: Session = Depends(get_db)):
    goal = db.query(LearningGoalModel).filter(LearningGoalModel.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Learning goal not found")
    return _build_goal_response(goal)


@router.put("/goals/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: str, goal_in: GoalUpdate, db: Session = Depends(get_db)):
    goal = db.query(LearningGoalModel).filter(LearningGoalModel.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Learning goal not found")

    update_data = goal_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(goal, field, value)

    db.commit()
    db.refresh(goal)
    return _build_goal_response(goal)


@router.delete("/goals/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(goal_id: str, db: Session = Depends(get_db)):
    goal = db.query(LearningGoalModel).filter(LearningGoalModel.id == goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Learning goal not found")

    db.delete(goal)
    db.commit()
    return None


# --- RESOURCES ---

@router.post("/resources", response_model=ResourceResponse, status_code=status.HTTP_201_CREATED)
def create_resource(resource_in: ResourceCreate, db: Session = Depends(get_db)):
    goal = db.query(LearningGoalModel).filter(LearningGoalModel.id == resource_in.goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Learning goal not found")

    resource = LearningResourceModel(**resource_in.model_dump())
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource


@router.put("/resources/{resource_id}", response_model=ResourceResponse)
def update_resource(resource_id: str, resource_in: ResourceUpdate, db: Session = Depends(get_db)):
    resource = db.query(LearningResourceModel).filter(LearningResourceModel.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    update_data = resource_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(resource, field, value)

    db.commit()
    db.refresh(resource)
    return resource


@router.delete("/resources/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resource(resource_id: str, db: Session = Depends(get_db)):
    resource = db.query(LearningResourceModel).filter(LearningResourceModel.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")

    db.delete(resource)
    db.commit()
    return None


# --- SESSIONS ---

@router.post("/sessions", response_model=SessionResponse, status_code=status.HTTP_201_CREATED)
def log_session(session_in: SessionCreate, db: Session = Depends(get_db)):
    goal = db.query(LearningGoalModel).filter(LearningGoalModel.id == session_in.goal_id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Learning goal not found")

    data = session_in.model_dump()
    if not data.get("session_date"):
        data["session_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    session_obj = LearningSessionModel(**data)
    db.add(session_obj)

    # Check if goal target completed
    total_logged_min = sum(s.duration_minutes for s in goal.sessions) + session_in.duration_minutes
    if (total_logged_min / 60.0) >= goal.target_hours and goal.status == "active":
        goal.status = "completed"

    db.commit()
    db.refresh(session_obj)
    return session_obj


# --- AI RECOMMENDATION ---

@router.post("/recommendation", response_model=RecommendationResponse)
async def get_study_recommendation(req: RecommendationRequest, db: Session = Depends(get_db)):
    active_goals = db.query(LearningGoalModel).filter(LearningGoalModel.status == "active").all()
    if not active_goals:
        return RecommendationResponse(
            goal_id=None,
            goal_title="No Active Learning Goals",
            recommended_action="Create your first learning goal to start receiving personalized recommendations.",
            reasoning="You do not have any active learning goals registered in Arya OS.",
            resource_title=None,
            suggested_duration_minutes=req.available_minutes,
        )

    # Prioritize goal with lowest progress ratio or pending resources
    sorted_goals = sorted(
        active_goals,
        key=lambda g: (_calculate_goal_logged_hours(g) / max(g.target_hours, 0.1))
    )
    target_goal = sorted_goals[0]
    pending_resource = next((r for r in target_goal.resources if r.status != "completed"), None)

    # Formulate prompt for LLM Provider
    provider = get_llm_provider()
    system_prompt = (
        "You are Arya OS Learning Mentor. Suggest a clear, focused study recommendation for the user. "
        "Keep your response concise (2-3 sentences max)."
    )
    user_prompt = (
        f"Available Study Time: {req.available_minutes} minutes.\n"
        f"Target Goal: '{target_goal.title}' ({target_goal.category}).\n"
        f"Goal Progress: {_calculate_goal_logged_hours(target_goal)}/{target_goal.target_hours} hours.\n"
        f"Focus Resource: '{pending_resource.title if pending_resource else 'General topic review'}'.\n"
        "What specific study action should the user take right now?"
    )

    llm_res = await provider.generate(prompt=user_prompt, system_prompt=system_prompt)

    reasoning = llm_res.text if llm_res.available else (
        f"Focus on '{target_goal.title}' to continue progress towards your {target_goal.target_hours}-hour goal."
    )

    recommended_action = f"Spend {req.available_minutes} mins on '{target_goal.title}'"
    if pending_resource:
        recommended_action += f" using resource '{pending_resource.title}'"

    return RecommendationResponse(
        goal_id=target_goal.id,
        goal_title=target_goal.title,
        recommended_action=recommended_action,
        reasoning=reasoning,
        resource_title=pending_resource.title if pending_resource else None,
        suggested_duration_minutes=req.available_minutes,
    )
