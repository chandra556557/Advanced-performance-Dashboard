import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/Alert';
import { 
  Activity, 
  Wifi, 
  WifiOff, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Clock,
  Users,
  AlertCircle
} from 'lucide-react';
import { realTimeDataService, RealTimeMetric, RealTimeMetrics } from '../services/realTimeDataService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  color: string;
  icon: React.ReactNode;
  alert?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, trend, color, icon, alert }) => {
  return (
    <Card className={`${alert ? 'border-red-500 bg-red-50' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={`p-2 rounded-lg ${color}`}>
              {icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">{title}</p>
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold">{value.toFixed(2)}</span>
                <span className="text-sm text-gray-500">{unit}</span>
                {trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                {trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
                {alert && <AlertTriangle className="w-4 h-4 text-red-500" />}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const RealTimeMonitor: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState<RealTimeMetrics>({
    responseTime: [],
    throughput: [],
    errorRate: [],
    activeThreads: [],
    lastUpdate: new Date()
  });
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const chartDataRef = useRef<any[]>([]);

  useEffect(() => {
    // Listen for WebSocket events
    const handleConnected = () => {
      setIsConnected(true);
      setAlerts(prev => [...prev, 'Connected to Datadog WebSocket']);
    };

    const handleDisconnected = () => {
      setIsConnected(false);
      setAlerts(prev => [...prev, 'Disconnected from Datadog WebSocket']);
    };

    const handleMetric = (metric: RealTimeMetric) => {
      setMetrics(prev => {
        const newMetrics = { ...prev };
        
        // Add metric to appropriate array
        switch (metric.name) {
          case 'response_time':
          case 'response_time_ms':
            newMetrics.responseTime = [...prev.responseTime, metric].slice(-50);
            break;
          case 'throughput':
          case 'requests_per_sec':
            newMetrics.throughput = [...prev.throughput, metric].slice(-50);
            break;
          case 'error_rate':
          case 'errors_per_sec':
            newMetrics.errorRate = [...prev.errorRate, metric].slice(-50);
            break;
          case 'active_threads':
          case 'concurrent_users':
            newMetrics.activeThreads = [...prev.activeThreads, metric].slice(-50);
            break;
        }
        
        newMetrics.lastUpdate = new Date();
        return newMetrics;
      });

      // Check for alerts
      checkAlerts(metric);
    };

    const handleHeartbeat = (data: any) => {
      if (data.metrics) {
        setMetrics(data.metrics);
        setLastUpdate(new Date(data.timestamp));
      }
    };

    // Subscribe to events
    realTimeDataService.on('connected', handleConnected);
    realTimeDataService.on('disconnected', handleDisconnected);
    realTimeDataService.on('metric', handleMetric);
    realTimeDataService.on('heartbeat', handleHeartbeat);

    // Initial connection status
    setIsConnected(realTimeDataService.getConnectionStatus());

    // Load initial metrics
    loadInitialMetrics();

    return () => {
      realTimeDataService.off('connected', handleConnected);
      realTimeDataService.off('disconnected', handleDisconnected);
      realTimeDataService.off('metric', handleMetric);
      realTimeDataService.off('heartbeat', handleHeartbeat);
    };
  }, []);

  const loadInitialMetrics = async () => {
    const initialMetrics = await realTimeDataService.getRealTimeMetrics();
    if (initialMetrics) {
      setMetrics(initialMetrics);
    }
  };

  const checkAlerts = (metric: RealTimeMetric) => {
    const alerts: string[] = [];
    
    if (metric.name.includes('response_time') && metric.value > 2000) {
      alerts.push(`High response time: ${metric.value}ms`);
    }
    
    if (metric.name.includes('error_rate') && metric.value > 5) {
      alerts.push(`High error rate: ${metric.value}%`);
    }
    
    if (metric.name.includes('throughput') && metric.value < 10) {
      alerts.push(`Low throughput: ${metric.value} req/s`);
    }

    if (alerts.length > 0) {
      setAlerts(prev => [...prev, ...alerts]);
    }
  };

  const toggleMonitoring = () => {
    if (!isMonitoring) {
      realTimeDataService.startRealTimeGeneration();
    } else {
      realTimeDataService.stopRealTimeGeneration();
    }
    setIsMonitoring(!isMonitoring);
  };

  const clearAlerts = () => {
    setAlerts([]);
  };

  const sendTestMetric = async () => {
    await realTimeDataService.sendCustomMetric('test_response_time', Math.random() * 1000 + 100, 'gauge');
  };

  // Calculate trends
  const getTrend = (data: RealTimeMetric[]): 'up' | 'down' | 'stable' => {
    if (data.length < 2) return 'stable';
    const recent = data.slice(-5);
    const avg = recent.reduce((sum, m) => sum + m.value, 0) / recent.length;
    const first = data[0]?.value || 0;
    const diff = ((avg - first) / first) * 100;
    
    if (diff > 10) return 'up';
    if (diff < -10) return 'down';
    return 'stable';
  };

  // Prepare chart data
  const prepareChartData = () => {
    const data: any[] = [];
    const maxLength = Math.max(
      metrics.responseTime.length,
      metrics.throughput.length,
      metrics.errorRate.length,
      metrics.activeThreads.length
    );

    for (let i = 0; i < maxLength; i++) {
      const point: any = {
        time: i,
        responseTime: metrics.responseTime[i]?.value || 0,
        throughput: metrics.throughput[i]?.value || 0,
        errorRate: metrics.errorRate[i]?.value || 0,
        activeThreads: metrics.activeThreads[i]?.value || 0
      };
      data.push(point);
    }

    return data;
  };

  const chartData = prepareChartData();

  // Get current values
  const currentResponseTime = metrics.responseTime[metrics.responseTime.length - 1]?.value || 0;
  const currentThroughput = metrics.throughput[metrics.throughput.length - 1]?.value || 0;
  const currentErrorRate = metrics.errorRate[metrics.errorRate.length - 1]?.value || 0;
  const currentActiveThreads = metrics.activeThreads[metrics.activeThreads.length - 1]?.value || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold">Real-Time Monitoring</h2>
          <Badge variant={isConnected ? "default" : "secondary"} className="flex items-center space-x-1">
            {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span>{isConnected ? 'Live Data' : 'Generated Data'}</span>
          </Badge>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={sendTestMetric}
            className="flex items-center space-x-1"
          >
            <Zap className="w-4 h-4" />
            <span>Test Metric</span>
          </Button>
          <Button
            variant={isMonitoring ? "destructive" : "default"}
            size="sm"
            onClick={toggleMonitoring}
            className="flex items-center space-x-1"
          >
            {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isMonitoring ? 'Pause' : 'Start'} Monitoring</span>
          </Button>
        </div>
      </div>

      {/* Connection Status */}
      {!isConnected && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Using generated real-time data. Start monitoring to see live metrics or connect to actual JMeter tests.
          </AlertDescription>
        </Alert>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-red-600">Alerts</h3>
            <Button variant="outline" size="sm" onClick={clearAlerts}>
              <RotateCcw className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </div>
          <div className="space-y-1">
            {alerts.slice(-5).map((alert, index) => (
              <Alert key={index} variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{alert}</AlertDescription>
              </Alert>
            ))}
          </div>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Response Time"
          value={currentResponseTime}
          unit="ms"
          trend={getTrend(metrics.responseTime)}
          color="bg-blue-100 text-blue-600"
          icon={<Clock className="w-5 h-5" />}
          alert={currentResponseTime > 2000}
        />
        <MetricCard
          title="Throughput"
          value={currentThroughput}
          unit="req/s"
          trend={getTrend(metrics.throughput)}
          color="bg-green-100 text-green-600"
          icon={<TrendingUp className="w-5 h-5" />}
          alert={currentThroughput < 10}
        />
        <MetricCard
          title="Error Rate"
          value={currentErrorRate}
          unit="%"
          trend={getTrend(metrics.errorRate)}
          color="bg-red-100 text-red-600"
          icon={<AlertTriangle className="w-5 h-5" />}
          alert={currentErrorRate > 5}
        />
        <MetricCard
          title="Active Threads"
          value={currentActiveThreads}
          unit="users"
          trend={getTrend(metrics.activeThreads)}
          color="bg-purple-100 text-purple-600"
          icon={<Users className="w-5 h-5" />}
        />
      </div>

      {/* Real-Time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Response Time Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="w-5 h-5" />
              <span>Response Time Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="responseTime" 
                  stroke="#3b82f6" 
                  fill="#3b82f6" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Throughput Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Throughput Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="throughput" 
                  stroke="#10b981" 
                  fill="#10b981" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Error Rate Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5" />
              <span>Error Rate Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="errorRate" 
                  stroke="#ef4444" 
                  fill="#ef4444" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Active Threads Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Active Threads Trend</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="activeThreads" 
                  stroke="#8b5cf6" 
                  fill="#8b5cf6" 
                  fillOpacity={0.3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* JMeter Integration Instructions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-5 h-5" />
            <span>JMeter Integration Setup</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">StatsD Backend Listener Configuration:</h4>
            <div className="text-sm space-y-1">
              <p><strong>Host:</strong> localhost</p>
              <p><strong>Port:</strong> 8126</p>
              <p><strong>Prefix:</strong> jmeter</p>
              <p><strong>Send Interval:</strong> 1 second</p>
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Supported Metrics:</h4>
            <ul className="text-sm space-y-1">
              <li>• <code>jmeter.response_time</code> - Response time in milliseconds</li>
              <li>• <code>jmeter.throughput</code> - Requests per second</li>
              <li>• <code>jmeter.error_rate</code> - Error percentage</li>
              <li>• <code>jmeter.active_threads</code> - Concurrent users</li>
            </ul>
          </div>

          <div className="bg-green-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">Status:</h4>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm">
                {isConnected 
                  ? 'Ready to receive JMeter metrics via StatsD' 
                  : 'Waiting for connection to backend server'
                }
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Last Update */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {lastUpdate.toLocaleTimeString()}
      </div>
    </div>
  );
};

export default RealTimeMonitor;