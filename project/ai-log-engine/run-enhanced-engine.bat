@echo off
echo ========================================
echo   Enhanced AI Log Engine v2.0.0
echo ========================================
echo.
echo 🚀 Starting Enhanced AI Log Engine...
echo.
echo 🎯 High Priority Improvements Active:
echo    - Hyperparameter Optimization: ✅
echo    - Advanced Feature Engineering: ✅  
echo    - Ensemble Methods: ✅
echo    - Advanced Evaluation Metrics: ✅
echo    - Real-time Processing: ✅
echo.

cd /d "%~dp0"

echo 📦 Checking dependencies...
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
)

echo.
echo 🔧 Starting Enhanced AI Engine...
echo.
node enhanced-index.js

if errorlevel 1 (
    echo.
    echo ❌ Enhanced AI Engine failed to start
    echo.
    echo Troubleshooting:
    echo 1. Check if Node.js is installed (v14+)
    echo 2. Check if all dependencies are installed
    echo 3. Check if port 3005 is available
    echo 4. Check TensorFlow.js installation
    echo.
    pause
    exit /b 1
)

pause
