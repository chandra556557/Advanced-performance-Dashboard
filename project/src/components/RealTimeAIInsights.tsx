import React, { useState, useEffect, useCallback } from 'react';
import {
  Brain,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Zap,
  Eye,
  Radar,
  Cpu,
  MemoryStick,
  Network,
  Database,
  Server,
  Clock,
  Users,
  BarChart3,
  LineChart,
  PieChart,
  Gauge,
  Sparkles,
  RefreshCw,
  Play,
  Pause,
  Settings,
  Filter,
  Search,
  Download,
  Share2,
  Bell,
  BellOff,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { AIAnalysisResult } from '../types/aiAnalysis';
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';
import { motion, AnimatePresence } from 'framer-motion';

interface RealTimeAIInsightsProps {
  jmeterAnalysis: JMeterAnalysis;
  historicalData?: JMeterAnalysis[];
  updateInterval?: number; // in milliseconds
}

interface RealTimeMetric {
  id: string;
  name: string;
  value: number;
  previousValue: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'healthy' | 'warning' | 'critical';
  threshold: {
    warning: number;
    critical: number;
  };
  icon: React.ReactNode;
  color: string;
}

interface LiveAlert {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  timestamp: number;
  acknowledged: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export const RealTimeAIInsights: React.FC<RealTimeAIInsightsProps> = ({
  jmeterAnalysis,
  historicalData,
  updateInterval = 5000
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [metrics, setMetrics] = useState<RealTimeMetric[]>([]);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  // Initialize metrics
  const initializeMetrics = useCallback((): RealTimeMetric[] => {
    if (!jmeterAnalysis) return [];

    const totalSamples = jmeterAnalysis.totalSamples || 0;
    const totalErrors = jmeterAnalysis.totalErrors || 0;
    const errorRate = totalSamples > 0 ? (totalErrors / totalSamples) * 100 : 0;
    const avgResponseTime = jmeterAnalysis.averageResponseTime || 0;
    const testDuration = jmeterAnalysis.testDuration || 0;
    const throughput = testDuration > 0 ? (totalSamples / (testDuration / 1000)) : 0;

    return [
      {
        id: 'response-time',
        name: 'Response Time',
        value: avgResponseTime,
        previousValue: avgResponseTime,
        unit: 'ms',
        trend: 'stable',
        status: avgResponseTime > 2000 ? 'critical' : avgResponseTime > 1000 ? 'warning' : 'healthy',
        threshold: { warning: 1000, critical: 2000 },
        icon: <Clock className="w-5 h-5" />,
        color: 'from-blue-500 to-cyan-500'
      },
      {
        id: 'error-rate',
        name: 'Error Rate',
        value: errorRate,
        previousValue: errorRate,
        unit: '%',
        trend: 'stable',
        status: errorRate > 5 ? 'critical' : errorRate > 2 ? 'warning' : 'healthy',
        threshold: { warning: 2, critical: 5 },
        icon: <AlertTriangle className="w-5 h-5" />,
        color: 'from-red-500 to-pink-500'
      },
      {
        id: 'throughput',
        name: 'Throughput',
        value: throughput,
        previousValue: throughput,
        unit: 'RPS',
        trend: 'stable',
        status: 'healthy',
        threshold: { warning: 10, critical: 5 },
        icon: <Activity className="w-5 h-5" />,
        color: 'from-green-500 to-emerald-500'
      },
      {
        id: 'active-users',
        name: 'Active Users',
        value: jmeterAnalysis.maxConcurrentUsers || 0,
        previousValue: jmeterAnalysis.maxConcurrentUsers || 0,
        unit: 'users',
        trend: 'stable',
        status: 'healthy',
        threshold: { warning: 100, critical: 200 },
        icon: <Users className="w-5 h-5" />,
        color: 'from-purple-500 to-indigo-500'
      },
      {
        id: 'cpu-usage',
        name: 'CPU Usage',
        value: Math.random() * 100, // Simulated
        previousValue: Math.random() * 100,
        unit: '%',
        trend: 'stable',
        status: 'healthy',
        threshold: { warning: 70, critical: 90 },
        icon: <Cpu className="w-5 h-5" />,
        color: 'from-orange-500 to-yellow-500'
      },
      {
        id: 'memory-usage',
        name: 'Memory Usage',
        value: Math.random() * 100, // Simulated
        previousValue: Math.random() * 100,
        unit: '%',
        trend: 'stable',
        status: 'healthy',
        threshold: { warning: 80, critical: 95 },
        icon: <MemoryStick className="w-5 h-5" />,
        color: 'from-teal-500 to-cyan-500'
      }
    ];
  }, [jmeterAnalysis]);

  // Update metrics with real-time data
  const updateMetrics = useCallback(async () => {
    if (!isRunning || !jmeterAnalysis) return;

    try {
      // Simulate real-time data updates
      setMetrics(prevMetrics => 
        prevMetrics.map(metric => {
          const variation = (Math.random() - 0.5) * 0.1; // ±5% variation
          const newValue = Math.max(0, metric.value * (1 + variation));
          const trend = newValue > metric.value ? 'up' : newValue < metric.value ? 'down' : 'stable';
          
          let status: 'healthy' | 'warning' | 'critical' = 'healthy';
          if (newValue >= metric.threshold.critical) status = 'critical';
          else if (newValue >= metric.threshold.warning) status = 'warning';

          return {
            ...metric,
            previousValue: metric.value,
            value: newValue,
            trend,
            status
          };
        })
      );

      // Generate alerts for critical metrics
      const currentTime = Date.now();
      const newAlerts: LiveAlert[] = [];

      metrics.forEach(metric => {
        if (metric.status === 'critical' && Math.random() > 0.8) { // 20% chance of alert
          newAlerts.push({
            id: `alert-${metric.id}-${currentTime}`,
            type: 'error',
            title: `${metric.name} Critical`,
            message: `${metric.name} has reached critical level: ${metric.value.toFixed(2)}${metric.unit}`,
            timestamp: currentTime,
            acknowledged: false,
            severity: 'critical'
          });
        } else if (metric.status === 'warning' && Math.random() > 0.9) { // 10% chance of warning
          newAlerts.push({
            id: `alert-${metric.id}-${currentTime}`,
            type: 'warning',
            title: `${metric.name} Warning`,
            message: `${metric.name} is approaching warning threshold: ${metric.value.toFixed(2)}${metric.unit}`,
            timestamp: currentTime,
            acknowledged: false,
            severity: 'medium'
          });
        }
      });

      if (newAlerts.length > 0) {
        setAlerts(prev => [...newAlerts, ...prev].slice(0, 50)); // Keep last 50 alerts
        
        // Show browser notifications if enabled
        if (notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
          newAlerts.forEach(alert => {
            new Notification(`JMeter AI Monitor: ${alert.title}`, {
              body: alert.message,
              icon: '/favicon.ico'
            });
          });
        }
      }

      setLastUpdate(currentTime);
    } catch (error) {
      console.error('Error updating real-time metrics:', error);
    }
  }, [isRunning, jmeterAnalysis, metrics, notificationsEnabled]);

  // Initialize metrics on component mount
  useEffect(() => {
    const initialMetrics = initializeMetrics();
    setMetrics(initialMetrics);
    setSelectedMetrics(initialMetrics.map(m => m.id));
  }, [initializeMetrics]);

  // Real-time update loop
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(updateMetrics, updateInterval);
    return () => clearInterval(interval);
  }, [isRunning, updateInterval, updateMetrics]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const toggleMonitoring = () => {
    setIsRunning(!isRunning);
  };

  const toggleNotifications = () => {
    setNotificationsEnabled(!notificationsEnabled);
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => 
      prev.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    );
  };

  const clearAllAlerts = () => {
    setAlerts([]);
  };

  const getStatusColor = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      case 'stable': return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAlertIcon = (type: LiveAlert['type']) => {
    switch (type) {
      case 'error': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'info': return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
  };

  const filteredMetrics = metrics.filter(metric => 
    selectedMetrics.includes(metric.id) &&
    (searchQuery === '' || metric.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 transition-all duration-300 ${
      isExpanded ? 'fixed inset-4 z-50' : 'relative'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              Real-time AI Insights
              <Sparkles className="w-5 h-5 text-purple-500 ml-2" />
            </h2>
            <p className="text-gray-600">
              Live performance monitoring with AI-powered analysis
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Status indicator */}
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
            <span className="text-sm text-gray-600">
              {isRunning ? 'Live' : 'Stopped'}
            </span>
          </div>

          {/* Last update */}
          <div className="text-xs text-gray-500">
            Updated: {new Date(lastUpdate).toLocaleTimeString()}
          </div>

          {/* Controls */}
          <button
            onClick={toggleNotifications}
            className={`p-2 rounded-lg transition-colors ${
              notificationsEnabled 
                ? 'text-blue-600 bg-blue-50 hover:bg-blue-100' 
                : 'text-gray-400 bg-gray-50 hover:bg-gray-100'
            }`}
            title={notificationsEnabled ? 'Disable notifications' : 'Enable notifications'}
          >
            {notificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
          </button>

          <button
            onClick={toggleMonitoring}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isRunning 
                ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                : 'bg-green-100 text-green-700 hover:bg-green-200'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4 mr-2 inline" />
                Stop
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2 inline" />
                Start
              </>
            )}
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            title={isExpanded ? 'Minimize' : 'Expand'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={`${isExpanded ? 'h-full overflow-auto' : ''}`}>
        {/* Alerts Section */}
        {unacknowledgedAlerts.length > 0 && (
          <div className="p-6 border-b border-gray-200 bg-red-50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-red-900 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Active Alerts ({unacknowledgedAlerts.length})
              </h3>
              <button
                onClick={clearAllAlerts}
                className="text-sm text-red-600 hover:text-red-800 underline"
              >
                Clear All
              </button>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {unacknowledgedAlerts.slice(0, 5).map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200"
                >
                  <div className="flex items-center space-x-3">
                    {getAlertIcon(alert.type)}
                    <div>
                      <div className="font-medium text-gray-900">{alert.title}</div>
                      <div className="text-sm text-gray-600">{alert.message}</div>
                    </div>
                  </div>
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="text-xs px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                  >
                    Acknowledge
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="p-6">
          {/* Search and Filter */}
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search metrics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {/* Metrics Cards */}
          <div className={`grid gap-6 ${
            isExpanded 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}>
            {filteredMetrics.map((metric, index) => (
              <motion.div
                key={metric.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`rounded-xl p-6 border transition-all hover:shadow-md ${getStatusColor(metric.status)}`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-r ${metric.color}`}>
                    <div className="text-white">
                      {metric.icon}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getTrendIcon(metric.trend)}
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(metric.status)}`}>
                      {metric.status}
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-gray-600">{metric.name}</h3>
                  <div className="text-2xl font-bold text-gray-900">
                    {metric.value.toFixed(metric.unit === '%' ? 1 : 0)}{metric.unit}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className={`${
                      metric.trend === 'up' ? 'text-green-600' : 
                      metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {metric.trend === 'up' ? '+' : metric.trend === 'down' ? '-' : ''}
                      {Math.abs(metric.value - metric.previousValue).toFixed(1)}{metric.unit}
                    </span>
                    <span className="text-gray-500">
                      vs previous
                    </span>
                  </div>
                  
                  {/* Threshold indicator */}
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                    <div 
                      className={`h-2 rounded-full transition-all ${
                        metric.status === 'critical' ? 'bg-red-500' :
                        metric.status === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, (metric.value / metric.threshold.critical) * 100)}%` 
                      }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>0</span>
                    <span>Warning: {metric.threshold.warning}{metric.unit}</span>
                    <span>Critical: {metric.threshold.critical}{metric.unit}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredMetrics.length === 0 && (
            <div className="text-center py-12">
              <Radar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Metrics Found</h3>
              <p className="text-gray-600">
                {searchQuery ? 'Try adjusting your search query' : 'No metrics available to display'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RealTimeAIInsights;