# backend/training/train_model.py
import pandas as pd
import joblib
import os
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestRegressor

# ======== FILE PATHS ========
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "alternative_credit_synthetic_dataset.csv")
MODEL_PATH = os.path.join(BASE_DIR, "../ml/best_loan_approval_model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "../ml/scaler.pkl")

# ======== LOAD DATA ========
df = pd.read_csv(DATA_PATH)

# ======== SCALE CREDIT SCORE TO 300–850 ========
if "CreditScore" in df.columns:
    df["CreditScore"] = 300 + (df["CreditScore"] - df["CreditScore"].min()) * (
        550 / (df["CreditScore"].max() - df["CreditScore"].min())
    )

# ======== FEATURE MAPPING ========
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

def map_bool(value):
    if isinstance(value, str):
        return 1 if value.strip().lower() in ["yes", "true", "y", "1", "on_time"] else 0
    if isinstance(value, (int, float)):
        return 1 if value == 1 else 0
    if isinstance(value, bool):
        return 1 if value else 0
    return 0

# ======== APPLY MAPPING ========
df['EducationLevel'] = df['EducationLevel'].map(lambda x: EDUCATION_MAP.get(str(x).strip().lower(), 0))
df['EmploymentStatus'] = df['EmploymentStatus'].map(lambda x: EMPLOYMENT_MAP.get(str(x).strip().lower(), 0))
df['RentPaidOnTimeLast12m'] = df['RentPaidOnTimeLast12m'].map(map_bool)
df['UtilityBillsPaidOnTimeLast12m'] = df['UtilityBillsPaidOnTimeLast12m'].map(map_bool)

# ======== SELECT EXACT 11 FEATURES ========
features = [
    "Age",
    "EducationLevel",
    "EmploymentStatus",
    "AnnualIncome",
    "MonthlyIncome",
    "RentPaidOnTimeLast12m",
    "UtilityBillsPaidOnTimeLast12m",
    "MobileRechargeFrequency",
    "IncomeStabilityScore",
    "MonthlyDebtPayments",
    "UtilityBillsPaymentRatio"
]

target = "CreditScore"  # Predict score, not loan approval

# ======== DROP MISSING ROWS ========
df = df.dropna(subset=features + [target])

# ======== X & y ========
X = df[features]
y = df[target]

# ======== SCALE FEATURES ========
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# ======== TRAIN REGRESSOR ========
model = RandomForestRegressor(random_state=42)
model.fit(X_scaled, y)

# ======== SAVE MODEL & SCALER ========
joblib.dump(model, MODEL_PATH)
joblib.dump(scaler, SCALER_PATH)

print(f"✅ Model trained and saved at {MODEL_PATH}")
print(f"✅ Scaler saved at {SCALER_PATH}")
