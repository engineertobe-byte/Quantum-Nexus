@echo off
cd /d "%~dp0"
if not exist node_modules (
  call npm install
  call npm install three @react-three/fiber@8.17.10 @react-three/drei@9.117.3 --legacy-peer-deps
)
echo Starting Quantum Nexus frontend on http://localhost:5173
call npm run dev
