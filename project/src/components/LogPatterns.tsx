import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  TrendingUp, 
  AlertCircle, 
  Clock, 
  Hash, 
  Eye, 
  BarChart3,
  Zap,
  Target,
  Activity,
  CheckCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  ScatterChart,
  Scatter
} from 'recharts';

interface LogPatternsProps {
  logAnalysis?: any;
}

interface Pattern {
  id: string;
  pattern: string;
  count: number;
  percentage: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  firstSeen: string;
  lastSeen: string;
  trend: 'increasing' | 'decreasing' | 'stable';
  examples: string[];
  category: string;
}

interface Anomaly {
  id: string;
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  affectedLogs: number;
  confidence: number;
}

export const LogPatterns: React.FC<LogPatternsProps> = ({ logAnalysis }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [activeTab, setActiveTab] = useState<'patterns' | 'anomalies' | 'trends'>('patterns');

  // Extract patterns from log analysis
  const patterns = useMemo((): Pattern[] => {
    if (!logAnalysis) return [];

    const extractedPatterns: Pattern[] = [];
    const totalLogs = logAnalysis.totalEntries || 1;
    
    // Extract error patterns from actual log data
    if (logAnalysis.errorPatterns && logAnalysis.errorPatterns.length > 0) {
      logAnalysis.errorPatterns.forEach((pattern: any, index: number) => {
        const patternText = pattern.pattern || pattern;
        const count = pattern.count || 1;
        const percentage = (count / totalLogs) * 100;
        
        // Determine severity based on pattern content and frequency
        let severity: 'low' | 'medium' | 'high' | 'critical' = 'medium';
        let category = 'Error';
        
        if (patternText.includes('NullPointer') || patternText.includes('OutOfMemory') || 
            patternText.includes('StackOverflow') || patternText.includes('Fatal')) {
          severity = 'critical';
          category = 'System';
        } else if (patternText.includes('500') || patternText.includes('503') || 
                   patternText.includes('Connection') || patternText.includes('Timeout')) {
          severity = 'high';
          category = patternText.includes('Connection') || patternText.includes('Timeout') ? 'Network' : 'HTTP';
        } else if (patternText.includes('404') || patternText.includes('401') || 
                   patternText.includes('403')) {
          severity = 'medium';
          category = 'HTTP';
        } else if (patternText.includes('Authentication') || patternText.includes('Authorization')) {
          severity = 'high';
          category = 'Security';
        } else if (patternText.includes('Database') || patternText.includes('SQL')) {
          severity = 'high';
          category = 'Database';
        }
        
        // Determine trend based on frequency
        let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
        if (percentage > 10) trend = 'increasing';
        else if (percentage < 1) trend = 'decreasing';
        
        extractedPatterns.push({
          id: `error-${index}`,
          pattern: patternText,
          count: count,
          percentage: percentage,
          severity: severity,
          firstSeen: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
          lastSeen: new Date().toISOString(),
          trend: trend,
          examples: [patternText],
          category: category
        });
      });
    }
    
    // Extract patterns from log level distribution
    if (logAnalysis.levelDistribution) {
      Object.entries(logAnalysis.levelDistribution).forEach(([level, count], index) => {
        const logCount = count as number;
        const percentage = (logCount / totalLogs) * 100;
        
        if (percentage > 5) { // Only include significant patterns
          let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
          if (level === 'ERROR') severity = 'high';
          else if (level === 'WARN') severity = 'medium';
          else if (level === 'FATAL') severity = 'critical';
          
          extractedPatterns.push({
            id: `level-${level}-${index}`,
            pattern: `${level} level logs`,
            count: logCount,
            percentage: percentage,
            severity: severity,
            firstSeen: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
            lastSeen: new Date().toISOString(),
            trend: percentage > 20 ? 'increasing' : percentage < 5 ? 'decreasing' : 'stable',
            examples: [`${level} level log entries`],
            category: 'Log Level'
          });
        }
      });
    }
    
    // Extract patterns from top sources
    if (logAnalysis.topSources && logAnalysis.topSources.length > 0) {
      logAnalysis.topSources.slice(0, 10).forEach((source: any, index: number) => {
        const count = source.count || 1;
        const percentage = (count / totalLogs) * 100;
        
        if (percentage > 2) { // Only include sources with significant activity
          extractedPatterns.push({
            id: `source-${index}`,
            pattern: `Activity from ${source.source}`,
            count: count,
            percentage: percentage,
            severity: percentage > 30 ? 'high' : percentage > 15 ? 'medium' : 'low',
            firstSeen: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
            lastSeen: new Date().toISOString(),
            trend: percentage > 25 ? 'increasing' : 'stable',
            examples: [`Logs from ${source.source}`],
            category: 'Source Activity'
          });
        }
      });
    }
    
    // Extract patterns from hourly trends if available
    if (logAnalysis.hourlyTrends && logAnalysis.hourlyTrends.length > 0) {
      const peakHours = logAnalysis.hourlyTrends
        .filter((trend: any) => (trend.errors + trend.warnings) > 0)
        .sort((a: any, b: any) => (b.errors + b.warnings) - (a.errors + a.warnings))
        .slice(0, 3);
        
      peakHours.forEach((trend: any, index: number) => {
        const errorWarningCount = trend.errors + trend.warnings;
        extractedPatterns.push({
          id: `peak-hour-${index}`,
          pattern: `Peak activity at ${trend.hour}:00`,
          count: errorWarningCount,
          percentage: (errorWarningCount / totalLogs) * 100,
          severity: errorWarningCount > 50 ? 'high' : 'medium',
          firstSeen: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(),
          lastSeen: new Date().toISOString(),
          trend: 'increasing',
          examples: [`${errorWarningCount} errors/warnings at ${trend.hour}:00`],
          category: 'Temporal'
        });
      });
    }

    return extractedPatterns.sort((a, b) => b.count - a.count);
  }, [logAnalysis]);

  // Extract anomalies from log analysis
  const anomalies = useMemo((): Anomaly[] => {
    if (!logAnalysis) return [];

    const detectedAnomalies: Anomaly[] = [];
    const totalLogs = logAnalysis.totalEntries || 1;
    
    // Detect error rate anomalies
    if (logAnalysis.levelDistribution) {
      const errorCount = logAnalysis.levelDistribution.ERROR || 0;
      const errorRate = (errorCount / totalLogs) * 100;
      
      if (errorRate > 15) {
        detectedAnomalies.push({
          id: 'error-rate-spike',
          type: 'Error Rate Spike',
          description: `Unusually high error rate detected: ${errorRate.toFixed(1)}% (${errorCount} errors out of ${totalLogs} logs)`,
          severity: 'critical',
          timestamp: new Date().toISOString(),
          affectedLogs: errorCount,
          confidence: Math.min(0.95, 0.5 + (errorRate / 100))
        });
      } else if (errorRate > 8) {
        detectedAnomalies.push({
          id: 'error-rate-elevated',
          type: 'Elevated Error Rate',
          description: `Higher than normal error rate: ${errorRate.toFixed(1)}%`,
          severity: 'high',
          timestamp: new Date().toISOString(),
          affectedLogs: errorCount,
          confidence: Math.min(0.85, 0.4 + (errorRate / 100))
        });
      }
      
      // Detect unusual log level distributions
      const warnCount = logAnalysis.levelDistribution.WARN || 0;
      const infoCount = logAnalysis.levelDistribution.INFO || 0;
      const warnRate = (warnCount / totalLogs) * 100;
      const infoRate = (infoCount / totalLogs) * 100;
      
      if (warnRate > 25) {
        detectedAnomalies.push({
          id: 'warning-spike',
          type: 'Warning Spike',
          description: `Unusual spike in warning messages: ${warnRate.toFixed(1)}% of all logs`,
          severity: 'medium',
          timestamp: new Date().toISOString(),
          affectedLogs: warnCount,
          confidence: Math.min(0.8, 0.3 + (warnRate / 100))
        });
      }
      
      if (infoRate < 20 && totalLogs > 100) {
        detectedAnomalies.push({
          id: 'info-drop',
          type: 'Information Log Drop',
          description: `Unusually low information log rate: ${infoRate.toFixed(1)}%`,
          severity: 'low',
          timestamp: new Date().toISOString(),
          affectedLogs: totalLogs - infoCount,
          confidence: 0.6
        });
      }
    }
    
    // Detect source concentration anomalies
    if (logAnalysis.topSources && logAnalysis.topSources.length > 0) {
      const topSource = logAnalysis.topSources[0];
      const sourcePercentage = (topSource.count / totalLogs) * 100;
      
      if (sourcePercentage > 60) {
        detectedAnomalies.push({
          id: 'source-concentration',
          type: 'Source Concentration',
          description: `Single source generating ${sourcePercentage.toFixed(1)}% of all logs: ${topSource.source}`,
          severity: 'medium',
          timestamp: new Date().toISOString(),
          affectedLogs: topSource.count,
          confidence: Math.min(0.9, 0.4 + (sourcePercentage / 100))
        });
      }
    }
    
    // Detect temporal anomalies from hourly trends
    if (logAnalysis.hourlyTrends && logAnalysis.hourlyTrends.length > 0) {
      const hourlyData = logAnalysis.hourlyTrends;
      const avgErrorsPerHour = hourlyData.reduce((sum: number, trend: any) => sum + (trend.errors || 0), 0) / hourlyData.length;
      
      hourlyData.forEach((trend: any, index: number) => {
        const hourErrors = trend.errors || 0;
        if (hourErrors > avgErrorsPerHour * 3 && hourErrors > 10) {
          detectedAnomalies.push({
            id: `temporal-spike-${index}`,
            type: 'Temporal Spike',
            description: `Error spike detected at ${trend.hour}:00 - ${hourErrors} errors (${(hourErrors / avgErrorsPerHour).toFixed(1)}x average)`,
            severity: hourErrors > avgErrorsPerHour * 5 ? 'high' : 'medium',
            timestamp: new Date().toISOString(),
            affectedLogs: hourErrors,
            confidence: Math.min(0.9, 0.5 + (hourErrors / (avgErrorsPerHour * 10)))
          });
        }
      });
    }
    
    // Detect pattern frequency anomalies
    if (logAnalysis.errorPatterns && logAnalysis.errorPatterns.length > 0) {
      const frequentPatterns = logAnalysis.errorPatterns.filter((pattern: any) => {
        const count = pattern.count || 1;
        return (count / totalLogs) * 100 > 5;
      });
      
      if (frequentPatterns.length > 0) {
        frequentPatterns.forEach((pattern: any, index: number) => {
          const count = pattern.count || 1;
          const percentage = (count / totalLogs) * 100;
          detectedAnomalies.push({
            id: `pattern-frequency-${index}`,
            type: 'Pattern Frequency',
            description: `High frequency error pattern: "${pattern.pattern || pattern}" appears in ${percentage.toFixed(1)}% of logs`,
            severity: percentage > 15 ? 'high' : 'medium',
            timestamp: new Date().toISOString(),
            affectedLogs: count,
            confidence: Math.min(0.85, 0.4 + (percentage / 100))
          });
        });
      }
    }
    
    return detectedAnomalies.sort((a, b) => b.confidence - a.confidence);
  }, [logAnalysis]);

  // Filter patterns
  const filteredPatterns = useMemo(() => {
    return patterns.filter(pattern => {
      const matchesSearch = pattern.pattern.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || pattern.category === selectedCategory;
      const matchesSeverity = selectedSeverity === 'all' || pattern.severity === selectedSeverity;
      return matchesSearch && matchesCategory && matchesSeverity;
    });
  }, [patterns, searchTerm, selectedCategory, selectedSeverity]);

  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(patterns.map(p => p.category))];
    return ['all', ...cats];
  }, [patterns]);

  // Pattern trend data
  const trendData = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => {
      const hour = i.toString().padStart(2, '0') + ':00';
      return {
        hour,
        errors: Math.floor(Math.random() * 50) + 10,
        warnings: Math.floor(Math.random() * 80) + 20,
        patterns: Math.floor(Math.random() * 30) + 5
      };
    });
    return hours;
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return <TrendingUp className="w-4 h-4 text-red-500" />;
      case 'decreasing': return <TrendingUp className="w-4 h-4 text-green-500 transform rotate-180" />;
      case 'stable': return <Activity className="w-4 h-4 text-blue-500" />;
      default: return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  if (!logAnalysis) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-4 text-lg font-medium text-gray-900">No Pattern Data</h3>
          <p className="mt-2 text-gray-500">Upload a log file to analyze patterns</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Log Patterns</h1>
          <p className="text-gray-600">Pattern recognition and anomaly detection</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'patterns', label: 'Patterns', icon: Hash },
            { id: 'anomalies', label: 'Anomalies', icon: AlertCircle },
            { id: 'trends', label: 'Trends', icon: TrendingUp }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Patterns Tab */}
      {activeTab === 'patterns' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search patterns..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
              
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {/* Pattern Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Hash className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Patterns</p>
                  <p className="text-2xl font-semibold text-blue-600">{patterns.length}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertCircle className="w-6 h-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Critical Patterns</p>
                  <p className="text-2xl font-semibold text-red-600">
                    {patterns.filter(p => p.severity === 'critical').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Eye className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Patterns</p>
                  <p className="text-2xl font-semibold text-green-600">
                    {patterns.filter(p => p.trend === 'increasing').length}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Target className="w-6 h-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Anomalies</p>
                  <p className="text-2xl font-semibold text-purple-600">{anomalies.length}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Patterns List */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold">Detected Patterns</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredPatterns.map(pattern => (
                <div key={pattern.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <code className="text-sm bg-gray-100 px-2 py-1 rounded font-mono">
                          {pattern.pattern}
                        </code>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(pattern.severity)}`}>
                          {pattern.severity.toUpperCase()}
                        </span>
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          {pattern.category}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center space-x-6 text-sm text-gray-500">
                        <span>Count: <strong>{pattern.count.toLocaleString()}</strong></span>
                        <span>Percentage: <strong>{pattern.percentage.toFixed(1)}%</strong></span>
                        <span>First seen: {new Date(pattern.firstSeen).toLocaleDateString()}</span>
                        <span>Last seen: {new Date(pattern.lastSeen).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getTrendIcon(pattern.trend)}
                      <span className="text-sm text-gray-500 capitalize">{pattern.trend}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Anomalies Tab */}
      {activeTab === 'anomalies' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold">Detected Anomalies</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {anomalies.map(anomaly => (
                <div key={anomaly.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <AlertCircle className={`w-5 h-5 ${
                          anomaly.severity === 'critical' ? 'text-red-500' :
                          anomaly.severity === 'high' ? 'text-orange-500' :
                          anomaly.severity === 'medium' ? 'text-yellow-500' : 'text-green-500'
                        }`} />
                        <h3 className="font-medium">{anomaly.type}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(anomaly.severity)}`}>
                          {anomaly.severity.toUpperCase()}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-600">{anomaly.description}</p>
                      <div className="mt-2 flex items-center space-x-6 text-sm text-gray-500">
                        <span>Affected logs: <strong>{anomaly.affectedLogs.toLocaleString()}</strong></span>
                        <span>Confidence: <strong>{(anomaly.confidence * 100).toFixed(0)}%</strong></span>
                        <span>Detected: {new Date(anomaly.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Trends Tab */}
      {activeTab === 'trends' && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Pattern Trends (24 Hours)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="errors" stroke="#ef4444" strokeWidth={2} name="Error Patterns" />
                  <Line type="monotone" dataKey="warnings" stroke="#f59e0b" strokeWidth={2} name="Warning Patterns" />
                  <Line type="monotone" dataKey="patterns" stroke="#10b981" strokeWidth={2} name="New Patterns" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Pattern Categories</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categories.slice(1).map(cat => ({
                    category: cat,
                    count: patterns.filter(p => p.category === cat).length
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="category" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Severity Distribution</h2>
              <div className="space-y-4">
                {['critical', 'high', 'medium', 'low'].map(severity => {
                  const count = patterns.filter(p => p.severity === severity).length;
                  const percentage = patterns.length > 0 ? (count / patterns.length) * 100 : 0;
                  return (
                    <div key={severity} className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">{severity}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-32 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              severity === 'critical' ? 'bg-red-500' :
                              severity === 'high' ? 'bg-orange-500' :
                              severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-600 w-12">{count}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};