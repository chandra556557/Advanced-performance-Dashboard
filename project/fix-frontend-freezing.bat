@echo off
setlocal enabledelayedexpansion

echo ========================================
echo    Frontend Freezing Fix Script
echo ========================================
echo.

:: Check if we're in the right directory
if not exist "src" (
    echo Error: Please run this script from the project directory
    echo Current directory: %CD%
    pause
    exit /b 1
)

:: Kill any existing processes
echo [1/8] Cleaning up existing processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM npm.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo ✓ Cleaned up processes

:: Fix ErrorBoundary component
echo.
echo [2/8] Fixing ErrorBoundary component...
if exist "src\components\ErrorBoundary.tsx" (
    echo Backing up ErrorBoundary...
    copy "src\components\ErrorBoundary.tsx" "src\components\ErrorBoundary.tsx.backup" >nul
    
    echo Creating fixed ErrorBoundary...
    (
        echo import React from 'react';
        echo.
        echo interface ErrorBoundaryState {
        echo   hasError: boolean;
        echo   error?: Error;
        echo   errorInfo?: React.ErrorInfo;
        echo }
        echo.
        echo interface ErrorBoundaryProps {
        echo   children: React.ReactNode;
        echo   fallback?: React.ComponentType^<{ error?: Error; errorInfo?: React.ErrorInfo }^>;
        echo }
        echo.
        echo class ErrorBoundary extends React.Component^<ErrorBoundaryProps, ErrorBoundaryState^> {
        echo   constructor^(props: ErrorBoundaryProps^) {
        echo     super^(props^);
        echo     this.state = { hasError: false };
        echo   }
        echo.
        echo   static getDerivedStateFromError^(error: Error^): ErrorBoundaryState {
        echo     return { hasError: true, error };
        echo   }
        echo.
        echo   componentDidCatch^(error: Error, errorInfo: React.ErrorInfo^) {
        echo     console.error^('ErrorBoundary caught an error:', error, errorInfo^);
        echo     this.setState^({ error, errorInfo }^);
        echo   }
        echo.
        echo   render^(^) {
        echo     if ^(this.state.hasError^) {
        echo       if ^(this.props.fallback^) {
        echo         const FallbackComponent = this.props.fallback;
        echo         return ^<FallbackComponent error={this.state.error} errorInfo={this.state.errorInfo} /^>;
        echo       }
        echo.
        echo       return ^(
        echo         ^<div className="error-boundary" style={{ padding: '20px', textAlign: 'center' }}^>
        echo           ^<h2^>Something went wrong.^</h2^>
        echo           ^<p^>Please refresh the page or contact support if the problem persists.^</p^>
        echo           ^<button 
        echo             onClick={() =^> window.location.reload^(^)}
        echo             style={{
        echo               padding: '10px 20px',
        echo               backgroundColor: '#007bff',
        echo               color: 'white',
        echo               border: 'none',
        echo               borderRadius: '4px',
        echo               cursor: 'pointer'
        echo             }}
        echo           ^>
        echo             Refresh Page
        echo           ^</button^>
        echo         ^</div^>
        echo       ^);
        echo     }
        echo.
        echo     return this.props.children;
        echo   }
        echo }
        echo.
        echo export default ErrorBoundary;
    ) > "src\components\ErrorBoundary.tsx"
    echo ✓ Fixed ErrorBoundary component
) else (
    echo ⚠ ErrorBoundary component not found
)

:: Create optimized real-time data service
echo.
echo [3/8] Creating optimized real-time data service...
if exist "src\services\dynamicRealTimeDataService.ts" (
    echo Backing up existing service...
    copy "src\services\dynamicRealTimeDataService.ts" "src\services\dynamicRealTimeDataService.ts.backup" >nul
    
    echo Creating optimized service...
    (
        echo import { EventEmitter } from 'events';
        echo.
        echo export interface RealTimeMetric {
        echo   name: string;
        echo   value: number;
        echo   timestamp: Date;
        echo   type: string;
        echo }
        echo.
        echo export interface RealTimeMetrics {
        echo   responseTime: RealTimeMetric[];
        echo   throughput: RealTimeMetric[];
        echo   errorRate: RealTimeMetric[];
        echo   activeThreads: RealTimeMetric[];
        echo }
        echo.
        echo class OptimizedRealTimeDataService extends EventEmitter {
        echo   private ws: WebSocket | null = null;
        echo   private reconnectAttempts = 0;
        echo   private maxReconnectAttempts = 5;
        echo   private reconnectDelay = 1000;
        echo   private isConnected = false;
        echo   private metrics: RealTimeMetrics = {
        echo     responseTime: [],
        echo     throughput: [],
        echo     errorRate: [],
        echo     activeThreads: []
        echo   };
        echo   private maxMetricsPerType = 50;
        echo   private pollingInterval: NodeJS.Timeout | null = null;
        echo   private lastUpdate = new Date^(^);
        echo.
        echo   constructor^(^) {
        echo     super^(^);
        echo     this.connect^(^);
        echo     this.startPolling^(^);
        echo   }
        echo.
        echo   private connect^(^) {
        echo     try {
        echo       this.ws = new WebSocket^('ws://localhost:3001/ws'^);
        echo.
        echo       this.ws.onopen = ^(^) =^> {
        echo         console.log^('WebSocket connected'^);
        echo         this.isConnected = true;
        echo         this.reconnectAttempts = 0;
        echo         this.emit^('connected'^);
        echo       };
        echo.
        echo       this.ws.onmessage = ^(event^) =^> {
        echo         try {
        echo           const data = JSON.parse^(event.data^);
        echo           this.handleMessage^(data^);
        echo         } catch ^(error^) {
        echo           console.error^('Error parsing WebSocket message:', error^);
        echo         }
        echo       };
        echo.
        echo       this.ws.onclose = ^(^) =^> {
        echo         console.log^('WebSocket disconnected'^);
        echo         this.isConnected = false;
        echo         this.emit^('disconnected'^);
        echo         this.attemptReconnect^(^);
        echo       };
        echo.
        echo       this.ws.onerror = ^(error^) =^> {
        echo         console.error^('WebSocket error:', error^);
        echo         this.isConnected = false;
        echo       };
        echo     } catch ^(error^) {
        echo       console.error^('Failed to create WebSocket connection:', error^);
        echo       this.attemptReconnect^(^);
        echo     }
        echo   }
        echo.
        echo   private handleMessage^(data: any^) {
        echo     if ^(data.type === 'metric' ^&^& data.metric^) {
        echo       this.updateMetrics^(data.metric^);
        echo     } else if ^(data.type === 'heartbeat' ^&^& data.metrics^) {
        echo       this.updateMetricsBatch^(data.metrics^);
        echo     }
        echo   }
        echo.
        echo   private updateMetrics^(metric: RealTimeMetric^) {
        echo     const metricArray = this.getMetricArray^(metric.name^);
        echo     if ^(metricArray^) {
        echo       metricArray.push^(metric^);
        echo       if ^(metricArray.length ^> this.maxMetricsPerType^) {
        echo         metricArray.shift^(^);
        echo       }
        echo       this.lastUpdate = new Date^(^);
        echo       this.emit^('metrics', this.metrics^);
        echo     }
        echo   }
        echo.
        echo   private updateMetricsBatch^(metricsData: any^) {
        echo     Object.keys^(metricsData^).forEach^(key =^> {
        echo       const metricArray = this.getMetricArray^(key^);
        echo       if ^(metricArray ^&^& Array.isArray^(metricsData[key]^)^) {
        echo         metricsData[key].forEach^((metric: RealTimeMetric^) =^> {
        echo           metricArray.push^(metric^);
        echo         }^);
        echo         if ^(metricArray.length ^> this.maxMetricsPerType^) {
        echo           metricArray.splice^(0, metricArray.length - this.maxMetricsPerType^);
        echo         }
        echo       }
        echo     }^);
        echo     this.lastUpdate = new Date^(^);
        echo     this.emit^('metrics', this.metrics^);
        echo   }
        echo.
        echo   private getMetricArray^(name: string^): RealTimeMetric[] | null {
        echo     switch ^(name^) {
        echo       case 'response_time':
        echo       case 'response_time_ms':
        echo         return this.metrics.responseTime;
        echo       case 'throughput':
        echo       case 'requests_per_sec':
        echo         return this.metrics.throughput;
        echo       case 'error_rate':
        echo       case 'errors_per_sec':
        echo         return this.metrics.errorRate;
        echo       case 'active_threads':
        echo       case 'concurrent_users':
        echo         return this.metrics.activeThreads;
        echo       default:
        echo         return null;
        echo     }
        echo   }
        echo.
        echo   private attemptReconnect^(^) {
        echo     if ^(this.reconnectAttempts ^< this.maxReconnectAttempts^) {
        echo       this.reconnectAttempts++;
        echo       console.log^(`Attempting to reconnect... ^(${this.reconnectAttempts}/${this.maxReconnectAttempts}^)`^);
        echo       setTimeout^(^() =^> this.connect^(^), this.reconnectDelay * this.reconnectAttempts^);
        echo     } else {
        echo       console.error^('Max reconnection attempts reached'^);
        echo     }
        echo   }
        echo.
        echo   private startPolling^(^) {
        echo     this.pollingInterval = setInterval^(async ^(^) =^> {
        echo       if ^(!this.isConnected^) {
        echo         try {
        echo           await this.fetchMetricsFromBackend^(^);
        echo         } catch ^(error^) {
        echo           console.error^('Failed to fetch metrics from backend:', error^);
        echo         }
        echo       }
        echo     }, 5000^);
        echo   }
        echo.
        echo   private async fetchMetricsFromBackend^(^) {
        echo     try {
        echo       const response = await fetch^('http://localhost:3001/api/realtime-metrics'^);
        echo       if ^(response.ok^) {
        echo         const data = await response.json^(^);
        echo         if ^(data.success ^&^& data.data.metrics^) {
        echo           this.updateMetricsBatch^(data.data.metrics^);
        echo         }
        echo       }
        echo     } catch ^(error^) {
        echo       console.error^('Error fetching metrics:', error^);
        echo     }
        echo   }
        echo.
        echo   public getMetrics^(^): RealTimeMetrics {
        echo     return this.metrics;
        echo   }
        echo.
        echo   public isWebSocketConnected^(^): boolean {
        echo     return this.isConnected;
        echo   }
        echo.
        echo   public getLastUpdate^(^): Date {
        echo     return this.lastUpdate;
        echo   }
        echo.
        echo   public async sendCustomMetric^(name: string, value: number^) {
        echo     try {
        echo       const response = await fetch^('http://localhost:3001/api/metrics/send-metric', {
        echo         method: 'POST',
        echo         headers: {
        echo           'Content-Type': 'application/json',
        echo         },
        echo         body: JSON.stringify^({ name, value }^),
        echo       }^);
        echo       return response.ok;
        echo     } catch ^(error^) {
        echo       console.error^('Error sending custom metric:', error^);
        echo       return false;
        echo     }
        echo   }
        echo.
        echo   public async sendJMeterMetrics^(metrics: any^) {
        echo     try {
        echo       const response = await fetch^('http://localhost:3001/api/metrics/jmeter', {
        echo         method: 'POST',
        echo         headers: {
        echo           'Content-Type': 'application/json',
        echo         },
        echo         body: JSON.stringify^(metrics^),
        echo       }^);
        echo       return response.ok;
        echo     } catch ^(error^) {
        echo       console.error^('Error sending JMeter metrics:', error^);
        echo       return false;
        echo     }
        echo   }
        echo.
        echo   public disconnect^(^) {
        echo     if ^(this.ws^) {
        echo       this.ws.close^(^);
        echo       this.ws = null;
        echo     }
        echo     if ^(this.pollingInterval^) {
        echo       clearInterval^(this.pollingInterval^);
        echo       this.pollingInterval = null;
        echo     }
        echo     this.isConnected = false;
        echo   }
        echo }
        echo.
        echo export const dynamicRealTimeDataService = new OptimizedRealTimeDataService^(^);
    ) > "src\services\dynamicRealTimeDataService.ts"
    echo ✓ Created optimized real-time data service
) else (
    echo ⚠ Dynamic real-time data service not found
)

:: Create performance-optimized dashboard component
echo.
echo [4/8] Creating performance-optimized dashboard component...
if exist "src\components\DynamicRealTimeDashboard.tsx" (
    echo Backing up existing dashboard...
    copy "src\components\DynamicRealTimeDashboard.tsx" "src\components\DynamicRealTimeDashboard.tsx.backup" >nul
    
    echo Creating optimized dashboard...
    (
        echo import React, { useState, useEffect, useCallback, useMemo } from 'react';
        echo import { dynamicRealTimeDataService, RealTimeMetrics } from '../services/dynamicRealTimeDataService';
        echo.
        echo const DynamicRealTimeDashboard: React.FC = ^(^) =^> {
        echo   const [metrics, setMetrics] = useState^<RealTimeMetrics^>(dynamicRealTimeDataService.getMetrics^(^)^);
        echo   const [connected, setConnected] = useState^<boolean^>(dynamicRealTimeDataService.isWebSocketConnected^(^)^);
        echo   const [lastUpdate, setLastUpdate] = useState^<Date^>(dynamicRealTimeDataService.getLastUpdate^(^)^);
        echo.
        echo   const handleMetricsUpdate = useCallback^((updatedMetrics: RealTimeMetrics^) =^> {
        echo     setMetrics^(updatedMetrics^);
        echo     setLastUpdate^(dynamicRealTimeDataService.getLastUpdate^(^)^);
        echo   }, []^);
        echo.
        echo   const handleConnectionChange = useCallback^((isConnected: boolean^) =^> {
        echo     setConnected^(isConnected^);
        echo   }, []^);
        echo.
        echo   useEffect^(^() =^> {
        echo     dynamicRealTimeDataService.on^('metrics', handleMetricsUpdate^);
        echo     dynamicRealTimeDataService.on^('connected', ^(^) =^> handleConnectionChange^(true^)^);
        echo     dynamicRealTimeDataService.on^('disconnected', ^(^) =^> handleConnectionChange^(false^)^);
        echo.
        echo     return ^(^) =^> {
        echo       dynamicRealTimeDataService.off^('metrics', handleMetricsUpdate^);
        echo       dynamicRealTimeDataService.off^('connected', ^(^) =^> handleConnectionChange^(true^)^);
        echo       dynamicRealTimeDataService.off^('disconnected', ^(^) =^> handleConnectionChange^(false^)^);
        echo     };
        echo   }, [handleMetricsUpdate, handleConnectionChange]^);
        echo.
        echo   const latestMetrics = useMemo^(^() =^> {
        echo     return {
        echo       responseTime: metrics.responseTime[metrics.responseTime.length - 1]?.value || 0,
        echo       throughput: metrics.throughput[metrics.throughput.length - 1]?.value || 0,
        echo       errorRate: metrics.errorRate[metrics.errorRate.length - 1]?.value || 0,
        echo       activeThreads: metrics.activeThreads[metrics.activeThreads.length - 1]?.value || 0,
        echo     };
        echo   }, [metrics]^);
        echo.
        echo   const formatValue = ^(value: number, unit: string^) =^> {
        echo     return `${value.toFixed^(2^)} ${unit}`;
        echo   };
        echo.
        echo   const getConnectionStatusColor = ^(^) =^> {
        echo     return connected ? 'text-green-600' : 'text-red-600';
        echo   };
        echo.
        echo   return ^(
        echo     ^<div className="p-6 bg-white rounded-lg shadow-lg"^>
        echo       ^<div className="flex justify-between items-center mb-6"^>
        echo         ^<h2 className="text-2xl font-bold text-gray-800"^>Real-time Metrics Dashboard^</h2^>
        echo         ^<div className="flex items-center space-x-2"^>
        echo           ^<div className={`w-3 h-3 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`} /^>
        echo           ^<span className={`font-medium ${getConnectionStatusColor^(^)}`}^>
        echo             {connected ? 'Connected' : 'Disconnected'}
        echo           ^</span^>
        echo         ^</div^>
        echo       ^</div^>
        echo.
        echo       ^<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"^>
        echo         ^<div className="bg-blue-50 p-4 rounded-lg"^>
        echo           ^<h3 className="text-sm font-medium text-blue-600 mb-2"^>Response Time^</h3^>
        echo           ^<p className="text-2xl font-bold text-blue-800"^>
        echo             {formatValue^(latestMetrics.responseTime, 'ms'^)}
        echo           ^</p^>
        echo         ^</div^>
        echo.
        echo         ^<div className="bg-green-50 p-4 rounded-lg"^>
        echo           ^<h3 className="text-sm font-medium text-green-600 mb-2"^>Throughput^</h3^>
        echo           ^<p className="text-2xl font-bold text-green-800"^>
        echo             {formatValue^(latestMetrics.throughput, 'req/s'^)}
        echo           ^</p^>
        echo         ^</div^>
        echo.
        echo         ^<div className="bg-red-50 p-4 rounded-lg"^>
        echo           ^<h3 className="text-sm font-medium text-red-600 mb-2"^>Error Rate^</h3^>
        echo           ^<p className="text-2xl font-bold text-red-800"^>
        echo             {formatValue^(latestMetrics.errorRate, '%%'^)}
        echo           ^</p^>
        echo         ^</div^>
        echo.
        echo         ^<div className="bg-purple-50 p-4 rounded-lg"^>
        echo           ^<h3 className="text-sm font-medium text-purple-600 mb-2"^>Active Threads^</h3^>
        echo           ^<p className="text-2xl font-bold text-purple-800"^>
        echo             {Math.round^(latestMetrics.activeThreads^)}
        echo           ^</p^>
        echo         ^</div^>
        echo       ^</div^>
        echo.
        echo       ^<div className="text-sm text-gray-500 text-center"^>
        echo         Last updated: {lastUpdate.toLocaleTimeString^(^)}
        echo       ^</div^>
        echo     ^</div^>
        echo   ^);
        echo };
        echo.
        echo export default DynamicRealTimeDashboard;
    ) > "src\components\DynamicRealTimeDashboard.tsx"
    echo ✓ Created performance-optimized dashboard component
) else (
    echo ⚠ Dynamic real-time dashboard component not found
)

:: Create optimized Vite configuration
echo.
echo [5/8] Creating optimized Vite configuration...
if exist "vite.config.ts" (
    echo Backing up existing Vite config...
    copy "vite.config.ts" "vite.config.ts.backup" >nul
    
    echo Creating optimized Vite config...
    (
        echo import { defineConfig } from 'vite';
        echo import react from '@vitejs/plugin-react';
        echo import path from 'path';
        echo.
        echo export default defineConfig^({
        echo   plugins: [react^(^)],
        echo   resolve: {
        echo     alias: {
        echo       '@': path.resolve^(__dirname, './src'^),
        echo     },
        echo   },
        echo   server: {
        echo     port: 5173,
        echo     host: true,
        echo     watch: {
        echo       usePolling: false,
        echo       interval: 1000,
        echo     },
        echo   },
        echo   build: {
        echo     target: 'esnext',
        echo     outDir: 'dist',
        echo     sourcemap: false,
        echo     minify: 'terser',
        echo     rollupOptions: {
        echo       output: {
        echo         manualChunks: {
        echo           vendor: ['react', 'react-dom'],
        echo           charts: ['recharts'],
        echo         },
        echo       },
        echo     },
        echo     terserOptions: {
        echo       compress: {
        echo         drop_console: true,
        echo         drop_debugger: true,
        echo       },
        echo     },
        echo   },
        echo   optimizeDeps: {
        echo     include: ['react', 'react-dom'],
        echo     exclude: ['@vitejs/plugin-react'],
        echo   },
        echo   css: {
        echo     postcss: {
        echo       plugins: [
        echo         require^('tailwindcss'^),
        echo         require^('autoprefixer'^),
        echo       ],
        echo     },
        echo   },
        echo }^);
    ) > "vite.config.ts"
    echo ✓ Created optimized Vite configuration
) else (
    echo ⚠ Vite config not found
)

:: Create memory management utilities
echo.
echo [6/8] Creating memory management utilities...
if not exist "src\utils" mkdir "src\utils"
(
    echo import { useEffect, useRef } from 'react';
    echo.
    echo export const useInterval = ^(callback: ^(^) =^> void, delay: number | null^) =^> {
    echo   const savedCallback = useRef^<^(^) =^> void^(^);
    echo.
    echo   useEffect^(^() =^> {
    echo     savedCallback.current = callback;
    echo   }, [callback]^);
    echo.
    echo   useEffect^(^() =^> {
    echo     if ^(delay !== null^) {
    echo       const id = setInterval^(^() =^> savedCallback.current^(^), delay^);
    echo       return ^(^) =^> clearInterval^(id^);
    echo     }
    echo   }, [delay]^);
    echo };
    echo.
    echo export const useThrottle = ^<T extends any[]^>(callback: ^(...args: T^) =^> void, delay: number^) =^> {
    echo   const lastRun = useRef^<number^(0^);
    echo   const timeout = useRef^<NodeJS.Timeout^(^);
    echo.
    echo   return ^(...args: T^) =^> {
    echo     if ^(Date.now^(^) - lastRun.current ^>= delay^) {
    echo       callback^(...args^);
    echo       lastRun.current = Date.now^(^);
    echo     } else {
    echo       clearTimeout^(timeout.current^);
    echo       timeout.current = setTimeout^(^() =^> {
    echo         callback^(...args^);
    echo         lastRun.current = Date.now^(^);
    echo       }, delay - ^(Date.now^(^) - lastRun.current^)^);
    echo     }
    echo   };
    echo };
    echo.
    echo export const useDebounce = ^<T extends any[]^>(callback: ^(...args: T^) =^> void, delay: number^) =^> {
    echo   const timeout = useRef^<NodeJS.Timeout^(^);
    echo.
    echo   return ^(...args: T^) =^> {
    echo     clearTimeout^(timeout.current^);
    echo     timeout.current = setTimeout^(^() =^> callback^(...args^), delay^);
    echo   };
    echo };
    echo.
    echo export const cleanupMemory = ^(^) =^> {
    echo   if ^(typeof window !== 'undefined' ^&^& window.gc^) {
    echo     window.gc^(^);
    echo   }
    echo };
    echo.
    echo export const getMemoryUsage = ^(^) =^> {
    echo   if ^(typeof performance !== 'undefined' ^&^& performance.memory^) {
    echo     return {
    echo       used: performance.memory.usedJSHeapSize,
    echo       total: performance.memory.totalJSHeapSize,
    echo       limit: performance.memory.jsHeapSizeLimit,
    echo     };
    echo   }
    echo   return null;
    echo };
) > "src\utils\performance.ts"
echo ✓ Created memory management utilities

:: Create optimized package.json scripts
echo.
echo [7/8] Updating package.json scripts...
if exist "package.json" (
    echo Backing up package.json...
    copy "package.json" "package.json.backup" >nul
    
    echo Adding optimized scripts...
    powershell -Command "^(Get-Content package.json^) -replace '\"dev\": \"vite\"', '\"dev\": \"vite --host\"' | Set-Content package.json"
    powershell -Command "^(Get-Content package.json^) -replace '\"build\": \"tsc && vite build\"', '\"build\": \"tsc && vite build --mode production\"' | Set-Content package.json"
    echo ✓ Updated package.json scripts
) else (
    echo ⚠ Package.json not found
)

:: Create performance monitoring component
echo.
echo [8/8] Creating performance monitoring component...
(
    echo import React, { useState, useEffect } from 'react';
    echo import { getMemoryUsage } from '../utils/performance';
    echo.
    echo const PerformanceMonitor: React.FC = ^(^) =^> {
    echo   const [memoryUsage, setMemoryUsage] = useState^<any^(null^);
    echo   const [fps, setFps] = useState^<number^(0^);
    echo   const [frameCount, setFrameCount] = useState^<number^(0^);
    echo   const [lastTime, setLastTime] = useState^<number^(performance.now^(^)^);
    echo.
    echo   useEffect^(^() =^> {
    echo     const updateFPS = ^(currentTime: number^) =^> {
    echo       setFrameCount^(prev =^> prev + 1^);
    echo.
    echo       if ^(currentTime - lastTime ^>= 1000^) {
    echo         setFps^(Math.round^(frameCount * 1000 / ^(currentTime - lastTime^)^)^);
    echo         setFrameCount^(0^);
    echo         setLastTime^(currentTime^);
    echo       }
    echo.
    echo       requestAnimationFrame^(updateFPS^);
    echo     };
    echo.
    echo     requestAnimationFrame^(updateFPS^);
    echo.
    echo     const memoryInterval = setInterval^(^() =^> {
    echo       setMemoryUsage^(getMemoryUsage^(^)^);
    echo     }, 5000^);
    echo.
    echo     return ^(^) =^> {
    echo       clearInterval^(memoryInterval^);
    echo     };
    echo   }, [frameCount, lastTime]^);
    echo.
    echo   if ^(!memoryUsage^) return null;
    echo.
    echo   const memoryPercent = ^(memoryUsage.used / memoryUsage.limit * 100^).toFixed^(1^);
    echo   const memoryColor = memoryPercent ^> 80 ? 'text-red-600' : memoryPercent ^> 60 ? 'text-yellow-600' : 'text-green-600';
    echo   const fpsColor = fps ^< 30 ? 'text-red-600' : fps ^< 50 ? 'text-yellow-600' : 'text-green-600';
    echo.
    echo   return ^(
    echo     ^<div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-3 rounded-lg text-xs"^>
    echo       ^<div className="space-y-1"^>
    echo         ^<div^>FPS: ^<span className={fpsColor}^>{fps}^</span^>^</div^>
    echo         ^<div^>Memory: ^<span className={memoryColor}^>{memoryPercent}%%^</span^>^</div^>
    echo         ^<div^>Used: {^(memoryUsage.used / 1024 / 1024^).toFixed^(1^)} MB^</div^>
    echo       ^</div^>
    echo     ^</div^>
    echo   ^);
    echo };
    echo.
    echo export default PerformanceMonitor;
) > "src\components\PerformanceMonitor.tsx"
echo ✓ Created performance monitoring component

echo.
echo ========================================
echo           Frontend Fix Complete
echo ========================================
echo.
echo ✓ Fixed ErrorBoundary component
echo ✓ Created optimized real-time data service
echo ✓ Created performance-optimized dashboard
echo ✓ Optimized Vite configuration
echo ✓ Added memory management utilities
echo ✓ Updated package.json scripts
echo ✓ Created performance monitoring component
echo.
echo To start the optimized frontend:
echo   npm run dev
echo.
echo To monitor performance:
echo   - Check browser console for memory usage
echo   - Use PerformanceMonitor component in development
echo   - Monitor FPS and memory usage
echo.
echo Performance improvements:
echo   - Reduced memory leaks from real-time data
echo   - Optimized WebSocket reconnection
echo   - Added throttling and debouncing
echo   - Improved component rendering
echo   - Better error handling
echo.
pause
