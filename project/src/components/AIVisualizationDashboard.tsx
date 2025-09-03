import React, { useState, useEffect, useMemo } from 'react';
import { 
  Brain, 
  Eye, 
  BarChart3, 
  LineChart, 
  PieChart, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target,
  Lightbulb,
  Zap,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  Cpu,
  Network,
  HardDrive,
  Users,
  Settings,
  Download,
  RefreshCw,
  Filter,
  Maximize2,
  Minimize2
} from 'lucide-react';
import { JMeterAnalysis } from '../types';

interface AIVisualizationDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
}

export const AIVisualizationDashboard: React.FC<AIVisualizationDashboardProps> = ({ jmeterAnalysis }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [visualizationData, setVisualizationData] = useState<any>(null);
  const [selectedTimeRange, setSelectedTimeRange] = useState('all');
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Process and visualize data
  const processVisualizationData = useMemo(() => {
    if (!jmeterAnalysis || !jmeterAnalysis.results || jmeterAnalysis.results.length === 0) {
      return null;
    }

    const results = jmeterAnalysis.results;
    const totalRequests = results.length;
    
    // Time-based analysis
    const timeData = results.map((r, index) => ({
      time: index,
      responseTime: r.elapsed,
      success: r.success,
      timestamp: r.timeStamp
    }));

    // Response time distribution
    const responseTimeRanges = {
      fast: results.filter(r => r.elapsed < 300).length,
      normal: results.filter(r => r.elapsed >= 300 && r.elapsed < 700).length,
      slow: results.filter(r => r.elapsed >= 700 && r.elapsed < 1000).length,
      verySlow: results.filter(r => r.elapsed >= 1000).length
    };

    // Success/failure distribution
    const successData = {
      successful: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length
    };

    // Performance trends
    const windowSize = Math.max(1, Math.floor(totalRequests / 10));
    const trends = [];
    for (let i = 0; i < totalRequests; i += windowSize) {
      const window = results.slice(i, i + windowSize);
      const avgResponseTime = window.reduce((sum, r) => sum + r.elapsed, 0) / window.length;
      const errorRate = window.filter(r => !r.success).length / window.length;
      trends.push({
        time: i,
        avgResponseTime,
        errorRate: errorRate * 100
      });
    }

    // AI-generated insights
    const aiInsights = {
      patterns: [],
      anomalies: [],
      recommendations: []
    };

    // Detect patterns
    const avgResponseTime = results.reduce((sum, r) => sum + r.elapsed, 0) / totalRequests;
    const errorRate = results.filter(r => !r.success).length / totalRequests;

    if (avgResponseTime > 1000) {
      aiInsights.patterns.push({
        type: 'performance_degradation',
        description: 'Consistently high response times detected',
        severity: 'high',
        confidence: 0.9
      });
    }

    if (errorRate > 0.05) {
      aiInsights.patterns.push({
        type: 'reliability_issues',
        description: 'High error rate indicates system instability',
        severity: 'high',
        confidence: 0.85
      });
    }

    // Detect anomalies
    const responseTimeThreshold = avgResponseTime * 2;
    const anomalies = results.filter(r => r.elapsed > responseTimeThreshold);
    if (anomalies.length > 0) {
      aiInsights.anomalies.push({
        type: 'response_time_spikes',
        count: anomalies.length,
        description: `${anomalies.length} requests exceeded ${responseTimeThreshold.toFixed(0)}ms`,
        severity: 'medium'
      });
    }

    // Generate recommendations
    if (avgResponseTime > 500) {
      aiInsights.recommendations.push('Implement response caching for frequently accessed data');
    }
    if (errorRate > 0.02) {
      aiInsights.recommendations.push('Add circuit breaker pattern for external dependencies');
    }
    if (responseTimeRanges.verySlow > totalRequests * 0.1) {
      aiInsights.recommendations.push('Optimize slow database queries and add indexes');
    }

    return {
      timeData,
      responseTimeRanges,
      successData,
      trends,
      aiInsights,
      summary: {
        totalRequests,
        avgResponseTime,
        errorRate: errorRate * 100,
        maxResponseTime: Math.max(...results.map(r => r.elapsed)),
        minResponseTime: Math.min(...results.map(r => r.elapsed))
      }
    };
  }, [jmeterAnalysis]);

  useEffect(() => {
    if (processVisualizationData) {
      setIsAnalyzing(true);
      setTimeout(() => {
        setVisualizationData(processVisualizationData);
        setIsAnalyzing(false);
      }, 1000);
    }
  }, [processVisualizationData]);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Eye },
    { id: 'performance', label: 'Performance', icon: BarChart3 },
    { id: 'trends', label: 'Trends', icon: LineChart },
    { id: 'distribution', label: 'Distribution', icon: PieChart },
    { id: 'ai-insights', label: 'AI Insights', icon: Brain }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  if (!jmeterAnalysis || !jmeterAnalysis.results || jmeterAnalysis.results.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <Eye className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Visualization Dashboard</h2>
            <p className="text-gray-600">Upload JMeter results to see advanced AI-powered visualizations</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Eye className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">AI Visualization Dashboard</h1>
              </div>
              <div className="flex items-center space-x-2">
                {visualizationData && (
                  <div className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-600">
                    {visualizationData.summary.totalRequests.toLocaleString()} requests analyzed
                  </div>
                )}
                {isAnalyzing && (
                  <div className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-600">
                    Analyzing...
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
              >
                <option value="all">All Data</option>
                <option value="recent">Recent 25%</option>
                <option value="middle">Middle 50%</option>
                <option value="early">Early 25%</option>
              </select>
              
              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              >
                {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="p-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition-colors"
                title="Refresh Analysis"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && <OverviewTab visualizationData={visualizationData} isAnalyzing={isAnalyzing} />}
        {activeTab === 'performance' && <PerformanceTab visualizationData={visualizationData} />}
        {activeTab === 'trends' && <TrendsTab visualizationData={visualizationData} />}
        {activeTab === 'distribution' && <DistributionTab visualizationData={visualizationData} />}
        {activeTab === 'ai-insights' && <AIInsightsTab visualizationData={visualizationData} />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ visualizationData: any; isAnalyzing: boolean }> = ({ visualizationData, isAnalyzing }) => {
  if (isAnalyzing) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Visualization Analysis</h3>
        <p className="text-gray-600">Processing your data for advanced visualizations...</p>
      </div>
    );
  }

  if (!visualizationData) {
    return (
      <div className="text-center py-12">
        <Eye className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">No visualization data available. Please wait for analysis to complete.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard
          title="Total Requests"
          value={visualizationData.summary.totalRequests.toLocaleString()}
          icon={Database}
          color="purple"
        />
        <MetricCard
          title="Avg Response Time"
          value={`${visualizationData.summary.avgResponseTime.toFixed(0)}ms`}
          icon={Clock}
          color={visualizationData.summary.avgResponseTime > 1000 ? 'red' : 'green'}
        />
        <MetricCard
          title="Error Rate"
          value={`${visualizationData.summary.errorRate.toFixed(1)}%`}
          icon={AlertTriangle}
          color={visualizationData.summary.errorRate > 5 ? 'red' : 'green'}
        />
        <MetricCard
          title="Max Response Time"
          value={`${visualizationData.summary.maxResponseTime}ms`}
          icon={Activity}
          color="blue"
        />
      </div>

      {/* Quick Visualizations */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Response Time Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
            Response Time Distribution
          </h3>
          
          <div className="space-y-3">
            {Object.entries(visualizationData.responseTimeRanges).map(([range, count]) => (
              <div key={range} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 capitalize">{range.replace(/([A-Z])/g, ' $1')}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(count as number / visualizationData.summary.totalRequests) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-12 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Success/Failure Distribution */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="h-5 w-5 text-green-600 mr-2" />
            Success/Failure Distribution
          </h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Successful</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(visualizationData.successData.successful / visualizationData.summary.totalRequests) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium w-12 text-right">{visualizationData.successData.successful}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Failed</span>
              <div className="flex items-center space-x-2">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full"
                    style={{ width: `${(visualizationData.successData.failed / visualizationData.summary.totalRequests) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium w-12 text-right">{visualizationData.successData.failed}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Performance Tab Component
const PerformanceTab: React.FC<{ visualizationData: any }> = ({ visualizationData }) => {
  if (!visualizationData) return null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
          Performance Analysis
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Response Time Statistics</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Minimum:</span>
                <span className="font-medium">{visualizationData.summary.minResponseTime}ms</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Average:</span>
                <span className="font-medium">{visualizationData.summary.avgResponseTime.toFixed(0)}ms</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Maximum:</span>
                <span className="font-medium">{visualizationData.summary.maxResponseTime}ms</span>
              </div>
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Performance Indicators</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Fast Responses (&lt;300ms):</span>
                <span className="font-medium">{visualizationData.responseTimeRanges.fast}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Slow Responses (&gt;1000ms):</span>
                <span className="font-medium">{visualizationData.responseTimeRanges.verySlow}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Success Rate:</span>
                <span className="font-medium">{((visualizationData.successData.successful / visualizationData.summary.totalRequests) * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Trends Tab Component
const TrendsTab: React.FC<{ visualizationData: any }> = ({ visualizationData }) => {
  if (!visualizationData) return null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <LineChart className="h-5 w-5 text-green-600 mr-2" />
          Performance Trends
        </h3>
        
        <div className="space-y-4">
          {visualizationData.trends.map((trend: any, index: number) => (
            <div key={index} className="border border-gray-200 rounded-lg p-3">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Time Window {index + 1}</span>
                <span className="text-gray-600">Requests {trend.time}-{trend.time + 10}</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-gray-500">Avg Response Time:</span>
                  <div className="text-sm font-medium">{trend.avgResponseTime.toFixed(0)}ms</div>
                </div>
                <div>
                  <span className="text-xs text-gray-500">Error Rate:</span>
                  <div className="text-sm font-medium">{trend.errorRate.toFixed(1)}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Distribution Tab Component
const DistributionTab: React.FC<{ visualizationData: any }> = ({ visualizationData }) => {
  if (!visualizationData) return null;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <PieChart className="h-5 w-5 text-purple-600 mr-2" />
          Data Distribution Analysis
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Response Time Categories</h4>
            <div className="space-y-2">
              {Object.entries(visualizationData.responseTimeRanges).map(([range, count]) => (
                <div key={range} className="flex justify-between text-sm">
                  <span className="text-gray-600 capitalize">{range.replace(/([A-Z])/g, ' $1')}:</span>
                  <span className="font-medium">{count} ({(count as number / visualizationData.summary.totalRequests * 100).toFixed(1)}%)</span>
                </div>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Request Outcomes</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Successful:</span>
                <span className="font-medium">{visualizationData.successData.successful} ({(visualizationData.successData.successful / visualizationData.summary.totalRequests * 100).toFixed(1)}%)</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Failed:</span>
                <span className="font-medium">{visualizationData.successData.failed} ({(visualizationData.successData.failed / visualizationData.summary.totalRequests * 100).toFixed(1)}%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// AI Insights Tab Component
const AIInsightsTab: React.FC<{ visualizationData: any }> = ({ visualizationData }) => {
  if (!visualizationData) return null;

  return (
    <div className="space-y-6">
      {/* Patterns */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Brain className="h-5 w-5 text-blue-600 mr-2" />
          AI-Detected Patterns
        </h3>
        
        <div className="space-y-4">
          {visualizationData.aiInsights.patterns.map((pattern: any, index: number) => (
            <div key={index} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-blue-900 capitalize">{pattern.type.replace('_', ' ')}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(pattern.severity)}`}>
                  {pattern.severity} severity
                </span>
              </div>
              <p className="text-sm text-blue-700 mb-2">{pattern.description}</p>
              <div className="text-xs text-blue-600">
                Confidence: {Math.round(pattern.confidence * 100)}%
              </div>
            </div>
          ))}
          
          {visualizationData.aiInsights.patterns.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <p>No significant patterns detected!</p>
            </div>
          )}
        </div>
      </div>

      {/* Anomalies */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
          Detected Anomalies
        </h3>
        
        <div className="space-y-4">
          {visualizationData.aiInsights.anomalies.map((anomaly: any, index: number) => (
            <div key={index} className="border border-red-200 rounded-lg p-4 bg-red-50">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-red-900 capitalize">{anomaly.type.replace('_', ' ')}</h4>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(anomaly.severity)}`}>
                  {anomaly.severity} severity
                </span>
              </div>
              <p className="text-sm text-red-700">{anomaly.description}</p>
              {anomaly.count && (
                <div className="text-xs text-red-600 mt-1">
                  <strong>Affected requests:</strong> {anomaly.count}
                </div>
              )}
            </div>
          ))}
          
          {visualizationData.aiInsights.anomalies.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <p>No anomalies detected in your data!</p>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Lightbulb className="h-5 w-5 text-yellow-600 mr-2" />
          AI Recommendations
        </h3>
        
        <div className="space-y-4">
          {visualizationData.aiInsights.recommendations.map((recommendation: string, index: number) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <Lightbulb className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-yellow-900">{recommendation}</p>
            </div>
          ))}
          
          {visualizationData.aiInsights.recommendations.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <p>No specific recommendations at this time. Your system is performing well!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
const MetricCard: React.FC<{
  title: string;
  value: string;
  icon: any;
  color: string;
}> = ({ title, value, icon: Icon, color }) => {
  const colorClasses = {
    blue: 'text-blue-600 bg-blue-100',
    red: 'text-red-600 bg-red-100',
    green: 'text-green-600 bg-green-100',
    yellow: 'text-yellow-600 bg-yellow-100',
    purple: 'text-purple-600 bg-purple-100'
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default AIVisualizationDashboard;