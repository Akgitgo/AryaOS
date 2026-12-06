import numpy as np
from typing import List, Tuple
from models.expense import ExpenseModel, AnomalyDiagnostic


def evaluate_expense_anomaly(target_expense: ExpenseModel, all_expenses: List[ExpenseModel]) -> AnomalyDiagnostic:
    """
    Evaluates whether a target expense is anomalous using a hybrid approach:
    1. Local ML (scikit-learn Isolation Forest) when sufficient historical data exists (>= 10 samples).
    2. Baseline statistical metric comparison (Z-Score & Category Multiplier).
    3. Exposes explicit diagnostics including sample size, score, baseline mean/std, and method.
    """
    category_expenses = [e for e in all_expenses if e.category == target_expense.category]
    category_amounts = [e.amount for e in category_expenses if e.id != target_expense.id]

    if not category_amounts:
        # First transaction in category
        return AnomalyDiagnostic(
            expense_id=target_expense.id,
            amount=target_expense.amount,
            category=target_expense.category,
            merchant=target_expense.merchant,
            expense_date=target_expense.expense_date,
            is_anomaly=False,
            anomaly_score=0.0,
            detection_method="insufficient_data",
            baseline_mean=target_expense.amount,
            baseline_std=0.0,
            training_sample_size=1,
            explanation=f"First transaction recorded in category '{target_expense.category}'. Insufficient historical baseline data."
        )

    cat_mean = float(np.mean(category_amounts))
    cat_std = float(np.std(category_amounts)) if len(category_amounts) > 1 else 0.0

    total_samples = len(all_expenses)

    # Check if scikit-learn is available and sample size >= 10
    has_sklearn = False
    try:
        from sklearn.ensemble import IsolationForest
        has_sklearn = True
    except ImportError:
        has_sklearn = False

    if has_sklearn and total_samples >= 10:
        try:
            # Build feature array: [amount, category_ratio_to_mean]
            features = []
            for e in all_expenses:
                c_amt = [x.amount for x in all_expenses if x.category == e.category]
                m = np.mean(c_amt) if c_amt else e.amount
                features.append([e.amount, e.amount / max(m, 0.01)])

            features = np.array(features)
            target_feat = np.array([[target_expense.amount, target_expense.amount / max(cat_mean, 0.01)]])

            clf = IsolationForest(contamination=0.1, random_state=42)
            clf.fit(features)

            pred = clf.predict(target_feat)[0]  # -1 = anomaly, 1 = normal
            dec_score = float(clf.decision_function(target_feat)[0])
            # Decision function: lower values represent higher anomaly degree
            anomaly_score = round(float(1.0 - dec_score), 4)

            is_anomaly = bool(pred == -1 or target_expense.amount > (cat_mean + 2.5 * max(cat_std, 10.0)))

            return AnomalyDiagnostic(
                expense_id=target_expense.id,
                amount=target_expense.amount,
                category=target_expense.category,
                merchant=target_expense.merchant,
                expense_date=target_expense.expense_date,
                is_anomaly=is_anomaly,
                anomaly_score=anomaly_score,
                detection_method="ml_isolation_forest",
                baseline_mean=round(cat_mean, 2),
                baseline_std=round(cat_std, 2),
                training_sample_size=total_samples,
                explanation=(
                    f"Local ML IsolationForest evaluation ({total_samples} training samples). "
                    f"Transaction amount ${target_expense.amount:.2f} vs category mean ${cat_mean:.2f} (std: ${cat_std:.2f}). "
                    f"{'Flagged as unusual anomaly.' if is_anomaly else 'Within normal spending distribution.'}"
                )
            )
        except Exception as err:
            pass  # Fallback to statistical baseline

    # Baseline Statistical Metric (Z-score & Category multiplier)
    z_score = ((target_expense.amount - cat_mean) / cat_std) if cat_std > 0 else 0.0
    multiplier = target_expense.amount / max(cat_mean, 0.01)

    is_anomaly = (z_score >= 2.5) or (multiplier >= 2.5 and target_expense.amount > 50.0)
    method = "baseline_zscore" if len(category_amounts) >= 3 else "insufficient_data"

    explanation = (
        f"Baseline statistical evaluation ({len(category_amounts)} category samples). "
        f"Amount ${target_expense.amount:.2f} is {multiplier:.1f}x the category baseline mean of ${cat_mean:.2f}."
    )

    return AnomalyDiagnostic(
        expense_id=target_expense.id,
        amount=target_expense.amount,
        category=target_expense.category,
        merchant=target_expense.merchant,
        expense_date=target_expense.expense_date,
        is_anomaly=is_anomaly,
        anomaly_score=round(z_score, 2),
        detection_method=method,
        baseline_mean=round(cat_mean, 2),
        baseline_std=round(cat_std, 2),
        training_sample_size=len(category_amounts),
        explanation=explanation
    )
