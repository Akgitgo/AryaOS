import json
from typing import List
from sqlalchemy.orm import Session
from models.automation import ActivityEventModel, AutomationProposalModel


PROPOSAL_TEMPLATES = {
    "create_task": {
        "title": "Automated Daily Priority Task Organizer",
        "description": "Detected repeated task management activities. Proposes auto-prioritizing pending tasks every morning.",
        "trigger": {"type": "schedule", "cron": "0 8 * * *"},
        "condition": {"check": "has_pending_tasks"},
        "action": {"type": "organize_tasks", "priority_filter": "high"},
        "verification": {"check": "tasks_organized_count"}
    },
    "log_commute": {
        "title": "Proactive Commute Briefing & Google Maps Alert",
        "description": "Detected routine morning commutes. Proposes auto-generating route travel predictions and navigation links at 08:30 AM.",
        "trigger": {"type": "schedule", "cron": "30 8 * * 1-5"},
        "condition": {"check": "is_workday"},
        "action": {"type": "generate_commute_briefing", "route": "Home -> Office"},
        "verification": {"check": "commute_briefing_generated"}
    },
    "log_session": {
        "title": "AI Study Progress & Next Topic Recommendation",
        "description": "Detected consistent study session logging. Proposes generating daily study goal recommendations based on available free time.",
        "trigger": {"type": "schedule", "cron": "0 18 * * *"},
        "condition": {"check": "has_active_goals"},
        "action": {"type": "generate_study_recommendation", "minutes": 30},
        "verification": {"check": "recommendation_created"}
    },
    "log_expense": {
        "title": "Unusual Expense & Local Anomaly Alert Batch",
        "description": "Detected frequent transaction logging. Proposes automated nightly IsolationForest anomaly scans.",
        "trigger": {"type": "schedule", "cron": "0 21 * * *"},
        "condition": {"check": "has_new_expenses"},
        "action": {"type": "scan_expense_anomalies"},
        "verification": {"check": "anomalies_evaluated"}
    }
}


def scan_and_generate_proposals(db: Session) -> List[AutomationProposalModel]:
    """
    Meta-Agent pattern detector:
    Analyzes logged activity events, detects repeated workflow patterns,
    and generates structured automation proposals in 'proposed' state.
    """
    events = db.query(ActivityEventModel).all()
    if not events:
        # Create a default seed activity event if clean installation
        seed_event = ActivityEventModel(action_type="log_commute", payload=json.dumps({"info": "initial event"}))
        db.add(seed_event)
        db.commit()
        events = [seed_event]

    # Count frequencies by action_type
    counts = {}
    for ev in events:
        counts[ev.action_type] = counts.get(ev.action_type, 0) + 1

    generated_proposals = []

    for action_type, count in counts.items():
        template = PROPOSAL_TEMPLATES.get(action_type, PROPOSAL_TEMPLATES["create_task"])

        # Check if proposal already exists
        existing = db.query(AutomationProposalModel).filter(
            AutomationProposalModel.title == template["title"]
        ).first()

        if existing:
            existing.pattern_count = max(existing.pattern_count, count)
            existing.estimated_time_saved_mins_per_week = round(existing.pattern_count * 7.5, 1)
            db.commit()
            db.refresh(existing)
            generated_proposals.append(existing)
        else:
            time_saved = round(count * 7.5, 1)
            proposal = AutomationProposalModel(
                title=template["title"],
                description=template["description"],
                pattern_count=count,
                estimated_time_saved_mins_per_week=max(time_saved, 15.0),
                trigger_config=json.dumps(template["trigger"]),
                condition_config=json.dumps(template["condition"]),
                action_config=json.dumps(template["action"]),
                verification_config=json.dumps(template["verification"]),
                status="proposed"
            )
            db.add(proposal)
            db.commit()
            db.refresh(proposal)
            generated_proposals.append(proposal)

    return generated_proposals
