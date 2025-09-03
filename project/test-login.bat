@echo off
echo ========================================
echo    JMeter Dashboard - Login Tests
echo ========================================
echo.

:menu
echo Choose an option:
echo 1. Run all login tests (headless)
echo 2. Run login tests with UI mode
echo 3. Run login tests with browser visible
echo 4. Run only valid login tests
echo 5. Run only error handling tests
echo 6. Run tests in debug mode
echo 7. View test report
echo 8. Exit
echo.

set /p choice="Enter your choice (1-8): "

if "%choice%"=="1" goto run_all
if "%choice%"=="2" goto run_ui
if "%choice%"=="3" goto run_headed
if "%choice%"=="4" goto run_valid
if "%choice%"=="5" goto run_errors
if "%choice%"=="6" goto run_debug
if "%choice%"=="7" goto view_report
if "%choice%"=="8" goto exit
echo Invalid choice. Please try again.
goto menu

:run_all
echo.
echo Running all login tests...
npx playwright test playwright1/auth.spec.ts
goto end

:run_ui
echo.
echo Running login tests with UI mode...
npx playwright test playwright1/auth.spec.ts --ui
goto end

:run_headed
echo.
echo Running login tests with browser visible...
npx playwright test playwright1/auth.spec.ts --headed
goto end

:run_valid
echo.
echo Running only valid login tests...
npx playwright test playwright1/auth.spec.ts --grep "Valid Login"
goto end

:run_errors
echo.
echo Running only error handling tests...
npx playwright test playwright1/auth.spec.ts --grep "Invalid Login"
goto end

:run_debug
echo.
echo Running tests in debug mode...
npx playwright test playwright1/auth.spec.ts --debug
goto end

:view_report
echo.
echo Opening test report...
npx playwright show-report
goto end

:end
echo.
echo Test execution completed!
echo Press any key to return to menu...
pause >nul
goto menu

:exit
echo Goodbye!
pause
