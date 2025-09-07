import React, { useState, useMemo } from 'react';
import { EnhancedLogAnalysis, LogAlert, CorrelatedAnomaly, AnomalyResult } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  ResponsiveContainer,
  TreeMap
} from 'recharts';
import {
  AlertTriangle,
  Shield,
  TrendingUp,
  Clock,
  Target,
  Activity,
  Bell,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Zap,
  Eye,
  Filter
} from 'lucide-react';

interface EnhancedLogDashboardProps {
  analysis: EnhancedLogAnalysis;
  onAcknowledgeAlert?: (alertId: string) => void;
  onViewAnomalyDetails?: (anomaly: AnomalyResult) => void;
  onViewCorrelationDetails?: (correlation: CorrelatedAnomaly) => void;
}

const SEVERITY_COLORS = {
  low: '#10b981',
  medium: '#f59e0b',
  high: '#ef4444',
  critical: '#dc2626'
};

const ALERT_TYPE_COLORS = {
  template_anomaly: '#8b5cf6',
  sequence_anomaly: '#06b6d4',
  performance_correlation: '#f59e0b',
  critical_error: '#ef4444'
};

export const EnhancedLogDashboard: React.FC<EnhancedLogDashboardProps> = ({
  analysis,
  onAcknowledgeAlert,
  onViewAnomalyDetails,
  onViewCorrelationDetails
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'templates' | 'anomalies' | 'correlations' | 'alerts'>('overview');
  const [alertFilter, setAlertFilter] = useState<'all' | 'active' | 'acknowledged'>('active');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'critical'>('all');

  // Memoized data transformations
  const templateData = useMemo(() => {
    return analysis.templateStats.topTemplates.map(template => ({
      name: template.template.length > 50 ? template.template.substring(0, 50) + '...' : template.template,
      fullName: template.template,
      count: template.count,
      clusterId: template.clusterId
    }));
  }, [analysis.templateStats.topTemplates]);

  const anomalyTimelineData = useMemo(() => {
    return analysis.logAnomalies.map(anomaly => ({
      timestamp: new Date(anomaly.timestamp).getTime(),
      score: anomaly.anomalyScore,
      clusterId: anomaly.clusterId,
      message: anomaly.message.substring(0, 100) + '...'
    }));
  }, [analysis.logAnomalies]);

  const correlationImpactData = useMemo(() => {
    const { impactDistribution } = analysis.correlationStats;
    return [
      { name: 'Low', value: impactDistribution.low, color: SEVERITY_COLORS.low },
      { name: 'Medium', value: impactDistribution.medium, color: SEVERITY_COLORS.medium },
      { name: 'High', value: impactDistribution.high, color: SEVERITY_COLORS.high },
      { name: 'Critical', value: impactDistribution.critical, color: SEVERITY_COLORS.critical }
    ].filter(item => item.value > 0);
  }, [analysis.correlationStats]);

  const filteredAlerts = useMemo(() => {
    let filtered = analysis.alerts;
    
    if (alertFilter === 'active') {
      filtered = filtered.filter(alert => !alert.acknowledged);
    } else if (alertFilter === 'acknowledged') {
      filtered = filtered.filter(alert => alert.acknowledged);
    }
    
    if (severityFilter !== 'all') {
      filtered = filtered.filter(alert => alert.severity === severityFilter);
    }
    
    return filtered.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [analysis.alerts, alertFilter, severityFilter]);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="w-4 h-4" />;
      case 'high': return <AlertTriangle className="w-4 h-4" />;
      case 'medium': return <AlertCircle className="w-4 h-4" />;
      case 'low': return <Info className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Target className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Log Templates</p>
              <p className="text-2xl font-bold text-gray-900">{analysis.templateStats.totalTemplates}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Zap className="w-8 h-8 text-yellow-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Anomalies</p>
              <p className="text-2xl font-bold text-gray-900">{analysis.anomalyStats.totalAnomalies}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Activity className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Correlations</p>
              <p className="text-2xl font-bold text-gray-900">{analysis.correlationStats.totalCorrelations}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Bell className="w-8 h-8 text-red-600 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Active Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{analysis.alerts.filter(a => !a.acknowledged).length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Anomaly Score Distribution */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Anomaly Score Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart data={anomalyTimelineData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="timestamp" 
              type="number" 
              scale="time" 
              domain={['dataMin', 'dataMax']}
              tickFormatter={(value) => new Date(value).toLocaleTimeString()}
            />
            <YAxis dataKey="score" domain={[0, 1]} />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleString()}
              formatter={(value: any, name: string) => [
                name === 'score' ? `${(value * 100).toFixed(1)}%` : value,
                name === 'score' ? 'Anomaly Score' : name
              ]}
            />
            <Scatter dataKey="score" fill="#ef4444" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Top Root Causes */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Root Causes</h3>
        <div className="space-y-3">
          {analysis.correlationStats.topRootCauses.slice(0, 5).map((cause, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <span className="text-sm text-gray-700">{cause.cause}</span>
              <span className="text-sm font-medium text-gray-900">{cause.count} occurrences</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTemplates = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Log Templates</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={templateData} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={200} />
            <Tooltip 
              formatter={(value: any) => [value, 'Count']}
              labelFormatter={(label: any) => {
                const item = templateData.find(d => d.name === label);
                return item ? item.fullName : label;
              }}
            />
            <Bar dataKey="count" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Template Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded">
            <p className="text-2xl font-bold text-blue-600">{analysis.templateStats.totalTemplates}</p>
            <p className="text-sm text-blue-800">Total Templates</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded">
            <p className="text-2xl font-bold text-green-600">{analysis.templateStats.avgClusterSize.toFixed(1)}</p>
            <p className="text-sm text-green-800">Avg Cluster Size</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded">
            <p className="text-2xl font-bold text-purple-600">{analysis.entries.length}</p>
            <p className="text-sm text-purple-800">Total Log Entries</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnomalies = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Anomaly Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-red-50 rounded">
            <p className="text-2xl font-bold text-red-600">{analysis.anomalyStats.totalAnomalies}</p>
            <p className="text-sm text-red-800">Total Anomalies</p>
          </div>
          <div className="text-center p-4 bg-yellow-50 rounded">
            <p className="text-2xl font-bold text-yellow-600">{(analysis.anomalyStats.avgAnomalyScore * 100).toFixed(1)}%</p>
            <p className="text-sm text-yellow-800">Avg Score</p>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded">
            <p className="text-2xl font-bold text-orange-600">{(analysis.anomalyStats.anomalyRate * 100).toFixed(2)}%</p>
            <p className="text-sm text-orange-800">Anomaly Rate</p>
          </div>
          <div className="text-center p-4 bg-indigo-50 rounded">
            <p className="text-2xl font-bold text-indigo-600">{analysis.anomalyStats.severityDistribution.high}</p>
            <p className="text-sm text-indigo-800">High Severity</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Anomalies</h3>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {analysis.logAnomalies.slice(0, 20).map((anomaly, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs rounded ${
                    anomaly.anomalyScore > 0.8 ? 'bg-red-100 text-red-800' :
                    anomaly.anomalyScore > 0.6 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {(anomaly.anomalyScore * 100).toFixed(1)}%
                  </span>
                  <span className="text-sm text-gray-600">{new Date(anomaly.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-sm text-gray-800 mt-1">{anomaly.message.substring(0, 100)}...</p>
              </div>
              <button
                onClick={() => onViewAnomalyDetails?.(anomaly)}
                className="ml-4 p-2 text-blue-600 hover:bg-blue-50 rounded"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCorrelations = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Correlation Impact Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={correlationImpactData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {correlationImpactData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Correlated Anomalies</h3>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {analysis.correlatedAnomalies.map((correlation, index) => (
            <div key={index} className="border rounded-lg p-4 hover:bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 text-xs rounded text-white ${
                    correlation.impact === 'critical' ? 'bg-red-600' :
                    correlation.impact === 'high' ? 'bg-red-500' :
                    correlation.impact === 'medium' ? 'bg-yellow-500' :
                    'bg-green-500'
                  }`}>
                    {correlation.impact.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-600">{new Date(correlation.timestamp).toLocaleString()}</span>
                  <span className="text-sm text-blue-600">{(correlation.correlationScore * 100).toFixed(1)}% correlation</span>
                </div>
                <button
                  onClick={() => onViewCorrelationDetails?.(correlation)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-gray-800 mb-2">{correlation.rootCause}</p>
              <div className="text-xs text-gray-600">
                <p>Performance anomalies: {correlation.performanceAnomalies.length}</p>
                <p>Recommendations: {correlation.recommendations.length}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className="space-y-6">
      {/* Alert Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>
          <select
            value={alertFilter}
            onChange={(e) => setAlertFilter(e.target.value as any)}
            className="px-3 py-1 border rounded text-sm"
          >
            <option value="all">All Alerts</option>
            <option value="active">Active Only</option>
            <option value="acknowledged">Acknowledged Only</option>
          </select>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as any)}
            className="px-3 py-1 border rounded text-sm"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Alerts ({filteredAlerts.length})</h3>
        </div>
        <div className="divide-y max-h-96 overflow-y-auto">
          {filteredAlerts.map((alert) => (
            <div key={alert.id} className="p-4 hover:bg-gray-50">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className={`mt-1 ${SEVERITY_COLORS[alert.severity as keyof typeof SEVERITY_COLORS] ? `text-[${SEVERITY_COLORS[alert.severity as keyof typeof SEVERITY_COLORS]}]` : 'text-gray-500'}`}>
                    {getSeverityIcon(alert.severity)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="text-sm font-medium text-gray-900">{alert.title}</h4>
                      <span className={`px-2 py-1 text-xs rounded ${
                        alert.severity === 'critical' ? 'bg-red-100 text-red-800' :
                        alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                        alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {alert.severity.toUpperCase()}
                      </span>
                      <span className={`px-2 py-1 text-xs rounded ${
                        ALERT_TYPE_COLORS[alert.type] ? `bg-[${ALERT_TYPE_COLORS[alert.type]}] bg-opacity-10` : 'bg-gray-100'
                      }`}>
                        {alert.type.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{alert.description}</p>
                    <p className="text-xs text-gray-500">{new Date(alert.timestamp).toLocaleString()}</p>
                    {alert.recommendations.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-medium text-gray-700 mb-1">Recommendations:</p>
                        <ul className="text-xs text-gray-600 space-y-1">
                          {alert.recommendations.slice(0, 2).map((rec, idx) => (
                            <li key={idx}>• {rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {!alert.acknowledged && onAcknowledgeAlert && (
                    <button
                      onClick={() => onAcknowledgeAlert(alert.id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded"
                      title="Acknowledge Alert"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                  {alert.acknowledged && (
                    <span className="text-green-600" title="Acknowledged">
                      <CheckCircle className="w-4 h-4" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Enhanced Log Analysis Dashboard</h1>
        <p className="text-gray-600">
          Advanced log analysis with template mining, anomaly detection, and performance correlation
        </p>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: Activity },
            { id: 'templates', label: 'Templates', icon: Target },
            { id: 'anomalies', label: 'Anomalies', icon: Zap },
            { id: 'correlations', label: 'Correlations', icon: TrendingUp },
            { id: 'alerts', label: 'Alerts', icon: Bell }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              {id === 'alerts' && analysis.alerts.filter(a => !a.acknowledged).length > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                  {analysis.alerts.filter(a => !a.acknowledged).length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'templates' && renderTemplates()}
        {activeTab === 'anomalies' && renderAnomalies()}
        {activeTab === 'correlations' && renderCorrelations()}
        {activeTab === 'alerts' && renderAlerts()}
      </div>
    </div>
  );
};