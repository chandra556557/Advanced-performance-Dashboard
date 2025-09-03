# MongoDB to PostgreSQL Migration Script Runner (PowerShell)
# This script runs the migration inside the Docker network

Write-Host "Starting MongoDB to PostgreSQL migration in Docker..." -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Yellow

# Check if PostgreSQL container is running
$postgresRunning = docker ps --format "table {{.Names}}" | Select-String "jmeter-postgres"
if (-not $postgresRunning) {
    Write-Host "PostgreSQL container is not running. Starting it..." -ForegroundColor Red
    docker-compose up -d postgres
    Write-Host "Waiting for PostgreSQL to be ready..." -ForegroundColor Yellow
    Start-Sleep -Seconds 10
}

# Get current directory for volume mounting
$currentDir = Get-Location

# Run migration script inside a temporary container with network access
Write-Host "Running migration script..." -ForegroundColor Cyan

docker run --rm --network backend_jmeter-network -v "${currentDir}:/app" -w /app -e DB_HOST=postgres -e DB_PORT=5432 -e DB_NAME=jmeter_dashboard -e DB_USER=postgres -e MONGODB_URI=mongodb://host.docker.internal:27017 -e MONGODB_DB_NAME=jmeter_dashboard node:18-alpine sh -c "npm install mongodb@^6.3.0 pg@^8.11.3 && node migrate-mongo-to-postgres.js"

if ($LASTEXITCODE -eq 0) {
    Write-Host "================================================" -ForegroundColor Yellow
    Write-Host "Migration completed successfully!" -ForegroundColor Green
    Write-Host "Check migration-log.json for detailed results" -ForegroundColor Cyan
} else {
    Write-Host "================================================" -ForegroundColor Yellow
    Write-Host "Migration failed with exit code: $LASTEXITCODE" -ForegroundColor Red
    Write-Host "Check migration-log.json for error details" -ForegroundColor Cyan
}

Write-Host "Migration process completed!" -ForegroundColor Green