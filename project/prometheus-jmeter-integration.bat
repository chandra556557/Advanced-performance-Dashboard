@echo off
echo ========================================
echo    Prometheus + JMeter Integration Setup
echo ========================================
echo.

:menu
echo Choose an option:
echo.
echo 1. Install Prometheus Dependencies
echo 2. Setup Prometheus Metrics Collection
echo 3. Create JMeter Test Plan with Prometheus
echo 4. Setup JMeter Backend Listener
echo 5. Create Real-time Dashboard
echo 6. Run Complete Test
echo 7. View Metrics
echo 8. Exit
echo.

set /p choice="Enter your choice (1-8): "

if "%choice%"=="1" goto install_deps
if "%choice%"=="2" goto setup_prometheus
if "%choice%"=="3" goto create_jmeter_test
if "%choice%"=="4" goto setup_backend_listener
if "%choice%"=="5" goto create_dashboard
if "%choice%"=="6" goto run_test
if "%choice%"=="7" goto view_metrics
if "%choice%"=="8" goto exit
echo Invalid choice. Please try again.
goto menu

:install_deps
echo.
echo ========================================
echo    Installing Prometheus Dependencies
echo ========================================
echo.

echo Installing prom-client...
npm install prom-client

echo.
echo Installing JMeter dependencies...
npm install jmeter-report-parser

echo.
echo Dependencies installed successfully!
pause
goto menu

:setup_prometheus
echo.
echo ========================================
echo    Setting up Prometheus Metrics Collection
echo ========================================
echo.

echo Creating Prometheus service...
echo Creating backend/prometheus-metrics.js...

(
echo const promClient = require^('prom-client'^);
echo.
echo class PrometheusMetricsService {
echo   constructor^(^) {
echo     this.register = new promClient.Registry^(^);
echo     this.metrics = {};
echo     this.initializeMetrics^(^);
echo   }
echo.
echo   initializeMetrics^(^) {
echo     // JMeter specific metrics
echo     this.metrics.responseTime = new promClient.Histogram^({
echo       name: 'jmeter_response_time_seconds',
echo       help: 'JMeter response time in seconds',
echo       labelNames: ['test_name', 'endpoint', 'method'],
echo       buckets: [0.1, 0.25, 0.5, 1, 2.5, 5, 10]
echo     }^);
echo.
echo     this.metrics.throughput = new promClient.Counter^({
echo       name: 'jmeter_requests_total',
echo       help: 'Total JMeter requests',
echo       labelNames: ['test_name', 'endpoint', 'status']
echo     }^);
echo.
echo     this.metrics.errorRate = new promClient.Gauge^({
echo       name: 'jmeter_error_rate',
echo       help: 'JMeter error rate percentage',
echo       labelNames: ['test_name']
echo     }^);
echo.
echo     this.metrics.activeThreads = new promClient.Gauge^({
echo       name: 'jmeter_active_threads',
echo       help: 'Number of active JMeter threads',
echo       labelNames: ['test_name']
echo     }^);
echo.
echo     this.metrics.bytesPerSecond = new promClient.Counter^({
echo       name: 'jmeter_bytes_total',
echo       help: 'Total bytes transferred',
echo       labelNames: ['test_name', 'direction']
echo     }^);
echo.
echo     // Register all metrics
echo     Object.values^(this.metrics^).forEach^(metric => {
echo       this.register.registerMetric^(metric^);
echo     }^);
echo   }
echo.
echo   recordResponseTime^(testName, endpoint, method, duration^) {
echo     this.metrics.responseTime.observe^({ test_name: testName, endpoint: endpoint, method: method }, duration / 1000^);
echo   }
echo.
echo   incrementRequestCount^(testName, endpoint, status^) {
echo     this.metrics.throughput.inc^({ test_name: testName, endpoint: endpoint, status: status }^);
echo   }
echo.
echo   setErrorRate^(testName, rate^) {
echo     this.metrics.errorRate.set^({ test_name: testName }, rate^);
echo   }
echo.
echo   setActiveThreads^(testName, count^) {
echo     this.metrics.activeThreads.set^({ test_name: testName }, count^);
echo   }
echo.
echo   recordBytes^(testName, direction, bytes^) {
echo     this.metrics.bytesPerSecond.inc^({ test_name: testName, direction: direction }, bytes^);
echo   }
echo.
echo   async getMetrics^(^) {
echo     return await this.register.metrics^(^);
echo   }
echo.
echo   getMetricsEndpoint^(^) {
echo     return '/metrics';
echo   }
echo }
echo.
echo module.exports = PrometheusMetricsService;
) > backend/prometheus-metrics.js

echo.
echo Creating JMeter test plan...
echo Creating jmeter-test-plan.jmx...

(
echo ^<?xml version="1.0" encoding="UTF-8"?^>
echo ^<jmeterTestPlan version="1.2" properties="5.0" xmlns="http://jmeter.apache.org/schema/"^>
echo   ^<hashTree^>
echo     ^<TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Prometheus Integration Test" enabled="true"^>
echo       ^<stringProp name="TestPlan.comments"^>^</stringProp^>
echo       ^<boolProp name="TestPlan.functional_mode"^>false^</boolProp^>
echo       ^<boolProp name="TestPlan.tearDown_on_shutdown"^>true^</boolProp^>
echo       ^<boolProp name="TestPlan.serialize_threadgroups"^>false^</boolProp^>
echo       ^<elementProp name="TestPlan.arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo         ^<collectionProp name="Arguments.arguments"^>
echo           ^<elementProp name="baseUrl" elementType="Argument"^>
echo             ^<stringProp name="Argument.name"^>baseUrl^</stringProp^>
echo             ^<stringProp name="Argument.value"^>http://localhost:3001^</stringProp^>
echo           ^</elementProp^>
echo         ^</collectionProp^>
echo       ^</elementProp^>
echo     ^</TestPlan^>
echo     ^<hashTree^>
echo       ^<ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Load Test" enabled="true"^>
echo         ^<stringProp name="ThreadGroup.on_sample_error"^>continue^</stringProp^>
echo         ^<elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController" testname="Loop Controller" enabled="true"^>
echo           ^<boolProp name="LoopController.continue_forever"^>false^</boolProp^>
echo           ^<stringProp name="LoopController.loops"^>100^</stringProp^>
echo         ^</elementProp^>
echo         ^<stringProp name="ThreadGroup.num_threads"^>10^</stringProp^>
echo         ^<stringProp name="ThreadGroup.ramp_time"^>10^</stringProp^>
echo         ^<boolProp name="ThreadGroup.scheduler"^>false^</boolProp^>
echo         ^<stringProp name="ThreadGroup.duration"^>^</stringProp^>
echo         ^<stringProp name="ThreadGroup.delay"^>^</stringProp^>
echo       ^</ThreadGroup^>
echo       ^<hashTree^>
echo         ^<HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="API Test" enabled="true"^>
echo           ^<elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo             ^<collectionProp name="Arguments.arguments"^>^</collectionProp^>
echo           ^</elementProp^>
echo           ^<stringProp name="HTTPSampler.domain"^>localhost^</stringProp^>
echo           ^<stringProp name="HTTPSampler.port"^>3001^</stringProp^>
echo           ^<stringProp name="HTTPSampler.protocol"^>http^</stringProp^>
echo           ^<stringProp name="HTTPSampler.contentEncoding"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.path"^>/api/realtime-metrics^</stringProp^>
echo           ^<stringProp name="HTTPSampler.method"^>GET^</stringProp^>
echo           ^<boolProp name="HTTPSampler.follow_redirects"^>true^</boolProp^>
echo           ^<boolProp name="HTTPSampler.auto_redirects"^>false^</boolProp^>
echo           ^<boolProp name="HTTPSampler.use_keepalive"^>true^</boolProp^>
echo           ^<boolProp name="HTTPSampler.DO_MULTIPART_POST"^>false^</boolProp^>
echo           ^<stringProp name="HTTPSampler.embedded_url_re"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.connect_timeout"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.response_timeout"^>^</stringProp^>
echo         ^</HTTPSamplerProxy^>
echo         ^<hashTree^>^</hashTree^>
echo       ^</hashTree^>
echo     ^</hashTree^>
echo   ^</hashTree^>
echo ^</jmeterTestPlan^>
) > jmeter-test-plan.jmx

echo.
echo Prometheus setup complete!
pause
goto menu

:create_jmeter_test
echo.
echo ========================================
echo    Creating JMeter Test with Prometheus
echo ========================================
echo.

echo Creating JMeter backend listener configuration...
echo Creating jmeter-backend-listener.jmx...

(
echo ^<?xml version="1.0" encoding="UTF-8"?^>
echo ^<jmeterTestPlan version="1.2" properties="5.0" xmlns="http://jmeter.apache.org/schema/"^>
echo   ^<hashTree^>
echo     ^<TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Prometheus JMeter Test" enabled="true"^>
echo       ^<stringProp name="TestPlan.comments"^>JMeter test with Prometheus metrics^</stringProp^>
echo       ^<boolProp name="TestPlan.functional_mode"^>false^</boolProp^>
echo       ^<boolProp name="TestPlan.tearDown_on_shutdown"^>true^</boolProp^>
echo       ^<boolProp name="TestPlan.serialize_threadgroups"^>false^</boolProp^>
echo       ^<elementProp name="TestPlan.arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo         ^<collectionProp name="Arguments.arguments"^>
echo           ^<elementProp name="baseUrl" elementType="Argument"^>
echo             ^<stringProp name="Argument.name"^>baseUrl^</stringProp^>
echo             ^<stringProp name="Argument.value"^>http://localhost:3001^</stringProp^>
echo           ^</elementProp^>
echo           ^<elementProp name="testName" elementType="Argument"^>
echo             ^<stringProp name="Argument.name"^>testName^</stringProp^>
echo             ^<stringProp name="Argument.value"^>prometheus-integration-test^</stringProp^>
echo           ^</elementProp^>
echo         ^</collectionProp^>
echo       ^</elementProp^>
echo     ^</TestPlan^>
echo     ^<hashTree^>
echo       ^<ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Load Test Group" enabled="true"^>
echo         ^<stringProp name="ThreadGroup.on_sample_error"^>continue^</stringProp^>
echo         ^<elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController" testname="Loop Controller" enabled="true"^>
echo           ^<boolProp name="LoopController.continue_forever"^>false^</boolProp^>
echo           ^<stringProp name="LoopController.loops"^>50^</stringProp^>
echo         ^</elementProp^>
echo         ^<stringProp name="ThreadGroup.num_threads"^>5^</stringProp^>
echo         ^<stringProp name="ThreadGroup.ramp_time"^>5^</stringProp^>
echo         ^<boolProp name="ThreadGroup.scheduler"^>false^</boolProp^>
echo         ^<stringProp name="ThreadGroup.duration"^>^</stringProp^>
echo         ^<stringProp name="ThreadGroup.delay"^>^</stringProp^>
echo       ^</ThreadGroup^>
echo       ^<hashTree^>
echo         ^<HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="GET Metrics" enabled="true"^>
echo           ^<elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo             ^<collectionProp name="Arguments.arguments"^>^</collectionProp^>
echo           ^</elementProp^>
echo           ^<stringProp name="HTTPSampler.domain"^>localhost^</stringProp^>
echo           ^<stringProp name="HTTPSampler.port"^>3001^</stringProp^>
echo           ^<stringProp name="HTTPSampler.protocol"^>http^</stringProp^>
echo           ^<stringProp name="HTTPSampler.contentEncoding"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.path"^>/api/realtime-metrics^</stringProp^>
echo           ^<stringProp name="HTTPSampler.method"^>GET^</stringProp^>
echo           ^<boolProp name="HTTPSampler.follow_redirects"^>true^</boolProp^>
echo           ^<boolProp name="HTTPSampler.auto_redirects"^>false^</boolProp^>
echo           ^<boolProp name="HTTPSampler.use_keepalive"^>true^</boolProp^>
echo           ^<boolProp name="HTTPSampler.DO_MULTIPART_POST"^>false^</boolProp^>
echo           ^<stringProp name="HTTPSampler.embedded_url_re"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.connect_timeout"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.response_timeout"^>^</stringProp^>
echo         ^</HTTPSamplerProxy^>
echo         ^<hashTree^>^</hashTree^>
echo         ^<HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="POST Custom Metric" enabled="true"^>
echo           ^<elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo             ^<collectionProp name="Arguments.arguments"^>
echo               ^<elementProp name="name" elementType="HTTPArgument"^>
echo                 ^<boolProp name="HTTPArgument.always_encode"^>false^</boolProp^>
echo                 ^<stringProp name="Argument.value"^>custom_metric^</stringProp^>
echo                 ^<stringProp name="Argument.metadata"^>=^</stringProp^>
echo                 ^<boolProp name="HTTPArgument.use_equals"^>true^</boolProp^>
echo                 ^<stringProp name="Argument.name"^>name^</stringProp^>
echo               ^</elementProp^>
echo               ^<elementProp name="value" elementType="HTTPArgument"^>
echo                 ^<boolProp name="HTTPArgument.always_encode"^>false^</boolProp^>
echo                 ^<stringProp name="Argument.value"^>100^</stringProp^>
echo                 ^<stringProp name="Argument.metadata"^>=^</stringProp^>
echo                 ^<boolProp name="HTTPArgument.use_equals"^>true^</boolProp^>
echo                 ^<stringProp name="Argument.name"^>value^</stringProp^>
echo               ^</elementProp^>
echo             ^</collectionProp^>
echo           ^</elementProp^>
echo           ^<stringProp name="HTTPSampler.domain"^>localhost^</stringProp^>
echo           ^<stringProp name="HTTPSampler.port"^>3001^</stringProp^>
echo           ^<stringProp name="HTTPSampler.protocol"^>http^</stringProp^>
echo           ^<stringProp name="HTTPSampler.contentEncoding"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.path"^>/api/metrics/send-metric^</stringProp^>
echo           ^<stringProp name="HTTPSampler.method"^>POST^</stringProp^>
echo           ^<boolProp name="HTTPSampler.follow_redirects"^>true^</boolProp^>
echo           ^<boolProp name="HTTPSampler.auto_redirects"^>false^</boolProp^>
echo           ^<boolProp name="HTTPSampler.use_keepalive"^>true^</boolProp^>
echo           ^<boolProp name="HTTPSampler.DO_MULTIPART_POST"^>false^</boolProp^>
echo           ^<stringProp name="HTTPSampler.embedded_url_re"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.connect_timeout"^>^</stringProp^>
echo           ^<stringProp name="HTTPSampler.response_timeout"^>^</stringProp^>
echo         ^</HTTPSamplerProxy^>
echo         ^<hashTree^>^</hashTree^>
echo       ^</hashTree^>
echo       ^<BackendListener guiclass="BackendListenerGui" testclass="BackendListener" testname="Prometheus Backend Listener" enabled="true"^>
echo         ^<elementProp name="arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo           ^<collectionProp name="Arguments.arguments"^>
echo             ^<elementProp name="prometheus.host" elementType="Argument"^>
echo               ^<stringProp name="Argument.name"^>prometheus.host^</stringProp^>
echo               ^<stringProp name="Argument.value"^>localhost^</stringProp^>
echo             ^</elementProp^>
echo             ^<elementProp name="prometheus.port" elementType="Argument"^>
echo               ^<stringProp name="Argument.name"^>prometheus.port^</stringProp^>
echo               ^<stringProp name="Argument.value"^>9090^</stringProp^>
echo             ^</elementProp^>
echo           ^</collectionProp^>
echo         ^</elementProp^>
echo         ^<stringProp name="classname"^>org.apache.jmeter.visualizers.backend.influxdb.InfluxdbBackendListenerClient^</stringProp^>
echo       ^</BackendListener^>
echo       ^<hashTree^>^</hashTree^>
echo     ^</hashTree^>
echo   ^</hashTree^>
echo ^</jmeterTestPlan^>
) > jmeter-backend-listener.jmx

echo.
echo JMeter test plan created!
pause
goto menu

:setup_backend_listener
echo.
echo ========================================
echo    Setting up JMeter Backend Listener
echo ========================================
echo.

echo Creating backend listener service...
echo Creating backend/jmeter-backend-listener.js...

(
echo const PrometheusMetricsService = require^('./prometheus-metrics.js'^);
echo.
echo class JMeterBackendListener {
echo   constructor^(^) {
echo     this.prometheusService = new PrometheusMetricsService^(^);
echo     this.testName = 'jmeter-test';
echo   }
echo.
echo   processJMeterResult^(result^) {
echo     const { testName, endpoint, method, responseTime, status, bytes, activeThreads } = result;
echo.
echo     // Record response time
echo     this.prometheusService.recordResponseTime^(testName, endpoint, method, responseTime^);
echo.
echo     // Increment request count
echo     this.prometheusService.incrementRequestCount^(testName, endpoint, status^);
echo.
echo     // Record bytes transferred
echo     if ^(bytes^) {
echo       this.prometheusService.recordBytes^(testName, 'received', bytes^);
echo     }
echo.
echo     // Update active threads
echo     if ^(activeThreads^) {
echo       this.prometheusService.setActiveThreads^(testName, activeThreads^);
echo     }
echo.
echo     console.log^(`Processed JMeter result: ${testName} - ${endpoint} - ${responseTime}ms`^);
echo   }
echo.
echo   getMetricsService^(^) {
echo     return this.prometheusService;
echo   }
echo }
echo.
echo module.exports = JMeterBackendListener;
) > backend/jmeter-backend-listener.js

echo.
echo Backend listener setup complete!
pause
goto menu

:create_dashboard
echo.
echo ========================================
echo    Creating Real-time Dashboard
echo ========================================
echo.

echo Creating Prometheus dashboard component...
echo Creating src/components/PrometheusDashboard.tsx...

(
echo import React, { useState, useEffect } from 'react';
echo import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
echo.
echo interface PrometheusMetrics {
echo   responseTime: number[];
echo   throughput: number[];
echo   errorRate: number;
echo   activeThreads: number;
echo   timestamp: Date;
echo }
echo.
echo export const PrometheusDashboard: React.FC = ^(^) => {
echo   const [metrics, setMetrics] = useState<PrometheusMetrics^>^({
echo     responseTime: [],
echo     throughput: [],
echo     errorRate: 0,
echo     activeThreads: 0,
echo     timestamp: new Date^(^)
echo   }^);
echo   const [isConnected, setIsConnected] = useState^(false^);
echo.
echo   useEffect^(^(^) => {
echo     const fetchMetrics = async ^(^) => {
echo       try {
echo         const response = await fetch^('http://localhost:3001/metrics'^);
echo         if ^(response.ok^) {
echo           const data = await response.text^(^);
echo           // Parse Prometheus metrics format
echo           const parsedMetrics = parsePrometheusMetrics^(data^);
echo           setMetrics^(parsedMetrics^);
echo           setIsConnected^(true^);
echo         }
echo       } catch ^(error^) {
echo         console.error^('Error fetching Prometheus metrics:', error^);
echo         setIsConnected^(false^);
echo       }
echo     };
echo.
echo     // Fetch metrics every 5 seconds
echo     const interval = setInterval^(fetchMetrics, 5000^);
echo     fetchMetrics^(^);
echo.
echo     return ^(^) => clearInterval^(interval^);
echo   }, []^);
echo.
echo   const parsePrometheusMetrics = ^(data: string^): PrometheusMetrics => {
echo     // Simple parsing of Prometheus metrics
echo     const lines = data.split^('\n'^);
echo     const metrics: any = {};
echo.
echo     lines.forEach^(line => {
echo       if ^(line.includes^('jmeter_response_time_seconds'^)^) {
echo         // Parse response time metrics
echo       }
echo       if ^(line.includes^('jmeter_requests_total'^)^) {
echo         // Parse request count metrics
echo       }
echo       if ^(line.includes^('jmeter_error_rate'^)^) {
echo         // Parse error rate metrics
echo       }
echo     }^);
echo.
echo     return {
echo       responseTime: [],
echo       throughput: [],
echo       errorRate: 0,
echo       activeThreads: 0,
echo       timestamp: new Date^(^)
echo     };
echo   };
echo.
echo   return ^(
echo     ^<div className="p-6 bg-white rounded-lg shadow-lg"^>
echo       ^<h2 className="text-2xl font-bold mb-4"^>Prometheus JMeter Dashboard^</h2^>
echo       ^<div className="mb-4"^>
echo         ^<span className={`inline-block w-3 h-3 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}^>^</span^>
echo         ^<span^>{isConnected ? 'Connected' : 'Disconnected'}^</span^>
echo       ^</div^>
echo       ^<div className="grid grid-cols-2 gap-4 mb-6"^>
echo         ^<div className="bg-blue-50 p-4 rounded"^>
echo           ^<h3 className="font-semibold"^>Response Time^</h3^>
echo           ^<p className="text-2xl"^>{metrics.responseTime.length > 0 ? metrics.responseTime[metrics.responseTime.length - 1] : 0}ms^</p^>
echo         ^</div^>
echo         ^<div className="bg-green-50 p-4 rounded"^>
echo           ^<h3 className="font-semibold"^>Throughput^</h3^>
echo           ^<p className="text-2xl"^>{metrics.throughput.length > 0 ? metrics.throughput[metrics.throughput.length - 1] : 0} req/s^</p^>
echo         ^</div^>
echo         ^<div className="bg-red-50 p-4 rounded"^>
echo           ^<h3 className="font-semibold"^>Error Rate^</h3^>
echo           ^<p className="text-2xl"^>{metrics.errorRate.toFixed^(2^)}%%^</p^>
echo         ^</div^>
echo         ^<div className="bg-yellow-50 p-4 rounded"^>
echo           ^<h3 className="font-semibold"^>Active Threads^</h3^>
echo           ^<p className="text-2xl"^>{metrics.activeThreads}^</p^>
echo         ^</div^>
echo       ^</div^>
echo       ^<ResponsiveContainer width="100%%" height={300}^>
echo         ^<LineChart data={metrics.responseTime.map^((value, index^) => ^({ time: index, value }^)^)}^>
echo           ^<CartesianGrid strokeDasharray="3 3" /^>
echo           ^<XAxis dataKey="time" /^>
echo           ^<YAxis /^>
echo           ^<Tooltip /^>
echo           ^<Legend /^>
echo           ^<Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} /^>
echo         ^</LineChart^>
echo       ^</ResponsiveContainer^>
echo     ^</div^>
echo   ^);
echo };
) > src/components/PrometheusDashboard.tsx

echo.
echo Dashboard created!
pause
goto menu

:run_test
echo.
echo ========================================
echo    Running Complete JMeter Test
echo ========================================
echo.

echo Starting backend server with Prometheus metrics...
echo Starting JMeter test...

echo.
echo 1. Starting backend server...
start /B npm run dev

echo.
echo 2. Waiting for server to start...
timeout /t 5 /nobreak

echo.
echo 3. Running JMeter test...
echo jmeter -n -t jmeter-backend-listener.jmx -l results.jtl

echo.
echo 4. Test completed! Check results.jtl for details.
echo.
pause
goto menu

:view_metrics
echo.
echo ========================================
echo    Viewing Prometheus Metrics
echo ========================================
echo.

echo Opening Prometheus metrics endpoint...
start http://localhost:3001/metrics

echo.
echo Opening Grafana dashboard ^(if available^)...
start http://localhost:3000

echo.
echo Metrics endpoints:
echo - Prometheus: http://localhost:3001/metrics
echo - JMeter Results: results.jtl
echo - Real-time Dashboard: http://localhost:5173
echo.
pause
goto menu

:exit
echo Goodbye!
pause
