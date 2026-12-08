import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# 1. Training Data: Intents and their variations
data = [
    # --- GREETING ---
    ("hi", "GREETING"), ("hello", "GREETING"), ("hey", "GREETING"), ("greetings", "GREETING"),
    ("good morning", "GREETING"), ("good afternoon", "GREETING"), ("what's up", "GREETING"),
    
    # --- STATS ---
    ("stats", "STATS"), ("statistics", "STATS"), ("how many issues", "STATS"), 
    ("how many complaints", "STATS"), ("total issues", "STATS"), ("show me city stats", "STATS"),
    ("tell me the numbers", "STATS"), ("how many resolved", "STATS"),
    
    # --- MY STATUS ---
    ("my status", "MY_STATUS"), ("track my complaint", "MY_STATUS"), ("where is my issue", "MY_STATUS"),
    ("update on my report", "MY_STATUS"), ("check my ticket", "MY_STATUS"), ("my complaint status", "MY_STATUS"),
    
    # --- HOW TO REPORT ---
    ("how to report", "HOW_TO_REPORT"), ("how do i complain", "HOW_TO_REPORT"),
    ("where can i upload a photo", "HOW_TO_REPORT"), ("report an issue", "HOW_TO_REPORT"),
    ("how does this app work", "HOW_TO_REPORT"), ("guide me to report", "HOW_TO_REPORT"),
    
    # --- SEARCH GARBAGE ---
    ("garbage locations", "SEARCH_GARBAGE"), ("where is the trash", "SEARCH_GARBAGE"),
    ("any garbage issues", "SEARCH_GARBAGE"), ("show me waste reports", "SEARCH_GARBAGE"),
    ("find previous garbage", "SEARCH_GARBAGE"), ("tell me about trash", "SEARCH_GARBAGE"),
    
    # --- SEARCH POTHOLE ---
    ("pothole locations", "SEARCH_POTHOLE"), ("where are the potholes", "SEARCH_POTHOLE"),
    ("any road damage", "SEARCH_POTHOLE"), ("show me road issues", "SEARCH_POTHOLE"),
    ("find previous potholes", "SEARCH_POTHOLE"), ("tell me about road damage", "SEARCH_POTHOLE"),
    
    # --- EMERGENCY ---
    ("emergency", "EMERGENCY"), ("fire", "EMERGENCY"), ("gas leak", "EMERGENCY"),
    ("live wire", "EMERGENCY"), ("danger", "EMERGENCY"), ("accident", "EMERGENCY"),
    ("someone is hurt", "EMERGENCY"), ("sparking", "EMERGENCY"), ("flooding", "EMERGENCY"),
]

texts = [d[0] for d in data]
labels = [d[1] for d in data]

# 2. Build the Pipeline (TF-IDF + Logistic Regression)
pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(ngram_range=(1, 2), stop_words='english')),
    ('clf', LogisticRegression(random_state=42))
])

# 3. Train and Save
print("Training Chatbot Intent Model...")
pipeline.fit(texts, labels)

os.makedirs("models", exist_ok=True)
joblib.dump(pipeline, "models/chat_clf.pkl")
print("✅ Chatbot Model trained and saved to models/chat_clf.pkl")