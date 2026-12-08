import os
import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from google import genai

app = FastAPI(title="CivicEye AI Service")

# --- Gemini Setup ---
# Replace this with your actual key
GEMINI_API_KEY = os.getenv("GOOGLE_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None
# NEW MODEL NAME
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
    category = model.predict([req.text])[0]
    probabilities = model.predict_proba([req.text])[0]
    confidence = float(max(probabilities))
    return ClassifyResponse(category=category, confidence=round(confidence, 4))

@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    try:
        print(f"--> Received message: {req.message}")
        
        system_prompt = """You are CivicBot, a helpful AI assistant for a city management app called CivicEye. 
        You can answer general knowledge questions, but you should also guide citizens on how to report issues, check their status, and remind them about emergency protocols. 
        Keep your answers concise, friendly, and helpful. Use bullet points if needed."""
        
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=f"{system_prompt}\n\nCitizen Question: {req.message}"
        )
        
        print(f"<-- Gemini replied successfully")
        return ChatResponse(reply=response.text)
        
    except Exception as e:
        # THIS WILL PRINT THE EXACT ERROR IN YOUR TERMINAL
        print(f"❌ GEMINI ERROR: {str(e)}")
        return ChatResponse(reply=f"DEBUG ERROR: {str(e)}")
