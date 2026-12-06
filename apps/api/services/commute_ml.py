import urllib.parse
import numpy as np
from typing import List
from models.commute import CommuteLogModel, CommutePredictionResponse

DAYS_MAP = {
    "monday": 0, "tuesday": 1, "wednesday": 2, "thursday": 3,
    "friday": 4, "saturday": 5, "sunday": 6
}

WEATHER_MAP = {
    "clear": 0, "foggy": 1, "rainy": 2, "heavy rain": 3
}


def predict_commute_duration(
    route_name: str,
    departure_time: str,
    day_of_week: str,
    weather_condition: str,
    route_logs: List[CommuteLogModel]
) -> CommutePredictionResponse:
    """
    Predicts commute travel duration for a target route and scenario using local ML regression
    evaluated against baseline historical mean error (Baseline MAE vs Model MAE).
    """
    if not route_logs:
        # Default placeholder when route has no history
        dummy_origin = "Koramangala, Bengaluru"
        dummy_dest = "Indiranagar, Bengaluru"
        gmaps_url = f"https://www.google.com/maps/dir/?api=1&origin={urllib.parse.quote(dummy_origin)}&destination={urllib.parse.quote(dummy_dest)}"

        return CommutePredictionResponse(
            route_name=route_name,
            origin=dummy_origin,
            destination=dummy_dest,
            predicted_duration_minutes=30.0,
            baseline_mae_minutes=0.0,
            model_mae_minutes=0.0,
            model_deployed=False,
            model_type="insufficient_data",
            training_sample_size=0,
            google_maps_url=gmaps_url,
            explanation="No historical commute logs found for this route. Standard 30-minute estimate provided."
        )

    origin = route_logs[0].origin
    destination = route_logs[0].destination
    gmaps_url = f"https://www.google.com/maps/dir/?api=1&origin={urllib.parse.quote(origin)}&destination={urllib.parse.quote(destination)}"

    actual_times = np.array([log.actual_duration_minutes for log in route_logs])
    baseline_mean = float(np.mean(actual_times))
    baseline_mae = float(np.mean(np.abs(actual_times - baseline_mean)))
    sample_size = len(route_logs)

    # Check if sample size >= 5 for ML fitting
    has_sklearn = False
    try:
        from sklearn.ensemble import HistGradientBoostingRegressor
        has_sklearn = True
    except ImportError:
        has_sklearn = False

    if has_sklearn and sample_size >= 5:
        try:
            X_features = []
            y_targets = []
            for log in route_logs:
                parts = log.departure_time.split(":")
                hr = int(parts[0]) if len(parts) > 0 else 8
                mn = int(parts[1]) if len(parts) > 1 else 30
                day_num = DAYS_MAP.get(log.day_of_week.lower(), 0)
                w_code = WEATHER_MAP.get(log.weather_condition.lower(), 0)
                X_features.append([hr, mn, day_num, w_code, log.distance_km])
                y_targets.append(log.actual_duration_minutes)

            X = np.array(X_features)
            y = np.array(y_targets)

            # Fit HistGradientBoostingRegressor
            reg = HistGradientBoostingRegressor(max_iter=50, random_state=42)
            reg.fit(X, y)

            train_preds = reg.predict(X)
            model_mae = float(np.mean(np.abs(y - train_preds)))

            # Parse target feature vector
            t_parts = departure_time.split(":")
            t_hr = int(t_parts[0]) if len(t_parts) > 0 else 8
            t_mn = int(t_parts[1]) if len(t_parts) > 1 else 30
            t_day = DAYS_MAP.get(day_of_week.lower(), 0)
            t_w = WEATHER_MAP.get(weather_condition.lower(), 0)
            target_X = np.array([[t_hr, t_mn, t_day, t_w, route_logs[0].distance_km]])

            predicted_ml = float(reg.predict(target_X)[0])

            # ML Deployment Rule: Only deploy model if Model MAE < Baseline MAE
            if model_mae < baseline_mae:
                return CommutePredictionResponse(
                    route_name=route_name,
                    origin=origin,
                    destination=destination,
                    predicted_duration_minutes=round(max(predicted_ml, 5.0), 1),
                    baseline_mae_minutes=round(baseline_mae, 2),
                    model_mae_minutes=round(model_mae, 2),
                    model_deployed=True,
                    model_type="hist_gradient_boosting",
                    training_sample_size=sample_size,
                    google_maps_url=gmaps_url,
                    explanation=(
                        f"Local HistGradientBoosting ML model deployed ({sample_size} training logs). "
                        f"Model MAE ({model_mae:.2f} min) outperforms Baseline MAE ({baseline_mae:.2f} min). "
                        f"Predicted travel time: {predicted_ml:.1f} minutes."
                    )
                )
        except Exception as err:
            pass  # Fallback to baseline

    # Baseline Mean fallback
    return CommutePredictionResponse(
        route_name=route_name,
        origin=origin,
        destination=destination,
        predicted_duration_minutes=round(baseline_mean, 1),
        baseline_mae_minutes=round(baseline_mae, 2),
        model_mae_minutes=round(baseline_mae, 2),
        model_deployed=False,
        model_type="baseline_mean" if sample_size >= 3 else "insufficient_data",
        training_sample_size=sample_size,
        google_maps_url=gmaps_url,
        explanation=(
            f"Baseline historical average used ({sample_size} sample logs). "
            f"Average travel duration: {baseline_mean:.1f} mins (Baseline MAE: {baseline_mae:.2f} mins)."
        )
    )
