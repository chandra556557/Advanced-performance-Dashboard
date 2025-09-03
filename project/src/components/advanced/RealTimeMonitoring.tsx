import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Wifi, WifiOff, Zap, TrendingUp, AlertTriangle, CheckCircle, Clock, Users, Server } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

interface MetricData {
  timestamp: number;
  cpu: number;
  memory: number;
  responseTime: number;
  throughput: number;
  activeUsers: number;
  errorRate: number;
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  timestamp: number;
  metric?: string;
  value?: number;
}

export const RealTimeMonitoring: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState<MetricData[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [currentMetrics, setCurrentMetrics] = useState<MetricData>({
    timestamp: Date.now(),
    cpu: 0,
    memory: 0,
    responseTime: 0,
    throughput: 0,
    activeUsers: 0,
    errorRate: 0
  });

  // Simulate real-time data
  useEffect(() => {
    const interval = setInterval(() => {
      const newMetric: MetricData = {
        timestamp: Date.now(),
        cpu: Math.random() * 100,
        memory: 60 + Math.random() * 30,
        responseTime: 100 + Math.random() * 500,
        throughput: 50 + Math.random() * 100,
        activeUsers: Math.floor(10 + Math.random() * 50),
        errorRate: Math.random() * 5
      };

      setCurrentMetrics(newMetric);
      setMetrics(prev => [...prev.slice(-29), newMetric]);

      // Generate alerts based on thresholds
      if (newMetric.cpu > 80) {
        addAlert('warning', 'High CPU usage detected', 'cpu', newMetric.cpu);
      }
      if (newMetric.responseTime > 500) {
        addAlert('error', 'Response time threshold exceeded', 'responseTime', newMetric.responseTime);
      }
      if (newMetric.errorRate > 3) {
        addAlert('error', 'Error rate spike detected', 'errorRate', newMetric.errorRate);
      }
    }, 2000);

    // Simulate connection
    setTimeout(() => setIsConnected(true), 1000);

    return () => clearInterval(interval);
  }, []);

  const addAlert = (type: Alert['type'], message: string, metric?: string, value?: number) => {
    const alert: Alert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      message,
      timestamp: Date.now(),
      metric,
      value
    };

    setAlerts(prev => [alert, ...prev.slice(0, 9)]);

    // Auto-remove alerts after 10 seconds
    setTimeout(() => {
      setAlerts(prev => prev.filter(a => a.id !== alert.id));
    }, 10000);
  };

  const getMetricColor = (value: number, thresholds: { warning: number; critical: number }) => {
    if (value >= thresholds.critical) return 'text-red-600';
    if (value >= thresholds.warning) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getMetricBgColor = (value: number, thresholds: { warning: number; critical: number }) => {
    if (value >= thresholds.critical) return 'from-red-400 to-red-600';
    if (value >= thresholds.warning) return 'from-yellow-400 to-yellow-600';
    return 'from-green-400 to-green-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Real-Time Monitoring
              </h1>
              <p className="text-gray-600">Live system performance metrics</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ scale: isConnected ? 1 : 0.8 }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {isConnected ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              <span className="text-sm font-medium">
                {isConnected ? 'Connected' : 'Connecting...'}
              </span>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Real-time Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* CPU Usage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 bg-gradient-to-r ${getMetricBgColor(currentMetrics.cpu, { warning: 70, critical: 85 })} rounded-lg`}>
                <Zap className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">CPU Usage</h3>
                <p className="text-sm text-gray-500">Current load</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${getMetricColor(currentMetrics.cpu, { warning: 70, critical: 85 })}`}>
                {currentMetrics.cpu.toFixed(1)}%
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={metrics.slice(-10)}>
              <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Memory Usage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 bg-gradient-to-r ${getMetricBgColor(currentMetrics.memory, { warning: 80, critical: 90 })} rounded-lg`}>
                <Server className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Memory</h3>
                <p className="text-sm text-gray-500">RAM usage</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${getMetricColor(currentMetrics.memory, { warning: 80, critical: 90 })}`}>
                {currentMetrics.memory.toFixed(1)}%
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={metrics.slice(-10)}>
              <Line type="monotone" dataKey="memory" stroke="#10b981" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Response Time */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 bg-gradient-to-r ${getMetricBgColor(currentMetrics.responseTime, { warning: 300, critical: 500 })} rounded-lg`}>
                <Clock className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Response Time</h3>
                <p className="text-sm text-gray-500">Average latency</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${getMetricColor(currentMetrics.responseTime, { warning: 300, critical: 500 })}`}>
                {currentMetrics.responseTime.toFixed(0)}ms
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={metrics.slice(-10)}>
              <Line type="monotone" dataKey="responseTime" stroke="#f59e0b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Throughput */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-purple-400 to-purple-600 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Throughput</h3>
                <p className="text-sm text-gray-500">Requests/sec</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-purple-600">
                {currentMetrics.throughput.toFixed(1)}
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={metrics.slice(-10)}>
              <Line type="monotone" dataKey="throughput" stroke="#8b5cf6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Active Users */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Active Users</h3>
                <p className="text-sm text-gray-500">Current sessions</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-blue-600">
                {currentMetrics.activeUsers}
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={metrics.slice(-10)}>
              <Line type="monotone" dataKey="activeUsers" stroke="#06b6d4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Error Rate */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={`p-2 bg-gradient-to-r ${getMetricBgColor(currentMetrics.errorRate, { warning: 2, critical: 5 })} rounded-lg`}>
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Error Rate</h3>
                <p className="text-sm text-gray-500">Failure percentage</p>
              </div>
            </div>
            <div className="text-right">
              <p className={`text-2xl font-bold ${getMetricColor(currentMetrics.errorRate, { warning: 2, critical: 5 })}`}>
                {currentMetrics.errorRate.toFixed(2)}%
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={60}>
            <LineChart data={metrics.slice(-10)}>
              <Line type="monotone" dataKey="errorRate" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Live Alerts */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gradient-to-r from-red-400 to-orange-500 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">Live Alerts</h2>
          </div>
          
          <div className="space-y-3 max-h-64 overflow-y-auto">
            <AnimatePresence>
              {alerts.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg"
                >
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-green-800">All systems operating normally</p>
                </motion.div>
              ) : (
                alerts.map((alert) => (
                  <motion.div
                    key={alert.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className={`p-4 rounded-lg border-l-4 ${
                      alert.type === 'error' 
                        ? 'bg-red-50 border-red-500 text-red-800'
                        : alert.type === 'warning'
                        ? 'bg-yellow-50 border-yellow-500 text-yellow-800'
                        : 'bg-blue-50 border-blue-500 text-blue-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="w-4 h-4" />
                        <div>
                          <p className="font-medium">{alert.message}</p>
                          {alert.metric && alert.value && (
                            <p className="text-sm opacity-75">
                              {alert.metric}: {alert.value.toFixed(2)}
                              {alert.metric.includes('Rate') || alert.metric.includes('cpu') || alert.metric.includes('memory') ? '%' : 
                               alert.metric.includes('Time') ? 'ms' : ''}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs opacity-75">
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};