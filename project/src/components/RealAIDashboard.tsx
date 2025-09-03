import React, { useState, useEffect } from 'react';
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  Zap,
  Target,
  Activity,
  BarChart3,
  Clock,
  Shield,
  Lightbulb,
  ArrowRight,
  CheckCircle,
  XCircle,
  Info,
  Loader2,
  Settings,
  Sparkles,
  Cpu,
  Database,
  Network,
  Server
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { RealAIEngine, RealAIInsights } from '../utils/realAIEngine';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, ScatterChart, Scatter } from 'recharts';

interface RealAIDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
  className?: string;
}

export const RealAIDashboard: React.FC<RealAIDashboardProps> = ({
  jmeterAnalysis,
  className = ''
}) => {
  const [aiInsights, setAiInsights] = useState<RealAIInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'anomalies' | 'patterns' | 'predictions' | 'correlations' | 'recommendations'>('overview');
  const [processingStage, setProcessingStage] = useState<string>('');

  const aiEngine = new RealAIEngine();

  useEffect(() => {
    if (jmeterAnalysis) {
      performRealAIAnalysis();
    }
  }, [jmeterAnalysis]);

  const performRealAIAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      setProcessingStage('Extracting statistical features...');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setProcessingStage('Running isolation forest for anomaly detection...');
      await new Promise(resolve => setTimeout(resolve, 800));
      
      setProcessingStage('Performing K-means clustering for pattern recognition...');
      await new Promise(resolve => setTimeout(resolve, 600));
      
      setProcessingStage('Training regression models for predictions...');
      await new Promise(resolve => setTimeout(resolve, 700));
      
      setProcessingStage('Analyzing correlations and time series...');
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setProcessingStage('Generating AI recommendations...');
      const insights = await aiEngine.analyzeWithRealAI(jmeterAnalysis);
      setAiInsights(insights);
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Real AI analysis failed');
    } finally {
      setLoading(false);
      setProcessingStage('');
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'high': return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      case 'medium': return <Info className="h-5 w-5 text-yellow-500" />;
      default: return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-8 ${className}`}>
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="relative">
            <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
            <Brain className="h-6 w-6 text-blue-600 absolute top-3 left-3" />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Real AI Analysis in Progress</h3>
            <p className="text-gray-600 mb-4">{processingStage}</p>
            <div className="flex flex-wrap justify-center gap-2 text-sm text-gray-500">
              <span className="flex items-center gap-1"><Cpu className="h-4 w-4" /> Statistical Analysis</span>
              <span className="flex items-center gap-1"><Database className="h-4 w-4" /> ML Algorithms</span>
              <span className="flex items-center gap-1"><Network className="h-4 w-4" /> Pattern Recognition</span>
              <span className="flex items-center gap-1"><Server className="h-4 w-4" /> Predictive Modeling</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-red-200 p-8 ${className}`}>
        <div className="flex items-center justify-center space-x-3 text-red-600">
          <XCircle className="h-8 w-8" />
          <div>
            <h3 className="text-lg font-semibold">AI Analysis Failed</h3>
            <p className="text-sm text-red-500">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!aiInsights) {
    return (
      <div className={`bg-white rounded-xl shadow-lg border border-gray-200 p-8 ${className}`}>
        <div className="text-center text-gray-500">
          <Brain className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p>No AI insights available. Upload performance data to begin analysis.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', name: 'AI Overview', icon: <Brain className="w-5 h-5" /> },
    { id: 'anomalies', name: 'Anomaly Detection', icon: <AlertTriangle className="w-5 h-5" /> },
    { id: 'patterns', name: 'Pattern Recognition', icon: <Activity className="w-5 h-5" /> },
    { id: 'predictions', name: 'ML Predictions', icon: <TrendingUp className="w-5 h-5" /> },
    { id: 'correlations', name: 'Correlations', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'recommendations', name: 'AI Recommendations', icon: <Lightbulb className="w-5 h-5" /> }
  ];

  return (
    <div className={`bg-white rounded-xl shadow-lg border border-gray-200 ${className}`}>
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Real AI Performance Analysis</h2>
              <p className="text-gray-600">Machine Learning-Powered Insights with Actual Algorithms</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getConfidenceColor(aiInsights.confidence)}`}>
              {Math.round(aiInsights.confidence * 100)}% Confidence
            </div>
            <div className="text-sm text-gray-500">
              Model Accuracy: {Math.round(aiInsights.modelMetrics.accuracy * 100)}%
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Model Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-600 font-medium">Model Accuracy</p>
                    <p className="text-2xl font-bold text-blue-900">
                      {Math.round(aiInsights.modelMetrics.accuracy * 100)}%
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-blue-500" />
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-green-600 font-medium">Precision</p>
                    <p className="text-2xl font-bold text-green-900">
                      {Math.round(aiInsights.modelMetrics.precision * 100)}%
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-orange-600 font-medium">Recall</p>
                    <p className="text-2xl font-bold text-orange-900">
                      {Math.round(aiInsights.modelMetrics.recall * 100)}%
                    </p>
                  </div>
                  <Activity className="h-8 w-8 text-orange-500" />
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-600 font-medium">F1 Score</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {Math.round(aiInsights.modelMetrics.f1Score * 100)}%
                    </p>
                  </div>
                  <Sparkles className="h-8 w-8 text-purple-500" />
                </div>
              </div>
            </div>

            {/* Quick Insights Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
                  Anomalies Detected
                </h3>
                <div className="space-y-3">
                  {aiInsights.insights.anomalies.slice(0, 3).map((anomaly, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getSeverityIcon(anomaly.severity)}
                        <span className="text-sm text-gray-700">{anomaly.type}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {Math.round(anomaly.score * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Activity className="h-5 w-5 mr-2 text-blue-500" />
                  Patterns Identified
                </h3>
                <div className="space-y-3">
                  {aiInsights.insights.patterns.slice(0, 3).map((pattern, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                        <span className="text-sm text-gray-700">{pattern.type}</span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">
                        {Math.round(pattern.confidence * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'anomalies' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Isolation Forest Anomaly Detection</h3>
              <span className="text-sm text-gray-500">
                {aiInsights.insights.anomalies.length} anomalies detected
              </span>
            </div>
            
            <div className="grid gap-6">
              {aiInsights.insights.anomalies.map((anomaly, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      {getSeverityIcon(anomaly.severity)}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-900">{anomaly.type}</h4>
                        <p className="text-sm text-gray-600">{anomaly.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        anomaly.severity === 'critical' ? 'bg-red-100 text-red-800' :
                        anomaly.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                        anomaly.severity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {anomaly.severity}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        Score: {Math.round(anomaly.score * 100)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-sm font-semibold text-gray-700 mb-2">Affected Metrics</h5>
                      <div className="flex flex-wrap gap-2">
                        {anomaly.affectedMetrics.map((metric, i) => (
                          <span key={i} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-gray-700 mb-2">Timestamp</h5>
                      <p className="text-sm text-gray-600">
                        {new Date(anomaly.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'patterns' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">K-Means Pattern Recognition</h3>
              <span className="text-sm text-gray-500">
                {aiInsights.insights.patterns.length} patterns identified
              </span>
            </div>
            
            <div className="grid gap-6">
              {aiInsights.insights.patterns.map((pattern, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{pattern.type}</h4>
                      <p className="text-sm text-gray-600 mt-1">{pattern.description}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900">
                        {Math.round(pattern.confidence * 100)}% confidence
                      </span>
                      <p className="text-xs text-gray-500">
                        Frequency: {pattern.frequency}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <h5 className="text-sm font-semibold text-gray-700 mb-2">Characteristics</h5>
                      <ul className="space-y-1">
                        {pattern.characteristics.map((characteristic, i) => (
                          <li key={i} className="flex items-center text-sm text-gray-600">
                            <ArrowRight className="h-3 w-3 mr-2 text-gray-400" />
                            {characteristic}
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h5 className="text-sm font-semibold text-gray-700 mb-2">Recommendations</h5>
                      <ul className="space-y-1">
                        {pattern.recommendations.map((recommendation, i) => (
                          <li key={i} className="flex items-center text-sm text-gray-600">
                            <CheckCircle className="h-3 w-3 mr-2 text-green-500" />
                            {recommendation}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'predictions' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Machine Learning Predictions</h3>
              <span className="text-sm text-gray-500">Linear Regression & Time Series</span>
            </div>
            
            {/* Performance Predictions */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-800">Performance Forecasting</h4>
              <div className="grid gap-4">
                {aiInsights.insights.predictions.map((prediction, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-semibold text-gray-900">{prediction.scenario}</h5>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getConfidenceColor(prediction.confidence)}`}>
                        {Math.round(prediction.confidence * 100)}% confidence
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 rounded p-3">
                        <p className="text-xs text-blue-600 font-medium">Predicted Response Time</p>
                        <p className="text-lg font-bold text-blue-900">
                          {Math.round(prediction.predictedResponseTime)}ms
                        </p>
                      </div>
                      <div className="bg-green-50 rounded p-3">
                        <p className="text-xs text-green-600 font-medium">Timeframe</p>
                        <p className="text-sm font-semibold text-green-900">{prediction.timeframe}</p>
                      </div>
                      <div className="bg-purple-50 rounded p-3">
                        <p className="text-xs text-purple-600 font-medium">Key Factors</p>
                        <div className="space-y-1">
                          {prediction.factors.slice(0, 2).map((factor, i) => (
                            <p key={i} className="text-xs text-purple-900">{factor}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Time Series Forecast */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-800">Time Series Forecast</h4>
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-xs text-gray-600 font-medium">Trend</p>
                    <p className="text-sm font-semibold text-gray-900 capitalize">
                      {aiInsights.insights.timeSeriesAnalysis.trend}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-xs text-gray-600 font-medium">Seasonality</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {aiInsights.insights.timeSeriesAnalysis.seasonality ? 'Detected' : 'None'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded p-3">
                    <p className="text-xs text-gray-600 font-medium">Forecast Points</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {aiInsights.insights.timeSeriesAnalysis.forecast.length}
                    </p>
                  </div>
                </div>
                
                {aiInsights.insights.timeSeriesAnalysis.forecast.length > 0 && (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={aiInsights.insights.timeSeriesAnalysis.forecast.map(f => ({
                        time: new Date(f.timestamp).toLocaleTimeString(),
                        predicted: f.predictedValue,
                        lower: f.confidenceInterval.lower,
                        upper: f.confidenceInterval.upper
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="time" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="predicted" stroke="#8884d8" name="Predicted" />
                        <Line type="monotone" dataKey="lower" stroke="#82ca9d" strokeDasharray="5 5" name="Lower Bound" />
                        <Line type="monotone" dataKey="upper" stroke="#ffc658" strokeDasharray="5 5" name="Upper Bound" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'correlations' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Correlation Analysis</h3>
              <span className="text-sm text-gray-500">Pearson & Spearman Coefficients</span>
            </div>
            
            <div className="grid gap-6">
              {aiInsights.insights.correlations.correlations.map((correlation, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-semibold text-gray-900">
                      {correlation.metric1} ↔ {correlation.metric2}
                    </h5>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      correlation.significance === 'significant' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {correlation.significance}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded p-3">
                      <p className="text-xs text-blue-600 font-medium">Pearson Correlation</p>
                      <p className="text-lg font-bold text-blue-900">
                        {correlation.pearsonCorrelation.toFixed(3)}
                      </p>
                    </div>
                    <div className="bg-green-50 rounded p-3">
                      <p className="text-xs text-green-600 font-medium">Spearman Correlation</p>
                      <p className="text-lg font-bold text-green-900">
                        {correlation.spearmanCorrelation.toFixed(3)}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded p-3">
                      <p className="text-xs text-purple-600 font-medium">Strength</p>
                      <p className="text-sm font-semibold text-purple-900 capitalize">
                        {correlation.strength}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {aiInsights.insights.correlations.insights.length > 0 && (
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Key Insights</h4>
                <ul className="space-y-2">
                  {aiInsights.insights.correlations.insights.map((insight, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-600">
                      <Lightbulb className="h-4 w-4 mr-2 text-yellow-500" />
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">AI-Generated Recommendations</h3>
              <span className="text-sm text-gray-500">
                {aiInsights.recommendations.length} optimization opportunities
              </span>
            </div>
            
            <div className="grid gap-6">
              {aiInsights.recommendations.map((recommendation, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <span className={`w-3 h-3 rounded-full mr-3 ${getPriorityColor(recommendation.priority)}`}></span>
                        <h4 className="text-lg font-semibold text-gray-900">{recommendation.title}</h4>
                        <span className={`ml-3 px-2 py-1 rounded text-xs font-medium ${
                          recommendation.priority === 'critical' ? 'bg-red-100 text-red-800' :
                          recommendation.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                          recommendation.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {recommendation.priority}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4">{recommendation.description}</p>
                    </div>
                    <div className={`px-3 py-1 rounded text-sm font-medium ${getConfidenceColor(recommendation.confidence)}`}>
                      {Math.round(recommendation.confidence * 100)}%
                    </div>
                  </div>
                  
                  {/* Impact Metrics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 rounded p-3">
                      <p className="text-xs text-blue-600 font-medium">Response Time</p>
                      <p className="text-lg font-bold text-blue-900">
                        -{recommendation.estimatedImpact.responseTimeReduction}%
                      </p>
                    </div>
                    <div className="bg-green-50 rounded p-3">
                      <p className="text-xs text-green-600 font-medium">Throughput</p>
                      <p className="text-lg font-bold text-green-900">
                        +{recommendation.estimatedImpact.throughputIncrease}%
                      </p>
                    </div>
                    <div className="bg-red-50 rounded p-3">
                      <p className="text-xs text-red-600 font-medium">Error Rate</p>
                      <p className="text-lg font-bold text-red-900">
                        -{recommendation.estimatedImpact.errorRateReduction}%
                      </p>
                    </div>
                  </div>
                  
                  {/* Implementation Details */}
                  <div className="space-y-4">
                    <div className="flex items-center space-x-4 text-sm">
                      <span className="flex items-center text-gray-600">
                        <Clock className="h-4 w-4 mr-1" />
                        {recommendation.implementation.timeframe}
                      </span>
                      <span className="flex items-center text-gray-600">
                        <Settings className="h-4 w-4 mr-1" />
                        {recommendation.implementation.effort} effort
                      </span>
                    </div>
                    
                    <div>
                      <h5 className="font-semibold text-gray-700 mb-2">Implementation Steps:</h5>
                      <ol className="space-y-1">
                        {recommendation.implementation.steps.map((step, i) => (
                          <li key={i} className="flex items-start text-sm text-gray-600">
                            <span className="flex-shrink-0 w-5 h-5 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full flex items-center justify-center mr-3 mt-0.5">
                              {i + 1}
                            </span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                    
                    <div>
                      <h5 className="font-semibold text-gray-700 mb-2">Based on:</h5>
                      <div className="flex flex-wrap gap-2">
                        {recommendation.basedOn.map((source, i) => (
                          <span key={i} className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded">
                            {source.replace('_', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RealAIDashboard; 