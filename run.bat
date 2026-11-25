@echo off
TITLE Forex News Pre-Release Intelligence Platform
echo ==========================================================
echo    FOREX NEWS PRE-RELEASE INTELLIGENCE PLATFORM
echo ==========================================================

echo [1/2] Menjalankan Backend Engine (FastAPI) di port 8000 ...
start "Forex Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && .\venv\Scripts\activate && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

echo [2/2] Menjalankan Frontend Dashboard (Next.js) di port 3000 ...
start "Forex Frontend (Next.js)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ==========================================================
echo Kedua server sedang berjalan di jendela terpisah!
echo • Frontend Web : http://localhost:3000
echo • API Docs     : http://localhost:8000/docs
echo ==========================================================
pause
