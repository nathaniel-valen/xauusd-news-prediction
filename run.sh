#!/usr/bin/env bash

# ========================================================
#   FOREX NEWS PRE-RELEASE INTELLIGENCE - STARTUP SCRIPT
# ========================================================

# Colors for terminal output
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${CYAN}==========================================================${NC}"
echo -e "${YELLOW}   FOREX NEWS PRE-RELEASE INTELLIGENCE PLATFORM          ${NC}"
echo -e "${CYAN}==========================================================${NC}"

# Get directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

# 1. Detect Python venv (Windows vs Linux/macOS)
if [ -f "$SCRIPT_DIR/backend/venv/Scripts/python.exe" ]; then
    PYTHON_CMD="$SCRIPT_DIR/backend/venv/Scripts/python.exe"
elif [ -f "$SCRIPT_DIR/backend/venv/bin/python" ]; then
    PYTHON_CMD="$SCRIPT_DIR/backend/venv/bin/python"
else
    PYTHON_CMD="python"
fi

# Function to clean up child processes on exit (Ctrl+C)
cleanup() {
    echo -e "\n${YELLOW}Mematikan server Backend dan Frontend...${NC}"
    if [ -n "$BACKEND_PID" ]; then
        kill "$BACKEND_PID" 2>/dev/null
    fi
    if [ -n "$FRONTEND_PID" ]; then
        kill "$FRONTEND_PID" 2>/dev/null
    fi
    echo -e "${GREEN}Semua server telah dihentikan secara aman.${NC}"
    exit 0
}

# Trap SIGINT (Ctrl+C) and SIGTERM
trap cleanup SIGINT SIGTERM EXIT

# 2. Start Backend FastAPI
echo -e "\n${GREEN}[1/2] Menjalankan Backend Engine (FastAPI) di http://localhost:8000 ...${NC}"
cd "$SCRIPT_DIR/backend"
"$PYTHON_CMD" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

# Brief pause to let backend initialize
sleep 2

# 3. Start Frontend Next.js
echo -e "${GREEN}[2/2] Menjalankan Frontend Dashboard (Next.js) di http://localhost:3000 ...${NC}"
cd "$SCRIPT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

echo -e "\n${CYAN}==========================================================${NC}"
echo -e "${GREEN}✓ Platform Berhasil Berjalan!${NC}"
echo -e "• Frontend Web Dashboard : ${YELLOW}http://localhost:3000${NC}"
echo -e "• Backend API Docs (Docs): ${YELLOW}http://localhost:8000/docs${NC}"
echo -e "${CYAN}==========================================================${NC}"
echo -e "Tekan ${RED}[Ctrl + C]${NC} untuk menghentikan kedua server sekaligus.\n"

# Keep script running and wait for both background jobs
wait "$BACKEND_PID" "$FRONTEND_PID"
