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
  AlertCircle,
  Brain,
  Target,
  BarChart3,
  Settings,
  Bell,
  BellOff,
  Gauge,
  Thermometer,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon
} from 'lucide-react';
import { realTimeDataService, RealTimeMetric, RealTimeMetrics } from '../services/realTimeDataService';
import { alertService, Alert as AlertType } from '../services/alertService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, BarChart, Bar } from 'recharts';

interface PerformancePrediction {
  metric: string;
  currentValue: number;
  predictedValue: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  confidence: number;
  timeHorizon: number; // minutes
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  color: string;
  icon: React.ReactNode;
  alert?: boolean;
  prediction?: PerformancePrediction;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, trend, color, icon, alert, prediction }) => {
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
              {prediction && (
                <div className="mt-2 text-xs">
                  <div className="flex items-center space-x-1">
                    <Brain className="w-3 h-3 text-blue-500" />
                    <span className="text-gray-600">Prediction: {prediction.predictedValue.toFixed(2)} in {prediction.timeHorizon}m</span>
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <Target className="w-3 h-3 text-orange-500" />
                    <span className={`text-xs ${
                      prediction.riskLevel === 'critical' ? 'text-red-600' :
                      prediction.riskLevel === 'high' ? 'text-orange-600' :
                      prediction.riskLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      Risk: {prediction.riskLevel.toUpperCase()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const EnhancedRealTimeMonitor: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [metrics, setMetrics] = useState<RealTimeMetrics>({
    responseTime: [],
    throughput: [],
    errorRate: [],
    activeThreads: [],
    lastUpdate: new Date()
  });
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [predictions, setPredictions] = useState<PerformancePrediction[]>([]);
  const [alertSettings, setAlertSettings] = useState({
    enabled: true,
    sound: true,
    notifications: true
  });
  const [performanceScore, setPerformanceScore] = useState(85);
  const chartDataRef = useRef<any[]>([]);

  useEffect(() => {
    // Listen for WebSocket events
    const handleConnected = () => {
      setIsConnected(true);
    };

    const handleDisconnected = () => {
      setIsConnected(false);
    };

    const handleMetric = (metric: RealTimeMetric) => {
      setMetrics(prev => {
        const newMetrics = { ...prev };
        
        // Add metric to appropriate array
        switch (metric.name) {
          case 'response_time':
          case 'response_time_ms':
            newMetrics.responseTime = [...prev.responseTime, metric].slice(-100);
            break;
          case 'throughput':
          case 'requests_per_sec':
            newMetrics.throughput = [...prev.throughput, metric].slice(-100);
            break;
          case 'error_rate':
          case 'errors_per_sec':
            newMetrics.errorRate = [...prev.errorRate, metric].slice(-100);
            break;
          case 'active_threads':
          case 'concurrent_users':
            newMetrics.activeThreads = [...prev.activeThreads, metric].slice(-100);
            break;
        }
        
        newMetrics.lastUpdate = new Date();
        return newMetrics;
      });

      // Process metric for alerts
      alertService.processMetric(metric.name, metric.value, metric.timestamp);
      
      // Update performance score
      updatePerformanceScore(metric);
    };

    const handleHeartbeat = (data: any) => {
      if (data.metrics) {
        setMetrics(data.metrics);
        setLastUpdate(new Date(data.timestamp));
      }
    };

    // Listen for alerts
    const handleAlertTriggered = (alert: AlertType) => {
      setAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10 alerts
      
      if (alertSettings.sound) {
        // Play alert sound
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
        audio.play().catch(() => {}); // Ignore errors
      }
    };

    const handleAlertResolved = (alert: AlertType) => {
      setAlerts(prev => prev.map(a => a.id === alert.id ? { ...a, status: 'resolved' } : a));
    };

    // Subscribe to events
    realTimeDataService.on('connected', handleConnected);
    realTimeDataService.on('disconnected', handleDisconnected);
    realTimeDataService.on('metric', handleMetric);
    realTimeDataService.on('heartbeat', handleHeartbeat);
    
    alertService.on('alert_triggered', handleAlertTriggered);
    alertService.on('alert_resolved', handleAlertResolved);

    // Initial connection status
    setIsConnected(realTimeDataService.getConnectionStatus());

    // Load initial metrics
    loadInitialMetrics();

    // Start prediction engine
    const predictionInterval = setInterval(generatePredictions, 30000); // Every 30 seconds

    return () => {
      realTimeDataService.off('connected', handleConnected);
      realTimeDataService.off('disconnected', handleDisconnected);
      realTimeDataService.off('metric', handleMetric);
      realTimeDataService.off('heartbeat', handleHeartbeat);
      
      alertService.off('alert_triggered', handleAlertTriggered);
      alertService.off('alert_resolved', handleAlertResolved);
      
      clearInterval(predictionInterval);
    };
  }, [alertSettings.sound]);

  const loadInitialMetrics = async () => {
    const initialMetrics = await realTimeDataService.getRealTimeMetrics();
    if (initialMetrics) {
      setMetrics(initialMetrics);
    }
  };

  const updatePerformanceScore = (metric: RealTimeMetric) => {
    let score = performanceScore;
    
    switch (metric.name) {
      case 'response_time':
      case 'response_time_ms':
        if (metric.value > 5000) score -= 20;
        else if (metric.value > 2000) score -= 10;
        else if (metric.value < 500) score += 5;
        break;
      case 'error_rate':
      case 'errors_per_sec':
        if (metric.value > 10) score -= 25;
        else if (metric.value > 5) score -= 15;
        else if (metric.value < 1) score += 10;
        break;
      case 'throughput':
      case 'requests_per_sec':
        if (metric.value < 10) score -= 15;
        else if (metric.value > 100) score += 10;
        break;
    }
    
    setPerformanceScore(Math.max(0, Math.min(100, score)));
  };

  const generatePredictions = () => {
    const newPredictions: PerformancePrediction[] = [];
    
    // Response time prediction
    if (metrics.responseTime.length > 10) {
      const recent = metrics.responseTime.slice(-10);
      const trend = calculateTrend(recent.map(m => m.value));
      const prediction = predictNextValue(recent.map(m => m.value));
      
      newPredictions.push({
        metric: 'response_time',
        currentValue: recent[recent.length - 1].value,
        predictedValue: prediction,
        trend: trend,
        confidence: calculateConfidence(recent.map(m => m.value)),
        timeHorizon: 15,
        riskLevel: prediction > 3000 ? 'critical' : prediction > 2000 ? 'high' : prediction > 1000 ? 'medium' : 'low'
      });
    }
    
    // Error rate prediction
    if (metrics.errorRate.length > 10) {
      const recent = metrics.errorRate.slice(-10);
      const trend = calculateTrend(recent.map(m => m.value));
      const prediction = predictNextValue(recent.map(m => m.value));
      
      newPredictions.push({
        metric: 'error_rate',
        currentValue: recent[recent.length - 1].value,
        predictedValue: prediction,
        trend: trend,
        confidence: calculateConfidence(recent.map(m => m.value)),
        timeHorizon: 10,
        riskLevel: prediction > 15 ? 'critical' : prediction > 10 ? 'high' : prediction > 5 ? 'medium' : 'low'
      });
    }
    
    // Throughput prediction
    if (metrics.throughput.length > 10) {
      const recent = metrics.throughput.slice(-10);
      const trend = calculateTrend(recent.map(m => m.value));
      const prediction = predictNextValue(recent.map(m => m.value));
      
      newPredictions.push({
        metric: 'throughput',
        currentValue: recent[recent.length - 1].value,
        predictedValue: prediction,
        trend: trend,
        confidence: calculateConfidence(recent.map(m => m.value)),
        timeHorizon: 20,
        riskLevel: prediction < 5 ? 'critical' : prediction < 10 ? 'high' : prediction < 20 ? 'medium' : 'low'
      });
    }
    
    setPredictions(newPredictions);
  };

  const calculateTrend = (values: number[]): 'increasing' | 'decreasing' | 'stable' => {
    if (values.length < 2) return 'stable';
    
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    
    const change = ((secondAvg - firstAvg) / firstAvg) * 100;
    
    if (change > 10) return 'increasing';
    if (change < -10) return 'decreasing';
    return 'stable';
  };

  const predictNextValue = (values: number[]): number => {
    if (values.length < 2) return values[0] || 0;
    
    // Simple linear regression
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * values[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    return slope * n + intercept;
  };

  const calculateConfidence = (values: number[]): number => {
    if (values.length < 2) return 0;
    
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    const coefficientOfVariation = stdDev / mean;
    
    // Higher CV = lower confidence
    return Math.max(0, Math.min(100, 100 - (coefficientOfVariation * 100)));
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

  const toggleAlertSettings = (setting: keyof typeof alertSettings) => {
    setAlertSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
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

  // Get predictions
  const responseTimePrediction = predictions.find(p => p.metric === 'response_time');
  const errorRatePrediction = predictions.find(p => p.metric === 'error_rate');
  const throughputPrediction = predictions.find(p => p.metric === 'throughput');

  // Get active alerts
  const activeAlerts = alerts.filter(alert => alert.status === 'active');
  const criticalAlerts = activeAlerts.filter(alert => alert.severity === 'critical');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold">Enhanced Real-Time Monitoring</h2>
          <Badge variant={isConnected ? "default" : "secondary"} className="flex items-center space-x-1">
            {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span>{isConnected ? 'Live Data' : 'Generated Data'}</span>
          </Badge>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleAlertSettings('enabled')}
            className={`flex items-center space-x-1 ${!alertSettings.enabled ? 'bg-red-50 border-red-200' : ''}`}
          >
            {alertSettings.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            <span>Alerts {alertSettings.enabled ? 'On' : 'Off'}</span>
          </Button>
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

      {/* Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Gauge className="w-5 h-5" />
            <span>Performance Health Score</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <Progress value={performanceScore} className="h-3" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{performanceScore}/100</div>
              <div className="text-sm text-gray-500">
                {performanceScore >= 90 ? 'Excellent' :
                 performanceScore >= 75 ? 'Good' :
                 performanceScore >= 60 ? 'Fair' :
                 performanceScore >= 40 ? 'Poor' : 'Critical'}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{criticalAlerts.length} Critical Alert{criticalAlerts.length > 1 ? 's' : ''}</strong>
            {criticalAlerts.map(alert => (
              <div key={alert.id} className="mt-1 text-sm">
                • {alert.message}
              </div>
            ))}
          </AlertDescription>
        </Alert>
      )}

      {/* Connection Status */}
      {!isConnected && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Not connected to Datadog WebSocket. Make sure the backend server is running on port 3002.
          </AlertDescription>
        </Alert>
      )}

      {/* Metric Cards with Predictions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Response Time"
          value={currentResponseTime}
          unit="ms"
          trend={getTrend(metrics.responseTime)}
          color="bg-blue-100 text-blue-600"
          icon={<Clock className="w-5 h-5" />}
          alert={currentResponseTime > 2000}
          prediction={responseTimePrediction}
        />
        <MetricCard
          title="Throughput"
          value={currentThroughput}
          unit="req/s"
          trend={getTrend(metrics.throughput)}
          color="bg-green-100 text-green-600"
          icon={<TrendingUpIcon className="w-5 h-5" />}
          alert={currentThroughput < 10}
          prediction={throughputPrediction}
        />
        <MetricCard
          title="Error Rate"
          value={currentErrorRate}
          unit="%"
          trend={getTrend(metrics.errorRate)}
          color="bg-red-100 text-red-600"
          icon={<AlertTriangle className="w-5 h-5" />}
          alert={currentErrorRate > 5}
          prediction={errorRatePrediction}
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

      {/* Predictions Dashboard */}
      {predictions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Brain className="w-5 h-5" />
              <span>AI Performance Predictions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {predictions.map((prediction, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold capitalize">{prediction.metric.replace('_', ' ')}</h4>
                    <Badge variant={
                      prediction.riskLevel === 'critical' ? 'destructive' :
                      prediction.riskLevel === 'high' ? 'default' :
                      prediction.riskLevel === 'medium' ? 'secondary' : 'outline'
                    }>
                      {prediction.riskLevel}
                    </Badge>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>Current: {prediction.currentValue.toFixed(2)}</div>
                    <div>Predicted: {prediction.predictedValue.toFixed(2)}</div>
                    <div>Trend: <span className={`${
                      prediction.trend === 'increasing' ? 'text-red-600' :
                      prediction.trend === 'decreasing' ? 'text-green-600' : 'text-gray-600'
                    }`}>{prediction.trend}</span></div>
                    <div>Confidence: {prediction.confidence.toFixed(1)}%</div>
                    <div>Time Horizon: {prediction.timeHorizon}m</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
              <TrendingUpIcon className="w-5 h-5" />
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

      {/* Alerts Panel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5" />
              <span>Active Alerts ({activeAlerts.length})</span>
            </div>
            <Button variant="outline" size="sm" onClick={clearAlerts}>
              <RotateCcw className="w-4 h-4 mr-1" />
              Clear
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeAlerts.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No active alerts
            </div>
          ) : (
            <div className="space-y-2">
              {activeAlerts.map((alert) => (
                <div key={alert.id} className={`p-3 border rounded-lg ${
                  alert.severity === 'critical' ? 'border-red-200 bg-red-50' :
                  alert.severity === 'high' ? 'border-orange-200 bg-orange-50' :
                  alert.severity === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
                }`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{alert.message}</div>
                      <div className="text-sm text-gray-600">
                        {alert.timestamp.toLocaleTimeString()} - Value: {alert.value.toFixed(2)}
                      </div>
                    </div>
                    <Badge variant={
                      alert.severity === 'critical' ? 'destructive' :
                      alert.severity === 'high' ? 'default' :
                      alert.severity === 'medium' ? 'secondary' : 'outline'
                    }>
                      {alert.severity}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Last Update */}
      <div className="text-center text-sm text-gray-500">
        Last updated: {lastUpdate.toLocaleTimeString()}
      </div>
    </div>
  );
};

export default EnhancedRealTimeMonitor; 