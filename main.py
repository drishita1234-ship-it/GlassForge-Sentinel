from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import os

app = FastAPI()

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods (GET, POST, etc.)
    allow_headers=["*"],  # Allows all headers
)

# Load trained models
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
anomaly_model = joblib.load(os.path.join(BASE_DIR, "../models/anomaly_model.pkl"))
rul_model = joblib.load(os.path.join(BASE_DIR, "../models/rul_model.pkl"))

# Feature list used for ML models
features = [
    "temperature",
    "vibration",
    "rpm",
    "load",
    "wear",
    "thermal_stress",
    "vibration_spike"
]

class SensorData(BaseModel):
    temperature: float
    vibration: float
    rpm: float
    load: float
    wear: float
    thermal_stress: float
    vibration_spike: float

# Home endpoint
@app.get("/")
def home():
    return {"message": "Predictive Roller Failure API running"}

@app.get("/health")
def health_check():
    return {"status": "online"}


# Health score calculation
def calculate_health_score(temp, vib, wear):

    score = 100

    score -= temp * 0.02
    score -= vib * 50
    score -= wear * 40

    return max(score, 0)


# Prediction endpoint
@app.post("/predict")
def predict(data: SensorData):

    # Convert input to DataFrame
    data_dict = data.model_dump() if hasattr(data, 'model_dump') else data.dict()
    df = pd.DataFrame([data_dict])
    X = df[features]

    # Run models
    anomaly = anomaly_model.predict(X)[0]
    rul = rul_model.predict(X)[0]

    # Calculate health score
    health = calculate_health_score(
        data_dict["temperature"],
        data_dict["vibration"],
        data_dict["wear"]
    )

    # Determine status
    if health > 80:
        status = "Healthy"
    elif health > 50:
        status = "Warning"
    else:
        status = "Critical"

    return {
        "anomaly": int(anomaly),
        "remaining_life": float(rul),
        "health_score": round(health, 2),
        "status": status
    }

# WebSocket endpoint
@app.websocket("/ws/predict")
async def websocket_predict(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            payload = await websocket.receive_json()
            
            # Support both single objects and arrays for batching
            is_list = isinstance(payload, list)
            data_list = payload if is_list else [payload]
            
            results = []
            for data in data_list:
                req_id = data.get("id")
                features_data = {k: v for k, v in data.items() if k != "id"}
                df = pd.DataFrame([features_data])
                X = df[features]
                
                # Run models
                anomaly = anomaly_model.predict(X)[0]
                rul = rul_model.predict(X)[0]
                
                # Calculate health score
                health = calculate_health_score(
                    features_data.get("temperature", 0),
                    features_data.get("vibration", 0),
                    features_data.get("wear", 0)
                )
                
                # Determine status
                if health > 80:
                    status = "Healthy"
                elif health > 50:
                    status = "Warning"
                else:
                    status = "Critical"
                    
                results.append({
                    "id": req_id,
                    "anomaly": int(anomaly),
                    "remaining_life": float(rul),
                    "health_score": round(health, 2),
                    "status": status
                })
                
            await websocket.send_json(results if is_list else results[0])
    except WebSocketDisconnect:
        print("Client disconnected from WebSocket")