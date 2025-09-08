import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  Eye, 
  Zap,
  Shield,
  Target,
  Clock,
  Users,
  Server,
  Network,
  BarChart3,
  LineChart,
  PieChart,
  Radar,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react';

interface RealtimeLog {
  log_id: string;
  timestamp: string;
  severity: string;
  service_component: string;
  request_pattern: string;
  performance_tier: string;
  anomaly_score: number;
  message: string;
  response_time_ms?: number;
  alert_type?: string;
  alert_severity?: string;
}

interface AnomalyAlert {
  id: string;
  severity: string;
  message: string;
  score: number;
  timestamp: string;
}

interface RealtimeAnalytics {
  summary: {
    totalLogs: number;
    errorRate: number;
    avgResponseTime: number;
    anomaliesDetected: number;
    lastUpdate: string;
  };
  patterns: {
    topEndpoints: Array<{name: string; count: number}>;
    errorPatterns: Array<{pattern: string; count: number}>;
    performancePatterns: Array<{tier: string; count: number}>;
    userBehaviorPatterns: Array<{type: string; count: number}>;
  };
  predictions: {
    nextHourTraffic: number;
    errorRateTrend: string;
    performanceTrend: string;
    anomalyRisk: string;
  };
  alerts: {
    active: AnomalyAlert[];
    recent: AnomalyAlert[];
  };
}

export const AIRealtimeDashboard: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [realtimeLogs, setRealtimeLogs] = useState<RealtimeLog[]>([]);
  const [anomalyAlerts, setAnomalyAlerts] = useState<AnomalyAlert[]>([]);
  const [analytics, setAnalytics] = useState<RealtimeAnalytics | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  
  // Feature flag to fully disable real-time (WebSocket + polling)
  const enableRealtime = ((import.meta as any)?.env?.VITE_ENABLE_REALTIME === 'true')
    || (typeof process !== 'undefined' && (process as any).env?.VITE_ENABLE_REALTIME === 'true');
  
  const wsRef = useRef<WebSocket | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  // Helper function to get anomaly risk color
  const getAnomalyRiskColor = (risk: string): string => {
    switch (risk.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // WebSocket connection for real-time data (disabled when enableRealtime is false)
  useEffect(() => {
    if (!enableRealtime) {
      setConnectionStatus('disconnected');
      return;
    }

    const connectWebSocket = () => {
      try {
        setConnectionStatus('connecting');
        const wsUrl = (import.meta as any)?.env?.VITE_WS_URL
          || (typeof process !== 'undefined' && (process as any).env?.VITE_WS_URL);
        if (!wsUrl) {
          console.warn('VITE_WS_URL not set; real-time WebSocket is disabled. Set VITE_WS_URL to enable.');
          setConnectionStatus('disconnected');
          return;
        }
        const ws = new WebSocket(wsUrl);
        
        ws.onopen = () => {
          console.log('Connected to AI Dashboard WebSocket');
          setIsConnected(true);
          setConnectionStatus('connected');
        };
        
        ws.onmessage = (event) => {
          if (isPaused) return;
          
          try {
            const data = JSON.parse(event.data);
            
            switch (data.type) {
              case 'realtime_log':
                setRealtimeLogs(prev => {
                  const newLogs = [...prev, data.data].slice(-100); // Keep last 100 logs
                  return newLogs;
                });
                break;
                
              case 'anomaly_alert':
                setAnomalyAlerts(prev => {
                  const newAlerts = [data.data, ...prev].slice(0, 20); // Keep last 20 alerts
                  return newAlerts;
                });
                break;
                
              case 'heartbeat':
                // Update analytics with heartbeat data
                if (data.analytics) {
                  setAnalytics(data.analytics);
                }
                break;
            }
          } catch (error) {
            console.error('Error parsing WebSocket message:', error);
          }
        };
        
        ws.onclose = () => {
          console.log('Disconnected from AI Dashboard WebSocket');
          setIsConnected(false);
          setConnectionStatus('disconnected');
          
          // Attempt to reconnect after 5 seconds
          setTimeout(connectWebSocket, 5000);
        };
        
        ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          setConnectionStatus('disconnected');
        };
        
        wsRef.current = ws;
      } catch (error) {
        console.error('Failed to connect WebSocket:', error);
        setConnectionStatus('disconnected');
        setTimeout(connectWebSocket, 5000);
      }
    };

    connectWebSocket();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [isPaused, enableRealtime]);

  // Auto-scroll to latest logs
  useEffect(() => {
    if (logsEndRef.current && !isPaused) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [realtimeLogs, isPaused]);

  // Fetch analytics data periodically (disabled when enableRealtime is false)
  useEffect(() => {
    if (!enableRealtime) return;

    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/logs/realtime-analytics');
        const data = await response.json();
        if (data.success) {
          setAnalytics(data.analytics);
        }
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      }
    };

    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [enableRealtime]);

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'error': return 'text-red-600 bg-red-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'info': return 'text-blue-600 bg-blue-50';
      case 'debug': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">AI-Powered Real-time Dashboard</h1>
              <p className="text-gray-600">Fluentd + Machine Learning Analytics</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${
              connectionStatus === 'connected' ? 'bg-green-100 text-green-800' :
              connectionStatus === 'connecting' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500' :
                connectionStatus === 'connecting' ? 'bg-yellow-500' :
                'bg-red-500'
              }`} />
              <span>{connectionStatus === 'connected' ? 'Live' : connectionStatus === 'connecting' ? 'Connecting' : 'Disconnected'}</span>
            </div>
            
            {/* Controls */}
            <button
              onClick={() => setIsPaused(!isPaused)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isPaused ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
              }`}
            >
              {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              <span>{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
          </div>
        </div>

        {/* Analytics Summary */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Logs Processed</p>
                  <p className="text-2xl font-bold text-gray-900">{analytics.summary.totalLogs.toLocaleString()}</p>
                </div>
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Error Rate</p>
                  <p className="text-2xl font-bold text-red-600">{(analytics.summary.errorRate * 100).toFixed(1)}%</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                  <p className="text-2xl font-bold text-green-600">{analytics.summary.avgResponseTime}ms</p>
                </div>
                <Clock className="h-8 w-8 text-green-600" />
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Anomalies Detected</p>
                  <p className="text-2xl font-bold text-purple-600">{analytics.summary.anomaliesDetected}</p>
                </div>
                <Eye className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Real-time Log Stream */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <Activity className="h-5 w-5 mr-2 text-blue-600" />
                    Real-time Log Stream
                  </h2>
                  <span className="text-sm text-gray-500">
                    {realtimeLogs.length} logs • Last update: {new Date().toLocaleTimeString()}
                  </span>
                </div>
              </div>
              
              <div className="h-96 overflow-y-auto p-4 space-y-2">
                {realtimeLogs.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <Activity className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Waiting for real-time logs...</p>
                      <p className="text-sm">Start Fluentd to see live data</p>
                    </div>
                  </div>
                ) : (
                  realtimeLogs.map((log, index) => (
                    <div key={`${log.log_id}-${index}`} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(log.severity)}`}>
                        {log.severity}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 text-sm">
                          <span className="font-medium text-gray-900">{log.service_component}</span>
                          <span className="text-gray-500">•</span>
                          <span className="text-gray-600">{log.request_pattern}</span>
                          {log.response_time_ms && (
                            <>
                              <span className="text-gray-500">•</span>
                              <span className="text-blue-600">{log.response_time_ms}ms</span>
                            </>
                          )}
                          {log.anomaly_score > 0.5 && (
                            <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                              Anomaly: {(log.anomaly_score * 100).toFixed(0)}%
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 mt-1 truncate">{log.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
                <div ref={logsEndRef} />
              </div>
            </div>
          </div>

          {/* Anomaly Alerts & Predictions */}
          <div className="space-y-6">
            {/* Anomaly Alerts */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-red-600" />
                  Anomaly Alerts
                </h2>
              </div>
              
              <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                {anomalyAlerts.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Shield className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-sm">No anomalies detected</p>
                  </div>
                ) : (
                  anomalyAlerts.map((alert, index) => (
                    <div key={`${alert.id}-${index}`} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          alert.severity === 'high' ? 'bg-red-200 text-red-800' : 'bg-yellow-200 text-yellow-800'
                        }`}>
                          {alert.severity.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500">
                          Score: {(alert.score * 100).toFixed(0)}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-1">{alert.message}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(alert.timestamp).toLocaleString()}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* AI Predictions */}
            {analytics && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="p-6 border-b border-gray-100">
                  <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                    <Brain className="h-5 w-5 mr-2 text-purple-600" />
                    AI Predictions
                  </h2>
                </div>
                
                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Next Hour Traffic</span>
                    <span className="text-sm font-bold text-blue-600">
                      {analytics.predictions.nextHourTraffic.toLocaleString()} requests
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Error Rate Trend</span>
                    <span className={`text-sm font-bold ${
                      analytics.predictions.errorRateTrend === 'increasing' ? 'text-red-600' :
                      analytics.predictions.errorRateTrend === 'decreasing' ? 'text-green-600' :
                      'text-gray-600'
                    }`}>
                      {analytics.predictions.errorRateTrend}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Performance Trend</span>
                    <span className={`text-sm font-bold ${
                      analytics.predictions.performanceTrend === 'degrading' ? 'text-red-600' :
                      analytics.predictions.performanceTrend === 'improving' ? 'text-green-600' :
                      'text-gray-600'
                    }`}>
                      {analytics.predictions.performanceTrend}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Anomaly Risk</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getAnomalyRiskColor(analytics.predictions.anomalyRisk)}`}>
                      {analytics.predictions.anomalyRisk.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};