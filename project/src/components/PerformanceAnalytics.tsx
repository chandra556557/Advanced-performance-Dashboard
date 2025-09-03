import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Clock, 
  Users, 
  AlertTriangle,
  Target,
  Brain,
  Zap,
  BarChart,
  PieChart,
  LineChart,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import { datadogService, RealTimeMetrics } from '../services/datadogService';
import { alertService } from '../services/alertService';
import { 
  LineChart as RechartsLineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Area, 
  AreaChart, 
  BarChart as RechartsBarChart, 
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell
} from 'recharts';

interface PerformanceInsight {
  type: 'trend' | 'anomaly' | 'recommendation' | 'alert';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  metric?: string;
  value?: number;
}

interface MetricSummary {
  name: string;
  current: number;
  average: number;
  min: number;
  max: number;
  trend: 'up' | 'down' | 'stable';
  change: number; // percentage change
}

const PerformanceAnalytics: React.FC = () => {
  const [metrics, setMetrics] = useState<RealTimeMetrics>({
    responseTime: [],
    throughput: [],
    errorRate: [],
    activeThreads: [],
    lastUpdate: new Date()
  });
  const [insights, setInsights] = useState<PerformanceInsight[]>([]);
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('1h');
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['response_time', 'throughput', 'error_rate']);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [timeRange]);

  const loadMetrics = async () => {
    setIsLoading(true);
    try {
      const currentMetrics = await datadogService.getRealTimeMetrics();
      if (currentMetrics) {
        setMetrics(currentMetrics);
        generateInsights(currentMetrics);
      }
    } catch (error) {
      console.error('Error loading metrics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateInsights = (currentMetrics: RealTimeMetrics) => {
    const newInsights: PerformanceInsight[] = [];

    // Response time insights
    if (currentMetrics.responseTime.length > 0) {
      const recent = currentMetrics.responseTime.slice(-10);
      const avg = recent.reduce((sum, m) => sum + m.value, 0) / recent.length;
      
      if (avg > 2000) {
        newInsights.push({
          type: 'alert',
          title: 'High Response Time Detected',
          description: `Average response time is ${avg.toFixed(0)}ms, exceeding the 2000ms threshold`,
          severity: avg > 5000 ? 'critical' : 'high',
          timestamp: new Date(),
          metric: 'response_time',
          value: avg
        });
      }

      // Trend analysis
      const trend = calculateTrend(recent.map(m => m.value));
      if (trend === 'increasing') {
        newInsights.push({
          type: 'trend',
          title: 'Response Time Increasing',
          description: 'Response time shows an upward trend, indicating potential performance degradation',
          severity: 'medium',
          timestamp: new Date(),
          metric: 'response_time'
        });
      }
    }

    // Error rate insights
    if (currentMetrics.errorRate.length > 0) {
      const recent = currentMetrics.errorRate.slice(-10);
      const avg = recent.reduce((sum, m) => sum + m.value, 0) / recent.length;
      
      if (avg > 5) {
        newInsights.push({
          type: 'alert',
          title: 'High Error Rate',
          description: `Error rate is ${avg.toFixed(1)}%, which is above the 5% threshold`,
          severity: avg > 10 ? 'critical' : 'high',
          timestamp: new Date(),
          metric: 'error_rate',
          value: avg
        });
      }
    }

    // Throughput insights
    if (currentMetrics.throughput.length > 0) {
      const recent = currentMetrics.throughput.slice(-10);
      const avg = recent.reduce((sum, m) => sum + m.value, 0) / recent.length;
      
      if (avg < 10) {
        newInsights.push({
          type: 'alert',
          title: 'Low Throughput',
          description: `Throughput is ${avg.toFixed(1)} req/s, below the 10 req/s threshold`,
          severity: avg < 5 ? 'critical' : 'high',
          timestamp: new Date(),
          metric: 'throughput',
          value: avg
        });
      }
    }

    // Performance recommendations
    const alertStats = alertService.getAlertStatistics();
    if (alertStats.active > 3) {
      newInsights.push({
        type: 'recommendation',
        title: 'Multiple Active Alerts',
        description: `${alertStats.active} active alerts detected. Consider investigating system performance.`,
        severity: 'medium',
        timestamp: new Date()
      });
    }

    setInsights(newInsights);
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

  const getMetricSummary = (metricName: string): MetricSummary | null => {
    let data: any[] = [];
    
    switch (metricName) {
      case 'response_time':
        data = metrics.responseTime;
        break;
      case 'throughput':
        data = metrics.throughput;
        break;
      case 'error_rate':
        data = metrics.errorRate;
        break;
      case 'active_threads':
        data = metrics.activeThreads;
        break;
      default:
        return null;
    }

    if (data.length === 0) return null;

    const values = data.map(m => m.value);
    const current = values[values.length - 1];
    const average = values.reduce((sum, val) => sum + val, 0) / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const trend = calculateTrend(values);
    const change = values.length > 1 ? ((current - values[0]) / values[0]) * 100 : 0;

    return {
      name: metricName,
      current,
      average,
      min,
      max,
      trend,
      change
    };
  };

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

  const metricSummaries = selectedMetrics
    .map(getMetricSummary)
    .filter(Boolean) as MetricSummary[];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Analytics</h2>
          <p className="text-gray-600">Advanced performance analysis and insights</p>
        </div>
        <div className="flex items-center space-x-2">
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="1h">Last Hour</option>
            <option value="6h">Last 6 Hours</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
          </select>
          <Button variant="outline" size="sm" onClick={loadMetrics} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 mr-1 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Metric Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Metric Selection</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {['response_time', 'throughput', 'error_rate', 'active_threads'].map((metric) => (
              <Button
                key={metric}
                variant={selectedMetrics.includes(metric) ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  if (selectedMetrics.includes(metric)) {
                    setSelectedMetrics(selectedMetrics.filter(m => m !== metric));
                  } else {
                    setSelectedMetrics([...selectedMetrics, metric]);
                  }
                }}
              >
                {metric.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Metric Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricSummaries.map((summary, index) => (
          <Card key={summary.name}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold capitalize">{summary.name.replace('_', ' ')}</h3>
                <Badge variant={
                  summary.trend === 'up' ? 'default' : 
                  summary.trend === 'down' ? 'secondary' : 'outline'
                }>
                  {summary.trend}
                </Badge>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Current:</span>
                  <span className="font-medium">{summary.current.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Average:</span>
                  <span>{summary.average.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Min:</span>
                  <span>{summary.min.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Max:</span>
                  <span>{summary.max.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Change:</span>
                  <span className={`${summary.change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {summary.change > 0 ? '+' : ''}{summary.change.toFixed(1)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="w-5 h-5" />
            <span>Performance Insights ({insights.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {insights.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              No insights available
            </div>
          ) : (
            <div className="space-y-3">
              {insights.map((insight, index) => (
                <div key={index} className={`p-4 border rounded-lg ${
                  insight.severity === 'critical' ? 'border-red-200 bg-red-50' :
                  insight.severity === 'high' ? 'border-orange-200 bg-orange-50' :
                  insight.severity === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                  'border-blue-200 bg-blue-50'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge variant={
                          insight.severity === 'critical' ? 'destructive' :
                          insight.severity === 'high' ? 'default' :
                          insight.severity === 'medium' ? 'secondary' : 'outline'
                        }>
                          {insight.type}
                        </Badge>
                        <span className="font-medium">{insight.title}</span>
                      </div>
                      <p className="text-sm text-gray-600">{insight.description}</p>
                      {insight.value && (
                        <p className="text-xs text-gray-500 mt-1">
                          Value: {insight.value.toFixed(2)}
                        </p>
                      )}
                    </div>
                    <span className="text-xs text-gray-400">
                      {insight.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Performance Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time Series Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <LineChart className="w-5 h-5" />
              <span>Performance Trends</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsLineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                {selectedMetrics.includes('response_time') && (
                  <Line type="monotone" dataKey="responseTime" stroke="#3b82f6" name="Response Time" />
                )}
                {selectedMetrics.includes('throughput') && (
                  <Line type="monotone" dataKey="throughput" stroke="#10b981" name="Throughput" />
                )}
                {selectedMetrics.includes('error_rate') && (
                  <Line type="monotone" dataKey="errorRate" stroke="#ef4444" name="Error Rate" />
                )}
                {selectedMetrics.includes('active_threads') && (
                  <Line type="monotone" dataKey="activeThreads" stroke="#8b5cf6" name="Active Threads" />
                )}
              </RechartsLineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribution Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart className="w-5 h-5" />
              <span>Metric Distribution</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={metricSummaries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="current" fill="#3b82f6" name="Current" />
                <Bar dataKey="average" fill="#10b981" name="Average" />
              </RechartsBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Trend Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5" />
              <span>Trend Analysis</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {metricSummaries.map((summary, index) => (
                <div key={summary.name} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      summary.trend === 'up' ? 'bg-red-500' :
                      summary.trend === 'down' ? 'bg-green-500' : 'bg-gray-500'
                    }`} />
                    <span className="font-medium capitalize">{summary.name.replace('_', ' ')}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">{summary.change.toFixed(1)}%</div>
                    <div className="text-xs text-gray-500">{summary.trend}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Performance Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Target className="w-5 h-5" />
              <span>Performance Score</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={metricSummaries.map((summary, index) => ({
                    name: summary.name,
                    value: Math.abs(summary.change)
                  }))}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {metricSummaries.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
            <div className="text-center mt-4">
              <div className="text-2xl font-bold text-blue-600">
                {metricSummaries.reduce((score, summary) => {
                  const change = Math.abs(summary.change);
                  return score + (change > 20 ? 0 : change > 10 ? 25 : 50);
                }, 0) / metricSummaries.length}%
              </div>
              <div className="text-sm text-gray-500">Performance Score</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Export Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Download className="w-5 h-5" />
            <span>Export Analytics</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-1" />
              Export CSV
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-1" />
              Export PDF Report
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-1" />
              Export Insights
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PerformanceAnalytics; 