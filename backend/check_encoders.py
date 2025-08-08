import joblib

encoders = joblib.load("ml/label_encoders.pkl")

for key, le in encoders.items():
    print(f"{key}: {list(le.classes_)}")
