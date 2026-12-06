import json
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models.automation import (
    ActivityEventModel,
    AutomationProposalModel,
    AutomationAuditLogModel,
    ActivityEventCreate,
    ActivityEventResponse,
    ProposalResponse,
    AuditLogResponse,
    AutomationSummaryResponse
)
from services.meta_agent import scan_and_generate_proposals
from services.automation_engine import execute_automation_workflow

router = APIRouter(prefix="/api/automations", tags=["Automations"])


@router.post("/events", response_model=ActivityEventResponse, status_code=status.HTTP_201_CREATED)
def log_activity_event(event_in: ActivityEventCreate, db: Session = Depends(get_db)):
    payload_str = json.dumps(event_in.payload) if event_in.payload else None
    event = ActivityEventModel(action_type=event_in.action_type, payload=payload_str)
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


@router.get("/proposals", response_model=List[ProposalResponse])
def list_proposals(status_filter: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(AutomationProposalModel)
    if status_filter and status_filter != "all":
        query = query.filter(AutomationProposalModel.status == status_filter)
    return query.order_by(desc(AutomationProposalModel.created_at)).all()


@router.post("/scan-patterns", response_model=List[ProposalResponse])
def scan_patterns(db: Session = Depends(get_db)):
    proposals = scan_and_generate_proposals(db)
    return proposals


@router.post("/proposals/{proposal_id}/approve", response_model=ProposalResponse)
def approve_proposal(proposal_id: str, db: Session = Depends(get_db)):
    proposal = db.query(AutomationProposalModel).filter(AutomationProposalModel.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Automation proposal not found")

    proposal.status = "approved"
    db.commit()
    db.refresh(proposal)
    return proposal


@router.post("/proposals/{proposal_id}/reject", response_model=ProposalResponse)
def reject_proposal(proposal_id: str, db: Session = Depends(get_db)):
    proposal = db.query(AutomationProposalModel).filter(AutomationProposalModel.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Automation proposal not found")

    proposal.status = "rejected"
    db.commit()
    db.refresh(proposal)
    return proposal


@router.post("/proposals/{proposal_id}/execute", response_model=AuditLogResponse)
def execute_proposal(proposal_id: str, db: Session = Depends(get_db)):
    proposal = db.query(AutomationProposalModel).filter(AutomationProposalModel.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Automation proposal not found")

    try:
        audit_log = execute_automation_workflow(proposal, db)
        return audit_log
    except ValueError as err:
        raise HTTPException(status_code=403, detail=str(err))


@router.get("/audit-logs", response_model=List[AuditLogResponse])
def list_audit_logs(db: Session = Depends(get_db)):
    logs = db.query(AutomationAuditLogModel).order_by(desc(AutomationAuditLogModel.executed_at)).all()
    return logs


@router.get("/summary", response_model=AutomationSummaryResponse)
def get_automation_summary(db: Session = Depends(get_db)):
    proposals = db.query(AutomationProposalModel).all()
    executions_count = db.query(AutomationAuditLogModel).count()

    pending_count = sum(1 for p in proposals if p.status == "proposed")
    approved_count = sum(1 for p in proposals if p.status == "approved")
    total_time_saved = sum(p.estimated_time_saved_mins_per_week for p in proposals if p.status == "approved")

    return AutomationSummaryResponse(
        total_proposals=len(proposals),
        pending_approvals_count=pending_count,
        approved_count=approved_count,
        total_time_saved_mins_per_week=round(total_time_saved, 1),
        total_executions=executions_count
    )


@router.delete("/proposals/{proposal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_proposal(proposal_id: str, db: Session = Depends(get_db)):
    proposal = db.query(AutomationProposalModel).filter(AutomationProposalModel.id == proposal_id).first()
    if not proposal:
        raise HTTPException(status_code=404, detail="Automation proposal not found")

    db.delete(proposal)
    db.commit()
    return None

