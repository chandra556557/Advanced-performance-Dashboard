import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  Zap, 
  Eye, 
  Pause, 
  Play, 
  Settings,
  Bell,
  Download,
  RefreshCw
} from 'lucide-react';
import { analyticsApi } from '../services/analyticsApi';

interface RealTimeAnalyticsDashboardProps {
  logType: string;
  onAlert?: (alert: any) => void;
}

export const RealTimeAnalyticsDashboard: React.FC<RealTimeAnalyticsDashboardProps> = ({ 
  logType, 
  onAlert 
}) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [realTimeData, setRealTimeData] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({
    totalEvents: 0,
    errorRate: 0,
    anomaliesDetected: 0,
    avgResponseTime: 0,
    throughput: 0
  });
  const [settings, setSettings] = useState({
    updateInterval: 5000, // 5 seconds
    anomalyThreshold: 0.7,
    maxDataPoints: 100,
    enableAlerts: true,
    alertTypes: ['anomalies', 'errors', 'performance']
  });

  const streamRef = useRef<any>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isMonitoring) {
      startRealTimeMonitoring();
    } else {
      stopRealTimeMonitoring();
    }

    return () => {
      stopRealTimeMonitoring();
    };
  }, [isMonitoring, settings.updateInterval]);

  const startRealTimeMonitoring = async () => {
    try {
      // Start WebSocket connection or polling
      streamRef.current = await analyticsApi.startRealTimeStream(logType);
      
      // Set up interval for polling if using REST
      if (streamRef.current === null) {
        fetchRealTimeData();
        intervalRef.current = setInterval(fetchRealTimeData, settings.updateInterval);
      } else {
        // WebSocket message handler
        streamRef.current.onmessage = (event: MessageEvent) => {
          const data = JSON.parse(event.data);
          updateMetrics(data);
        };
      }
    } catch (error) {
      console.error('Error starting real-time monitoring:', error);
      setAlerts(prev => [...prev, {
        id: Date.now(),
        type: 'error',
        message: 'Failed to start real-time monitoring',
        timestamp: new Date().toISOString()
      }]);
    }
  };

  const stopRealTimeMonitoring = () => {
    if (streamRef.current) {
      streamRef.current.close();
      streamRef.current = null;
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const fetchRealTimeData = async () => {
    try {
      const data = await analyticsApi.getRealTimeData(logType);
      updateMetrics(data);
    } catch (error) {
      console.error('Error fetching real-time data:', error);
    }
  };

  const updateMetrics = (data: any) => {
    // Process real-time data and update metrics
    setRealTimeData(prev => {
      const newData = [...prev, ...data];
      // Keep only the last N data points
      return newData.slice(-settings.maxDataPoints);
    });

    // Update metrics based on the new data
    const newMetrics = {
      totalEvents: data.length,
      errorRate: calculateErrorRate(data),
      anomaliesDetected: detectAnomalies(data),
      avgResponseTime: calculateAverageResponseTime(data),
      throughput: calculateThroughput(data)
    };

    setMetrics(newMetrics);
    checkForAlerts(newMetrics);
  };

  const calculateErrorRate = (data: any[]): number => {
    if (data.length === 0) return 0;
    const errorCount = data.filter(item => item.status >= 400).length;
    return (errorCount / data.length) * 100;
  };

  const detectAnomalies = (data: any[]): number => {
    // Simple anomaly detection - in a real app, use a proper algorithm
    return data.filter(item => 
      item.responseTime > metrics.avgResponseTime * 1.5 || 
      item.status >= 500
    ).length;
  };

  const calculateAverageResponseTime = (data: any[]): number => {
    if (data.length === 0) return 0;
    const sum = data.reduce((acc, item) => acc + (item.responseTime || 0), 0);
    return sum / data.length;
  };

  const calculateThroughput = (data: any[]): number => {
    // Calculate requests per second
    if (data.length < 2) return 0;
    const sortedData = [...data].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const first = new Date(sortedData[0].timestamp);
    const last = new Date(sortedData[sortedData.length - 1].timestamp);
    const durationInSeconds = (last - first) / 1000;
    
    return durationInSeconds > 0 ? data.length / durationInSeconds : 0;
  };

  const checkForAlerts = (currentMetrics: typeof metrics) => {
    if (!settings.enableAlerts) return;

    const newAlerts = [];

    if (currentMetrics.errorRate > 10) { // 10% error rate threshold
      newAlerts.push({
        id: Date.now(),
        type: 'error',
        message: `High error rate detected: ${currentMetrics.errorRate.toFixed(2)}%`,
        timestamp: new Date().toISOString()
      });
    }

    if (currentMetrics.anomaliesDetected > 0) {
      newAlerts.push({
        id: Date.now() + 1,
        type: 'warning',
        message: `${currentMetrics.anomaliesDetected} potential anomalies detected`,
        timestamp: new Date().toISOString()
      });
    }

    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
      newAlerts.forEach(alert => onAlert?.(alert));
    }
  };

  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(realTimeData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `realtime-data-${logType}-${new Date().toISOString()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Real-time Analytics: {logType}
          </h1>
          <div className="flex space-x-4">
            <button
              onClick={toggleMonitoring}
              className={`flex items-center px-4 py-2 rounded-md ${
                isMonitoring 
                  ? 'bg-red-500 hover:bg-red-600 text-white' 
                  : 'bg-green-500 hover:bg-green-600 text-white'
              }`}
            >
              {isMonitoring ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Start Monitoring
                </>
              )}
            </button>
            <button
              onClick={exportData}
              className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Total Events" 
            value={metrics.totalEvents.toLocaleString()} 
            icon={Activity}
            color="blue"
            trend="up"
          />
          <MetricCard 
            title="Error Rate" 
            value={`${metrics.errorRate.toFixed(2)}%`} 
            icon={AlertTriangle}
            color={metrics.errorRate > 10 ? 'red' : 'green'}
            trend={metrics.errorRate > 10 ? 'up' : 'down'}
          />
          <MetricCard 
            title="Avg. Response Time" 
            value={`${metrics.avgResponseTime.toFixed(2)}ms`} 
            icon={TrendingUp}
            color="purple"
            trend="up"
          />
          <MetricCard 
            title="Throughput" 
            value={`${metrics.throughput.toFixed(2)} req/s`} 
            icon={Zap}
            color="yellow"
            trend="up"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-4">Response Times</h2>
            <div className="h-80">
              <RealTimeChart 
                title="Response Time (ms)" 
                data={realTimeData}
                dataKey="responseTime"
                color="#4F46E5"
              />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Alerts</h2>
              <button 
                onClick={() => setAlerts([])}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Clear All
              </button>
            </div>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {alerts.length > 0 ? (
                alerts.map(alert => (
                  <AlertItem key={alert.id} alert={alert} />
                ))
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Eye className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p>No alerts to display</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Raw Data Stream</h2>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {realTimeData.length} events
              </span>
              <button 
                onClick={() => setRealTimeData([])}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-md h-64 overflow-y-auto font-mono text-sm">
            {realTimeData.length > 0 ? (
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(realTimeData.slice(-10), null, 2)}
              </pre>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <p>No data available. Start monitoring to see real-time events.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper Components
const MetricCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  trend?: 'up' | 'down' | 'neutral';
}> = ({ title, value, icon: Icon, color, trend = 'neutral' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600',
    purple: 'bg-purple-50 text-purple-600'
  };

  const trendIcons = {
    up: '↑',
    down: '↓',
    neutral: '→'
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="mt-1 text-2xl font-semibold">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
      {trend !== 'neutral' && (
        <div className="mt-2 text-sm">
          <span className={`${trend === 'up' ? 'text-green-500' : 'text-red-500'}`}>
            {trendIcons[trend]} {trend === 'up' ? 'Increased' : 'Decreased'} from yesterday
          </span>
        </div>
      )}
    </div>
  );
};

const RealTimeChart: React.FC<{
  title: string;
  data: any[];
  dataKey: string;
  color: string;
}> = ({ title, data, dataKey, color }) => {
  // In a real app, you would use a charting library like Recharts or Chart.js
  // This is a simplified placeholder
  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-medium text-gray-500 mb-2">{title}</h3>
      <div className="flex-1 flex items-end space-x-px">
        {data.length > 0 ? (
          data.slice(-30).map((item, index) => {
            const value = item[dataKey] || 0;
            const height = Math.min(100, (value / 1000) * 100); // Scale for demo
            return (
              <div 
                key={index}
                className={`flex-1 rounded-t-sm`}
                style={{
                  height: `${height}%`,
                  backgroundColor: color,
                  opacity: 0.7,
                }}
                title={`${value.toFixed(2)}`}
              />
            );
          })
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            No data available
          </div>
        )}
      </div>
    </div>
  );
};

const AlertItem: React.FC<{ alert: any }> = ({ alert }) => {
  const getAlertStyles = (type: string) => {
    switch (type) {
      case 'error':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Bell className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <div className={`p-3 border rounded-md ${getAlertStyles(alert.type)}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0 mt-0.5">
          {getAlertIcon(alert.type)}
        </div>
        <div className="ml-3 flex-1">
          <p className="text-sm font-medium text-gray-900">{alert.message}</p>
          <p className="text-xs text-gray-500 mt-1">
            {new Date(alert.timestamp).toLocaleTimeString()}
          </p>
        </div>
      </div>
    </div>
  );
};

// Helper Functions
function getTrend(data: any[], key: string): string {
  if (data.length < 2) return 'neutral';
  
  const sortedData = [...data].sort((a, b) => 
    new Date(a.timestamp) - new Date(b.timestamp)
  );
  
  const first = sortedData[0][key] || 0;
  const last = sortedData[sortedData.length - 1][key] || 0;
  
  if (first < last) return 'up';
  if (first > last) return 'down';
  return 'neutral';
}