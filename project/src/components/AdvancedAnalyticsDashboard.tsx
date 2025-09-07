import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  TrendingUp, 
  Activity, 
  Target, 
  BarChart3, 
  Brain,
  Lightbulb,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Info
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
  Cell
} from 'recharts';
import { 
  AdvancedAnalytics, 
  AnomalyDetectionResult, 
  CorrelationResult, 
  RootCauseAnalysis, 
  PredictiveInsight 
} from '../utils/advancedAnalytics';
import { ServerLogEntry } from '../types';

interface AdvancedAnalyticsDashboardProps {
  entries: ServerLogEntry[];
}

export const AdvancedAnalyticsDashboard: React.FC<AdvancedAnalyticsDashboardProps> = ({ entries }) => {
  const [activeTab, setActiveTab] = useState<'anomalies' | 'correlations' | 'root-cause' | 'predictions'>('anomalies');

  // Calculate advanced analytics
  const analytics = useMemo(() => {
    if (entries.length < 10) return { anomalies: [], correlations: [], rootCause: [], predictions: [] };

    return {
      anomalies: AdvancedAnalytics.detectAnomalies(entries),
      correlations: AdvancedAnalytics.findCorrelations(entries),
      rootCause: AdvancedAnalytics.analyzeRootCause(entries),
      predictions: AdvancedAnalytics.generatePredictions(entries)
    };
  }, [entries]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      case 'HIGH': return 'text-orange-600 bg-orange-100';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
      case 'LOW': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return <XCircle className="w-5 h-5" />;
      case 'HIGH': return <AlertTriangle className="w-5 h-5" />;
      case 'MEDIUM': return <AlertCircle className="w-5 h-5" />;
      case 'LOW': return <Info className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  if (entries.length < 10) {
    return (
      <div className="p-6 text-center">
        <Brain className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Insufficient Data</h3>
        <p className="mt-1 text-sm text-gray-500">Need at least 10 log entries for advanced analytics</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Advanced Analytics & ML</h1>
            <p className="text-gray-600">AI-powered insights from {entries.length.toLocaleString()} log entries</p>
          </div>
          <div className="flex items-center space-x-2">
            <Brain className="w-8 h-8 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">ML Engine Active</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 px-6">
            {[
              { id: 'anomalies', label: 'Anomaly Detection', icon: AlertTriangle, count: analytics.anomalies.length },
              { id: 'correlations', label: 'Correlations', icon: BarChart3, count: analytics.correlations.length },
              { id: 'root-cause', label: 'Root Cause Analysis', icon: Target, count: analytics.rootCause.length },
              { id: 'predictions', label: 'Predictive Insights', icon: TrendingUp, count: analytics.predictions.length }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span className="bg-gray-100 text-gray-900 py-0.5 px-2 rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'anomalies' && (
            <div className="space-y-6">
              {analytics.anomalies.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No Anomalies Detected</h3>
                  <p className="mt-1 text-sm text-gray-500">Your system is operating within normal parameters</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {analytics.anomalies.slice(0, 3).map((anomaly, index) => (
                    <div key={index} className="bg-white border rounded-lg p-4 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          {getSeverityIcon(anomaly.severity)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(anomaly.severity)}`}>
                            {anomaly.severity}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">{anomaly.timestamp}</span>
                      </div>
                      <h4 className="mt-2 font-medium text-gray-900">{anomaly.type}</h4>
                      <p className="mt-1 text-sm text-gray-600">{anomaly.description}</p>
                      <div className="mt-3">
                        <div className="text-xs text-gray-500 mb-2">Confidence: {anomaly.confidence.toFixed(1)}%</div>
                        <div className="space-y-1">
                          {anomaly.recommendations.slice(0, 2).map((rec, i) => (
                            <div key={i} className="text-xs text-gray-600 flex items-start space-x-2">
                              <Lightbulb className="w-3 h-3 text-yellow-500 mt-0.5 flex-shrink-0" />
                              <span>{rec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'correlations' && (
            <div className="space-y-6">
              {analytics.correlations.length === 0 ? (
                <div className="text-center py-8">
                  <Info className="mx-auto h-12 w-12 text-blue-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No Strong Correlations Found</h3>
                  <p className="mt-1 text-sm text-gray-500">Correlation strength threshold: 70%</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {analytics.correlations.slice(0, 6).map((correlation, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">{correlation.sourceA}</span>
                        <span className="text-xs text-gray-500">vs</span>
                        <span className="text-sm font-medium text-gray-900">{correlation.sourceB}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`text-lg font-bold ${
                          correlation.correlationStrength > 0.8 ? 'text-green-600' :
                          correlation.correlationStrength > 0.7 ? 'text-blue-600' : 'text-yellow-600'
                        }`}>
                          {(correlation.correlationStrength * 100).toFixed(0)}%
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          correlation.relationship === 'POSITIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {correlation.relationship}
                        </span>
                      </div>
                      {correlation.lagTime && correlation.lagTime > 0 && (
                        <div className="mt-2 text-xs text-gray-500">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {correlation.lagTime}h lag
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'root-cause' && (
            <div className="space-y-6">
              {analytics.rootCause.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No Root Cause Analysis Available</h3>
                  <p className="mt-1 text-sm text-gray-500">No error patterns detected for analysis</p>
                </div>
              ) : (
                analytics.rootCause.map((analysis, index) => (
                  <div key={index} className="bg-white border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium text-gray-900">{analysis.primaryCause}</h3>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-gray-500">Confidence:</span>
                        <span className="text-lg font-bold text-blue-600">{analysis.confidence}%</span>
                      </div>
                    </div>
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Contributing Factors</h4>
                      <div className="flex flex-wrap gap-2">
                        {analysis.contributingFactors.map((factor, i) => (
                          <span key={i} className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                            {factor}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Recommendations</h4>
                      <div className="space-y-2">
                        {analysis.recommendations.map((rec, i) => (
                          <div key={i} className="flex items-start space-x-2 text-sm">
                            <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700">{rec}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
          
          {activeTab === 'predictions' && (
            <div className="space-y-6">
              {analytics.predictions.length === 0 ? (
                <div className="text-center py-8">
                  <Info className="mx-auto h-12 w-12 text-blue-500" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No Predictions Available</h3>
                  <p className="mt-1 text-sm text-gray-500">Insufficient data for predictive analytics</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analytics.predictions.map((prediction, index) => (
                    <div key={index} className="bg-white border rounded-lg p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">{prediction.metric}</h3>
                        <TrendingUp className="w-4 h-4 text-blue-500" />
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Prediction</span>
                          <span className="text-2xl font-bold text-blue-600">
                            {prediction.metric === 'System Health Score' 
                              ? `${prediction.prediction.toFixed(0)}%`
                              : prediction.metric === 'Response Time'
                              ? `${prediction.prediction.toFixed(0)}ms`
                              : prediction.metric === 'Error Rate'
                              ? `${prediction.prediction.toFixed(1)}%`
                              : prediction.prediction.toFixed(0)
                            }
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Confidence</span>
                          <span className="text-sm font-medium text-gray-900">{prediction.confidence}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">Timeframe</span>
                          <span className="text-sm font-medium text-gray-900">{prediction.timeframe}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
