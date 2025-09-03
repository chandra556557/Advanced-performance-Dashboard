import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, AlertTriangle, BarChart3, Cpu, Database, 
  HardDrive, Memory, Monitor, RefreshCw, Settings, 
  TrendingUp, Users, Zap, Clock, CheckCircle, XCircle,
  Info, ChevronDown, ChevronRight, ExternalLink, Wifi, WifiOff
} from 'lucide-react';
import AppDynamicsRealTimeService, { 
  AppDRealTimeMetrics, AppDRealTimeMetric, AppDRealTimeEvent 
} from '../services/appDynamicsRealTimeService';
import { AppDynamicsConfig } from '../services/appDynamicsService';

interface AppDynamicsRealTimeDashboardProps {
  config?: AppDynamicsConfig;
}

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  icon: React.ReactNode;
  color: string;
  isLoading?: boolean;
  isRealTime?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, value, unit, trend, trendValue, icon, color, isLoading, isRealTime 
}) => (
  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 relative">
    {isRealTime && (
      <div className="absolute top-2 right-2">
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-600 font-medium">LIVE</span>
        </div>
      </div>
    )}
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <div className="flex items-baseline mt-2">
          {isLoading ? (
            <div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
          ) : (
            <>
              <p className="text-2xl font-bold text-gray-900">
                {typeof value === 'number' ? value.toLocaleString() : value}
              </p>
              {unit && <p className="ml-1 text-sm text-gray-500">{unit}</p>}
            </>
          )}
        </div>
        {trend && trendValue && (
          <div className={`flex items-center mt-2 text-sm ${
            trend === 'up' ? 'text-green-600' : 
            trend === 'down' ? 'text-red-600' : 'text-gray-500'
          }`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4 mr-1" /> :
             trend === 'down' ? <TrendingUp className="w-4 h-4 mr-1 rotate-180" /> :
             <Activity className="w-4 h-4 mr-1" />}
            {trendValue}
          </div>
        )}
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

const getSeverityColor = (severity: string) => {
  switch (severity.toUpperCase()) {
    case 'CRITICAL': return 'text-red-600 bg-red-50 border-red-200';
    case 'WARN': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'INFO': return 'text-blue-600 bg-blue-50 border-blue-200';
    default: return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

const getSeverityIcon = (severity: string) => {
  switch (severity.toUpperCase()) {
    case 'CRITICAL': return <XCircle className="w-4 h-4" />;
    case 'WARN': return <AlertTriangle className="w-4 h-4" />;
    case 'INFO': return <Info className="w-4 h-4" />;
    default: return <Info className="w-4 h-4" />;
  }
};

export const AppDynamicsRealTimeDashboard: React.FC<AppDynamicsRealTimeDashboardProps> = ({ config }) => {
  const [realTimeService, setRealTimeService] = useState<AppDynamicsRealTimeService | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Real-time data states
  const [metrics, setMetrics] = useState<AppDRealTimeMetrics | null>(null);
  const [recentEvents, setRecentEvents] = useState<AppDRealTimeEvent[]>([]);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  
  // UI states
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  // Initialize real-time service
  useEffect(() => {
    if (config) {
      const service = new AppDynamicsRealTimeService(config);
      setRealTimeService(service);
    }
  }, [config]);

  // Start real-time streaming
  const startRealTimeStreaming = useCallback(async () => {
    if (!realTimeService) return;
    
    try {
      setIsLoading(true);
      setError(null);
      setConnectionStatus('connecting');
      
      await realTimeService.startRealTimeStreaming();
      setIsStreaming(true);
      setIsConnected(true);
      setConnectionStatus('connected');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start real-time streaming');
      setIsConnected(false);
      setConnectionStatus('disconnected');
    } finally {
      setIsLoading(false);
    }
  }, [realTimeService]);

  // Stop real-time streaming
  const stopRealTimeStreaming = useCallback(() => {
    if (realTimeService) {
      realTimeService.stopRealTimeStreaming();
      setIsStreaming(false);
      setIsConnected(false);
      setConnectionStatus('disconnected');
    }
  }, [realTimeService]);

  // Set up event listeners
  useEffect(() => {
    if (!realTimeService) return;

    const handleConnected = () => {
      setIsConnected(true);
      setConnectionStatus('connected');
      setError(null);
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      setConnectionStatus('disconnected');
    };

    const handleMetric = (metric: AppDRealTimeMetric) => {
      console.log('Real-time metric received:', metric);
    };

    const handleMetrics = (metricsData: AppDRealTimeMetrics) => {
      setMetrics(metricsData);
    };

    const handleEvent = (event: AppDRealTimeEvent) => {
      setRecentEvents(prev => [event, ...prev.slice(0, 49)]); // Keep last 50 events
    };

    const handleError = (error: any) => {
      console.error('Real-time service error:', error);
      setError(error.message || 'Real-time streaming error');
    };

    // Register event listeners
    realTimeService.on('connected', handleConnected);
    realTimeService.on('disconnected', handleDisconnected);
    realTimeService.on('metric', handleMetric);
    realTimeService.on('metrics', handleMetrics);
    realTimeService.on('event', handleEvent);
    realTimeService.on('error', handleError);

    // Get initial metrics
    const initialMetrics = realTimeService.getCurrentMetrics();
    setMetrics(initialMetrics);

    return () => {
      // Clean up event listeners
      realTimeService.off('connected', handleConnected);
      realTimeService.off('disconnected', handleDisconnected);
      realTimeService.off('metric', handleMetric);
      realTimeService.off('metrics', handleMetrics);
      realTimeService.off('event', handleEvent);
      realTimeService.off('error', handleError);
    };
  }, [realTimeService]);

  // Auto-start streaming when service is ready
  useEffect(() => {
    if (realTimeService && !isStreaming) {
      startRealTimeStreaming();
    }
  }, [realTimeService, startRealTimeStreaming, isStreaming]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => 
      prev.includes(section) 
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleString();
  };

  const getLatestMetricValue = (metricArray: AppDRealTimeMetric[]) => {
    if (!metricArray || metricArray.length === 0) return 0;
    return metricArray[metricArray.length - 1]?.value || 0;
  };

  const getTrend = (metricArray: AppDRealTimeMetric[]) => {
    if (!metricArray || metricArray.length < 2) return { trend: 'stable' as const, value: '0%' };
    
    const current = metricArray[metricArray.length - 1]?.value || 0;
    const previous = metricArray[metricArray.length - 2]?.value || 0;
    
    if (previous === 0) return { trend: 'stable' as const, value: '0%' };
    
    const change = ((current - previous) / previous) * 100;
    
    if (change > 5) return { trend: 'up' as const, value: `+${change.toFixed(1)}%` };
    if (change < -5) return { trend: 'down' as const, value: `${change.toFixed(1)}%` };
    return { trend: 'stable' as const, value: `${change.toFixed(1)}%` };
  };

  if (!config) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              AppDynamics Configuration Required
            </h2>
            <p className="text-gray-600 mb-4">
              Please provide AppDynamics configuration to connect to your Controller.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
              <h3 className="font-medium text-blue-900 mb-2">Required Configuration:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Controller URL</li>
                <li>• OAuth Client ID</li>
                <li>• OAuth Client Secret</li>
                <li>• Application ID</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Connecting to AppDynamics real-time stream...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Connection Failed
            </h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={startRealTimeStreaming}
              className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Monitor className="w-8 h-8 text-blue-500" />
                <h1 className="text-2xl font-bold text-gray-900">
                  AppDynamics Real-Time Dashboard
                </h1>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-500' : 
                  connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-sm text-gray-600">
                  {connectionStatus === 'connected' ? 'Real-time Connected' : 
                   connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
                </span>
                {isStreaming && (
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-600 font-medium">LIVE</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {isStreaming ? (
                <button
                  onClick={stopRealTimeStreaming}
                  className="flex items-center space-x-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                >
                  <WifiOff className="w-4 h-4" />
                  <span>Stop Streaming</span>
                </button>
              ) : (
                <button
                  onClick={startRealTimeStreaming}
                  className="flex items-center space-x-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                >
                  <Wifi className="w-4 h-4" />
                  <span>Start Streaming</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Real-time Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="Response Time"
            value={getLatestMetricValue(metrics?.responseTime || [])}
            unit="ms"
            trend={getTrend(metrics?.responseTime || []).trend}
            trendValue={getTrend(metrics?.responseTime || []).value}
            icon={<Clock className="w-6 h-6 text-white" />}
            color="bg-blue-500"
            isRealTime={isStreaming}
          />
          
          <MetricCard
            title="Throughput"
            value={getLatestMetricValue(metrics?.throughput || [])}
            unit="req/min"
            trend={getTrend(metrics?.throughput || []).trend}
            trendValue={getTrend(metrics?.throughput || []).value}
            icon={<TrendingUp className="w-6 h-6 text-white" />}
            color="bg-green-500"
            isRealTime={isStreaming}
          />
          
          <MetricCard
            title="Error Rate"
            value={getLatestMetricValue(metrics?.errorRate || [])}
            unit="errors/min"
            trend={getTrend(metrics?.errorRate || []).trend}
            trendValue={getTrend(metrics?.errorRate || []).value}
            icon={<AlertTriangle className="w-6 h-6 text-white" />}
            color="bg-red-500"
            isRealTime={isStreaming}
          />
          
          <MetricCard
            title="CPU Usage"
            value={getLatestMetricValue(metrics?.cpuUsage || [])}
            unit="%"
            trend={getTrend(metrics?.cpuUsage || []).trend}
            trendValue={getTrend(metrics?.cpuUsage || []).value}
            icon={<Cpu className="w-6 h-6 text-white" />}
            color="bg-purple-500"
            isRealTime={isStreaming}
          />
          
          <MetricCard
            title="Memory Usage"
            value={getLatestMetricValue(metrics?.memoryUsage || [])}
            unit="%"
            trend={getTrend(metrics?.memoryUsage || []).trend}
            trendValue={getTrend(metrics?.memoryUsage || []).value}
            icon={<Memory className="w-6 h-6 text-white" />}
            color="bg-orange-500"
            isRealTime={isStreaming}
          />
          
          <MetricCard
            title="JVM Heap"
            value={getLatestMetricValue(metrics?.jvmMetrics || [])}
            unit="%"
            trend={getTrend(metrics?.jvmMetrics || []).trend}
            trendValue={getTrend(metrics?.jvmMetrics || []).value}
            icon={<Database className="w-6 h-6 text-white" />}
            color="bg-indigo-500"
            isRealTime={isStreaming}
          />
        </div>

        {/* Real-time Events */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Real-time Events</h2>
              <div className="flex items-center space-x-2">
                {isStreaming && (
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-600 font-medium">LIVE</span>
                  </div>
                )}
                <span className="text-sm text-gray-500">
                  {recentEvents.length} events
                </span>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            {recentEvents.length === 0 ? (
              <div className="text-center py-8">
                <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No real-time events yet</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {recentEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${getSeverityColor(event.severity)}`}
                  >
                    <div className="flex items-center space-x-3">
                      {getSeverityIcon(event.severity)}
                      <div>
                        <p className="font-medium text-sm">{event.eventType}</p>
                        <p className="text-sm">{event.summary}</p>
                        <p className="text-xs text-gray-500">
                          {event.affectedEntity} • {formatTimestamp(event.timestamp)}
                        </p>
                      </div>
                    </div>
                    <a
                      href={event.deepLinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Connection Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Connection Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${
                  connectionStatus === 'connected' ? 'bg-green-500' : 
                  connectionStatus === 'connecting' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <span className="text-sm">
                  {connectionStatus === 'connected' ? 'WebSocket Connected' : 
                   connectionStatus === 'connecting' ? 'Connecting...' : 'Disconnected'}
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${isStreaming ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <span className="text-sm">
                  {isStreaming ? 'Real-time Streaming Active' : 'Streaming Inactive'}
                </span>
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-sm">
                  Last Update: {metrics?.lastUpdate ? formatTimestamp(metrics.lastUpdate) : 'Never'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppDynamicsRealTimeDashboard;
