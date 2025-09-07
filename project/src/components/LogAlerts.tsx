import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, Bell, CheckCircle, XCircle, Clock, TrendingUp, Activity, Zap } from 'lucide-react';

interface LogAlertsProps {
  logAnalysis?: any;
}

interface Alert {
  id: string;
  type: 'error' | 'warning' | 'info' | 'critical';
  message: string;
  timestamp: string;
  source: string;
  count: number;
  status: 'active' | 'resolved' | 'acknowledged';
}

interface AlertRule {
  id: string;
  name: string;
  condition: string;
  threshold: number;
  enabled: boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export const LogAlerts: React.FC<LogAlertsProps> = ({ logAnalysis }) => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState('1h');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');

  // Extract real alerts from log analysis
  useEffect(() => {
    const extractAlertsFromLogAnalysis = () => {
      if (!logAnalysis) {
        setAlerts([]);
        return;
      }

      const extractedAlerts: Alert[] = [];
      
      // Extract error-based alerts
      if (logAnalysis.errorPatterns && logAnalysis.errorPatterns.length > 0) {
        logAnalysis.errorPatterns.forEach((pattern: any, index: number) => {
          const errorCount = pattern.count || 1;
          let alertType: 'error' | 'warning' | 'info' | 'critical' = 'error';
          
          // Determine severity based on error pattern
          if (pattern.pattern && (
            pattern.pattern.includes('NullPointer') ||
            pattern.pattern.includes('OutOfMemory') ||
            pattern.pattern.includes('StackOverflow') ||
            pattern.pattern.includes('500') ||
            pattern.pattern.includes('503')
          )) {
            alertType = 'critical';
          } else if (pattern.pattern && (
            pattern.pattern.includes('404') ||
            pattern.pattern.includes('timeout') ||
            pattern.pattern.includes('connection')
          )) {
            alertType = 'warning';
          }
          
          extractedAlerts.push({
            id: `error-alert-${index}`,
            type: alertType,
            message: `Error pattern detected: ${pattern.pattern || pattern}`,
            timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
            source: pattern.source || 'System',
            count: errorCount,
            status: errorCount > 10 ? 'active' : 'acknowledged'
          });
        });
      }
      
      // Extract level-based alerts
      if (logAnalysis.levelDistribution) {
        const errorCount = logAnalysis.levelDistribution.ERROR || 0;
        const warnCount = logAnalysis.levelDistribution.WARN || 0;
        const totalLogs = logAnalysis.totalEntries || 1;
        
        const errorRate = (errorCount / totalLogs) * 100;
        const warnRate = (warnCount / totalLogs) * 100;
        
        if (errorRate > 5) {
          extractedAlerts.push({
            id: 'high-error-rate',
            type: errorRate > 15 ? 'critical' : 'error',
            message: `High error rate detected: ${errorRate.toFixed(1)}% (${errorCount} errors out of ${totalLogs} logs)`,
            timestamp: new Date().toISOString(),
            source: 'Log Analysis',
            count: errorCount,
            status: 'active'
          });
        }
        
        if (warnRate > 10) {
          extractedAlerts.push({
            id: 'high-warning-rate',
            type: 'warning',
            message: `High warning rate detected: ${warnRate.toFixed(1)}% (${warnCount} warnings)`,
            timestamp: new Date().toISOString(),
            source: 'Log Analysis',
            count: warnCount,
            status: 'active'
          });
        }
      }
      
      // Extract source-based alerts
      if (logAnalysis.topSources && logAnalysis.topSources.length > 0) {
        logAnalysis.topSources.forEach((source: any, index: number) => {
          if (source.count > 100) { // High activity threshold
            extractedAlerts.push({
              id: `source-alert-${index}`,
              type: 'info',
              message: `High activity from source: ${source.source} (${source.count} entries)`,
              timestamp: new Date(Date.now() - Math.random() * 1800000).toISOString(),
              source: source.source,
              count: source.count,
              status: 'acknowledged'
            });
          }
        });
      }
      
      // Sort alerts by timestamp (newest first)
      extractedAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      setAlerts(extractedAlerts);
    };

    const generateAlertRules = () => {
      const rules: AlertRule[] = [
        {
          id: 'rule-1',
          name: 'High Error Rate',
          condition: 'error_rate > threshold',
          threshold: 5,
          enabled: true,
          severity: 'high'
        },
        {
          id: 'rule-2',
          name: 'Database Connection Timeout',
          condition: 'db_timeout > threshold',
          threshold: 30,
          enabled: true,
          severity: 'critical'
        },
        {
          id: 'rule-3',
          name: 'Memory Usage High',
          condition: 'memory_usage > threshold',
          threshold: 85,
          enabled: false,
          severity: 'medium'
        },
        {
          id: 'rule-4',
          name: 'API Response Time',
          condition: 'response_time > threshold',
          threshold: 2000,
          enabled: true,
          severity: 'medium'
        }
      ];
      
      setAlertRules(rules);
    };

    extractAlertsFromLogAnalysis();
    generateAlertRules();
  }, [logAnalysis]);

  // Filter alerts based on selected criteria
  const filteredAlerts = alerts.filter(alert => {
    if (filterStatus !== 'all' && alert.status !== filterStatus) return false;
    if (filterSeverity !== 'all' && alert.type !== filterSeverity) return false;
    return true;
  });

  // Generate chart data
  const alertTrendsData = [
    { time: '00:00', errors: 12, warnings: 8, info: 15, critical: 2 },
    { time: '04:00', errors: 8, warnings: 12, info: 10, critical: 1 },
    { time: '08:00', errors: 15, warnings: 6, info: 20, critical: 3 },
    { time: '12:00', errors: 22, warnings: 15, info: 25, critical: 5 },
    { time: '16:00', errors: 18, warnings: 10, info: 18, critical: 2 },
    { time: '20:00', errors: 10, warnings: 8, info: 12, critical: 1 }
  ];

  const alertDistributionData = [
    { name: 'Active', value: alerts.filter(a => a.status === 'active').length, color: '#ef4444' },
    { name: 'Resolved', value: alerts.filter(a => a.status === 'resolved').length, color: '#22c55e' },
    { name: 'Acknowledged', value: alerts.filter(a => a.status === 'acknowledged').length, color: '#f59e0b' }
  ];

  const severityData = [
    { severity: 'Critical', count: alerts.filter(a => a.type === 'critical').length },
    { severity: 'Error', count: alerts.filter(a => a.type === 'error').length },
    { severity: 'Warning', count: alerts.filter(a => a.type === 'warning').length },
    { severity: 'Info', count: alerts.filter(a => a.type === 'info').length }
  ];

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'info': return <CheckCircle className="w-4 h-4 text-blue-500" />;
      default: return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "px-2 py-1 rounded-full text-xs font-medium";
    switch (status) {
      case 'active': return `${baseClasses} bg-red-100 text-red-800`;
      case 'resolved': return `${baseClasses} bg-green-100 text-green-800`;
      case 'acknowledged': return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default: return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  if (!logAnalysis) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-sm">
        <div className="text-center py-12">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Log Data Available</h3>
          <p className="text-gray-500">Upload log files to view alerts and monitoring data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Bell className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">Log Alerts & Monitoring</h2>
          </div>
          <div className="flex items-center space-x-4">
            <select 
              value={selectedTimeRange} 
              onChange={(e) => setSelectedTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="1h">Last Hour</option>
              <option value="6h">Last 6 Hours</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-red-600">Active Alerts</p>
                <p className="text-2xl font-bold text-red-900">{alerts.filter(a => a.status === 'active').length}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600">Acknowledged</p>
                <p className="text-2xl font-bold text-yellow-900">{alerts.filter(a => a.status === 'acknowledged').length}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Resolved</p>
                <p className="text-2xl font-bold text-green-900">{alerts.filter(a => a.status === 'resolved').length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Alert Rules</p>
                <p className="text-2xl font-bold text-blue-900">{alertRules.filter(r => r.enabled).length}</p>
              </div>
              <Activity className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alert Trends */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={alertTrendsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="critical" stroke="#dc2626" strokeWidth={2} />
              <Line type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="warnings" stroke="#f59e0b" strokeWidth={2} />
              <Line type="monotone" dataKey="info" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Alert Distribution */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={alertDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {alertDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Severity Analysis */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Alerts by Severity</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={severityData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="severity" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="count" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Alert Rules */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Rules Configuration</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rule Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Threshold</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {alertRules.map((rule) => (
                <tr key={rule.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{rule.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rule.condition}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{rule.threshold}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rule.severity === 'critical' ? 'bg-red-100 text-red-800' :
                      rule.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                      rule.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {rule.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rule.enabled ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {rule.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
          <div className="flex items-center space-x-4">
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="resolved">Resolved</option>
            </select>
            <select 
              value={filterSeverity} 
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Severity</option>
              <option value="critical">Critical</option>
              <option value="error">Error</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Alert</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Count</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAlerts.slice(0, 10).map((alert) => (
                <tr key={alert.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getAlertIcon(alert.type)}
                      <span className="ml-2 text-sm font-medium text-gray-900">{alert.message}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alert.source}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alert.count}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getStatusBadge(alert.status)}>{alert.status}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(alert.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LogAlerts;