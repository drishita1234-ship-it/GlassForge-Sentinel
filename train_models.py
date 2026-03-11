import os
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import classification_report, mean_absolute_error
import joblib

def main():
    print("Loading dataset...")
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_path = os.path.join(base_dir, "../data/predictive_maintenance_rollers.csv")
    
    df = pd.read_csv(data_path)
    print(f"Dataset loaded with {len(df)} rows.")

    # Features expected by main.py
    features = [
        "temperature",
        "vibration",
        "rpm",
        "load",
        "wear",
        "thermal_stress",
        "vibration_spike"
    ]

    # Targets
    X = df[features]
    y_anomaly = df["failure_flag"]
    y_rul = df["remaining_life"]

    print("Splitting data...")
    X_train, X_test, y_ano_train, y_ano_test, y_rul_train, y_rul_test = train_test_split(
        X, y_anomaly, y_rul, test_size=0.2, random_state=42
    )

    print("Training Anomaly Model (RandomForestClassifier)...")
    anomaly_model = RandomForestClassifier(n_estimators=50, max_depth=10, random_state=42, n_jobs=-1)
    anomaly_model.fit(X_train, y_ano_train)

    print("Evaluating Anomaly Model...")
    ano_preds = anomaly_model.predict(X_test)
    print(classification_report(y_ano_test, ano_preds))

    print("Training RUL Model (RandomForestRegressor)...")
    rul_model = RandomForestRegressor(n_estimators=50, max_depth=10, random_state=42, n_jobs=-1)
    rul_model.fit(X_train, y_rul_train)

    print("Evaluating RUL Model...")
    rul_preds = rul_model.predict(X_test)
    mae = mean_absolute_error(y_rul_test, rul_preds)
    print(f"RUL Model MAE: {mae:.2f} hours")

    # Ensure models directory exists
    models_dir = os.path.join(base_dir, "../models")
    os.makedirs(models_dir, exist_ok=True)

    print("Saving models...")
    joblib.dump(anomaly_model, os.path.join(models_dir, "anomaly_model.pkl"))
    joblib.dump(rul_model, os.path.join(models_dir, "rul_model.pkl"))
    print("Models saved successfully to /models/")

if __name__ == "__main__":
    main()
