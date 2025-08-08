import joblib
from sklearn.preprocessing import LabelEncoder

# Step 1: Create label encoders and fit them with expected values
encoders = {
    "utility_bill_payment": LabelEncoder().fit(["on_time", "late"]),
    "employment_type": LabelEncoder().fit(["salaried", "self_employed", "unemployed"]),
    "education_level": LabelEncoder().fit(["high_school", "bachelor", "master", "phd"])
}

# Step 2: Save to a new .pkl file
joblib.dump(encoders, "label_encoders.pkl")

print("✅ Encoders saved successfully.")
