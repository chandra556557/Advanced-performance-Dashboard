import React from 'react';
import { 
  Activity, 
  Users, 
  AlertTriangle, 
  Clock, 
  Globe, 
  TrendingUp,
  Server,
  Zap,
  Target,
  Shield
} from 'lucide-react';
import { LogAnalysis } from '../types/logAnalysis';

interface LogMetricCardsProps {
  analysis: LogAnalysis;
}

export const LogMetricCards: React.FC<LogMetricCardsProps> = ({ analysis }) => {
  // Calculate derived metrics
  const totalErrors = analysis.responseCodeDistribution
    .filter(code => code.code >= 400)
    .reduce((sum, code) => sum + code.count, 0);
  
  const errorRate = (totalErrors / analysis.totalRequests) * 100;
  
  const duration = analysis.timeRange.duration / 1000; // in seconds
  const durationHours = duration / 3600;
  
  const formatDuration = () => {
    if (durationHours < 1) {
      return `${Math.round(duration / 60)}m`;
    } else if (durationHours < 24) {
      return `${durationHours.toFixed(1)}h`;
    } else {
      return `${(durationHours / 24).toFixed(1)}d`;
    }
  };

  const formatNumber = (num: number, decimals = 0) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(decimals)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(decimals)}K`;
    }
    return num.toFixed(decimals);
  };

  const getStatusColor = (value: number, thresholds: { good: number, warning: number }) => {
    if (value <= thresholds.good) return 'text-green-600 bg-green-50 border-green-200';
    if (value <= thresholds.warning) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const metrics = [
    {
      id: 'total-requests',
      title: 'Total Requests',
      value: formatNumber(analysis.totalRequests),
      rawValue: analysis.totalRequests,
      subtitle: `${formatNumber(analysis.averageRequestsPerSecond, 1)} req/sec avg`,
      icon: Activity,
      color: 'bg-blue-500',
      trend: null
    },
    {
      id: 'unique-visitors',
      title: 'Unique IPs',
      value: formatNumber(analysis.uniqueIPs),
      rawValue: analysis.uniqueIPs,
      subtitle: `${((analysis.uniqueIPs / analysis.totalRequests) * 100).toFixed(1)}% unique`,
      icon: Users,
      color: 'bg-green-500',
      trend: null
    },
    {
      id: 'error-rate',
      title: 'Error Rate',
      value: `${errorRate.toFixed(2)}%`,
      rawValue: errorRate,
      subtitle: `${formatNumber(totalErrors)} total errors`,
      icon: AlertTriangle,
      color: errorRate > 5 ? 'bg-red-500' : errorRate > 1 ? 'bg-yellow-500' : 'bg-green-500',
      trend: null,
      status: getStatusColor(errorRate, { good: 1, warning: 5 })
    },
    {
      id: 'avg-response-time',
      title: 'Avg Response Time',
      value: `${analysis.averageResponseTime.toFixed(0)}ms`,
      rawValue: analysis.averageResponseTime,
      subtitle: `P95: ${analysis.p95ResponseTime.toFixed(0)}ms`,
      icon: Clock,
      color: analysis.averageResponseTime > 1000 ? 'bg-red-500' : analysis.averageResponseTime > 500 ? 'bg-yellow-500' : 'bg-green-500',
      trend: null,
      status: getStatusColor(analysis.averageResponseTime, { good: 200, warning: 500 })
    },
    {
      id: 'peak-traffic',
      title: 'Peak Traffic',
      value: `${formatNumber(analysis.maxRequestsPerSecond, 1)}/sec`,
      rawValue: analysis.maxRequestsPerSecond,
      subtitle: `Peak hour: ${analysis.peakTrafficHour}:00`,
      icon: TrendingUp,
      color: 'bg-purple-500',
      trend: null
    },
    {
      id: 'test-duration',
      title: 'Analysis Period',
      value: formatDuration(),
      rawValue: duration,
      subtitle: `${new Date(analysis.timeRange.start).toLocaleDateString()} - ${new Date(analysis.timeRange.end).toLocaleDateString()}`,
      icon: Globe,
      color: 'bg-indigo-500',
      trend: null
    }
  ];

  // Additional performance metrics
  const performanceMetrics = [
    {
      id: 'top-endpoint',
      title: 'Top Endpoint',
      value: analysis.topEndpoints[0]?.endpoint.substring(0, 20) + (analysis.topEndpoints[0]?.endpoint.length > 20 ? '...' : '') || 'N/A',
      subtitle: `${formatNumber(analysis.topEndpoints[0]?.requests || 0)} requests`,
      icon: Target,
      color: 'bg-cyan-500'
    },
    {
      id: 'bot-traffic',
      title: 'Bot Traffic',
      value: `${formatNumber(analysis.botTraffic.reduce((sum, bot) => sum + bot.requests, 0))}`,
      subtitle: `${analysis.botTraffic.length} different bots`,
      icon: Shield,
      color: 'bg-orange-500'
    },
    {
      id: 'server-health',
      title: 'Server Health',
      value: errorRate < 1 ? 'Excellent' : errorRate < 5 ? 'Good' : 'Poor',
      subtitle: `Based on error rate`,
      icon: Server,
      color: errorRate < 1 ? 'bg-green-500' : errorRate < 5 ? 'bg-yellow-500' : 'bg-red-500'
    },
    {
      id: 'performance-score',
      title: 'Performance Score',
      value: analysis.averageResponseTime < 200 ? 'A' : analysis.averageResponseTime < 500 ? 'B' : analysis.averageResponseTime < 1000 ? 'C' : 'D',
      subtitle: `Based on response time`,
      icon: Zap,
      color: analysis.averageResponseTime < 200 ? 'bg-green-500' : analysis.averageResponseTime < 500 ? 'bg-yellow-500' : 'bg-red-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Main Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.id}
              className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow ${
                metric.status || ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${metric.color} mr-3`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                    <p className="text-xs text-gray-500 mt-1">{metric.subtitle}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {performanceMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${metric.color} mr-4`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{metric.title}</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{metric.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{metric.subtitle}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`rounded-xl p-6 border-2 ${
          errorRate < 1 
            ? 'bg-green-50 border-green-200' 
            : errorRate < 5 
            ? 'bg-yellow-50 border-yellow-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center">
            <AlertTriangle className={`h-8 w-8 mr-3 ${
              errorRate < 1 
                ? 'text-green-600' 
                : errorRate < 5 
                ? 'text-yellow-600' 
                : 'text-red-600'
            }`} />
            <div>
              <h3 className={`text-lg font-semibold ${
                errorRate < 1 
                  ? 'text-green-900' 
                  : errorRate < 5 
                  ? 'text-yellow-900' 
                  : 'text-red-900'
              }`}>
                Error Status
              </h3>
              <p className={`text-sm ${
                errorRate < 1 
                  ? 'text-green-700' 
                  : errorRate < 5 
                  ? 'text-yellow-700' 
                  : 'text-red-700'
              }`}>
                {errorRate < 1 ? 'Excellent' : errorRate < 5 ? 'Acceptable' : 'Needs Attention'}
              </p>
            </div>
          </div>
        </div>

        <div className={`rounded-xl p-6 border-2 ${
          analysis.averageResponseTime < 200 
            ? 'bg-green-50 border-green-200' 
            : analysis.averageResponseTime < 500 
            ? 'bg-yellow-50 border-yellow-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center">
            <Clock className={`h-8 w-8 mr-3 ${
              analysis.averageResponseTime < 200 
                ? 'text-green-600' 
                : analysis.averageResponseTime < 500 
                ? 'text-yellow-600' 
                : 'text-red-600'
            }`} />
            <div>
              <h3 className={`text-lg font-semibold ${
                analysis.averageResponseTime < 200 
                  ? 'text-green-900' 
                  : analysis.averageResponseTime < 500 
                  ? 'text-yellow-900' 
                  : 'text-red-900'
              }`}>
                Performance Status
              </h3>
              <p className={`text-sm ${
                analysis.averageResponseTime < 200 
                  ? 'text-green-700' 
                  : analysis.averageResponseTime < 500 
                  ? 'text-yellow-700' 
                  : 'text-red-700'
              }`}>
                {analysis.averageResponseTime < 200 ? 'Fast' : analysis.averageResponseTime < 500 ? 'Moderate' : 'Slow'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
          <div className="flex items-center">
            <Activity className="h-8 w-8 text-blue-600 mr-3" />
            <div>
              <h3 className="text-lg font-semibold text-blue-900">Traffic Status</h3>
              <p className="text-sm text-blue-700">
                {analysis.averageRequestsPerSecond > 10 ? 'High Volume' : analysis.averageRequestsPerSecond > 1 ? 'Moderate' : 'Low Volume'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};