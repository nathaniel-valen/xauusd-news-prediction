# Start both Backend & Frontend in separate processes
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   FOREX NEWS PRE-RELEASE INTELLIGENCE PLATFORM           " -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Start Backend FastAPI Server
Write-Host "`n[1/2] Menjalankan Backend Engine (FastAPI) di http://localhost:8000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; .\venv\Scripts\activate; python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

# 2. Start Frontend Next.js Server
Write-Host "[2/2] Menjalankan Frontend Dashboard (Next.js) di http://localhost:3000 ..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; npm run dev"

Write-Host "`nKedua server berhasil dijalankan!" -ForegroundColor Cyan
Write-Host "• Frontend Web Dashboard : http://localhost:3000" -ForegroundColor White
Write-Host "• Backend API Docs (Docs): http://localhost:8000/docs`n" -ForegroundColor White
