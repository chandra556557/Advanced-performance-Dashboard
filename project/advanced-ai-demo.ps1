# Advanced AI Log Analytics Demo
Write-Host "🧠 Advanced AI Log Analytics Demonstration" -ForegroundColor Cyan
Write-Host "===========================================" -ForegroundColor Cyan
Write-Host ""

# Simulate realistic application scenarios
$scenarios = @{
    "normal_traffic" = @{
        weight = 60
        logs = @(
            @{level="info"; service="api"; message="GET /api/users successful"; duration=@(80,150); status=200},
            @{level="info"; service="api"; message="POST /api/auth/login successful"; duration=@(200,400); status=200},
            @{level="info"; service="database"; message="Query executed successfully"; duration=@(30,100); status=200},
            @{level="info"; service="cache"; message="Cache hit"; duration=@(5,20); status=200}
        )
    }
    "performance_issues" = @{
        weight = 20
        logs = @(
            @{level="warning"; service="api"; message="Slow response detected"; duration=@(2000,5000); status=200},
            @{level="warning"; service="database"; message="Query timeout warning"; duration=@(3000,8000); status=200},
            @{level="warning"; service="cache"; message="Cache miss - fallback to database"; duration=@(500,1200); status=200}
        )
    }
    "security_events" = @{
        weight = 10
        logs = @(
            @{level="error"; service="auth"; message="Failed login attempt"; duration=@(100,300); status=401},
            @{level="warning"; service="api"; message="Rate limit warning"; duration=@(10,50); status=429},
            @{level="error"; service="api"; message="Unauthorized access attempt"; duration=@(50,150); status=403}
        )
    }
    "system_errors" = @{
        weight = 10
        logs = @(
            @{level="error"; service="database"; message="Connection pool exhausted"; duration=@(5000,10000); status=500},
            @{level="error"; service="api"; message="Internal server error"; duration=@(100,500); status=500},
            @{level="error"; service="cache"; message="Redis connection failed"; duration=@(2000,5000); status=500}
        )
    }
}

# User patterns for realistic simulation
$userPatterns = @(
    @{type="internal"; ip_prefix="192.168.1"; behavior="normal"},
    @{type="corporate"; ip_prefix="10.0.0"; behavior="normal"},
    @{type="external"; ip_prefix="203.0.113"; behavior="mixed"},
    @{type="bot"; ip_prefix="198.51.100"; behavior="suspicious"}
)

$requestId = 60000

function Get-WeightedScenario {
    $random = Get-Random -Minimum 1 -Maximum 101
    $cumulative = 0
    
    foreach ($scenario in $scenarios.GetEnumerator()) {
        $cumulative += $scenario.Value.weight
        if ($random -le $cumulative) {
            return $scenario
        }
    }
    return $scenarios.GetEnumerator() | Select-Object -First 1
}

function Send-AILog {
    param($logData)
    
    try {
        $json = $logData | ConvertTo-Json -Compress
        Invoke-RestMethod -Uri "http://localhost:9880/logs" -Method POST -ContentType "application/json" -Body $json -ErrorAction SilentlyContinue
        return $true
    }
    catch {
        return $false
    }
}

Write-Host "🎯 Scenario 1: Normal Business Hours Traffic" -ForegroundColor Green
Write-Host "Simulating typical user activity patterns..." -ForegroundColor Gray

for ($i = 1; $i -le 15; $i++) {
    $scenario = Get-WeightedScenario
    $log = $scenario.Value.logs | Get-Random
    $user = $userPatterns | Get-Random
    $requestId++
    
    $duration = Get-Random -Minimum $log.duration[0] -Maximum $log.duration[1]
    $ip = "$($user.ip_prefix).$((Get-Random -Minimum 1 -Maximum 254))"
    
    $logData = @{
        timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        level = $log.level
        service = $log.service
        message = $log.message
        requestId = "req-$requestId"
        duration = $duration
        status_code = $log.status
        user_ip = $ip
        user_type = $user.type
        session_id = "sess-$((Get-Random -Minimum 1000 -Maximum 9999))"
        endpoint = "/api/$(Get-Random -InputObject @('users','orders','products','auth','dashboard'))"
    }
    
    if (Send-AILog $logData) {
        $color = switch ($log.level) {
            "info" { "Green" }
            "warning" { "Yellow" }
            "error" { "Red" }
        }
        Write-Host "  [$($log.level.ToUpper())] $($log.service) - $($log.message) (${duration}ms)" -ForegroundColor $color
    }
    
    Start-Sleep -Milliseconds 300
}

Write-Host ""
Write-Host "🚨 Scenario 2: Security Incident Simulation" -ForegroundColor Red
Write-Host "Simulating potential security threats..." -ForegroundColor Gray

# Simulate a brute force attack
$attackerIP = "198.51.100.42"
for ($i = 1; $i -le 8; $i++) {
    $requestId++
    
    $logData = @{
        timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        level = "error"
        service = "auth"
        message = "Failed login attempt for user: admin"
        requestId = "req-$requestId"
        duration = Get-Random -Minimum 150 -Maximum 400
        status_code = 401
        user_ip = $attackerIP
        user_type = "external"
        session_id = "sess-attack-$i"
        endpoint = "/api/auth/login"
        failed_attempts = $i
    }
    
    if (Send-AILog $logData) {
        Write-Host "  [ERROR] AUTH - Failed login attempt #$i from $attackerIP" -ForegroundColor Red
    }
    
    Start-Sleep -Milliseconds 200
}

Write-Host ""
Write-Host "⚡ Scenario 3: Performance Degradation" -ForegroundColor Yellow
Write-Host "Simulating system performance issues..." -ForegroundColor Gray

# Simulate database performance issues
for ($i = 1; $i -le 10; $i++) {
    $requestId++
    $degradationFactor = $i * 500  # Performance gets worse over time
    
    $logData = @{
        timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        level = if ($degradationFactor -gt 3000) { "error" } elseif ($degradationFactor -gt 1500) { "warning" } else { "info" }
        service = "database"
        message = "Query execution time: ${degradationFactor}ms"
        requestId = "req-$requestId"
        duration = $degradationFactor
        status_code = if ($degradationFactor -gt 4000) { 500 } else { 200 }
        user_ip = "192.168.1.$((Get-Random -Minimum 1 -Maximum 50))"
        user_type = "internal"
        session_id = "sess-$((Get-Random -Minimum 1000 -Maximum 9999))"
        endpoint = "/api/reports/heavy-query"
        query_complexity = "high"
    }
    
    if (Send-AILog $logData) {
        $color = if ($degradationFactor -gt 3000) { "Red" } elseif ($degradationFactor -gt 1500) { "Yellow" } else { "Green" }
        Write-Host "  [$($logData.level.ToUpper())] DATABASE - Query took ${degradationFactor}ms" -ForegroundColor $color
    }
    
    Start-Sleep -Milliseconds 400
}

Write-Host ""
Write-Host "🤖 Scenario 4: AI Anomaly Detection Test" -ForegroundColor Magenta
Write-Host "Creating patterns for AI to detect..." -ForegroundColor Gray

# Create unusual patterns that should trigger AI detection
$anomalousPatterns = @(
    @{
        pattern = "Unusual traffic spike"
        logs = @(
            @{service="api"; message="Sudden traffic increase detected"; level="warning"; duration=100; multiplier=50}
        )
    },
    @{
        pattern = "Memory leak indication"
        logs = @(
            @{service="api"; message="Memory usage increasing"; level="warning"; duration=200; multiplier=1},
            @{service="api"; message="GC pressure detected"; level="warning"; duration=300; multiplier=1},
            @{service="api"; message="Out of memory error"; level="error"; duration=5000; multiplier=1}
        )
    },
    @{
        pattern = "Cascading failures"
        logs = @(
            @{service="cache"; message="Cache service unavailable"; level="error"; duration=2000; multiplier=1},
            @{service="database"; message="Connection timeout due to cache failure"; level="error"; duration=8000; multiplier=1},
            @{service="api"; message="Service degraded - cache and DB issues"; level="error"; duration=10000; multiplier=1}
        )
    }
)

foreach ($pattern in $anomalousPatterns) {
    Write-Host "  🔍 Testing: $($pattern.pattern)" -ForegroundColor Cyan
    
    foreach ($log in $pattern.logs) {
        for ($j = 1; $j -le $log.multiplier; $j++) {
            $requestId++
            
            $logData = @{
                timestamp = (Get-Date).ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
                level = $log.level
                service = $log.service
                message = $log.message
                requestId = "req-$requestId"
                duration = $log.duration
                status_code = if ($log.level -eq "error") { 500 } else { 200 }
                user_ip = "192.168.1.$((Get-Random -Minimum 1 -Maximum 254))"
                user_type = "internal"
                session_id = "sess-$((Get-Random -Minimum 1000 -Maximum 9999))"
                endpoint = "/api/$(Get-Random -InputObject @('health','status','metrics'))"
                anomaly_indicator = $pattern.pattern
            }
            
            if (Send-AILog $logData) {
                Write-Host "    [$($log.level.ToUpper())] $($log.service) - $($log.message)" -ForegroundColor Red
            }
            
            Start-Sleep -Milliseconds 100
        }
    }
    Start-Sleep -Seconds 1
}

Write-Host ""
Write-Host "✅ Advanced AI Demo Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "🎯 What the AI Should Have Detected:" -ForegroundColor Yellow
Write-Host "  • Brute force attack pattern from $attackerIP" -ForegroundColor White
Write-Host "  • Progressive performance degradation in database" -ForegroundColor White
Write-Host "  • Cascading failure patterns across services" -ForegroundColor White
Write-Host "  • Unusual traffic spikes and memory issues" -ForegroundColor White
Write-Host "  • Different user behavior patterns (internal vs external)" -ForegroundColor White
Write-Host ""
Write-Host "📊 Check the AI Dashboard for:" -ForegroundColor Cyan
Write-Host "  • Real-time anomaly alerts with high scores" -ForegroundColor White
Write-Host "  • Pattern recognition in the log stream" -ForegroundColor White
Write-Host "  • Performance predictions showing degradation" -ForegroundColor White
Write-Host "  • Security event clustering" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Dashboard: http://localhost:5174" -ForegroundColor Green
Write-Host "Navigate to: Log Analysis → AI Real-time Dashboard" -ForegroundColor Gray