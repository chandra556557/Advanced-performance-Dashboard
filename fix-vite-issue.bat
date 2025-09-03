@echo off
echo Fixing Vite dependency issues...

cd project

echo.
echo Step 1: Clearing npm cache...
call npm cache clean --force

echo.
echo Step 2: Removing node_modules and package-lock.json...
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo.
echo Step 3: Reinstalling dependencies...
call npm install

echo.
echo Step 4: Checking Node.js version...
node --version
npm --version

echo.
echo Step 5: Testing Vite build...
call npm run build

echo.
echo If the build succeeds, the issue is resolved!
echo If it still fails, try running: npm run dev
pause
