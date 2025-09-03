# Simple AI Demo Script
Write-Host "AI Log Analytics Demo" -ForegroundColor Cyan
Write-Host "====================" -ForegroundColor Cyan
Write-Host ""

$requestId = 70000

# Scenario 1: Normal traffic
Write-Host "Scenario 1: Normal Traffic" -ForegroundColor Green
for ($i = 1; $i -le 5; $i++) {
    $requestId++
    $logData = @{
        timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        level = "info"
        service = "api"
        message = "User request processed successfully"
        requestId = "req-$requestId"
        duration = (Get-Random -Minimum 50 -Maximum 200)
        status_code = 200
        user_ip = "192.168.1.$((Get-Random -Minimum 1 -Maximum 50))"
    } | ConvertTo-Json -Compress
    
    Invoke-RestMethod -Uri "http://localhost:9880/logs" -Method POST -ContentType "application/json" -Body $logData -ErrorAction SilentlyContinue
    Write-Host "  [INFO] Normal API request processed" -ForegroundColor Green
    Start-Sleep -Milliseconds 500
}

Write-Host ""
Write-Host "Scenario 2: Security Issues" -ForegroundColor Red
# Scenario 2: Security attack
$attackerIP = "203.0.113.42"
for ($i = 1; $i -le 5; $i++) {
    $requestId++
    $logData = @{
        timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        level = "error"
        service = "auth"
        message = "Failed login attempt - invalid credentials"
        requestId = "req-$requestId"
        duration = (Get-Random -Minimum 100 -Maximum 300)
        status_code = 401
        user_ip = $attackerIP
        failed_attempts = $i
    } | ConvertTo-Json -Compress
    
    Invoke-RestMethod -Uri "http://localhost:9880/logs" -Method POST -ContentType "application/json" -Body $logData -ErrorAction SilentlyContinue
    Write-Host "  [ERROR] Failed login attempt #$i from $attackerIP" -ForegroundColor Red
    Start-Sleep -Milliseconds 300
}

Write-Host ""
Write-Host "Scenario 3: Performance Issues" -ForegroundColor Yellow
# Scenario 3: Performance degradation
for ($i = 1; $i -le 5; $i++) {
    $requestId++
    $duration = $i * 1000  # Getting slower
    $level = if ($duration -gt 3000) { "error" } elseif ($duration -gt 2000) { "warning" } else { "info" }
    
    $logData = @{
        timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        level = $level
        service = "database"
        message = "Query execution completed"
        requestId = "req-$requestId"
        duration = $duration
        status_code = if ($duration -gt 4000) { 500 } else { 200 }
        user_ip = "192.168.1.10"
    } | ConvertTo-Json -Compress
    
    Invoke-RestMethod -Uri "http://localhost:9880/logs" -Method POST -ContentType "application/json" -Body $logData -ErrorAction SilentlyContinue
    
    $color = if ($level -eq "error") { "Red" } elseif ($level -eq "warning") { "Yellow" } else { "Green" }
    Write-Host "  [$($level.ToUpper())] Database query took ${duration}ms" -ForegroundColor $color
    Start-Sleep -Milliseconds 400
}

Write-Host ""
Write-Host "Demo Complete!" -ForegroundColor Green
Write-Host "Check the AI Dashboard at: http://localhost:5174" -ForegroundColor Cyan
Write-Host "Navigate to: Log Analysis -> AI Real-time Dashboard" -ForegroundColor Gray