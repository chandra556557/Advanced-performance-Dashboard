import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  Zap,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  Server,
  Database,
  Network,
  Cpu,
  MemoryStick,
  HardDrive,
  Wifi,
  Eye,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Download,
  Bell,
  BellOff
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { JMeterAnalysis } from '../types';
import { realTimeAnalytics } from '../utils/realTimeAnalytics';

interface EnhancedPerformanceMonitorProps {
  data: JMeterAnalysis;
  theme?: 'light' | 'dark';
  realTimeMode?: boolean;
  onAlertTriggered?: (alert: any) => void;
}

interface MetricCard {
  id: string;
  title: string;
  value: number | string;
  unit?: string;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  icon: React.ReactNode;
  description: string;
  threshold?: {
    warning: number;
    critical: number;
  };
}

interface RealTimeMetrics {
  timestamp: number;
  responseTime: number;
  throughput: number;
  errorRate: number;
  activeUsers: number;
  cpuUsage: number;
  memoryUsage: number;
  networkLatency: number;
}

export const EnhancedPerformanceMonitor: React.FC<EnhancedPerformanceMonitorProps> = ({
  data,
  theme = 'light',
  realTimeMode = false,
  onAlertTriggered
}) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [realTimeData, setRealTimeData] = useState<RealTimeMetrics[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<MetricCard[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1m' | '5m' | '15m' | '1h'>('5m');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize monitoring
  useEffect(() => {
    if (realTimeMode) {
      initializeRealTimeMonitoring();
    } else {
      generateStaticMetrics();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [data, realTimeMode]);

  // Real-time analytics event listeners
  useEffect(() => {
    if (realTimeMode) {
      realTimeAnalytics.on('data', handleRealTimeData);
      realTimeAnalytics.on('alert', handleAlert);
      realTimeAnalytics.on('analysis', handleAnalysis);

      return () => {
        realTimeAnalytics.off('data', handleRealTimeData);
        realTimeAnalytics.off('alert', handleAlert);
        realTimeAnalytics.off('analysis', handleAnalysis);
      };
    }
  }, [realTimeMode, alertsEnabled]);

  const initializeRealTimeMonitoring = async () => {
    try {
      if (!realTimeAnalytics.isConnected) {
        await realTimeAnalytics.connect();
      }
      setIsMonitoring(true);
      startDataGeneration();
    } catch (error) {
      console.error('Failed to initialize real-time monitoring:', error);
    }
  };

  const generateStaticMetrics = () => {
    const metrics: MetricCard[] = [
      {
        id: 'response-time',
        title: 'Avg Response Time',
        value: data.averageResponseTime || 0,
        unit: 'ms',
        trend: 'stable',
        trendValue: 0,
        status: getResponseTimeStatus(data.averageResponseTime || 0),
        icon: <Clock className="w-5 h-5" />,
        description: 'Average response time across all requests',
        threshold: { warning: 1000, critical: 3000 }
      },
      {
        id: 'throughput',
        title: 'Throughput',
        value: calculateAverageThroughput(data),
        unit: 'req/s',
        trend: 'stable',
        trendValue: 0,
        status: getThroughputStatus(calculateAverageThroughput(data)),
        icon: <TrendingUp className="w-5 h-5" />,
        description: 'Requests processed per second',
        threshold: { warning: 10, critical: 5 }
      },
      {
        id: 'error-rate',
        title: 'Error Rate',
        value: ((data.totalErrors / data.totalSamples) * 100) || 0,
        unit: '%',
        trend: 'stable',
        trendValue: 0,
        status: getErrorRateStatus(((data.totalErrors / data.totalSamples) * 100) || 0),
        icon: <AlertTriangle className="w-5 h-5" />,
        description: 'Percentage of failed requests',
        threshold: { warning: 2, critical: 5 }
      },
      {
        id: 'concurrent-users',
        title: 'Concurrent Users',
        value: data.maxConcurrentUsers || 0,
        unit: 'users',
        trend: 'stable',
        trendValue: 0,
        status: 'good',
        icon: <Users className="w-5 h-5" />,
        description: 'Maximum concurrent users during test',
        threshold: { warning: 500, critical: 1000 }
      }
    ];

    setCurrentMetrics(metrics);
  };

  const startDataGeneration = () => {
    // Simulate real-time data generation for demo purposes
    intervalRef.current = setInterval(() => {
      const newDataPoint: RealTimeMetrics = {
        timestamp: Date.now(),
        responseTime: 200 + Math.random() * 800 + Math.sin(Date.now() / 10000) * 200,
        throughput: 50 + Math.random() * 30 + Math.cos(Date.now() / 15000) * 20,
        errorRate: Math.random() * 5,
        activeUsers: 100 + Math.random() * 200,
        cpuUsage: 30 + Math.random() * 40 + Math.sin(Date.now() / 20000) * 20,
        memoryUsage: 40 + Math.random() * 30 + Math.cos(Date.now() / 25000) * 15,
        networkLatency: 10 + Math.random() * 50
      };

      setRealTimeData(prev => {
        const updated = [...prev, newDataPoint];
        // Keep only last 100 data points
        return updated.slice(-100);
      });

      updateMetricsFromRealTimeData(newDataPoint);
    }, 1000);
  };

  const updateMetricsFromRealTimeData = (dataPoint: RealTimeMetrics) => {
    const metrics: MetricCard[] = [
      {
        id: 'response-time',
        title: 'Response Time',
        value: Math.round(dataPoint.responseTime),
        unit: 'ms',
        trend: getTrend(realTimeData.map(d => d.responseTime)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.responseTime)),
        status: getResponseTimeStatus(dataPoint.responseTime),
        icon: <Clock className="w-5 h-5" />,
        description: 'Current average response time',
        threshold: { warning: 1000, critical: 3000 }
      },
      {
        id: 'throughput',
        title: 'Throughput',
        value: Math.round(dataPoint.throughput * 10) / 10,
        unit: 'req/s',
        trend: getTrend(realTimeData.map(d => d.throughput)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.throughput)),
        status: getThroughputStatus(dataPoint.throughput),
        icon: <TrendingUp className="w-5 h-5" />,
        description: 'Current requests per second',
        threshold: { warning: 10, critical: 5 }
      },
      {
        id: 'error-rate',
        title: 'Error Rate',
        value: Math.round(dataPoint.errorRate * 10) / 10,
        unit: '%',
        trend: getTrend(realTimeData.map(d => d.errorRate)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.errorRate)),
        status: getErrorRateStatus(dataPoint.errorRate),
        icon: <AlertTriangle className="w-5 h-5" />,
        description: 'Current error percentage',
        threshold: { warning: 2, critical: 5 }
      },
      {
        id: 'active-users',
        title: 'Active Users',
        value: Math.round(dataPoint.activeUsers),
        unit: 'users',
        trend: getTrend(realTimeData.map(d => d.activeUsers)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.activeUsers)),
        status: 'good',
        icon: <Users className="w-5 h-5" />,
        description: 'Currently active users',
        threshold: { warning: 500, critical: 1000 }
      },
      {
        id: 'cpu-usage',
        title: 'CPU Usage',
        value: Math.round(dataPoint.cpuUsage),
        unit: '%',
        trend: getTrend(realTimeData.map(d => d.cpuUsage)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.cpuUsage)),
        status: getCpuStatus(dataPoint.cpuUsage),
        icon: <Cpu className="w-5 h-5" />,
        description: 'Current CPU utilization',
        threshold: { warning: 70, critical: 85 }
      },
      {
        id: 'memory-usage',
        title: 'Memory Usage',
        value: Math.round(dataPoint.memoryUsage),
        unit: '%',
        trend: getTrend(realTimeData.map(d => d.memoryUsage)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.memoryUsage)),
        status: getMemoryStatus(dataPoint.memoryUsage),
        icon: <MemoryStick className="w-5 h-5" />,
        description: 'Current memory utilization',
        threshold: { warning: 75, critical: 90 }
      },
      {
        id: 'network-latency',
        title: 'Network Latency',
        value: Math.round(dataPoint.networkLatency),
        unit: 'ms',
        trend: getTrend(realTimeData.map(d => d.networkLatency)),
        trendValue: calculateTrendValue(realTimeData.map(d => d.networkLatency)),
        status: getNetworkStatus(dataPoint.networkLatency),
        icon: <Network className="w-5 h-5" />,
        description: 'Current network latency',
        threshold: { warning: 100, critical: 200 }
      },
      {
        id: 'system-health',
        title: 'System Health',
        value: calculateSystemHealth(dataPoint),
        unit: '%',
        trend: 'stable',
        trendValue: 0,
        status: getSystemHealthStatus(calculateSystemHealth(dataPoint)),
        icon: <Activity className="w-5 h-5" />,
        description: 'Overall system health score',
        threshold: { warning: 70, critical: 50 }
      }
    ];

    setCurrentMetrics(metrics);
  };

  const handleRealTimeData = (eventData: any) => {
    // Handle incoming real-time data from WebSocket
    console.log('Real-time data received:', eventData);
  };

  const handleAlert = (alert: any) => {
    if (alertsEnabled) {
      setAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10 alerts
      if (onAlertTriggered) {
        onAlertTriggered(alert);
      }
    }
  };

  const handleAnalysis = (analysis: any) => {
    console.log('Real-time analysis:', analysis);
  };

  // Helper functions
  const calculateAverageThroughput = (data: JMeterAnalysis): number => {
    if (!data.stats || data.stats.length === 0) return 0;
    return data.stats.reduce((sum, stat) => sum + (stat.throughput || 0), 0) / data.stats.length;
  };

  const getResponseTimeStatus = (responseTime: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (responseTime < 200) return 'excellent';
    if (responseTime < 1000) return 'good';
    if (responseTime < 3000) return 'warning';
    return 'critical';
  };

  const getThroughputStatus = (throughput: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (throughput > 100) return 'excellent';
    if (throughput > 50) return 'good';
    if (throughput > 10) return 'warning';
    return 'critical';
  };

  const getErrorRateStatus = (errorRate: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (errorRate === 0) return 'excellent';
    if (errorRate < 1) return 'good';
    if (errorRate < 5) return 'warning';
    return 'critical';
  };

  const getCpuStatus = (cpuUsage: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (cpuUsage < 50) return 'excellent';
    if (cpuUsage < 70) return 'good';
    if (cpuUsage < 85) return 'warning';
    return 'critical';
  };

  const getMemoryStatus = (memoryUsage: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (memoryUsage < 60) return 'excellent';
    if (memoryUsage < 75) return 'good';
    if (memoryUsage < 90) return 'warning';
    return 'critical';
  };

  const getNetworkStatus = (latency: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (latency < 50) return 'excellent';
    if (latency < 100) return 'good';
    if (latency < 200) return 'warning';
    return 'critical';
  };

  const calculateSystemHealth = (dataPoint: RealTimeMetrics): number => {
    let score = 100;
    
    // Response time impact
    if (dataPoint.responseTime > 3000) score -= 30;
    else if (dataPoint.responseTime > 1000) score -= 15;
    
    // Error rate impact
    if (dataPoint.errorRate > 5) score -= 25;
    else if (dataPoint.errorRate > 2) score -= 10;
    
    // CPU usage impact
    if (dataPoint.cpuUsage > 85) score -= 20;
    else if (dataPoint.cpuUsage > 70) score -= 10;
    
    // Memory usage impact
    if (dataPoint.memoryUsage > 90) score -= 15;
    else if (dataPoint.memoryUsage > 75) score -= 8;
    
    return Math.max(0, score);
  };

  const getSystemHealthStatus = (health: number): 'excellent' | 'good' | 'warning' | 'critical' => {
    if (health > 90) return 'excellent';
    if (health > 70) return 'good';
    if (health > 50) return 'warning';
    return 'critical';
  };

  const getTrend = (values: number[]): 'up' | 'down' | 'stable' => {
    if (values.length < 5) return 'stable';
    
    const recent = values.slice(-5);
    const older = values.slice(-10, -5);
    
    if (older.length === 0) return 'stable';
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
    
    const change = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    if (change > 5) return 'up';
    if (change < -5) return 'down';
    return 'stable';
  };

  const calculateTrendValue = (values: number[]): number => {
    if (values.length < 5) return 0;
    
    const recent = values.slice(-5);
    const older = values.slice(-10, -5);
    
    if (older.length === 0) return 0;
    
    const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const olderAvg = older.reduce((a, b) => a + b, 0) / older.length;
    
    return ((recentAvg - olderAvg) / olderAvg) * 100;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
      case 'good': return 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-300';
      case 'warning': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300';
      case 'critical': return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getTrendIcon = (trend: string, trendValue: number) => {
    if (trend === 'up') {
      return <TrendingUp className={`w-4 h-4 ${trendValue > 0 ? 'text-green-500' : 'text-red-500'}`} />;
    } else if (trend === 'down') {
      return <TrendingDown className={`w-4 h-4 ${trendValue < 0 ? 'text-red-500' : 'text-green-500'}`} />;
    }
    return <div className="w-4 h-4 bg-gray-400 rounded-full" />;
  };

  const toggleMonitoring = () => {
    if (isMonitoring) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      realTimeAnalytics.disconnect();
      setIsMonitoring(false);
    } else {
      initializeRealTimeMonitoring();
    }
  };

  const resetData = () => {
    setRealTimeData([]);
    setAlerts([]);
  };

  const renderMetricCard = (metric: MetricCard) => (
    <div
      key={metric.id}
      className={`p-6 rounded-xl border transition-all duration-200 hover:shadow-lg ${
        theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${getStatusColor(metric.status)}`}>
            {metric.icon}
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">{metric.title}</h3>
            <div className="flex items-center space-x-2">
              <span className="text-2xl font-bold">
                {typeof metric.value === 'number' ? metric.value.toLocaleString() : metric.value}
              </span>
              {metric.unit && (
                <span className="text-sm text-gray-500 dark:text-gray-400">{metric.unit}</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {getTrendIcon(metric.trend, metric.trendValue)}
          {Math.abs(metric.trendValue) > 0.1 && (
            <span className={`text-xs font-medium ${
              metric.trendValue > 0 ? 'text-green-600' : 'text-red-600'
            }`}>
              {metric.trendValue > 0 ? '+' : ''}{metric.trendValue.toFixed(1)}%
            </span>
          )}
        </div>
      </div>
      
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-500 dark:text-gray-400">{metric.description}</span>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
          {metric.status}
        </span>
      </div>

      {metric.threshold && realTimeMode && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>Warning: {metric.threshold.warning}{metric.unit}</span>
            <span>Critical: {metric.threshold.critical}{metric.unit}</span>
          </div>
        </div>
      )}
    </div>
  );

  const renderRealTimeChart = () => {
    if (!realTimeMode || realTimeData.length === 0) return null;

    const chartData = realTimeData.slice(-50).map(d => ({
      time: new Date(d.timestamp).toLocaleTimeString(),
      responseTime: d.responseTime,
      throughput: d.throughput,
      errorRate: d.errorRate,
      cpuUsage: d.cpuUsage,
      memoryUsage: d.memoryUsage
    }));

    return (
      <div className={`p-6 rounded-xl border ${
        theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Real-Time Performance</h3>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Live</span>
            </div>
          </div>
        </div>
        
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
              <XAxis 
                dataKey="time" 
                stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'}
                fontSize={12}
              />
              <YAxis stroke={theme === 'dark' ? '#9ca3af' : '#6b7280'} fontSize={12} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#1f2937' : '#ffffff',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px'
                }}
              />
              <Line
                type="monotone"
                dataKey="responseTime"
                stroke="#8884d8"
                strokeWidth={2}
                dot={false}
                name="Response Time (ms)"
              />
              <Line
                type="monotone"
                dataKey="throughput"
                stroke="#82ca9d"
                strokeWidth={2}
                dot={false}
                name="Throughput (req/s)"
              />
              <Line
                type="monotone"
                dataKey="errorRate"
                stroke="#ff7300"
                strokeWidth={2}
                dot={false}
                name="Error Rate (%)"
              />
              <ReferenceLine y={1000} stroke="red" strokeDasharray="5 5" label="RT Threshold" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderAlerts = () => {
    if (alerts.length === 0) return null;

    return (
      <div className={`p-6 rounded-xl border ${
        theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Recent Alerts</h3>
          <button
            onClick={() => setAlertsEnabled(!alertsEnabled)}
            className={`p-2 rounded-lg transition-colors ${
              alertsEnabled
                ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            {alertsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>
        </div>
        
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {alerts.map((alert, index) => (
            <div
              key={index}
              className={`p-3 rounded-lg border-l-4 ${
                alert.level === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                alert.level === 'warning' ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' :
                'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className={`w-4 h-4 ${
                    alert.level === 'critical' ? 'text-red-600' :
                    alert.level === 'warning' ? 'text-yellow-600' :
                    'text-blue-600'
                  }`} />
                  <span className="font-medium text-sm">{alert.metric}</span>
                </div>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{alert.message}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Monitor</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {realTimeMode ? 'Real-time performance monitoring' : 'Static performance analysis'}
          </p>
        </div>
        
        {realTimeMode && (
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleMonitoring}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isMonitoring
                  ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-300'
                  : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-300'
              }`}
            >
              {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{isMonitoring ? 'Stop' : 'Start'} Monitoring</span>
            </button>
            
            <button
              onClick={resetData}
              className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
              title="Reset Data"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentMetrics.map(renderMetricCard)}
      </div>

      {/* Real-time Chart */}
      {renderRealTimeChart()}

      {/* Alerts */}
      {renderAlerts()}

      {/* System Status */}
      <div className={`p-6 rounded-xl border ${
        theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <h3 className="text-lg font-semibold mb-4">System Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${
              isMonitoring ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300' :
              'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
            }`}>
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="font-medium">Monitoring Status</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {isMonitoring ? 'Active' : 'Inactive'}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="font-medium">Data Points</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {realTimeData.length} collected
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${
              alerts.length === 0 ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300' :
              'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300'
            }`}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="font-medium">Active Alerts</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {alerts.length} alerts
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedPerformanceMonitor;