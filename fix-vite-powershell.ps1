Write-Host "Fixing Vite dependency issues..." -ForegroundColor Green

Set-Location project

Write-Host ""
Write-Host "Step 1: Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force

Write-Host ""
Write-Host "Step 2: Removing node_modules and package-lock.json..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "Removed node_modules directory"
}
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json"
    Write-Host "Removed package-lock.json"
}

Write-Host ""
Write-Host "Step 3: Reinstalling dependencies..." -ForegroundColor Yellow
npm install

Write-Host ""
Write-Host "Step 4: Checking versions..." -ForegroundColor Yellow
Write-Host "Node.js version:"
node --version
Write-Host "npm version:"
npm --version

Write-Host ""
Write-Host "Step 5: Testing Vite..." -ForegroundColor Yellow
Write-Host "Attempting to start development server..."
npm run dev

Write-Host ""
Write-Host "If this still fails, try running 'npm run build' instead" -ForegroundColor Cyan
Read-Host "Press Enter to continue"
