@echo off
echo ==========================================================
echo Starting AI Vahana Mitra Full-Stack Platform...
echo Smarter Roads. Faster Repairs. Safer Cities.
echo ==========================================================

cd backend
start "AI Vahana Mitra API Server" python app.py
timeout /t 3 /nobreak >nul

echo Server started at http://localhost:5000
start http://localhost:5000
