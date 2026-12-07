import os
import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

# 1. A small seed dataset for training
data = [
    ("Large pothole on the road causing traffic", "ROAD_DAMAGE"),
    ("Cracked street and broken asphalt", "ROAD_DAMAGE"),
    ("Garbage not collected for 3 days, smells bad", "GARBAGE"),
    ("Trash pile near the park", "GARBAGE"),
    ("Sewage water overflowing on the street", "DRAINAGE"),
    ("Drain is blocked and water is not flowing", "DRAINAGE"),
    ("Water pipe burst, clean water wasting", "WATER_LEAKAGE"),
    ("Leaking tap in the public park", "WATER_LEAKAGE"),
    ("Streetlight is broken and it is dark at night", "STREETLIGHT"),
    ("No light working on the main road", "STREETLIGHT"),
    ("Heavy rain caused flooding on the road", "WATERLOGGING"),
    ("Waterlogged street, cars are stuck", "WATERLOGGING"),
    ("Public bench is broken and damaged", "PUBLIC_INFRA"),
    ("Bus stop shelter is falling apart", "PUBLIC_INFRA"),
    ("Big hole in the middle of the road", "ROAD_DAMAGE"),
    ("Dumpster is overflowing with trash", "GARBAGE"),
    ("Foul smell from the open drain", "DRAINAGE"),
    ("Pipeline leaking water continuously", "WATER_LEAKAGE"),
    ("Lamp post is not turning on", "STREETLIGHT"),
    ("Road is completely flooded", "WATERLOGGING"),
]

texts = [d[0] for d in data]
labels = [d[1] for d in data]

# 2. Build a Machine Learning Pipeline (TF-IDF + Logistic Regression)
pipeline = Pipeline([
    ('tfidf', TfidfVectorizer(stop_words='english')),
    ('clf', LogisticRegression(random_state=42))
])

# 3. Train the model
print("Training NLP model...")
pipeline.fit(texts, labels)

# 4. Save the model to disk
os.makedirs("models", exist_ok=True)
joblib.dump(pipeline, "models/text_clf.pkl")
print("✅ Model trained and saved to models/text_clf.pkl")