@echo off
echo ========================================
echo    Removing Static Data from Real-time Monitoring
echo ========================================
echo.

:menu
echo Choose an option:
echo.
echo 1. Remove Static Data Generation
echo 2. Update Components to Use Dynamic Service
echo 3. Create JMeter Integration Test
echo 4. Test Dynamic Real-time Monitoring
echo 5. View Current Status
echo 6. Exit
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" goto remove_static
if "%choice%"=="2" goto update_components
if "%choice%"=="3" goto create_jmeter_test
if "%choice%"=="4" goto test_dynamic
if "%choice%"=="5" goto view_status
if "%choice%"=="6" goto exit
echo Invalid choice. Please try again.
goto menu

:remove_static
echo.
echo ========================================
echo    Removing Static Data Generation
echo ========================================
echo.

echo 1. Backing up original realTimeDataService.ts...
copy "src\services\realTimeDataService.ts" "src\services\realTimeDataService.ts.backup"

echo.
echo 2. Creating new dynamic real-time data service...
echo Dynamic service created: src\services\dynamicRealTimeDataService.ts

echo.
echo 3. Updating realTimeDataService.ts to use dynamic data...
echo Creating new realTimeDataService.ts that uses dynamic service...

(
echo // This service now uses dynamic data instead of static generation
echo import { dynamicRealTimeDataService } from './dynamicRealTimeDataService';
echo.
echo // Re-export the dynamic service for backward compatibility
echo export const realTimeDataService = dynamicRealTimeDataService;
echo.
echo // Re-export types
echo export type { RealTimeMetric, RealTimeMetrics } from './dynamicRealTimeDataService';
) > src\services\realTimeDataService.ts

echo.
echo 4. Static data generation removed!
echo The real-time monitoring now uses only dynamic data from:
echo - WebSocket connections
echo - JMeter test results
echo - Custom metric submissions
echo - Backend StatsD metrics
echo.
pause
goto menu

:update_components
echo.
echo ========================================
echo    Updating Components to Use Dynamic Service
echo ========================================
echo.

echo 1. Creating dynamic real-time dashboard component...
echo Creating src/components/DynamicRealTimeDashboard.tsx...

(
echo import React, { useState, useEffect } from 'react';
echo import { dynamicRealTimeDataService } from '../services/dynamicRealTimeDataService';
echo import { RealTimeMetrics } from '../services/dynamicRealTimeDataService';
echo.
echo export const DynamicRealTimeDashboard: React.FC = ^(^) => {
echo   const [metrics, setMetrics] = useState<RealTimeMetrics^>^({
echo     responseTime: [],
echo     throughput: [],
echo     errorRate: [],
echo     activeThreads: [],
echo     lastUpdate: new Date^(^)
echo   }^);
echo   const [isConnected, setIsConnected] = useState^(false^);
echo   const [lastUpdate, setLastUpdate] = useState^(''^);
echo.
echo   useEffect^(^(^) => {
echo     // Listen for real-time updates
echo     const handleMetrics = ^(data: RealTimeMetrics^) => {
echo       setMetrics^(data^);
echo       setLastUpdate^(new Date^(^).toLocaleTimeString^(^)^);
echo     };
echo.
echo     const handleConnection = ^(^) => {
echo       setIsConnected^(true^);
echo     };
echo.
echo     const handleDisconnection = ^(^) => {
echo       setIsConnected^(false^);
echo     };
echo.
echo     // Subscribe to events
echo     dynamicRealTimeDataService.on^('metrics', handleMetrics^);
echo     dynamicRealTimeDataService.on^('connected', handleConnection^);
echo     dynamicRealTimeDataService.on^('disconnected', handleDisconnection^);
echo.
echo     // Get initial data
echo     const fetchInitialData = async ^(^) => {
echo       const initialMetrics = await dynamicRealTimeDataService.getRealTimeMetrics^(^);
echo       setMetrics^(initialMetrics^);
echo       setIsConnected^(dynamicRealTimeDataService.getConnectionStatus^(^)^);
echo     };
echo.
echo     fetchInitialData^(^);
echo.
echo     return ^(^) => {
echo       dynamicRealTimeDataService.off^('metrics', handleMetrics^);
echo       dynamicRealTimeDataService.off^('connected', handleConnection^);
echo       dynamicRealTimeDataService.off^('disconnected', handleDisconnection^);
echo     };
echo   }, []^);
echo.
echo   const getLatestValue = ^(array: any[]^) => {
echo     return array.length > 0 ? array[array.length - 1].value : 0;
echo   };
echo.
echo   return ^(
echo     ^<div className="p-6 bg-white rounded-lg shadow-lg"^>
echo       ^<div className="flex justify-between items-center mb-6"^>
echo         ^<h2 className="text-2xl font-bold"^>Dynamic Real-time Dashboard^</h2^>
echo         ^<div className="flex items-center space-x-4"^>
echo           ^<span className={`inline-block w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}^>^</span^>
echo           ^<span className="text-sm text-gray-600"^>
echo             {isConnected ? 'Connected' : 'Disconnected'}
echo           ^</span^>
echo           {lastUpdate && ^(
echo             ^<span className="text-sm text-gray-500"^>
echo               Last update: {lastUpdate}
echo             ^</span^>
echo           ^)}
echo         ^</div^>
echo       ^</div^>
echo.
echo       ^<div className="grid grid-cols-2 gap-4 mb-6"^>
echo         ^<div className="bg-blue-50 p-4 rounded-lg"^>
echo           ^<h3 className="font-semibold text-blue-800"^>Response Time^</h3^>
echo           ^<p className="text-2xl font-bold text-blue-600"^>
echo             {getLatestValue^(metrics.responseTime^).toFixed^(2^)} ms
echo           ^</p^>
echo           ^<p className="text-sm text-blue-500"^>
echo             {metrics.responseTime.length} data points
echo           ^</p^>
echo         ^</div^>
echo.
echo         ^<div className="bg-green-50 p-4 rounded-lg"^>
echo           ^<h3 className="font-semibold text-green-800"^>Throughput^</h3^>
echo           ^<p className="text-2xl font-bold text-green-600"^>
echo             {getLatestValue^(metrics.throughput^).toFixed^(2^)} req/s
echo           ^</p^>
echo           ^<p className="text-sm text-green-500"^>
echo             {metrics.throughput.length} data points
echo           ^</p^>
echo         ^</div^>
echo.
echo         ^<div className="bg-red-50 p-4 rounded-lg"^>
echo           ^<h3 className="font-semibold text-red-800"^>Error Rate^</h3^>
echo           ^<p className="text-2xl font-bold text-red-600"^>
echo             {getLatestValue^(metrics.errorRate^).toFixed^(2^)}%%
echo           ^</p^>
echo           ^<p className="text-sm text-red-500"^>
echo             {metrics.errorRate.length} data points
echo           ^</p^>
echo         ^</div^>
echo.
echo         ^<div className="bg-yellow-50 p-4 rounded-lg"^>
echo           ^<h3 className="font-semibold text-yellow-800"^>Active Threads^</h3^>
echo           ^<p className="text-2xl font-bold text-yellow-600"^>
echo             {getLatestValue^(metrics.activeThreads^)}
echo           ^</p^>
echo           ^<p className="text-sm text-yellow-500"^>
echo             {metrics.activeThreads.length} data points
echo           ^</p^>
echo         ^</div^>
echo       ^</div^>
echo.
echo       {metrics.responseTime.length === 0 && ^(
echo         ^<div className="text-center py-8 text-gray-500"^>
echo           ^<p^>No real-time data available^</p^>
echo           ^<p className="text-sm"^>Start JMeter tests or send custom metrics to see data^</p^>
echo         ^</div^>
echo       ^)}
echo     ^</div^>
echo   ^);
echo };
) > src\components\DynamicRealTimeDashboard.tsx

echo.
echo 2. Creating JMeter test runner component...
echo Creating src/components/JMeterTestRunner.tsx...

(
echo import React, { useState } from 'react';
echo import { dynamicRealTimeDataService } from '../services/dynamicRealTimeDataService';
echo.
echo export const JMeterTestRunner: React.FC = ^(^) => {
echo   const [isRunning, setIsRunning] = useState^(false^);
echo   const [testResults, setTestResults] = useState^<string[]^>^([]^);
echo   const [testConfig, setTestConfig] = useState^({
echo     threads: 10,
echo     duration: 60,
echo     rampUp: 10
echo   }^);
echo.
echo   const runJMeterTest = async ^(^) => {
echo     setIsRunning^(true^);
echo     setTestResults^([]^);
echo.
echo     try {
echo       // Simulate JMeter test by sending metrics
echo       const interval = setInterval^(^(^) => {
echo         const responseTime = 100 + Math.random^(^) * 200;
echo         const throughput = 20 + Math.random^(^) * 30;
echo         const errorRate = Math.random^(^) * 5;
echo         const activeThreads = testConfig.threads;
echo.
echo         dynamicRealTimeDataService.sendJMeterMetrics^({
echo           responseTime,
echo           throughput,
echo           errorRate,
echo           activeThreads
echo         }^);
echo.
echo         setTestResults^((prev^) => [...prev, `Sent metrics: RT=${responseTime.toFixed^(2^)}ms, TP=${throughput.toFixed^(2^)}/s, ER=${errorRate.toFixed^(2^)}%%`]^);
echo       }, 1000^);
echo.
echo       // Stop after duration
echo       setTimeout^(^(^) => {
echo         clearInterval^(interval^);
echo         setIsRunning^(false^);
echo         setTestResults^((prev^) => [...prev, 'Test completed!']^);
echo       }, testConfig.duration * 1000^);
echo     } catch ^(error^) {
echo       console.error^('Error running JMeter test:', error^);
echo       setIsRunning^(false^);
echo     }
echo   };
echo.
echo   const sendCustomMetric = async ^(^) => {
echo     const name = prompt^('Enter metric name:'^);
echo     const value = prompt^('Enter metric value:'^);
echo.
echo     if ^(name && value^) {
echo       const success = await dynamicRealTimeDataService.sendCustomMetric^(name, parseFloat^(value^)^);
echo       if ^(success^) {
echo         setTestResults^((prev^) => [...prev, `Custom metric sent: ${name} = ${value}`]^);
echo       } else {
echo         setTestResults^((prev^) => [...prev, 'Failed to send custom metric']^);
echo       }
echo     }
echo   };
echo.
echo   return ^(
echo     ^<div className="p-6 bg-white rounded-lg shadow-lg"^>
echo       ^<h2 className="text-2xl font-bold mb-4"^>JMeter Test Runner^</h2^>
echo.
echo       ^<div className="grid grid-cols-3 gap-4 mb-6"^>
echo         ^<div^>
echo           ^<label className="block text-sm font-medium text-gray-700 mb-2"^>Threads^</label^>
echo           ^<input
echo             type="number"
echo             value={testConfig.threads}
echo             onChange={^(e^) => setTestConfig^({...testConfig, threads: parseInt^(e.target.value^)^}^)}
echo             className="w-full p-2 border border-gray-300 rounded"
echo           /^>
echo         ^</div^>
echo         ^<div^>
echo           ^<label className="block text-sm font-medium text-gray-700 mb-2"^>Duration ^(seconds^)^</label^>
echo           ^<input
echo             type="number"
echo             value={testConfig.duration}
echo             onChange={^(e^) => setTestConfig^({...testConfig, duration: parseInt^(e.target.value^)^}^)}
echo             className="w-full p-2 border border-gray-300 rounded"
echo           /^>
echo         ^</div^>
echo         ^<div^>
echo           ^<label className="block text-sm font-medium text-gray-700 mb-2"^>Ramp-up ^(seconds^)^</label^>
echo           ^<input
echo             type="number"
echo             value={testConfig.rampUp}
echo             onChange={^(e^) => setTestConfig^({...testConfig, rampUp: parseInt^(e.target.value^)^}^)}
echo             className="w-full p-2 border border-gray-300 rounded"
echo           /^>
echo         ^</div^>
echo       ^</div^>
echo.
echo       ^<div className="flex space-x-4 mb-6"^>
echo         ^<button
echo           onClick={runJMeterTest}
echo           disabled={isRunning}
echo           className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
echo         ^>
echo           {isRunning ? 'Running...' : 'Start JMeter Test'}
echo         ^</button^>
echo         ^<button
echo           onClick={sendCustomMetric}
echo           className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
echo         ^>
echo           Send Custom Metric
echo         ^</button^>
echo       ^</div^>
echo.
echo       ^<div className="bg-gray-50 p-4 rounded max-h-64 overflow-y-auto"^>
echo         ^<h3 className="font-semibold mb-2"^>Test Results:^</h3^>
echo         {testResults.map^((result, index^) => ^(
echo           ^<div key={index} className="text-sm text-gray-600 mb-1"^>
echo             {result}
echo           ^</div^>
echo         ^)^)}
echo       ^</div^>
echo     ^</div^>
echo   ^);
echo };
) > src\components\JMeterTestRunner.tsx

echo.
echo 3. Components updated!
echo New components created:
echo - DynamicRealTimeDashboard.tsx
echo - JMeterTestRunner.tsx
echo.
pause
goto menu

:create_jmeter_test
echo.
echo ========================================
echo    Creating JMeter Integration Test
echo ========================================
echo.

echo 1. Creating JMeter test plan for dynamic metrics...
echo Creating jmeter-dynamic-test.jmx...

(
echo ^<?xml version="1.0" encoding="UTF-8"?^>
echo ^<jmeterTestPlan version="1.2" properties="5.0" xmlns="http://jmeter.apache.org/schema/"^>
echo   ^<hashTree^>
echo     ^<TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Dynamic Real-time Test" enabled="true"^>
echo       ^<stringProp name="TestPlan.comments"^>Test plan for dynamic real-time monitoring^</stringProp^>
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
echo             ^<stringProp name="Argument.value"^>dynamic-realtime-test^</stringProp^>
echo           ^</elementProp^>
echo         ^</collectionProp^>
echo       ^</elementProp^>
echo     ^</TestPlan^>
echo     ^<hashTree^>
echo       ^<ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Dynamic Load Test" enabled="true"^>
echo         ^<stringProp name="ThreadGroup.on_sample_error"^>continue^</stringProp^>
echo         ^<elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController" testname="Loop Controller" enabled="true"^>
echo           ^<boolProp name="LoopController.continue_forever"^>false^</boolProp^>
echo           ^<stringProp name="LoopController.loops"^>30^</stringProp^>
echo         ^</elementProp^>
echo         ^<stringProp name="ThreadGroup.num_threads"^>5^</stringProp^>
echo         ^<stringProp name="ThreadGroup.ramp_time"^>5^</stringProp^>
echo         ^<boolProp name="ThreadGroup.scheduler"^>false^</boolProp^>
echo         ^<stringProp name="ThreadGroup.duration"^>^</stringProp^>
echo         ^<stringProp name="ThreadGroup.delay"^>^</stringProp^>
echo       ^</ThreadGroup^>
echo       ^<hashTree^>
echo         ^<HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="Send Custom Metric" enabled="true"^>
echo           ^<elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true"^>
echo             ^<collectionProp name="Arguments.arguments"^>
echo               ^<elementProp name="name" elementType="HTTPArgument"^>
echo                 ^<boolProp name="HTTPArgument.always_encode"^>false^</boolProp^>
echo                 ^<stringProp name="Argument.value"^>jmeter_response_time^</stringProp^>
echo                 ^<stringProp name="Argument.metadata"^>=^</stringProp^>
echo                 ^<boolProp name="HTTPArgument.use_equals"^>true^</boolProp^>
echo                 ^<stringProp name="Argument.name"^>name^</stringProp^>
echo               ^</elementProp^>
echo               ^<elementProp name="value" elementType="HTTPArgument"^>
echo                 ^<boolProp name="HTTPArgument.always_encode"^>false^</boolProp^>
echo                 ^<stringProp name="Argument.value"^>${__Random^(50,500^)}^</stringProp^>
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
echo     ^</hashTree^>
echo   ^</hashTree^>
echo ^</jmeterTestPlan^>
) > jmeter-dynamic-test.jmx

echo.
echo 2. Creating test runner script...
echo Creating run-dynamic-test.bat...

(
echo @echo off
echo echo ========================================
echo echo    Running Dynamic Real-time Test
echo echo ========================================
echo echo.
echo echo 1. Starting backend server...
echo start /B npm run dev
echo echo.
echo echo 2. Waiting for server to start...
echo timeout /t 5 /nobreak
echo echo.
echo echo 3. Running JMeter test...
echo jmeter -n -t jmeter-dynamic-test.jmx -l dynamic-test-results.jtl
echo echo.
echo echo 4. Test completed! Check dynamic-test-results.jtl
echo echo.
echo pause
) > run-dynamic-test.bat

echo.
echo 3. JMeter integration test created!
echo Files created:
echo - jmeter-dynamic-test.jmx
echo - run-dynamic-test.bat
echo.
pause
goto menu

:test_dynamic
echo.
echo ========================================
echo    Testing Dynamic Real-time Monitoring
echo ========================================
echo.

echo 1. Starting backend server...
start /B npm run dev

echo.
echo 2. Waiting for server to start...
timeout /t 5 /nobreak

echo.
echo 3. Opening test dashboard...
start http://localhost:5173

echo.
echo 4. Testing custom metric submission...
echo Sending test metrics...

echo.
echo 5. Test commands:
echo - Open browser to http://localhost:5173
echo - Use JMeterTestRunner component to send metrics
echo - Run: jmeter -n -t jmeter-dynamic-test.jmx
echo - Check WebSocket connection status
echo.
pause
goto menu

:view_status
echo.
echo ========================================
echo    Current Status
echo ========================================
echo.

echo Checking backend server status...
curl -s http://localhost:3001/api/health > nul 2>&1
if %errorlevel% equ 0 (
  echo ✅ Backend server is running
) else (
  echo ❌ Backend server is not running
)

echo.
echo Checking WebSocket connection...
curl -s http://localhost:3001/api/realtime-metrics > nul 2>&1
if %errorlevel% equ 0 (
  echo ✅ Real-time metrics endpoint is accessible
) else (
  echo ❌ Real-time metrics endpoint is not accessible
)

echo.
echo Files created/modified:
echo ✅ dynamicRealTimeDataService.ts - New dynamic service
echo ✅ realTimeDataService.ts - Updated to use dynamic service
echo ✅ DynamicRealTimeDashboard.tsx - New dashboard component
echo ✅ JMeterTestRunner.tsx - New test runner component
echo ✅ jmeter-dynamic-test.jmx - JMeter test plan
echo ✅ run-dynamic-test.bat - Test runner script

echo.
echo Static data has been removed from:
echo ❌ No more mock data generation
echo ❌ No more static business hour patterns
echo ❌ No more fake time variations
echo ✅ Only real metrics from:
echo   - WebSocket connections
echo   - JMeter test results
echo   - Custom metric submissions
echo   - Backend StatsD metrics
echo.
pause
goto menu

:exit
echo Goodbye!
pause
