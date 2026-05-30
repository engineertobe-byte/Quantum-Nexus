# ⚛️ Quantum Nexus 💜

> 🔮 A full-stack quantum computing educational platform — explore qubits, gates, and entanglement in the void.

---

## 🟣 Stack

| Layer | Tech | Port |
|-------|------|------|
| ⚡ Backend | FastAPI + Groq AI tutor | **8080** |
| ✨ Frontend | React + Vite + 3D Bloch sphere | **5173** |

---

## 🚀 Quick Start (Windows)

### 1️⃣ Clone & setup

git clone https://github.com/engineertobe-byte/Quantum-Nexus.git
cd Quantum-Nexus

Copy the env template and add your Groq key:

copy .env.example .env
# Edit .env → set GROQ_API_KEY=gsk_your_key_here

### 2️⃣ Backend ⚡

python -m venv venv
venv\Scripts\python.exe -m pip install -r requirements.txt
venv\Scripts\uvicorn.exe main:app --reload --host 127.0.0.1 --port 8080

### 3️⃣ Frontend ✨

Open a second terminal:

npm install
npm install three @react-three/fiber@8.17.10 @react-three/drei@9.117.3 --legacy-peer-deps
npm run dev

### 4️⃣ Launch 🌌

Open http://localhost:5173

Click the 💜 purple tutor orb → ask "What is superposition?"

---

## 🧪 Test

Invoke-RestMethod http://127.0.0.1:8080/health
# → { "status": "quantum foam stable" }

---

## ⚛️ Features

- 🔵 Bloch sphere — 3D qubit visualization
- 🎛️ Gate palette — H, X, Y, Z, S, T, CNOT, Measure
- 📚 4 lessons — Qubit → Superposition → Phase → Entanglement
- 🤖 AI tutor — Groq-powered, explains as you experiment
- 💾 Progress — saved in localStorage

---

## 🟣 Notes

- 🔐 Never commit .env — only .env.example
- 🚫 Port 8000 may be blocked on Windows → backend uses 8080
- 🧠 Groq model: llama-3.3-70b-versatile

---

⚛️ Built with curiosity · Quantum Nexus 💜

<div align="center">

🔮 *Where classical bits meet quantum states* 🔮

</div>
