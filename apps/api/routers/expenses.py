from datetime import datetime, timezone
from typing import Optional, List, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

from database import get_db
from models.expense import (
    ExpenseModel,
    ExpenseCreate,
    ExpenseUpdate,
    ExpenseResponse,
    ExpenseSummaryResponse,
    AnomalyDiagnostic
)
from services.expense_ml import evaluate_expense_anomaly

router = APIRouter(prefix="/api/expenses", tags=["Expenses"])


@router.get("", response_model=List[ExpenseResponse])
def list_expenses(
    category_filter: Optional[str] = None,
    anomalies_only: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(ExpenseModel)
    if category_filter and category_filter != "all":
        query = query.filter(ExpenseModel.category == category_filter)
    if anomalies_only:
        query = query.filter(ExpenseModel.is_anomaly == True)

    return query.order_by(desc(ExpenseModel.expense_date), desc(ExpenseModel.created_at)).all()


@router.post("", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED)
def create_expense(expense_in: ExpenseCreate, db: Session = Depends(get_db)):
    data = expense_in.model_dump()
    if not data.get("expense_date"):
        data["expense_date"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")

    expense = ExpenseModel(**data)
    db.add(expense)
    db.commit()
    db.refresh(expense)

    # Run ML Anomaly Detection against existing expenses
    all_expenses = db.query(ExpenseModel).all()
    diagnostic = evaluate_expense_anomaly(expense, all_expenses)

    expense.is_anomaly = diagnostic.is_anomaly
    expense.anomaly_score = diagnostic.anomaly_score
    db.commit()
    db.refresh(expense)

    return expense


@router.get("/summary", response_model=ExpenseSummaryResponse)
def get_expense_summary(db: Session = Depends(get_db)):
    expenses = db.query(ExpenseModel).all()
    if not expenses:
        return ExpenseSummaryResponse(
            total_spent=0.0,
            daily_average=0.0,
            total_transactions=0,
            anomalies_count=0,
            category_totals={},
            top_category=None
        )

    total_spent = sum(e.amount for e in expenses)
    unique_dates = set(e.expense_date for e in expenses)
    daily_avg = total_spent / max(len(unique_dates), 1)

    category_totals: Dict[str, float] = {}
    for e in expenses:
        category_totals[e.category] = round(category_totals.get(e.category, 0.0) + e.amount, 2)

    top_cat = max(category_totals.items(), key=lambda item: item[1])[0] if category_totals else None
    anomalies_count = sum(1 for e in expenses if e.is_anomaly)

    return ExpenseSummaryResponse(
        total_spent=round(total_spent, 2),
        daily_average=round(daily_avg, 2),
        total_transactions=len(expenses),
        anomalies_count=anomalies_count,
        category_totals=category_totals,
        top_category=top_cat
    )


@router.get("/anomalies", response_model=List[AnomalyDiagnostic])
def get_anomalies_diagnostics(db: Session = Depends(get_db)):
    all_expenses = db.query(ExpenseModel).all()
    anomalous = [e for e in all_expenses if e.is_anomaly]

    diagnostics = [evaluate_expense_anomaly(e, all_expenses) for e in anomalous]
    return diagnostics


@router.post("/detect-anomalies", response_model=List[AnomalyDiagnostic])
def batch_detect_anomalies(db: Session = Depends(get_db)):
    all_expenses = db.query(ExpenseModel).all()
    diagnostics = []

    for expense in all_expenses:
        diag = evaluate_expense_anomaly(expense, all_expenses)
        expense.is_anomaly = diag.is_anomaly
        expense.anomaly_score = diag.anomaly_score
        diagnostics.append(diag)

    db.commit()
    return diagnostics


@router.delete("/{expense_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_expense(expense_id: str, db: Session = Depends(get_db)):
    expense = db.query(ExpenseModel).filter(ExpenseModel.id == expense_id).first()
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")

    db.delete(expense)
    db.commit()
    return None
