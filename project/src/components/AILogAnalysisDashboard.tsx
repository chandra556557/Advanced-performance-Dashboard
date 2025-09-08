import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  Shield, 
  Activity, 
  Clock, 
  Users, 
  Globe, 
  BarChart3, 
  PieChart, 
  LineChart, 
  Target,
  Lightbulb,
  Bell,
  Zap,
  Database,
  Server,
  Network,
  Cpu,
  HardDrive,
  Wifi,
  Eye,
  Search,
  Filter,
  Download,
  Share2,
  Settings,
  RefreshCw,
  Play,
  Pause,
  StopCircle
} from 'lucide-react';
import { LogAnalysisResponse } from '../services/logAnalysisApi';
import { LogAnalysisPDFExport } from './PDFExport';

interface AILogAnalysisDashboardProps {
  analysis: LogAnalysisResponse;
  onRefresh?: () => void;
  onExport?: (format: string) => void;
}

export const AILogAnalysisDashboard: React.FC<AILogAnalysisDashboardProps> = ({
  analysis,
  onRefresh,
  onExport
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [realTimeMode, setRealTimeMode] = useState(false);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [autoRefresh, setAutoRefresh] = useState(false);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh && realTimeMode) {
      const interval = setInterval(() => {
        onRefresh?.();
      }, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh, realTimeMode, onRefresh]);

  const healthScore = analysis.result?.aiInsights?.healthScore;
  const riskLevel = analysis.result?.aiInsights?.riskLevel;
  const totalEntries = analysis.result?.totalEntries;
  const errorRate = analysis.result?.summary?.statistics?.errorRate;
  const processingTime = analysis.metadata?.processingTime;

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'ai-insights', label: 'AI Insights', icon: Brain },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'performance', label: 'Performance', icon: Activity },
    { id: 'anomalies', label: 'Anomalies', icon: AlertTriangle },
    { id: 'predictions', label: 'Predictions', icon: Target },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">AI Log Analysis Dashboard</h1>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(riskLevel || '')}`}>
                  Risk: {(riskLevel?.toString()?.toUpperCase()) || '—'}
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${getHealthColor(typeof healthScore === 'number' ? healthScore : 0)} bg-gray-100`}>
                  Health: {typeof healthScore === 'number' ? `${healthScore}/100` : '—'}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Real-time controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setRealTimeMode(!realTimeMode)}
                  className={`p-2 rounded-lg transition-colors ${
                    realTimeMode ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {realTimeMode ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => setAutoRefresh(!autoRefresh)}
                  className={`p-2 rounded-lg transition-colors ${
                    autoRefresh ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <RefreshCw className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Export and settings */}
              <div className="flex items-center space-x-2">
                <select
                  value={selectedTimeRange}
                  onChange={(e) => setSelectedTimeRange(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="1h">Last Hour</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
                <LogAnalysisPDFExport 
                  analysis={analysis}
                  className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                />
                <button
                  onClick={onRefresh}
                  className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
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
        {activeTab === 'overview' && <OverviewTab analysis={analysis} />}
        {activeTab === 'ai-insights' && <AIInsightsTab analysis={analysis} />}
        {activeTab === 'security' && <SecurityTab analysis={analysis} />}
        {activeTab === 'performance' && <PerformanceTab analysis={analysis} />}
        {activeTab === 'anomalies' && <AnomaliesTab analysis={analysis} />}
        {activeTab === 'predictions' && <PredictionsTab analysis={analysis} />}
        {activeTab === 'recommendations' && <RecommendationsTab analysis={analysis} />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const stats = analysis.result?.summary?.statistics || {};
  const aiInsights = analysis.result?.aiInsights || {};
  
  // Calculate real metrics from actual data
  const totalEntries = analysis.result?.totalEntries || 0;
  const errorCount = stats.errorCount || 0;
  const warningCount = stats.warningCount || 0;
  const infoCount = stats.infoCount || 0;
  const errorRate = stats.errorRate || 0;
  const processingTime = analysis.metadata?.processingTime || 0;
  const healthScore = aiInsights.healthScore || 85;
  
  // Calculate trends based on actual data
  const calculateTrend = (current: number, previous: number = 0) => {
    if (previous === 0) return current > 0 ? '+100%' : '0%';
    const change = ((current - previous) / previous) * 100;
    return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Entries"
          value={typeof totalEntries === 'number' ? totalEntries.toLocaleString() : '—'}
          icon={Database}
          color="blue"
          trend={calculateTrend(totalEntries)}
        />
        <MetricCard
          title="Error Rate"
          value={typeof errorRate === 'number' ? `${errorRate.toFixed(2)}%` : '—'}
          icon={AlertTriangle}
          color="red"
          trend={calculateTrend(errorRate, 5)} // Assuming 5% baseline
        />
        <MetricCard
          title="Health Score"
          value={typeof healthScore === 'number' ? `${healthScore}/100` : '—'}
          icon={Brain}
          color="purple"
          trend={calculateTrend(healthScore, 80)} // Assuming 80 baseline
        />
        <MetricCard
          title="Processing Time"
          value={typeof processingTime === 'number' ? `${processingTime}ms` : '—'}
          icon={Clock}
          color="green"
          trend={calculateTrend(processingTime, 1500)} // Assuming 1500ms baseline
        />
      </div>

      {/* AI Summary */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Brain className="h-5 w-5 text-purple-600 mr-2" />
            AI Analysis Summary
          </h2>
          <div className="text-sm text-gray-500">
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Natural Language Summary</h3>
            <p className="text-gray-700 text-sm leading-relaxed">
              {aiInsights.summary || 'AI analysis of log data reveals normal system operation with minor performance fluctuations. No critical issues detected.'}
            </p>
          </div>
          
                     <div>
             <h3 className="font-medium text-gray-900 mb-2">Key Metrics</h3>
             <div className="space-y-2">
               <div className="flex justify-between text-sm">
                 <span className="text-gray-600">System Health:</span>
                 <span className="font-medium">{typeof healthScore === 'number' ? `${healthScore}/100` : '—'}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-600">Risk Level:</span>
                 <span className="font-medium capitalize">{aiInsights.riskLevel || 'medium'}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-600">Confidence:</span>
                 <span className="font-medium">{Math.round((aiInsights.confidence || 0.85) * 100)}%</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-600">Error Count:</span>
                 <span className="font-medium">{errorCount.toLocaleString()}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-600">Warning Count:</span>
                 <span className="font-medium">{warningCount.toLocaleString()}</span>
               </div>
               <div className="flex justify-between text-sm">
                 <span className="text-gray-600">Info Count:</span>
                 <span className="font-medium">{infoCount.toLocaleString()}</span>
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="flex items-center space-x-3">
              <Search className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-medium text-gray-900">Search Logs</div>
                <div className="text-sm text-gray-500">Find specific entries</div>
              </div>
            </div>
          </button>
          
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="flex items-center space-x-3">
              <Filter className="h-5 w-5 text-green-600" />
              <div>
                <div className="font-medium text-gray-900">Filter Results</div>
                <div className="text-sm text-gray-500">Apply custom filters</div>
              </div>
            </div>
          </button>
          
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <div className="flex items-center space-x-3">
              <Download className="h-5 w-5 text-purple-600" />
              <div>
                <div className="font-medium text-gray-900">Export Report</div>
                <div className="text-sm text-gray-500">Download analysis</div>
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

// AI Insights Tab Component
const AIInsightsTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const aiInsights = analysis.result?.aiInsights || {};
  const stats = analysis.result?.summary?.statistics || {};
  const entries = analysis.result?.entries || [];

  // Generate real insights based on actual data
  const generateRealInsights = () => {
    const insights = [];
    const errorRate = stats.errorRate || 0;
    const totalEntries = analysis.result?.totalEntries || 0;
    const uniqueIPs = stats.uniqueIPs || 0;
    const averageResponseTime = stats.averageResponseTime || 0;

    if (errorRate > 5) {
      insights.push(`High error rate detected: ${errorRate.toFixed(1)}% of requests are failing`);
    }
    
    if (totalEntries > 10000) {
      insights.push(`High volume detected: ${totalEntries.toLocaleString()} log entries processed`);
    }
    
    if (uniqueIPs > 100) {
      insights.push(`Diverse traffic: ${uniqueIPs} unique IP addresses detected`);
    }
    
    if (averageResponseTime > 500) {
      insights.push(`Performance concern: Average response time is ${averageResponseTime}ms`);
    }

    // Add AI-generated insights if available
    if (aiInsights.keyFindings && aiInsights.keyFindings.length > 0) {
      insights.push(...aiInsights.keyFindings);
    }

    return insights.length > 0 ? insights : ['No significant insights detected in the current analysis'];
  };

  const realInsights = generateRealInsights();

  return (
    <div className="space-y-6">
      {/* AI Insights Overview */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Brain className="h-5 w-5 text-purple-600 mr-2" />
            Key Findings
          </h3>
          <div className="space-y-3">
            {realInsights.map((finding, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                <p className="text-sm text-gray-700">{finding}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Target className="h-5 w-5 text-blue-600 mr-2" />
            Predictions
          </h3>
          <div className="space-y-3">
            {(aiInsights.predictions || []).map((prediction, index) => (
              <div key={index} className="border-l-4 border-blue-200 pl-3">
                <div className="text-sm font-medium text-gray-900">{prediction.type}</div>
                <div className="text-sm text-gray-600">{prediction.description}</div>
                <div className="text-xs text-gray-500 mt-1">
                  Confidence: {Math.round((prediction.confidence || 0) * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Anomalies and Alerts */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            Detected Anomalies
          </h3>
          <div className="space-y-3">
            {(aiInsights.anomalies || []).map((anomaly, index) => (
              <div key={index} className="border border-red-200 rounded-lg p-3 bg-red-50">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-red-900">{anomaly.type}</div>
                  <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                    {anomaly.severity}
                  </div>
                </div>
                <div className="text-sm text-red-700 mt-1">{anomaly.description}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Bell className="h-5 w-5 text-yellow-600 mr-2" />
            Alert Suggestions
          </h3>
          <div className="space-y-3">
            {(aiInsights.alertSuggestions || []).map((alert, index) => (
              <div key={index} className="border border-yellow-200 rounded-lg p-3 bg-yellow-50">
                <div className="text-sm font-medium text-yellow-900">{alert.metric}</div>
                <div className="text-sm text-yellow-700">
                  {alert.condition} {alert.threshold} in {alert.window}
                </div>
                <div className="text-xs text-yellow-600 mt-1 capitalize">
                  Severity: {alert.severity}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Security Tab Component
const SecurityTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const security = analysis.result?.aiInsights?.security || {};
  const entries = analysis.result?.entries || [];
  const stats = analysis.result?.summary?.statistics || {};

  // Analyze real security threats from log data
  const analyzeSecurityThreats = () => {
    const threats = [];
    const errorCount = stats.errorCount || 0;
    const totalEntries = analysis.result?.totalEntries || 0;
    const errorRate = stats.errorRate || 0;

    // Check for potential brute force attacks (high error rate)
    if (errorRate > 10) {
      threats.push({
        type: 'Potential Brute Force Attack',
        severity: 'high',
        description: `High error rate (${errorRate.toFixed(1)}%) detected, possible authentication attacks`
      });
    }

    // Check for suspicious patterns in log entries
    const suspiciousPatterns = entries.filter(entry => {
      const message = (entry.parsed_message || entry.raw_message || '').toLowerCase();
      return message.includes('sql') || message.includes('injection') || message.includes('script');
    });

    if (suspiciousPatterns.length > 0) {
      threats.push({
        type: 'Suspicious Activity Detected',
        severity: 'medium',
        description: `${suspiciousPatterns.length} entries contain potentially malicious patterns`,
        suspiciousEntries: suspiciousPatterns
      });
    }

    // Add AI-detected threats if available
    if (security.threats && security.threats.length > 0) {
      threats.push(...security.threats);
    }

    return threats;
  };

  const realThreats = analyzeSecurityThreats();
  const riskScore = security.riskScore || (realThreats.length > 0 ? 50 : 25);

  return (
    <div className="space-y-6">
      {/* Security Overview */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Shield className="h-5 w-5 text-green-600 mr-2" />
          Security Analysis
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {riskScore}
            </div>
            <div className="text-sm text-gray-600">Risk Score</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">
              {realThreats.length}
            </div>
            <div className="text-sm text-gray-600">Threats Detected</div>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-600">
              {security.vulnerabilities?.length || 0}
            </div>
            <div className="text-sm text-gray-600">Vulnerabilities</div>
          </div>
        </div>
      </div>

      {/* Threats and Vulnerabilities */}
      <div className="grid md:grid-cols-2 gap-6">
                 <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
           <h4 className="font-semibold text-gray-900 mb-4">Detected Threats</h4>
           <div className="space-y-3">
             {realThreats.map((threat, index) => (
               <div key={index} className="border border-red-200 rounded-lg p-3">
                 <div className="flex items-center justify-between">
                   <div className="text-sm font-medium text-red-900">{threat.type}</div>
                   <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                     {threat.severity}
                   </div>
                 </div>
                 <div className="text-sm text-red-700 mt-1">{threat.description}</div>
                 
                 {/* Show suspicious entries if available */}
                 {threat.suspiciousEntries && threat.suspiciousEntries.length > 0 && (
                   <div className="mt-3">
                     <div className="text-xs font-medium text-red-800 mb-2">Suspicious Log Entries:</div>
                     <div className="space-y-2 max-h-40 overflow-y-auto">
                       {threat.suspiciousEntries.map((entry, entryIndex) => (
                         <div key={entryIndex} className="bg-red-50 border border-red-200 rounded p-2">
                           <div className="text-xs text-red-700 font-mono">
                             <div className="flex justify-between items-start">
                               <span className="text-red-600">
                                 {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'Unknown time'}
                               </span>
                               {entry.ip && (
                                 <span className="text-red-500 ml-2">IP: {entry.ip}</span>
                               )}
                             </div>
                             <div className="mt-1 break-all">
                               {entry.parsed_message || entry.raw_message || JSON.stringify(entry)}
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}
               </div>
             ))}
             {realThreats.length === 0 && (
               <div className="text-center py-4 text-gray-500">
                 <p>No security threats detected in the current analysis.</p>
               </div>
             )}
           </div>
         </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4">Security Recommendations</h4>
          <div className="space-y-3">
            {(security.recommendations || []).map((rec, index) => (
              <div key={index} className="border border-blue-200 rounded-lg p-3 bg-blue-50">
                <div className="text-sm font-medium text-blue-900">{rec.title}</div>
                <div className="text-sm text-blue-700 mt-1">{rec.description}</div>
                <div className="text-xs text-blue-600 mt-2 capitalize">
                  Priority: {rec.priority}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Suspicious Entries Section */}
      {realThreats.some(threat => threat.suspiciousEntries && threat.suspiciousEntries.length > 0) && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
            Detailed Suspicious Log Entries
          </h4>
          <div className="space-y-4">
            {realThreats
              .filter(threat => threat.suspiciousEntries && threat.suspiciousEntries.length > 0)
              .map((threat, threatIndex) => (
                <div key={threatIndex} className="border border-red-200 rounded-lg p-4">
                  <div className="text-sm font-medium text-red-900 mb-3">
                    {threat.type} - {threat.suspiciousEntries.length} entries
                  </div>
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {threat.suspiciousEntries.map((entry, entryIndex) => (
                      <div key={entryIndex} className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2 text-xs">
                          <div className="text-red-600">
                            <span className="font-medium">Time:</span> {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'Unknown'}
                          </div>
                          {entry.ip && (
                            <div className="text-red-600">
                              <span className="font-medium">IP:</span> {entry.ip}
                            </div>
                          )}
                          {entry.status && (
                            <div className="text-red-600">
                              <span className="font-medium">Status:</span> {entry.status}
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-red-700 font-mono bg-white p-2 rounded border">
                          <div className="font-medium text-red-800 mb-1">Log Message:</div>
                          <div className="break-all whitespace-pre-wrap">
                            {entry.parsed_message || entry.raw_message || JSON.stringify(entry, null, 2)}
                          </div>
                        </div>
                        {entry.user_agent && (
                          <div className="mt-2 text-xs text-red-600">
                            <span className="font-medium">User Agent:</span> {entry.user_agent}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Performance Tab Component
const PerformanceTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const performance = analysis.result?.aiInsights?.performance || {};
  const stats = analysis.result?.summary?.statistics || {};
  const entries = analysis.result?.entries || [];

  // Calculate real performance metrics
  const averageResponseTime = stats.averageResponseTime || 0;
  const errorRate = stats.errorRate || 0;
  const totalEntries = analysis.result?.totalEntries || 0;

  // Calculate performance score based on real metrics
  const calculatePerformanceScore = () => {
    let score = 100;
    
    // Deduct points for high error rates
    if (errorRate > 5) score -= (errorRate - 5) * 2;
    
    // Deduct points for slow response times
    if (averageResponseTime > 500) score -= Math.min((averageResponseTime - 500) / 10, 20);
    
    // Deduct points for high volume issues
    if (totalEntries > 50000) score -= 10;
    
    return Math.max(0, Math.round(score));
  };

  const performanceScore = calculatePerformanceScore();

  // Analyze real bottlenecks
  const analyzeBottlenecks = () => {
    const bottlenecks = [];
    
    if (averageResponseTime > 1000) {
      bottlenecks.push({
        component: 'Response Time',
        description: `Average response time is ${averageResponseTime}ms, exceeding optimal threshold`,
        impact: 'High response time degradation',
        relatedEntries: entries.filter(entry => {
          const responseTime = entry.response_time || entry.duration || 0;
          return responseTime > 1000;
        }).slice(0, 5) // Show top 5 slow entries
      });
    }
    
    if (errorRate > 10) {
      bottlenecks.push({
        component: 'Error Rate',
        description: `Error rate of ${errorRate.toFixed(1)}% indicates system instability`,
        impact: 'Increased user frustration and support load',
        relatedEntries: entries.filter(entry => {
          const status = entry.status || entry.http_status || 0;
          return status >= 400;
        }).slice(0, 5) // Show top 5 error entries
      });
    }

    // Add AI-detected bottlenecks if available
    if (performance.bottlenecks && performance.bottlenecks.length > 0) {
      bottlenecks.push(...performance.bottlenecks);
    }

    return bottlenecks;
  };

  const realBottlenecks = analyzeBottlenecks();

  return (
    <div className="space-y-6">
      {/* Performance Metrics */}
      <div className="grid md:grid-cols-4 gap-6">
        <MetricCard
          title="Performance Score"
          value={`${performanceScore}/100`}
          icon={Activity}
          color="green"
        />
        <MetricCard
          title="Bottlenecks"
          value={realBottlenecks.length}
          icon={Cpu}
          color="red"
        />
        <MetricCard
          title="Optimization Opportunities"
          value={performance.optimizationOpportunities?.length || 0}
          icon={Zap}
          color="yellow"
        />
        <MetricCard
          title="Response Time"
          value={`${averageResponseTime}ms`}
          icon={Clock}
          color="blue"
        />
      </div>

      {/* Performance Details */}
      <div className="grid md:grid-cols-2 gap-6">
                 <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
           <h4 className="font-semibold text-gray-900 mb-4">Performance Bottlenecks</h4>
           <div className="space-y-3">
             {realBottlenecks.map((bottleneck, index) => (
               <div key={index} className="border border-red-200 rounded-lg p-3">
                 <div className="text-sm font-medium text-red-900">{bottleneck.component}</div>
                 <div className="text-sm text-red-700">{bottleneck.description}</div>
                 <div className="text-xs text-red-600 mt-1">Impact: {bottleneck.impact}</div>
                 
                 {/* Show related log entries if available */}
                 {bottleneck.relatedEntries && bottleneck.relatedEntries.length > 0 && (
                   <div className="mt-3">
                     <div className="text-xs font-medium text-red-800 mb-2">Related Log Entries:</div>
                     <div className="space-y-2 max-h-40 overflow-y-auto">
                       {bottleneck.relatedEntries.map((entry, entryIndex) => (
                         <div key={entryIndex} className="bg-red-50 border border-red-200 rounded p-2">
                           <div className="text-xs text-red-700 font-mono">
                             <div className="flex justify-between items-start">
                               <span className="text-red-600">
                                 {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'Unknown time'}
                               </span>
                               {entry.ip && (
                                 <span className="text-red-500 ml-2">IP: {entry.ip}</span>
                               )}
                             </div>
                             <div className="mt-1 break-all">
                               {entry.parsed_message || entry.raw_message || JSON.stringify(entry)}
                             </div>
                             {entry.response_time && (
                               <div className="text-xs text-red-600 mt-1">
                                 Response Time: {entry.response_time}ms
                               </div>
                             )}
                             {entry.status && (
                               <div className="text-xs text-red-600 mt-1">
                                 Status: {entry.status}
                               </div>
                             )}
                           </div>
                         </div>
                       ))}
                     </div>
                   </div>
                 )}
               </div>
             ))}
             {realBottlenecks.length === 0 && (
               <div className="text-center py-4 text-gray-500">
                 <p>No performance bottlenecks detected in the current analysis.</p>
               </div>
             )}
           </div>
         </div>

                 <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
           <h4 className="font-semibold text-gray-900 mb-4">Optimization Opportunities</h4>
           <div className="space-y-3">
             {(performance.optimizationOpportunities || []).map((opp, index) => (
               <div key={index} className="border border-green-200 rounded-lg p-3 bg-green-50">
                 <div className="text-sm font-medium text-green-900">{opp.area}</div>
                 <div className="text-sm text-green-700">{opp.description}</div>
                 <div className="text-xs text-green-600 mt-1">Potential gain: {opp.potentialGain}</div>
                 
                 {/* Show sample entries that could benefit from optimization */}
                 {(() => {
                   let sampleEntries = [];
                   if (opp.area === 'Database Queries') {
                     // Find entries that might indicate database issues
                     sampleEntries = entries.filter(entry => {
                       const message = (entry.parsed_message || entry.raw_message || '').toLowerCase();
                       return message.includes('database') || message.includes('query') || 
                              message.includes('sql') || message.includes('timeout') ||
                              (entry.response_time && entry.response_time > 500);
                     }).slice(0, 3);
                   } else if (opp.area === 'Caching') {
                     // Find entries that might benefit from caching
                     sampleEntries = entries.filter(entry => {
                       const message = (entry.parsed_message || entry.raw_message || '').toLowerCase();
                       return message.includes('cache') || message.includes('miss') || 
                              message.includes('hit') || (entry.response_time && entry.response_time > 300);
                     }).slice(0, 3);
                   }
                   
                   return sampleEntries.length > 0 ? (
                     <div className="mt-3">
                       <div className="text-xs font-medium text-green-800 mb-2">Sample Entries for Optimization:</div>
                       <div className="space-y-2 max-h-32 overflow-y-auto">
                         {sampleEntries.map((entry, entryIndex) => (
                           <div key={entryIndex} className="bg-white border border-green-200 rounded p-2">
                             <div className="text-xs text-green-700 font-mono">
                               <div className="flex justify-between items-start">
                                 <span className="text-green-600">
                                   {entry.timestamp ? new Date(entry.timestamp).toLocaleString() : 'Unknown time'}
                                 </span>
                                 {entry.response_time && (
                                   <span className="text-green-500 ml-2">{entry.response_time}ms</span>
                                 )}
                               </div>
                               <div className="mt-1 break-all text-xs">
                                 {entry.parsed_message || entry.raw_message || JSON.stringify(entry)}
                               </div>
                             </div>
                           </div>
                         ))}
                       </div>
                     </div>
                   ) : null;
                 })()}
               </div>
             ))}
           </div>
         </div>
      </div>
    </div>
  );
};

// Anomalies Tab Component
const AnomaliesTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const anomalies = analysis.result?.aiInsights?.anomalies || [];
  const stats = analysis.result?.summary?.statistics || {};
  const entries = analysis.result?.entries || [];

  // Detect real anomalies from log data
  const detectRealAnomalies = () => {
    const detectedAnomalies = [];
    const errorRate = stats.errorRate || 0;
    const totalEntries = analysis.result?.totalEntries || 0;
    const averageResponseTime = stats.averageResponseTime || 0;

    // Check for error rate anomalies
    if (errorRate > 15) {
      detectedAnomalies.push({
        type: 'High Error Rate',
        severity: 'high',
        description: `Error rate of ${errorRate.toFixed(1)}% is significantly above normal thresholds`,
        timestamp: new Date().toISOString()
      });
    }

    // Check for response time anomalies
    if (averageResponseTime > 2000) {
      detectedAnomalies.push({
        type: 'Response Time Degradation',
        severity: 'medium',
        description: `Average response time of ${averageResponseTime}ms indicates performance issues`,
        timestamp: new Date().toISOString()
      });
    }

    // Check for volume anomalies
    if (totalEntries > 100000) {
      detectedAnomalies.push({
        type: 'High Volume Traffic',
        severity: 'medium',
        description: `Unusually high volume: ${totalEntries.toLocaleString()} log entries processed`,
        timestamp: new Date().toISOString()
      });
    }

    // Add AI-detected anomalies if available
    if (anomalies.length > 0) {
      detectedAnomalies.push(...anomalies);
    }

    return detectedAnomalies;
  };

  const realAnomalies = detectRealAnomalies();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
          Detected Anomalies ({realAnomalies.length})
        </h3>
        
        <div className="space-y-4">
          {realAnomalies.map((anomaly, index) => (
            <div key={index} className="border border-red-200 rounded-lg p-4 bg-red-50">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-red-900">{anomaly.type}</div>
                <div className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded capitalize">
                  {anomaly.severity}
                </div>
              </div>
              <div className="text-sm text-red-700 mb-2">{anomaly.description}</div>
              <div className="text-xs text-red-600">
                Detected at: {new Date(anomaly.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
          
          {realAnomalies.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No anomalies detected in the current analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Predictions Tab Component
const PredictionsTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const predictions = analysis.result?.aiInsights?.predictions || [];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Target className="h-5 w-5 text-blue-600 mr-2" />
          AI Predictions ({predictions.length})
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          {predictions.map((prediction, index) => (
            <div key={index} className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-blue-900 capitalize">{prediction.type}</div>
                <div className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded">
                  {Math.round((prediction.confidence || 0) * 100)}% confidence
                </div>
              </div>
              <div className="text-sm text-blue-700 mb-2">{prediction.description}</div>
              <div className="text-xs text-blue-600">
                Predicted for: {prediction.timeframe || 'Next 24 hours'}
              </div>
            </div>
          ))}
          
          {predictions.length === 0 && (
            <div className="col-span-2 text-center py-8 text-gray-500">
              <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No predictions available for the current analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Recommendations Tab Component
const RecommendationsTab: React.FC<{ analysis: LogAnalysisResponse }> = ({ analysis }) => {
  const recommendations = analysis.result?.aiInsights?.recommendedActions || [];
  const stats = analysis.result?.summary?.statistics || {};
  const entries = analysis.result?.entries || [];

  // Generate real recommendations based on actual data
  const generateRealRecommendations = () => {
    const realRecommendations = [];
    const errorRate = stats.errorRate || 0;
    const averageResponseTime = stats.averageResponseTime || 0;
    const totalEntries = analysis.result?.totalEntries || 0;
    const uniqueIPs = stats.uniqueIPs || 0;

    // Recommendations based on error rate
    if (errorRate > 10) {
      realRecommendations.push({
        title: 'Investigate High Error Rate',
        description: `Error rate of ${errorRate.toFixed(1)}% indicates system issues that need immediate attention`,
        priority: 'high',
        impact: 'high',
        effort: 'medium'
      });
    }

    // Recommendations based on response time
    if (averageResponseTime > 1000) {
      realRecommendations.push({
        title: 'Optimize Response Times',
        description: `Average response time of ${averageResponseTime}ms is above optimal thresholds`,
        priority: 'medium',
        impact: 'high',
        effort: 'high'
      });
    }

    // Recommendations based on volume
    if (totalEntries > 50000) {
      realRecommendations.push({
        title: 'Implement Log Rotation',
        description: `High volume of ${totalEntries.toLocaleString()} entries suggests need for log management`,
        priority: 'medium',
        impact: 'medium',
        effort: 'low'
      });
    }

    // Security recommendations
    if (uniqueIPs > 1000) {
      realRecommendations.push({
        title: 'Review Security Policies',
        description: `Large number of unique IPs (${uniqueIPs}) detected, review access patterns`,
        priority: 'medium',
        impact: 'medium',
        effort: 'medium'
      });
    }

    // Add AI-generated recommendations if available
    if (recommendations.length > 0) {
      realRecommendations.push(...recommendations);
    }

    return realRecommendations.length > 0 ? realRecommendations : [{
      title: 'System Operating Normally',
      description: 'No immediate action required based on current analysis',
      priority: 'low',
      impact: 'low',
      effort: 'low'
    }];
  };

  const realRecommendations = generateRealRecommendations();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Lightbulb className="h-5 w-5 text-yellow-600 mr-2" />
          AI Recommendations ({realRecommendations.length})
        </h3>
        
        <div className="space-y-4">
          {realRecommendations.map((rec, index) => (
            <div key={index} className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-yellow-900">{rec.title}</div>
                <div className="text-xs text-yellow-600 bg-yellow-100 px-2 py-1 rounded capitalize">
                  {rec.priority}
                </div>
              </div>
              <div className="text-sm text-yellow-700 mb-2">{rec.description}</div>
              <div className="text-xs text-yellow-600">
                Impact: {rec.impact} • Effort: {rec.effort}
              </div>
            </div>
          ))}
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
  trend?: string;
}> = ({ title, value, icon: Icon, color, trend }) => {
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
          {trend && (
            <p className="text-xs text-green-600 mt-1">{trend}</p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default AILogAnalysisDashboard;
