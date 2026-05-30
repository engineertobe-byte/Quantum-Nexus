# Quantum Nexus

A full-stack quantum computing educational platform.

## Structure

- `backend/` — FastAPI + Groq AI tutor proxy (port **8080**)
- `frontend/` — React + Vite + 3D Bloch sphere simulator (port **5173**)

## Quick start (Windows)

Double-click or run from terminal:

```powershell
# Terminal 1 — Backend
cd "c:\Users\hp\Downloads\quantum nexus\backend"
.\start.bat

# Terminal 2 — Frontend
cd "c:\Users\hp\Downloads\quantum nexus\frontend"
.\start.bat
```

Or manually (no venv activation needed):

```powershell
# Backend
cd backend
python -m venv venv
venv\Scripts\python.exe -m pip install -r requirements.txt
venv\Scripts\uvicorn.exe main:app --reload --host 127.0.0.1 --port 8080

# Frontend
cd frontend
npm install
npm install three @react-three/fiber@8.17.10 @react-three/drei@9.117.3 --legacy-peer-deps
npm run dev
```

Open http://localhost:5173

## Test

```powershell
Invoke-RestMethod http://127.0.0.1:8080/health
```

## Notes

- Use the **`quantum nexus`** folder — not the old `Downloads\backend` path.
- Port 8000 may be blocked on Windows; backend uses **8080**.
- Groq model: `llama-3.3-70b-versatile` (the old `llama3-70b-8192` was decommissioned).
