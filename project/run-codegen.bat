@echo off
echo ========================================
echo    Playwright Codegen Runner
echo ========================================
echo.

:menu
echo Choose a codegen option:
echo 1. Basic codegen (default)
echo 2. Codegen with authentication save
echo 3. Codegen with mobile viewport
echo 4. Codegen with slow motion
echo 5. Codegen with custom output file
echo 6. Codegen with different browser
echo 7. View generated files location
echo 8. Exit
echo.

set /p choice="Enter your choice (1-8): "

if "%choice%"=="1" goto basic_codegen
if "%choice%"=="2" goto auth_codegen
if "%choice%"=="3" goto mobile_codegen
if "%choice%"=="4" goto slow_codegen
if "%choice%"=="5" goto custom_codegen
if "%choice%"=="6" goto browser_codegen
if "%choice%"=="7" goto show_files
if "%choice%"=="8" goto exit
echo Invalid choice. Please try again.
goto menu

:basic_codegen
echo.
echo Starting basic codegen...
echo Two windows will open:
echo - Browser window: Perform your actions
echo - Code window: Generated test code
echo.
echo Press Ctrl+C to stop recording
echo.
npx playwright codegen http://localhost:5173
goto end

:auth_codegen
echo.
echo Starting codegen with authentication save...
echo This will save login state to auth.json
echo.
npx playwright codegen --save-storage=auth.json http://localhost:5173
goto end

:mobile_codegen
echo.
echo Starting mobile codegen (iPhone 12 viewport)...
echo.
npx playwright codegen --device="iPhone 12" http://localhost:5173
goto end

:slow_codegen
echo.
echo Starting codegen with slow motion...
echo Actions will be slowed down for better visibility
echo.
npx playwright codegen --headed --slowmo=1000 http://localhost:5173
goto end

:custom_codegen
echo.
set /p filename="Enter output filename (e.g., my-test.spec.ts): "
echo Starting codegen with custom output file...
echo Generated code will be saved to: playwright1/%filename%
echo.
npx playwright codegen --output=playwright1/%filename% http://localhost:5173
goto end

:browser_codegen
echo.
echo Choose browser:
echo 1. Chrome (Chromium)
echo 2. Firefox
echo 3. Safari (WebKit)
echo.
set /p browser="Enter browser choice (1-3): "

if "%browser%"=="1" (
    echo Starting codegen with Chrome...
    npx playwright codegen --browser=chromium http://localhost:5173
) else if "%browser%"=="2" (
    echo Starting codegen with Firefox...
    npx playwright codegen --browser=firefox http://localhost:5173
) else if "%browser%"=="3" (
    echo Starting codegen with Safari...
    npx playwright codegen --browser=webkit http://localhost:5173
) else (
    echo Invalid browser choice.
)
goto end

:show_files
echo.
echo Generated files are typically saved in:
echo.
echo 📁 Default locations:
echo - Generated tests: tests/example.spec.ts
echo - Auth state: auth.json
echo - Test reports: playwright-report/
echo - Screenshots: test-results/
echo - Videos: test-results/
echo.
echo 📁 Your project locations:
echo - Test files: playwright1/
echo - Auth state: auth.json (in project root)
echo - Reports: playwright-report/
echo.
echo To view generated files:
echo - Check the codegen window for real-time code
echo - Copy code from the window to your test files
echo - Auth state is automatically saved to auth.json
echo.
pause
goto menu

:end
echo.
echo Codegen session completed!
echo.
echo Next steps:
echo 1. Copy generated code from the codegen window
echo 2. Paste into your test file (e.g., playwright1/my-test.spec.ts)
echo 3. Add assertions and refactor as needed
echo 4. Run your test: npx playwright test playwright1/my-test.spec.ts
echo.
echo Press any key to return to menu...
pause >nul
goto menu

:exit
echo Goodbye!
pause
