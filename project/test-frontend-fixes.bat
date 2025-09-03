@echo off
echo ========================================
echo    Testing Frontend Freezing Fixes
echo ========================================
echo.

:: Check if frontend is running
echo [1/4] Checking frontend status...
netstat -ano | findstr :5173 >nul
if errorlevel 1 (
    echo ❌ Frontend not running on port 5173
    echo Starting frontend...
    start /B npm run dev
    timeout /t 5 /nobreak >nul
) else (
    echo ✅ Frontend is running on port 5173
)

:: Check if backend is running
echo.
echo [2/4] Checking backend status...
netstat -ano | findstr :3001 >nul
if errorlevel 1 (
    echo ❌ Backend not running on port 3001
    echo Please start the backend first:
    echo   cd backend
    echo   npm run dev
) else (
    echo ✅ Backend is running on port 3001
)

:: Test frontend endpoints
echo.
echo [3/4] Testing frontend endpoints...
curl -s http://localhost:5173 >nul
if errorlevel 1 (
    echo ❌ Frontend not responding
) else (
    echo ✅ Frontend is responding
)

:: Check for Vite warnings
echo.
echo [4/4] Checking for Vite warnings...
echo Look for any warnings in the terminal where npm run dev is running
echo If you see "Duplicate member componentWillUnmount" warnings, the fix didn't work
echo If no warnings appear, the fix is working correctly

echo.
echo ========================================
echo           Test Complete
echo ========================================
echo.
echo To verify the fixes are working:
echo 1. Open http://localhost:5173 in your browser
echo 2. Check the browser console for any errors
echo 3. Monitor memory usage in browser dev tools
echo 4. Test real-time dashboard functionality
echo 5. Verify no UI freezing occurs
echo.
echo If you see the PerformanceMonitor component in development mode,
echo it will show FPS and memory usage in the bottom-right corner.
echo.
pause
