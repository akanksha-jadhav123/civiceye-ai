import os
import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google import genai
import json

app = FastAPI(title="CivicEye AI Service")

# --- Gemini Setup ---
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "PASTE_YOUR_GEMINI_API_KEY_HERE")
client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None
MODEL_NAME = "gemini-1.5-flash-latest"

MODEL_PATH = "models/text_clf.pkl"
model = None

@app.on_event("startup")
def load_model():
    global model
    if os.path.exists(MODEL_PATH):
        model = joblib.load(MODEL_PATH)
        print("✅ Complaint Classifier loaded.")

class ClassifyRequest(BaseModel):
    text: str

class ClassifyResponse(BaseModel):
    category: str
    confidence: float
    priority: str
    summary: str

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/classify", response_model=ClassifyResponse)
def classify_text(req: ClassifyRequest):
    if not model: raise HTTPException(status_code=503, detail="AI model not loaded")

    # 1. Traditional ML for Category
    category = model.predict([req.text])[0]
    probabilities = model.predict_proba([req.text])[0]
    confidence = float(max(probabilities))

    # 2. LLM for Priority & Summary
    try:
        prompt = f"""
        Analyze this civic complaint: "{req.text}"

        Return ONLY a JSON object with two keys:
        "priority": Must be exactly one of "LOW", "MEDIUM", "HIGH", or "CRITICAL".
        (If there is danger to life, like a live wire or deep hole, it is CRITICAL).

        "summary": A 1-sentence professional summary for a municipal worker.
        """

        response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
        # Clean the response to ensure it's valid JSON
        clean_text = response.text.replace("```json", "").replace("```", "").strip()
        ai_data = json.loads(clean_text)

        priority = ai_data.get("priority", "MEDIUM")
        summary = ai_data.get("summary", req.text[:50] + "...")
    except Exception as e:
        print(f"LLM Error: {e}")
        priority = "MEDIUM"
        summary = "Summary unavailable."

    return ClassifyResponse(
        category=category,
        confidence=round(confidence, 4),
        priority=priority,
        summary=summary
    )

@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    # ... (Keep your existing chat code exactly as it is) ...
    try:
        system_prompt = "You are CivicBot, a helpful AI assistant for a city management app called CivicEye."
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=f"{system_prompt}\n\nCitizen Question: {req.message}"
        )
        return ChatResponse(reply=response.text)
    except Exception as e:
        return ChatResponse(reply="Sorry, my AI brain is a bit tired right now.")