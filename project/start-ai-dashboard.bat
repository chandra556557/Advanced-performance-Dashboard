@echo off
echo ========================================
echo  AI-Powered Log Analysis Dashboard
echo  Starting Fluentd + Backend + Frontend
echo ========================================

echo.
echo [1/4] Checking Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not installed or not running
    echo Please install Docker Desktop and try again
    pause
    exit /b 1
)

echo [2/4] Starting Fluentd and services with Docker Compose...
cd /d "%~dp0backend"
docker-compose -f docker-compose.yml up -d fluentd redis

echo.
echo [3/4] Starting Backend API Server...
start "Backend API" cmd /k "cd /d %~dp0backend && npm start"

echo.
echo [4/4] Starting Frontend Development Server...
timeout /t 3 /nobreak >nul
start "Frontend Dev" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo ========================================
echo  AI Dashboard Started Successfully!
echo ========================================
echo.
echo Services:
echo  - Fluentd:  http://localhost:9880 (HTTP input)
echo  - Backend:  http://localhost:3001 (API)
echo  - Frontend: http://localhost:5173 (Dashboard)
echo  - WebSocket: ws://localhost:3002 (Real-time)
echo.
echo To view logs: docker-compose -f backend/docker-compose.yml logs -f fluentd
echo To stop all:  docker-compose -f backend/docker-compose.yml down
echo.
echo Opening AI Dashboard in browser...
timeout /t 5 /nobreak >nul
start http://localhost:5173

pause