@echo off
echo ========================================
echo  FINAL FIX - JMeter Dashboard Build
echo ========================================
echo.

echo [1/6] Stopping any running processes...
taskkill /f /im node.exe 2>nul
taskkill /f /im electron.exe 2>nul

echo.
echo [2/6] Completely removing electron-builder cache...
if exist "%LOCALAPPDATA%\electron-builder" (
    echo Removing electron-builder cache directory...
    rmdir /s /q "%LOCALAPPDATA%\electron-builder"
)

echo.
echo [3/6] Cleaning project dependencies...
if exist "node_modules" (
    echo Removing node_modules...
    rmdir /s /q "node_modules"
)
if exist "dist" (
    echo Removing dist folder...
    rmdir /s /q "dist"
)
if exist "dist-electron" (
    echo Removing dist-electron folder...
    rmdir /s /q "dist-electron"
)

echo.
echo [4/6] Installing fresh dependencies...
npm cache clean --force
npm install

echo.
echo [5/6] Building React application...
npm run build
if %errorlevel% neq 0 (
    echo ERROR: React build failed
    pause
    exit /b 1
)

echo.
echo [6/6] Creating executable with NO CODE SIGNING...
set ELECTRON_BUILDER_CACHE=%TEMP%\electron-builder-cache-bypass
npx electron-builder --win --x64 --publish=never --config.win.certificateFile="" --config.win.sign="" --config.nsis.warningsAsErrors=false

if %errorlevel% neq 0 (
    echo.
    echo Primary build failed, trying portable-only build...
    npx electron-builder --win portable --publish=never --config.win.certificateFile="" --config.win.sign=""
    
    if %errorlevel% neq 0 (
        echo.
        echo Portable build failed, trying directory build...
        npx electron-builder --win dir --publish=never
        
        if %errorlevel% neq 0 (
            echo.
            echo All build methods failed. Please check the error messages above.
            pause
            exit /b 1
        ) else (
            echo.
            echo SUCCESS: Directory build completed!
            echo Your app is in: dist-electron\win-unpacked\
            echo You can run: dist-electron\win-unpacked\JMeter Dashboard.exe
        )
    ) else (
        echo.
        echo SUCCESS: Portable build completed!
    )
) else (
    echo.
    echo SUCCESS: Full build completed!
)

echo.
echo Checking build output...
if exist "dist-electron" (
    echo.
    echo Files created in dist-electron:
    dir /b "dist-electron"
    echo.
    echo ========================================
    echo  BUILD COMPLETED SUCCESSFULLY!
    echo ========================================
) else (
    echo.
    echo WARNING: No dist-electron folder found
    echo Check error messages above
)

echo.
pause