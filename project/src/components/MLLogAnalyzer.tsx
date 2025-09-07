import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  Brain, 
  AlertTriangle, 
  TrendingUp, 
  Activity, 
  Download, 
  Eye, 
  Clock, 
  Server,
  Zap,
  Target,
  BarChart3,
  PieChart,
  LineChart,
  RefreshCw,
  Play,
  Pause,
  Settings
} from 'lucide-react';

interface LogEntry {
  id: string;
  timestamp: string;
  level: string;
  message: string;
  source: string;
  category?: string;
  confidence?: number;
  metadata?: Record<string, any>;
}

interface MLAnalysis {
  totalLogs: number;
  errorRate: number;
  categories: Record<string, number>;
  confidence: number;
  predictions: Array<{
    logId: string;
    category: string;
    confidence: number;
    severity: string;
  }>;
}

interface PatternDetection {
  patterns: Array<{
    name: string;
    description: string;
    severity: string;
    detected: boolean;
    details?: any;
    timestamp: string;
  }>;
}

interface AnomalyDetection {
  anomalies: Array<{
    id: string;
    type: string;
    severity: string;
    description: string;
    timestamp: string;
    confidence: number;
    affectedLogs: string[];
  }>;
}

interface AnalysisResult {
  id: string;
  timestamp: string;
  logType: string;
  totalLogs: number;
  analysis: MLAnalysis;
  patterns: PatternDetection;
  anomalies: AnomalyDetection;
  processingTime: number;
}

export const MLLogAnalyzer: React.FC = () => {
  const [logFile, setLogFile] = useState<File | null>(null);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRealtime, setIsRealtime] = useState(false);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'patterns' | 'anomalies' | 'predictions'>('overview');
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisResult[]>([]);
  const [isTraining, setIsTraining] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Call the backend API for ML analysis
  const performMLAnalysis = async (file: File): Promise<AnalysisResult> => {
    const formData = new FormData();
    formData.append('logFile', file);
    formData.append('logType', 'auto');
    formData.append('realtime', 'false');

    const response = await fetch('http://localhost:3002/api/analyze', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`);
    }

    const result = await response.json();
    
    // Transform backend response to match frontend interface
    return {
      id: result.id || `analysis_${Date.now()}`,
      timestamp: result.timestamp || new Date().toISOString(),
      logType: result.logType || 'auto-detected',
      totalLogs: result.totalLogs || 0,
      analysis: {
        totalLogs: result.totalLogs || 0,
        errorRate: result.analysis?.summary?.errorRate || 0,
        categories: result.analysis?.summary?.byCategory || {},
        confidence: result.analysis?.summary?.confidence || 0,
        predictions: result.analysis?.predictions || []
      },
      patterns: {
        patterns: result.patterns || []
      },
      anomalies: {
        anomalies: result.anomalies || []
      },
      processingTime: result.processingTime || 0
    };
  };

  const parseLogFile = (text: string): LogEntry[] => {
    const lines = text.split('\n').filter(line => line.trim());
    return lines.map((line, index) => {
      // Simple log parsing - in real implementation, this would be more sophisticated
      const parts = line.split(' ');
      const timestamp = parts[0] + ' ' + parts[1];
      const level = parts[2] || 'INFO';
      const message = parts.slice(3).join(' ');
      
      return {
        id: `log_${index}`,
        timestamp,
        level,
        message,
        source: 'unknown'
      };
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLogFile(file);
    setIsAnalyzing(true);

    try {
      const result = await performMLAnalysis(file);
      setAnalysisResults(result);
      setAnalysisHistory(prev => [result, ...prev.slice(0, 9)]); // Keep last 10 analyses
      
      // Show success message
      alert(`Analysis completed successfully! Results saved to database with ID: ${result.id}`);
    } catch (error) {
      console.error('Error analyzing log file:', error);
      alert(`Error analyzing log file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTrainModel = async () => {
    setIsTraining(true);
    try {
      const response = await fetch('http://localhost:3002/api/train', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          trainingData: analysisHistory.map(analysis => ({
            logs: analysis.analysis.predictions,
            patterns: analysis.patterns.patterns,
            anomalies: analysis.anomalies.anomalies
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`Training failed: ${response.statusText}`);
      }

      const result = await response.json();
      alert(`Model training completed successfully! ${result.message || ''}`);
    } catch (error) {
      console.error('Model training error:', error);
      alert(`Model training failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTraining(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    if (!severity) return 'bg-gray-100 text-gray-800 border-gray-200';
    
    switch (severity.toLowerCase()) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    if (!category) return 'bg-gray-100 text-gray-800';
    
    const colors = {
      authentication: 'bg-purple-100 text-purple-800',
      network: 'bg-blue-100 text-blue-800',
      resource: 'bg-orange-100 text-orange-800',
      database: 'bg-indigo-100 text-indigo-800',
      application: 'bg-green-100 text-green-800',
      api: 'bg-pink-100 text-pink-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const exportResults = () => {
    if (!analysisResults) return;
    
    const exportData = {
      metadata: {
        generated: new Date().toISOString(),
        analyzer: 'ML Log Analyzer',
        version: '1.0.0'
      },
      analysis: analysisResults
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ml-log-analysis-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Logs</p>
              <p className="text-2xl font-bold text-gray-900">{analysisResults?.totalLogs || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Error Rate</p>
              <p className="text-2xl font-bold text-red-600">
                {analysisResults?.analysis.errorRate.toFixed(1) || 0}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Brain className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">ML Confidence</p>
              <p className="text-2xl font-bold text-purple-600">
                {(analysisResults?.analysis.confidence * 100).toFixed(1) || 0}%
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Processing Time</p>
              <p className="text-2xl font-bold text-green-600">
                {analysisResults?.processingTime.toFixed(1) || 0}s
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Log Category Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Object.entries(analysisResults?.analysis.categories || {}).map(([category, count]) => (
            <div key={category} className="text-center p-4 border rounded-lg">
              <div className={`inline-flex px-2 py-1 text-xs font-medium rounded-full mb-2 ${getCategoryColor(category)}`}>
                {category}
              </div>
              <div className="text-2xl font-bold text-gray-900">{count}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Analysis History */}
      {analysisHistory.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Analysis History</h3>
          <div className="space-y-3">
            {analysisHistory.slice(0, 5).map((analysis) => (
              <div key={analysis.id} className="flex items-center justify-between p-3 border rounded hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <div className="text-sm text-gray-500">
                    {new Date(analysis.timestamp).toLocaleString()}
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {analysis.totalLogs} logs analyzed
                  </div>
                  <div className="text-sm text-gray-500">
                    {(analysis.analysis.confidence * 100).toFixed(1)}% confidence
                  </div>
                </div>
                <button
                  onClick={() => setAnalysisResults(analysis)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View Details
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderPatterns = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Patterns</h3>
        <div className="space-y-4">
          {analysisResults?.patterns.patterns.map((pattern, index) => (
            <div key={index} className={`border rounded-lg p-4 ${pattern.detected ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(pattern.severity)}`}>
                      {pattern.severity.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${pattern.detected ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                      {pattern.detected ? 'DETECTED' : 'NOT DETECTED'}
                    </span>
                  </div>
                  <h4 className="font-medium text-gray-900 mb-1">{pattern.name.replace('_', ' ').toUpperCase()}</h4>
                  <p className="text-sm text-gray-600 mb-2">{pattern.description}</p>
                  {pattern.detected && pattern.details && (
                    <div className="mt-3 p-3 bg-white rounded border">
                      <h5 className="text-sm font-medium text-gray-900 mb-2">Details:</h5>
                      <pre className="text-xs text-gray-600 whitespace-pre-wrap">
                        {JSON.stringify(pattern.details, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderAnomalies = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Anomalies</h3>
        {analysisResults?.anomalies.anomalies.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-green-600 mb-2">
              <CheckCircle className="h-12 w-12 mx-auto" />
            </div>
            <p className="text-gray-600">No anomalies detected in the analyzed logs.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {analysisResults?.anomalies.anomalies.map((anomaly) => (
              <div key={anomaly.id} className="border rounded-lg p-4 bg-red-50 border-red-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(anomaly.severity)}`}>
                        {anomaly.severity.toUpperCase()}
                      </span>
                      <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {anomaly.type.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">
                        {(anomaly.confidence * 100).toFixed(1)}% confidence
                      </span>
                    </div>
                    <h4 className="font-medium text-gray-900 mb-1">{anomaly.description}</h4>
                    <p className="text-sm text-gray-600 mb-2">
                      Affected {anomaly.affectedLogs.length} log entries
                    </p>
                    <p className="text-xs text-gray-500">
                      <Clock className="inline h-3 w-3 mr-1" />
                      {new Date(anomaly.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderPredictions = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ML Predictions</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Log ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analysisResults?.analysis.predictions.slice(0, 20).map((prediction, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">
                    {prediction.logId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getCategoryColor(prediction.category)}`}>
                      {prediction.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(prediction.severity)}`}>
                      {prediction.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {(prediction.confidence * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">ML Log Analyzer</h1>
            <p className="text-gray-600">
              AI-powered log analysis with machine learning, pattern detection, and anomaly identification
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleTrainModel}
              disabled={isTraining}
              className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              {isTraining ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Brain className="h-4 w-4" />}
              <span>{isTraining ? 'Training...' : 'Train Model'}</span>
            </button>
            {analysisResults && (
              <>
                <button
                  onClick={exportResults}
                  className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
                <div className="text-sm text-gray-600 bg-green-50 px-3 py-2 rounded-md border border-green-200">
                  <span className="text-green-700 font-medium">✓ Saved to Database</span>
                  <br />
                  <span className="text-xs">ID: {analysisResults.id}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {!analysisResults ? (
        <div className="bg-white rounded-lg shadow-sm border p-8">
          <div className="text-center">
            <Brain className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Upload Log File for ML Analysis</h2>
            <p className="text-gray-600 mb-6">
              Upload log files to get AI-powered analysis including pattern detection, anomaly identification, and intelligent categorization
            </p>
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 hover:border-blue-400 transition-colors">
              <Upload className="mx-auto h-8 w-8 text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">Drag and drop your log file here, or click to browse</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".log,.txt,.json,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                disabled={isAnalyzing}
              >
                {isAnalyzing ? (
                  <div className="flex items-center space-x-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Analyzing with ML...</span>
                  </div>
                ) : (
                  'Select File'
                )}
              </button>
            </div>

            <div className="mt-6 text-sm text-gray-500">
              <p className="mb-2">Supported formats: .log, .txt, .json, .csv</p>
              <p>ML features: Pattern detection, anomaly identification, intelligent categorization</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tab Navigation */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                {[
                  { id: 'overview', label: 'Overview', icon: BarChart3 },
                  { id: 'patterns', label: 'Patterns', icon: Target },
                  { id: 'anomalies', label: 'Anomalies', icon: AlertTriangle },
                  { id: 'predictions', label: 'Predictions', icon: Brain }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                      selectedTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <tab.icon className="h-4 w-4" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="min-h-96">
            {selectedTab === 'overview' && renderOverview()}
            {selectedTab === 'patterns' && renderPatterns()}
            {selectedTab === 'anomalies' && renderAnomalies()}
            {selectedTab === 'predictions' && renderPredictions()}
          </div>

          {/* Reset Button */}
          <div className="text-center">
            <button
              onClick={() => {
                setAnalysisResults(null);
                setLogFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              className="bg-gray-600 text-white px-6 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Analyze Another File
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
