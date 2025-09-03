import React, { useState, useEffect, useMemo } from 'react';
import {
  Brain,
  TrendingUp,
  TrendingDown, 
  Activity, 
  BarChart3, 
  LineChart, 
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
  Eye,
  Settings,
  Download,
  RefreshCw,
  Loader2,
  Star,
  Shield,
  Sparkles
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { getModernAIService, AIAnalysisResult } from '../services/modernAIService';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

interface ModernAIInsightsDashboardProps {
  data: JMeterAnalysis;
}

export const ModernAIInsightsDashboard: React.FC<ModernAIInsightsDashboardProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize Modern AI Service
  const aiService = useMemo(() => getModernAIService({
    enablePatternRecognition: true,
    enableAnomalyDetection: true,
    enablePredictiveAnalytics: true,
    enableRootCauseAnalysis: true,
    anomalySensitivity: 'medium',
    predictionHorizon: 24
  }), []);

  // Run AI analysis when data changes
  useEffect(() => {
    const runAIAnalysis = async () => {
      if (!data || !data.results || data.results.length === 0) {
        setError('No real JMeter data available for AI analysis');
        return;
      }

      setIsAnalyzing(true);
      setError(null);

      try {
        console.log('🧠 Running Modern AI Analysis on real data...');
        const result = await aiService.analyzePerformanceData(data);
        setAiAnalysis(result);
        console.log('✅ AI Analysis completed successfully');
      } catch (err) {
        console.error('❌ AI Analysis failed:', err);
        setError(err instanceof Error ? err.message : 'AI analysis failed');
      } finally {
        setIsAnalyzing(false);
      }
    };

    runAIAnalysis();
  }, [data, aiService]);

  const tabs = [
    { id: 'overview', label: 'AI Overview', icon: Brain },
    { id: 'performance', label: 'Performance Analysis', icon: BarChart3 },
    { id: 'anomalies', label: 'Anomaly Detection', icon: AlertTriangle },
    { id: 'patterns', label: 'Pattern Recognition', icon: TrendingUp },
    { id: 'predictions', label: 'Predictions', icon: Zap },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
  ];

  // Show loading state
  if (isAnalyzing) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">Modern AI Insights Dashboard</h1>
              <p className="text-blue-100">Advanced AI-powered performance analysis with real data</p>
            </div>
            <div className="flex items-center space-x-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm">Analyzing...</span>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-12 text-center shadow-sm border border-gray-200">
          <div className="animate-pulse">
            <Brain className="h-16 w-16 mx-auto mb-4 text-blue-600" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Modern AI Analysis in Progress</h3>
            <p className="text-gray-600 mb-4">Processing {data?.results?.length || 0} real data points with advanced ML algorithms...</p>
            <div className="w-64 h-2 bg-gray-200 rounded-full mx-auto">
              <div className="h-2 bg-blue-600 rounded-full animate-pulse" style={{width: '60%'}}></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-2">Modern AI Insights Dashboard</h1>
              <p className="text-red-100">Error in AI analysis</p>
            </div>
            <AlertTriangle className="h-8 w-8" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-8 text-center shadow-sm border border-red-200">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-red-600" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Analysis Failed</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry Analysis
          </button>
        </div>
      </div>
    );
  }

  // Show results
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Modern AI Insights Dashboard</h1>
            <p className="text-blue-100">Advanced AI-powered performance analysis with real data</p>
            {aiAnalysis && (
              <div className="mt-2 flex items-center space-x-4 text-sm text-blue-100">
                <span>✅ Analysis completed in {aiAnalysis.processingTime}ms</span>
                <span>🎯 Confidence: {(aiAnalysis.confidence * 100).toFixed(1)}%</span>
                <span>📊 Data source: {aiAnalysis.dataSource}</span>
                <span>⭐ Grade: {aiAnalysis.insights.performanceGrade}</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => window.location.reload()}
              className="flex items-center px-4 py-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh Analysis
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'overview' && <OverviewTab aiAnalysis={aiAnalysis} />}
          {activeTab === 'performance' && <PerformanceTab aiAnalysis={aiAnalysis} />}
          {activeTab === 'anomalies' && <AnomaliesTab aiAnalysis={aiAnalysis} />}
          {activeTab === 'patterns' && <PatternsTab aiAnalysis={aiAnalysis} />}
          {activeTab === 'predictions' && <PredictionsTab aiAnalysis={aiAnalysis} />}
          {activeTab === 'recommendations' && <RecommendationsTab aiAnalysis={aiAnalysis} />}
        </div>
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ aiAnalysis: AIAnalysisResult | null }> = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const { insights } = aiAnalysis;

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard
          title="Performance Grade"
          value={insights.performanceGrade}
          icon={Star}
          color={getGradeColor(insights.performanceGrade)}
          subtitle="Overall system performance"
        />
        <MetricCard
          title="Risk Level"
          value={insights.riskLevel}
          icon={Shield}
          color={getRiskColor(insights.riskLevel)}
          subtitle="System stability risk"
        />
        <MetricCard
          title="Avg Response Time"
          value={`${insights.keyMetrics.averageResponseTime.toFixed(0)}ms`}
          icon={Clock}
          color={insights.keyMetrics.averageResponseTime > 1000 ? 'red' : 'green'}
          subtitle={`P95: ${insights.keyMetrics.p95ResponseTime.toFixed(0)}ms`}
        />
        <MetricCard
          title="Error Rate"
          value={`${insights.keyMetrics.errorRate.toFixed(2)}%`}
          icon={AlertTriangle}
          color={insights.keyMetrics.errorRate > 5 ? 'red' : 'green'}
          subtitle={`${insights.keyMetrics.totalAnomalies} anomalies detected`}
        />
      </div>

      {/* AI Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
        <div className="flex items-start space-x-4">
          <Brain className="h-8 w-8 text-blue-600 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Analysis Summary</h3>
            <p className="text-gray-700 mb-4">{insights.summary}</p>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Key Findings</h4>
                <ul className="space-y-1">
                  <li className="text-sm text-gray-600">• {insights.keyMetrics.trendsDetected} performance trends detected</li>
                  <li className="text-sm text-gray-600">• {insights.keyMetrics.seasonalityDetected} seasonal patterns found</li>
                  <li className="text-sm text-gray-600">• {insights.keyMetrics.totalAnomalies} anomalies identified</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
                <ul className="space-y-1">
                  {insights.nextSteps.slice(0, 3).map((step, index) => (
                    <li key={index} className="text-sm text-gray-600">• {step}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Root Causes Preview */}
      {aiAnalysis.rootCauses.length > 0 && (
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="h-5 w-5 text-orange-600 mr-2" />
            Top Root Causes
          </h3>
          <div className="space-y-3">
            {aiAnalysis.rootCauses.slice(0, 3).map((cause, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{cause.cause}</p>
                  <p className="text-sm text-gray-600">{cause.category}</p>
                </div>
                <div className="text-right">
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(cause.impact)}`}>
                    {cause.impact} impact
                  </div>
                  <p className="text-sm text-gray-500 mt-1">{(cause.probability * 100).toFixed(0)}% probability</p>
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
const PerformanceTab: React.FC<{ aiAnalysis: AIAnalysisResult | null }> = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const { insights } = aiAnalysis;

  // Prepare chart data
  const performanceData = [
    { name: 'Average', value: insights.keyMetrics.averageResponseTime, color: '#3B82F6' },
    { name: 'Median', value: insights.keyMetrics.medianResponseTime, color: '#10B981' },
    { name: 'P95', value: insights.keyMetrics.p95ResponseTime, color: '#F59E0B' },
    { name: 'P99', value: insights.keyMetrics.p99ResponseTime, color: '#EF4444' },
  ];

  return (
    <div className="space-y-6">
      {/* Performance Metrics Chart */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Distribution</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => [`${value}ms`, 'Response Time']} />
              <Bar dataKey="value" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Analysis */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Grade</h3>
          <div className="text-center">
            <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full text-3xl font-bold ${getGradeColor(insights.performanceGrade)}`}>
              {insights.performanceGrade}
            </div>
            <p className="mt-2 text-gray-600">Overall Performance Grade</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Assessment</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Risk Level</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(insights.riskLevel)}`}>
                {insights.riskLevel}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Error Rate</span>
              <span className="font-medium">{insights.keyMetrics.errorRate.toFixed(2)}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Anomalies</span>
              <span className="font-medium">{insights.keyMetrics.totalAnomalies}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Anomalies Tab Component
const AnomaliesTab: React.FC<{ aiAnalysis: AIAnalysisResult | null }> = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const anomalies = aiAnalysis.patterns.anomalies;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Anomalies</h3>
        
        {anomalies.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-600" />
            <p className="text-gray-600">No anomalies detected in your data</p>
          </div>
        ) : (
          <div className="space-y-4">
            {anomalies.map((anomaly, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">Anomaly #{index + 1}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(anomaly.severity)}`}>
                    {anomaly.severity}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{anomaly.description}</p>
                <div className="text-sm text-gray-500">
                  <span>Value: {anomaly.value}ms</span>
                  <span className="ml-4">Time: {new Date(anomaly.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Patterns Tab Component
const PatternsTab: React.FC<{ aiAnalysis: AIAnalysisResult | null }> = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const { patterns } = aiAnalysis;

  return (
    <div className="space-y-6">
      {/* Trends */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
          Performance Trends
        </h3>
        
        {patterns.trends.length === 0 ? (
          <p className="text-gray-600">No significant trends detected</p>
        ) : (
          <div className="space-y-3">
            {patterns.trends.map((trend, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">{trend.type} trend</span>
                  <span className="text-sm text-gray-500">{(trend.confidence * 100).toFixed(1)}% confidence</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{trend.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seasonality */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Activity className="h-5 w-5 text-green-600 mr-2" />
          Seasonal Patterns
        </h3>
        
        {patterns.seasonality.length === 0 ? (
          <p className="text-gray-600">No seasonal patterns detected</p>
        ) : (
          <div className="space-y-3">
            {patterns.seasonality.map((season, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900">Period: {season.period}</span>
                  <span className="text-sm text-gray-500">{(season.strength * 100).toFixed(1)}% strength</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{season.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Predictions Tab Component
const PredictionsTab: React.FC<{ aiAnalysis: AIAnalysisResult | null }> = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const predictions = aiAnalysis.predictions;

  // Prepare chart data
  const chartData = predictions.map((pred, index) => ({
    time: `+${index + 1}h`,
    value: pred.value,
    confidence: pred.confidence * 100
  }));

  return (
    <div className="space-y-6">
      {/* Predictions Chart */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Predictions</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip formatter={(value, name) => [
                name === 'value' ? `${value}ms` : `${value}%`,
                name === 'value' ? 'Predicted Response Time' : 'Confidence'
              ]} />
              <Area type="monotone" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
              <Line type="monotone" dataKey="confidence" stroke="#10B981" strokeDasharray="5 5" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Predictions List */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Predictions</h3>
        <div className="space-y-3">
          {predictions.slice(0, 6).map((prediction, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <span className="font-medium text-gray-900">+{index + 1} hour</span>
                <p className="text-sm text-gray-600">
                  {new Date(prediction.timestamp).toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <span className="font-medium text-gray-900">{prediction.value.toFixed(0)}ms</span>
                <p className="text-sm text-gray-500">{(prediction.confidence * 100).toFixed(1)}% confidence</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Recommendations Tab Component
const RecommendationsTab: React.FC<{ aiAnalysis: AIAnalysisResult | null }> = ({ aiAnalysis }) => {
  if (!aiAnalysis) return null;

  const recommendations = aiAnalysis.recommendations;

  return (
    <div className="space-y-6">
      {recommendations.map((rec, index) => (
        <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{rec.title}</h3>
              <p className="text-gray-600 mt-1">{rec.description}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(rec.priority)}`}>
              {rec.priority} Priority
            </span>
          </div>
          
          <div className="mb-4">
            <h4 className="font-medium text-gray-900 mb-2">Recommended Actions:</h4>
            <ul className="space-y-1">
              {rec.actions.map((action, actionIndex) => (
                <li key={actionIndex} className="text-sm text-gray-600 flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  {action}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Expected Impact:</strong> {rec.expectedImpact}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

// Helper Components
const MetricCard: React.FC<{
  title: string;
  value: string;
  icon: React.ComponentType<any>;
  color: string;
  subtitle?: string;
}> = ({ title, value, icon: Icon, color, subtitle }) => {
  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className={`text-2xl font-bold ${getTextColor(color)}`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <Icon className={`h-8 w-8 ${getTextColor(color)}`} />
      </div>
    </div>
  );
};

// Helper functions
const getGradeColor = (grade: string) => {
  switch (grade) {
    case 'A': return 'text-green-600 bg-green-100';
    case 'B': return 'text-blue-600 bg-blue-100';
    case 'C': return 'text-yellow-600 bg-yellow-100';
    case 'D': return 'text-orange-600 bg-orange-100';
    case 'F': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getRiskColor = (risk: string) => {
  switch (risk.toLowerCase()) {
    case 'low': return 'text-green-600 bg-green-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getImpactColor = (impact: string) => {
  switch (impact.toLowerCase()) {
    case 'low': return 'text-green-600 bg-green-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getSeverityColor = (severity: string) => {
  switch (severity.toLowerCase()) {
    case 'low': return 'text-blue-600 bg-blue-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'low': return 'text-green-600 bg-green-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const getTextColor = (color: string) => {
  switch (color) {
    case 'red': return 'text-red-600';
    case 'green': return 'text-green-600';
    case 'blue': return 'text-blue-600';
    case 'yellow': return 'text-yellow-600';
    case 'purple': return 'text-purple-600';
    default: return 'text-gray-600';
  }
};

export default ModernAIInsightsDashboard;