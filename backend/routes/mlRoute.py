# backend/routes/mlRoute.py
from flask import Blueprint, request, jsonify
import joblib
import os
import traceback

router = Blueprint('mlRouter', __name__)

# ======== PATHS ========
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "../ml/best_loan_approval_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "../ml/scaler.pkl")

# ======== LOAD MODEL & SCALER ========
try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    print("✅ Model and scaler loaded successfully")
except Exception as e:
    print("❌ Error loading model/scaler:", str(e))
    model, scaler = None, None

# ======== MAPPINGS ========
EDUCATION_MAP = {
    "less than high school": 0,
    "high school": 1,
    "undergraduate": 2,
    "bachelor": 3,
    "graduate": 4,
    "master": 5,
    "phd": 6
}

EMPLOYMENT_MAP = {
    "unemployed": 0,
    "self_employed": 1,
    "freelance": 1,
    "salaried": 2
}

def map_education(value):
    if isinstance(value, str):
        return EDUCATION_MAP.get(value.strip().lower(), 0)
    return int(value)

def map_employment(value):
    if isinstance(value, str):
        return EMPLOYMENT_MAP.get(value.strip().lower(), 0)
    return int(value)

def map_bool(value):
    if isinstance(value, str):
        return 1 if value.strip().lower() in ["yes", "true", "y", "1", "on_time"] else 0
    if isinstance(value, (int, float)):
        return 1 if value == 1 else 0
    if isinstance(value, bool):
        return 1 if value else 0
    return 0

@router.route("/predict-score", methods=["POST"])
def predict_score():
    if model is None or scaler is None:
        return jsonify({"error": "Model or scaler not loaded"}), 500

    try:
        data = request.get_json()

        # Features in SAME order as training
        features = [
            int(data.get("age", 0)),
            map_education(data.get("education_level", "")),
            map_employment(data.get("employment_type", "")),
            float(data.get("annual_income", 0)),
            float(data.get("monthly_income", 0)),
            map_bool(data.get("rent_paid_on_time_last_12m", 0)),
            map_bool(data.get("utility_bills_paid_on_time_last_12m", 0)),
            float(data.get("mobile_recharge_frequency", 0)),
            float(data.get("income_stability_score", 0)),
            float(data.get("monthly_debt_payments", 0)),
            float(data.get("utility_bills_payment_ratio", 0))
        ]

        # Scale features
        scaled_input = scaler.transform([features])

        # Predict score
        predicted_score = float(model.predict(scaled_input)[0])
        predicted_score = max(300, min(850, predicted_score))  # clamp

        # Loan approval
        loan_approved = predicted_score >= 650

        # Risk level
        if predicted_score >= 750:
            risk_level = "Low"
        elif predicted_score >= 650:
            risk_level = "Medium"
        else:
            risk_level = "High"

        # Simple breakdown (example — replace with SHAP or actual logic if needed)
        breakdown = [
            {"factor": "Age", "points": features[0] / 10, "description": "Older age often indicates stable history."},
            {"factor": "Education Level", "points": features[1] * 5, "description": "Higher education tends to correlate with stability."},
            {"factor": "Employment Type", "points": features[2] * 10, "description": "Salaried roles typically score higher."},
            {"factor": "Annual Income", "points": features[3] / 10000, "description": "Higher income increases repayment ability."},
            {"factor": "On-time Rent Payments", "points": features[5] * 15, "description": "Timely rent payments improve trustworthiness."},
            {"factor": "On-time Utility Payments", "points": features[6] * 10, "description": "Consistent bill payments improve score."},
        ]

        return jsonify({
            "credit_score": round(predicted_score, 2),
            "loan_approved": loan_approved,
            "riskLevel": risk_level,
            "breakdown": breakdown
        })

    except Exception as e:
        print("🔥 Prediction error:", str(e))
        traceback.print_exc()
        return jsonify({"error": "Prediction failed", "details": str(e)}), 500
