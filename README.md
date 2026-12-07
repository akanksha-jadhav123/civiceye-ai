# 🏙️ CivicEye AI
**AI-Powered Civic Issue Reporting and Intelligent Municipal Management Platform**

CivicEye AI is a full-stack, multi-role platform that connects citizens, municipal administrators, and field workers. It uses Machine Learning to automatically categorize civic issues from text descriptions and provides a complete end-to-end workflow from reporting to resolution.

## 🚀 Features

### 👤 Citizen Portal
- Secure registration and JWT authentication.
- Report issues with photos (Cloudinary upload), description, and GPS location.
- Interactive Leaflet map to drop a pin on the exact issue location.
- **AI Integration:** Real-time NLP classification of complaints (e.g., "Pothole", "Garbage") via a Python FastAPI microservice.
- Track complaint status and view resolution proofs.

### 🏢 Admin Dashboard
- Interactive dashboard with live statistics (Total, Critical, Resolved).
- City-wide Leaflet map showing all reported issues as pins.
- Manage complaints: Change status, approve, reject, or assign to field workers.
- Verify resolutions by comparing "Before" and "After" photos.
- Official resolution closing.

### 🦺 Field Worker App
- Mobile-first UI for field workers.
- View assigned tasks with descriptions and locations.
- Update task status (Accept → In Progress → Completed).
- Upload "After" photos to prove the work is done.

---

## 🛠️ Technology Stack
- **Frontend:** React (Vite), TypeScript, Tailwind CSS, React Router, Leaflet (Maps).
- **Backend:** Node.js, Express.js, MySQL (mysql2), JWT, Cloudinary (Image Storage), Multer, Zod (Validation).
- **AI Service:** Python, FastAPI, Scikit-learn (TF-IDF + Logistic Regression), Uvicorn.
- **Database:** MySQL 8 (Dockerized).

---

## 🏗️ Architecture
CivicEye AI is built as a microservice architecture:
1. **Frontend (Port 5173)** communicates with the Backend via REST API.
2. **Backend (Port 4000)** handles all business logic, database transactions, and image uploads.
3. **AI Service (Port 8000)** receives text from the backend and returns the predicted category asynchronously.
4. **MySQL (Port 3307)** stores all relational data.

---

## 💻 Local Setup Guide

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- Docker Desktop
- Cloudinary Account (Free Tier)

### 1. Database Setup
Start the MySQL container:
```bash
docker compose -f docker-compose.dev.yml up -d