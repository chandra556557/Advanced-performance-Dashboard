import React, { useState, useEffect, useMemo } from 'react';
import { 
  Activity, 
  AlertTriangle, 
  Info, 
  Clock, 
  Server, 
  TrendingUp,
  Users,
  Database,
  Wifi,
  Shield
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';

interface LogDashboardProps {
  logAnalysis?: any;
}

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

export const LogDashboard: React.FC<LogDashboardProps> = ({ logAnalysis }) => {
  const [realTimeData, setRealTimeData] = useState<any[]>([]);
  const [isLive, setIsLive] = useState(false);

  // Generate real-time data based on log analysis patterns
  useEffect(() => {
    if (!isLive || !logAnalysis) return;

    const interval = setInterval(() => {
      const now = new Date();
      const baseErrorRate = logAnalysis.errorCount / logAnalysis.totalEntries || 0.01;
      const baseWarnRate = (logAnalysis.levelDistribution?.WARN || 0) / logAnalysis.totalEntries || 0.05;
      const baseInfoRate = (logAnalysis.levelDistribution?.INFO || 0) / logAnalysis.totalEntries || 0.7;
      
      // Add some realistic variation based on actual patterns
      const variation = 0.3; // 30% variation
      const errorMultiplier = 1 + (Math.random() - 0.5) * variation;
      const warnMultiplier = 1 + (Math.random() - 0.5) * variation;
      const infoMultiplier = 1 + (Math.random() - 0.5) * variation;
      
      const newDataPoint = {
        time: now.toLocaleTimeString(),
        errors: Math.max(0, Math.floor(baseErrorRate * 100 * errorMultiplier)),
        warnings: Math.max(0, Math.floor(baseWarnRate * 100 * warnMultiplier)),
        info: Math.max(1, Math.floor(baseInfoRate * 100 * infoMultiplier)),
        timestamp: now.getTime()
      };

      setRealTimeData(prev => {
        const updated = [...prev, newDataPoint].slice(-20); // Keep last 20 points
        return updated;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isLive, logAnalysis]);

  const dashboardMetrics = useMemo(() => {
    if (!logAnalysis) {
      return {
        totalLogs: 0,
        errorRate: 0,
        avgResponseTime: 0,
        activeUsers: 0,
        systemHealth: 'Unknown'
      };
    }

    const totalLogs = logAnalysis.totalEntries || 0;
    const errorRate = totalLogs > 0 ? ((logAnalysis.errorCount || 0) / totalLogs * 100) : 0;
    const avgResponseTime = logAnalysis.performanceMetrics?.avgResponseTime || 0;
    const activeUsers = logAnalysis.topSources?.length || 0;
    
    let systemHealth = 'Healthy';
    if (errorRate > 10) systemHealth = 'Critical';
    else if (errorRate > 5) systemHealth = 'Warning';
    else if (errorRate > 1) systemHealth = 'Caution';

    return {
      totalLogs,
      errorRate,
      avgResponseTime,
      activeUsers,
      systemHealth
    };
  }, [logAnalysis]);

  const hourlyTrends = useMemo(() => {
    if (!logAnalysis?.hourlyTrends) return [];
    return logAnalysis.hourlyTrends.map((trend: any) => ({
      ...trend,
      total: trend.errors + trend.warnings + trend.info
    }));
  }, [logAnalysis]);

  const levelDistribution = useMemo(() => {
    if (!logAnalysis?.levelDistribution) return [];
    return Object.entries(logAnalysis.levelDistribution).map(([level, count]) => ({
      name: level,
      value: count as number,
      color: level === 'ERROR' ? '#ef4444' : 
             level === 'WARN' ? '#f59e0b' : 
             level === 'INFO' ? '#10b981' : 
             level === 'DEBUG' ? '#3b82f6' : '#8b5cf6'
    }));
  }, [logAnalysis]);

  const topErrorSources = useMemo(() => {
    if (!logAnalysis?.topSources) return [];
    return logAnalysis.topSources.slice(0, 5).map((source: any) => ({
      name: source.source.length > 30 ? source.source.substring(0, 30) + '...' : source.source,
      value: source.count,
      fullName: source.source
    }));
  }, [logAnalysis]);

  if (!logAnalysis) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <Server className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No Log Data</h3>
          <p className="mt-2 text-gray-500">Upload a log file to view the dashboard</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Log Dashboard</h1>
          <p className="text-gray-600">Real-time monitoring and analytics</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsLive(!isLive)}
            className={`px-4 py-2 rounded-lg font-medium ${
              isLive 
                ? 'bg-green-600 text-white hover:bg-green-700' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Activity className="w-4 h-4 mr-2 inline" />
            {isLive ? 'Live' : 'Static'}
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Logs</p>
              <p className="text-2xl font-semibold text-blue-600">
                {dashboardMetrics.totalLogs.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Error Rate</p>
              <p className="text-2xl font-semibold text-red-600">
                {dashboardMetrics.errorRate.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Response</p>
              <p className="text-2xl font-semibold text-green-600">
                {dashboardMetrics.avgResponseTime.toFixed(0)}ms
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Sources</p>
              <p className="text-2xl font-semibold text-purple-600">
                {dashboardMetrics.activeUsers}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className={`p-2 rounded-lg ${
              dashboardMetrics.systemHealth === 'Healthy' ? 'bg-green-100' :
              dashboardMetrics.systemHealth === 'Warning' ? 'bg-yellow-100' :
              dashboardMetrics.systemHealth === 'Caution' ? 'bg-orange-100' : 'bg-red-100'
            }`}>
              <Shield className={`w-6 h-6 ${
                dashboardMetrics.systemHealth === 'Healthy' ? 'text-green-600' :
                dashboardMetrics.systemHealth === 'Warning' ? 'text-yellow-600' :
                dashboardMetrics.systemHealth === 'Caution' ? 'text-orange-600' : 'text-red-600'
              }`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">System Health</p>
              <p className={`text-lg font-semibold ${
                dashboardMetrics.systemHealth === 'Healthy' ? 'text-green-600' :
                dashboardMetrics.systemHealth === 'Warning' ? 'text-yellow-600' :
                dashboardMetrics.systemHealth === 'Caution' ? 'text-orange-600' : 'text-red-600'
              }`}>
                {dashboardMetrics.systemHealth}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Activity */}
      {isLive && realTimeData.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Real-time Activity</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={realTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={2} name="Errors" />
                <Line type="monotone" dataKey="warnings" stroke="#f59e0b" strokeWidth={2} name="Warnings" />
                <Line type="monotone" dataKey="info" stroke="#10b981" strokeWidth={2} name="Info" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Trends */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Hourly Activity Trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="errors" stackId="1" stroke="#ef4444" fill="#fecaca" name="Errors" />
                <Area type="monotone" dataKey="warnings" stackId="1" stroke="#f59e0b" fill="#fef3c7" name="Warnings" />
                <Area type="monotone" dataKey="info" stackId="1" stroke="#10b981" fill="#d1fae5" name="Info" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Log Level Distribution */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Log Level Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={levelDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {levelDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Error Sources */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Top Log Sources</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topErrorSources} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* System Performance */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Log Analysis Metrics</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Error Rate</span>
              <span className={`text-sm font-semibold ${
                dashboardMetrics.errorRate > 10 ? 'text-red-600' :
                dashboardMetrics.errorRate > 5 ? 'text-yellow-600' : 'text-green-600'
              }`}>{dashboardMetrics.errorRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className={`h-2 rounded-full ${
                dashboardMetrics.errorRate > 10 ? 'bg-red-600' :
                dashboardMetrics.errorRate > 5 ? 'bg-yellow-600' : 'bg-green-600'
              }`} style={{ width: `${Math.min(dashboardMetrics.errorRate * 2, 100)}%` }}></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Log Coverage</span>
              <span className="text-sm font-semibold text-blue-600">
                {logAnalysis ? Math.min(100, (logAnalysis.totalEntries / 1000 * 100)).toFixed(0) : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ 
                width: `${logAnalysis ? Math.min(100, (logAnalysis.totalEntries / 1000 * 100)) : 0}%` 
              }}></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Source Diversity</span>
              <span className="text-sm font-semibold text-purple-600">
                {logAnalysis ? Math.min(100, (logAnalysis.topSources?.length || 0) * 10).toFixed(0) : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ 
                width: `${logAnalysis ? Math.min(100, (logAnalysis.topSources?.length || 0) * 10) : 0}%` 
              }}></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Data Quality</span>
              <span className="text-sm font-semibold text-green-600">
                {logAnalysis ? (100 - Math.min(50, dashboardMetrics.errorRate * 2)).toFixed(0) : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full" style={{ 
                width: `${logAnalysis ? (100 - Math.min(50, dashboardMetrics.errorRate * 2)) : 0}%` 
              }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};