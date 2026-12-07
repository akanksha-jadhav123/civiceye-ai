import os
import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional

app = FastAPI(title="CivicEye AI Service")

# Load the NLP model on startup
MODEL_PATH = "models/text_clf.pkl"
model = None

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print("✅ NLP Model loaded successfully.")
    else:
        print("⚠️ Model not found. Please run train_model.py first.")

# Define the request schema
class ClassifyRequest(BaseModel):
    text: str

# Define the response schema
class ClassifyResponse(BaseModel):
    category: str
    confidence: float

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "ai", "model_loaded": model is not None}

@app.post("/classify", response_model=ClassifyResponse)
def classify_text(req: ClassifyRequest):
    if not model:
        raise HTTPException(status_code=503, detail="AI model not loaded")
    
    if not req.text or len(req.text.strip()) < 5:
        raise HTTPException(status_code=400, detail="Text too short")

    # Predict category
    category = model.predict([req.text])[0]
    
    # Get confidence score
    probabilities = model.predict_proba([req.text])[0]
    confidence = float(max(probabilities))

    return ClassifyResponse(category=category, confidence=round(confidence, 4))