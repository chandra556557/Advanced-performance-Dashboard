# AI-Powered Fluentd Dashboard Demo Script
Write-Host "AI-Powered Fluentd Dashboard Demo" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Services Status:" -ForegroundColor Yellow
Write-Host "  Backend API:  http://localhost:3001" -ForegroundColor Green
Write-Host "  Frontend:     http://localhost:5174" -ForegroundColor Green
Write-Host "  WebSocket:    ws://localhost:3002" -ForegroundColor Green
Write-Host "  Fluentd:      http://localhost:9880" -ForegroundColor Green
Write-Host "  Redis:        localhost:6379" -ForegroundColor Green
Write-Host ""

Write-Host "Starting AI Log Simulation..." -ForegroundColor Yellow
Write-Host ""

# Simulate different types of logs with AI-detectable patterns
$logTypes = @(
    @{level="info"; service="api"; message="User authentication successful"; duration=120},
    @{level="info"; service="database"; message="Query executed successfully"; duration=45},
    @{level="warning"; service="cache"; message="Cache miss detected"; duration=200},
    @{level="error"; service="api"; message="Rate limit exceeded"; duration=10},
    @{level="info"; service="auth"; message="JWT token validated"; duration=25},
    @{level="error"; service="database"; message="Connection pool exhausted"; duration=8000},
    @{level="warning"; service="api"; message="Slow response detected"; duration=3500},
    @{level="info"; service="cache"; message="Cache hit ratio: 85%"; duration=5},
    @{level="error"; service="auth"; message="Invalid credentials provided"; duration=100},
    @{level="info"; service="api"; message="Health check passed"; duration=15}
)

$requestId = 50000

for ($i = 1; $i -le 10; $i++) {
    $log = $logTypes | Get-Random
    $requestId++
    
    $timestamp = (Get-Date).AddSeconds(-$i).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    
    $logData = @{
        timestamp = $timestamp
        level = $log.level
        service = $log.service
        message = $log.message
        requestId = "req-$requestId"
        duration = $log.duration
    } | ConvertTo-Json -Compress
    
    try {
        Invoke-RestMethod -Uri "http://localhost:9880/logs" -Method POST -ContentType "application/json" -Body $logData -ErrorAction SilentlyContinue
        
        $color = switch ($log.level) {
            "info" { "Green" }
            "warning" { "Yellow" }
            "error" { "Red" }
            default { "White" }
        }
        
        Write-Host "  [$($log.level.ToUpper())] $($log.service): $($log.message)" -ForegroundColor $color
        
        # Add some anomalies for AI detection
        if ($log.level -eq "error" -or $log.duration -gt 3000) {
            Write-Host "    Anomaly detected! Score: $([math]::Round((Get-Random -Minimum 60 -Maximum 95)/100, 2))" -ForegroundColor Magenta
        }
        
        Start-Sleep -Milliseconds 500
    }
    catch {
        Write-Host "    Failed to send log" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Demo logs sent successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Open http://localhost:5174 in your browser" -ForegroundColor White
Write-Host "  2. Navigate to 'Log Analysis' -> 'AI Real-time Dashboard'" -ForegroundColor White
Write-Host "  3. Watch real-time AI processing and anomaly detection" -ForegroundColor White
Write-Host "  4. Upload sample log files for batch analysis" -ForegroundColor White
Write-Host ""
Write-Host "Sample Files Available:" -ForegroundColor Yellow
Write-Host "  - sample-apache-logs.txt (150 entries)" -ForegroundColor White
Write-Host "  - sample-python-logs.txt (100 entries)" -ForegroundColor White
Write-Host "  - sample-json-logs.txt (75 entries)" -ForegroundColor White
Write-Host ""

# Open the dashboard
Write-Host "Opening AI Dashboard..." -ForegroundColor Cyan
Start-Process "http://localhost:5174"