import joblib 

# Load your scaler
scaler = joblib.load("ml/scaler.pkl")  # Adjust path if needed

# Check if feature names are stored
if hasattr(scaler, "feature_names_in_"):
    print(list(scaler.feature_names_in_))
else:
    print("❌ This scaler does not store feature names. You'll need to check the training code to know the order.")
