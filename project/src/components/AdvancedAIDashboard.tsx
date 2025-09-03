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
  Sparkles
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { AIAnalysisResult, AIConfiguration } from '../types/aiAnalysis';
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';
import { motion, AnimatePresence } from 'framer-motion';
// import PDFExport from './PDFExport';

interface AdvancedAIDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
  historicalData?: JMeterAnalysis[];
}

export const AdvancedAIDashboard: React.FC<AdvancedAIDashboardProps> = ({
  jmeterAnalysis,
  historicalData
}) => {
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'predictions' | 'insights' | 'recommendations'>('overview');
  const [aiConfig, setAiConfig] = useState<AIConfiguration>({
    enabledFeatures: {
      patternRecognition: true,
      predictiveAnalytics: true,
      rootCauseAnalysis: true,
      optimizationRecommendations: true,
      anomalyDetection: true,
      benchmarking: false
    },
    sensitivity: {
      anomalyDetection: 'medium',
      patternRecognition: 'medium'
    },
    thresholds: {
      confidenceThreshold: 0.7,
      alertThreshold: 0.8,
      anomalyThreshold: 0.75
    },
    learningMode: true,
    historicalDataPeriod: 30
  });

  useEffect(() => {
    if (jmeterAnalysis) {
      performAIAnalysis();
    }
  }, [jmeterAnalysis]);

  const performAIAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const aiEngine = new EnterpriseAIEngine(aiConfig);
      const result = await aiEngine.analyzePerformanceData(jmeterAnalysis, historicalData);
      setAiResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 0.6) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full mb-4">
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">AI Analysis in Progress</h3>
              <p className="text-gray-600">
                Our advanced AI is analyzing your performance data and generating intelligent insights...
              </p>
              <div className="mt-4 space-y-2 text-sm text-gray-500">
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                  <span>Pattern Recognition</span>
                </div>
                {/* <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse animation-delay-200"></div>
                  <span>Predictive Analytics</span>
                </div> */}
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse animation-delay-400"></div>
                  <span>Root Cause Analysis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
              <XCircle className="h-6 w-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-900">AI Analysis Failed</h3>
                <p className="text-red-700 mt-1">{error}</p>
                <button
                  onClick={performAIAnalysis}
                  className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Retry Analysis
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!aiResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-12">
            <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No AI Analysis Available</h3>
            <p className="text-gray-600 mb-4">Click the button below to start AI analysis</p>
            <button
              onClick={performAIAnalysis}
              className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all"
            >
              Start AI Analysis
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'AI Overview', icon: Brain },
    { id: 'patterns', label: 'Pattern Analysis', icon: TrendingUp },
    { id: 'predictions', label: 'Predictions', icon: BarChart3 },
    { id: 'insights', label: 'Insights', icon: Lightbulb },
    { id: 'recommendations', label: 'Recommendations', icon: Target }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                🧠 Advanced AI Performance Analysis
              </h1>
              <p className="text-gray-600">
                Intelligent insights powered by machine learning algorithms
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className={`px-4 py-2 rounded-full border ${getConfidenceColor(Number(aiResult.confidence) / 100)}`}>
                <span className="text-sm font-medium">
                  Confidence: {parseFloat(aiResult.confidence).toFixed(4)}%
                </span>
              </div>
              {/* <PDFExport 
                reportData={{ jmeterAnalysis, aiInsights: aiResult.insights }}
                reportType="ai-dashboard"
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              /> */}
              <button
                onClick={performAIAnalysis}
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all"
              >
                <Sparkles className="h-4 w-4 mr-2 inline" />
                Reanalyze
              </button>
            </div>
          </div>
        </div>

        {/* AI Summary Card */}
        {aiResult.insights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white mb-8"
          >
            <div className="flex items-start">
              <Brain className="h-8 w-8 mr-4 mt-1" />
              <div className="flex-1">
                <h2 className="text-xl font-semibold mb-3">AI Analysis Summary</h2>
                <p className="text-indigo-100 leading-relaxed">
                  {aiResult.insights.naturalLanguageSummary}
                </p>
                <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white/10 rounded-lg p-3">
                    <div className="text-sm text-indigo-200">Key Findings</div>
                    <div className="text-xl font-bold">{aiResult.insights.keyFindings.length}</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-3">
                    <div className="text-sm text-indigo-200">Actionable Insights</div>
                    <div className="text-xl font-bold">{aiResult.insights.actionableInsights.length}</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-3">
                    <div className="text-sm text-indigo-200">Risk Level</div>
                    <div className="text-xl font-bold capitalize">{aiResult.insights.riskAssessment.overallRisk}</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                      activeTab === tab.id
                        ? 'border-indigo-500 text-indigo-600'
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

          {/* Tab Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Overview Content */}
                  <div className="space-y-6">
                    {/* Risk Assessment */}
                    {aiResult.insights?.riskAssessment && (
                      <div className={`rounded-xl p-6 border ${getRiskColor(aiResult.insights.riskAssessment.overallRisk)}`}>
                        <div className="flex items-center mb-4">
                          <Shield className="h-6 w-6 mr-3" />
                          <h3 className="text-lg font-semibold">Risk Assessment</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <div className="text-sm font-medium">Availability</div>
                            <div className="text-2xl font-bold">{aiResult.insights.riskAssessment.businessImpact.availability.toFixed(4)}%</div>
                          </div>
                          <div>
                            <div className="text-sm font-medium">Performance</div>
                            <div className="text-2xl font-bold">{aiResult.insights.riskAssessment.businessImpact.performance.toFixed(4)}%</div>
                          </div>
                          <div>
                            <div className="text-sm font-medium">Revenue Impact</div>
                            <div className="text-2xl font-bold">{aiResult.insights.riskAssessment.businessImpact.revenue.toFixed(4)}%</div>
                          </div>
                          <div>
                            <div className="text-sm font-medium">Reputation</div>
                            <div className="text-2xl font-bold">{aiResult.insights.riskAssessment.businessImpact.reputation.toFixed(4)}%</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Key Findings */}
                    {aiResult.insights?.keyFindings && aiResult.insights.keyFindings.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          <Info className="h-5 w-5 mr-2" />
                          Key Findings
                        </h3>
                        <div className="grid gap-4">
                          {aiResult.insights.keyFindings.map((finding, index) => (
                            <div key={finding.id} className="bg-white border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center mb-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      finding.importance === 'critical' ? 'bg-red-100 text-red-800' :
                                      finding.importance === 'high' ? 'bg-orange-100 text-orange-800' :
                                      finding.importance === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-green-100 text-green-800'
                                    }`}>
                                      {finding.importance}
                                    </span>
                                    <span className="ml-2 text-sm text-gray-500 capitalize">{finding.category}</span>
                                  </div>
                                  <h4 className="font-semibold text-gray-900 mb-1">{finding.title}</h4>
                                  <p className="text-gray-600 text-sm mb-3">{finding.description}</p>
                                  
                                  {/* Metrics */}
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
                                    {finding.metrics.map((metric, i) => (
                                      <div key={i} className="bg-gray-50 rounded p-2">
                                        <div className="text-xs text-gray-500">{metric.name}</div>
                                        <div className="font-semibold">{metric.value.toFixed(1)} {metric.unit}</div>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Implications */}
                                  <div className="mb-3">
                                    <div className="text-sm font-medium text-gray-700 mb-1">Implications:</div>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                      {finding.implications.map((implication, i) => (
                                        <li key={i} className="flex items-start">
                                          <span className="text-gray-400 mr-2">•</span>
                                          {implication}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {/* Recommendations */}
                                  <div>
                                    <div className="text-sm font-medium text-gray-700 mb-1">Recommendations:</div>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                      {finding.recommendations.map((recommendation, i) => (
                                        <li key={i} className="flex items-start">
                                          <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                          {recommendation}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'patterns' && (
                <motion.div
                  key="patterns"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Pattern Analysis Content */}
                  <div className="space-y-6">
                    {/* Traffic Patterns */}
                    {aiResult.patterns?.trafficPatterns && aiResult.patterns.trafficPatterns.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <Activity className="h-5 w-5 mr-2" />
                          Traffic Patterns
                        </h3>
                        <div className="grid gap-4">
                          {aiResult.patterns.trafficPatterns.map((pattern, index) => (
                            <div key={pattern.id} className="bg-white border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <div className="flex items-center mb-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(pattern.confidence)}`}>
                                      {Math.round(pattern.confidence * 100)}% confidence
                                    </span>
                                    <span className="ml-2 text-sm text-gray-500 capitalize">{pattern.type.replace('_', ' ')}</span>
                                  </div>
                                  <p className="text-gray-800 font-medium">{pattern.description}</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="bg-blue-50 rounded p-3">
                                  <div className="text-sm text-blue-600">Average RPS</div>
                                  <div className="text-xl font-bold text-blue-700">{pattern.metrics.averageRPS.toFixed(1)}</div>
                                </div>
                                <div className="bg-green-50 rounded p-3">
                                  <div className="text-sm text-green-600">Peak RPS</div>
                                  <div className="text-xl font-bold text-green-700">{pattern.metrics.peakRPS.toFixed(1)}</div>
                                </div>
                                <div className="bg-orange-50 rounded p-3">
                                  <div className="text-sm text-orange-600">Variability</div>
                                  <div className="text-xl font-bold text-orange-700">{(pattern.metrics.variability * 100).toFixed(1)}%</div>
                                </div>
                              </div>

                              <div className="grid md:grid-cols-2 gap-4">
                                <div>
                                  <div className="text-sm font-medium text-gray-700 mb-2">Implications:</div>
                                  <ul className="text-sm text-gray-600 space-y-1">
                                    {pattern.implications.map((implication, i) => (
                                      <li key={i} className="flex items-start">
                                        <span className="text-gray-400 mr-2">•</span>
                                        {implication}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-700 mb-2">Recommendations:</div>
                                  <ul className="text-sm text-gray-600 space-y-1">
                                    {pattern.recommendations.map((recommendation, i) => (
                                      <li key={i} className="flex items-start">
                                        <ArrowRight className="h-4 w-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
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

                    {/* Performance Patterns */}
                    {aiResult.patterns?.performancePatterns && aiResult.patterns.performancePatterns.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <TrendingUp className="h-5 w-5 mr-2" />
                          Performance Patterns
                        </h3>
                        <div className="grid gap-4">
                          {aiResult.patterns.performancePatterns.map((pattern, index) => (
                            <div key={pattern.id} className="bg-white border border-gray-200 rounded-lg p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <div className="flex items-center mb-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(pattern.confidence)}`}>
                                      {Math.round(pattern.confidence * 100)}% confidence
                                    </span>
                                    <span className="ml-2 text-sm text-gray-500 capitalize">{pattern.type.replace('_', ' ')}</span>
                                  </div>
                                  <p className="text-gray-800 font-medium">{pattern.description}</p>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="bg-purple-50 rounded p-3">
                                  <div className="text-sm text-purple-600">Response Time Change</div>
                                  <div className="text-xl font-bold text-purple-700">{pattern.metrics.responseTimeChange.toFixed(1)}%</div>
                                </div>
                                <div className="bg-blue-50 rounded p-3">
                                  <div className="text-sm text-blue-600">Throughput Change</div>
                                  <div className="text-xl font-bold text-blue-700">{pattern.metrics.throughputChange.toFixed(1)}%</div>
                                </div>
                                <div className="bg-red-50 rounded p-3">
                                  <div className="text-sm text-red-600">Error Rate Change</div>
                                  <div className="text-xl font-bold text-red-700">{pattern.metrics.errorRateChange.toFixed(1)}%</div>
                                </div>
                              </div>

                              {pattern.affectedEndpoints.length > 0 && (
                                <div className="mb-4">
                                  <div className="text-sm font-medium text-gray-700 mb-2">Affected Endpoints:</div>
                                  <div className="flex flex-wrap gap-2">
                                    {pattern.affectedEndpoints.slice(0, 5).map((endpoint, i) => (
                                      <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                        {endpoint}
                                      </span>
                                    ))}
                                    {pattern.affectedEndpoints.length > 5 && (
                                      <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs rounded">
                                        +{pattern.affectedEndpoints.length - 5} more
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                              <div>
                                <div className="text-sm font-medium text-gray-700 mb-2">Recommendations:</div>
                                <ul className="text-sm text-gray-600 space-y-1">
                                  {pattern.recommendations.map((recommendation, i) => (
                                    <li key={i} className="flex items-start">
                                      <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                      {recommendation}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'predictions' && (
                <motion.div
                  key="predictions"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Predictions Content */}
                  <div className="space-y-6">
                    {aiResult.predictions?.performanceForecasting && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <BarChart3 className="h-5 w-5 mr-2" />
                          Performance Forecasting
                        </h3>
                        <div className="grid gap-4">
                          {aiResult.predictions.performanceForecasting.map((forecast, index) => (
                            <div key={forecast.id} className="bg-white border border-gray-200 rounded-lg p-4">
                              <div className="flex items-center justify-between mb-4">
                                <div>
                                  <h4 className="font-semibold text-gray-900 capitalize">
                                    {forecast.metric.replace('_', ' ')} Forecast
                                  </h4>
                                  <p className="text-sm text-gray-600">
                                    {forecast.timeHorizon} prediction horizon
                                  </p>
                                </div>
                                {(() => {
                                  const bp = forecast.alerts.breachProbability || 0;
                                  const sev: 'low' | 'medium' | 'high' = bp >= 0.7 ? 'high' : bp >= 0.3 ? 'medium' : 'low';
                                  const cls = sev === 'high' ? 'bg-red-100 text-red-800' : sev === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800';
                                  return (
                                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${cls}`}>
                                      {sev} risk
                                    </div>
                                  );
                                })()}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div className="bg-blue-50 rounded p-3">
                                  <div className="text-sm text-blue-600">Trend Direction</div>
                                  <div className="text-lg font-bold text-blue-700 capitalize flex items-center">
                                    {forecast.trends.direction}
                                    {forecast.trends.direction === 'increasing' && <TrendingUp className="h-4 w-4 ml-1" />}
                                    {forecast.trends.direction === 'decreasing' && <TrendingUp className="h-4 w-4 ml-1 transform rotate-180" />}
                                  </div>
                                </div>
                                <div className="bg-purple-50 rounded p-3">
                                  <div className="text-sm text-purple-600">Change Magnitude</div>
                                  <div className="text-lg font-bold text-purple-700">{forecast.trends.magnitude.toFixed(2)}</div>
                                </div>
                                <div className="bg-orange-50 rounded p-3">
                                  <div className="text-sm text-orange-600">Breach Probability</div>
                                  <div className="text-lg font-bold text-orange-700">{(forecast.alerts.breachProbability * 100).toFixed(1)}%</div>
                                </div>
                              </div>

                              <div>
                                <div className="text-sm font-medium text-gray-700 mb-2">AI Recommendations:</div>
                                <ul className="text-sm text-gray-600 space-y-1">
                                  {forecast.recommendations.map((recommendation, i) => (
                                    <li key={i} className="flex items-start">
                                      <Lightbulb className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                                      {recommendation}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'insights' && (
                <motion.div
                  key="insights"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Actionable Insights */}
                  <div className="space-y-6">
                    {aiResult.insights?.actionableInsights && aiResult.insights.actionableInsights.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <Lightbulb className="h-5 w-5 mr-2" />
                          Actionable Insights
                        </h3>
                        <div className="grid gap-4">
                          {aiResult.insights.actionableInsights.map((insight, index) => (
                            <div key={insight.id} className="bg-white border border-gray-200 rounded-lg p-6">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                  <div className="flex items-center mb-2">
                                    <div className={`w-3 h-3 rounded-full mr-2 ${getPriorityColor(insight.priority)}`}></div>
                                    <span className="text-sm font-medium text-gray-600 capitalize">{insight.priority} Priority</span>
                                    <span className="ml-4 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded capitalize">
                                      {insight.effort.replace('_', ' ')}
                                    </span>
                                  </div>
                                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{insight.title}</h4>
                                  <p className="text-gray-600 mb-4">{insight.description}</p>
                                </div>
                              </div>

                              {/* Impact Metrics */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                <div className="bg-green-50 rounded p-3 text-center">
                                  <div className="text-sm text-green-600">Performance Gain</div>
                                  <div className="text-xl font-bold text-green-700">{insight.impact.performanceGain}%</div>
                                </div>
                                <div className="bg-blue-50 rounded p-3 text-center">
                                  <div className="text-sm text-blue-600">Cost Saving</div>
                                  <div className="text-xl font-bold text-blue-700">{insight.impact.costSaving}%</div>
                                </div>
                                <div className="bg-purple-50 rounded p-3 text-center">
                                  <div className="text-sm text-purple-600">Risk Reduction</div>
                                  <div className="text-xl font-bold text-purple-700">{insight.impact.riskReduction}%</div>
                                </div>
                              </div>

                              {/* Action Items */}
                              <div className="space-y-4">
                                {insight.actions.immediate.length > 0 && (
                                  <div>
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                      <Clock className="h-4 w-4 mr-1 text-red-500" />
                                      Immediate Actions
                                    </h5>
                                    <ul className="space-y-1">
                                      {insight.actions.immediate.map((action, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600">
                                          <CheckCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                                          {action}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {insight.actions.shortTerm.length > 0 && (
                                  <div>
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                      <Clock className="h-4 w-4 mr-1 text-yellow-500" />
                                      Short-term Actions
                                    </h5>
                                    <ul className="space-y-1">
                                      {insight.actions.shortTerm.map((action, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600">
                                          <CheckCircle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                                          {action}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {insight.actions.longTerm.length > 0 && (
                                  <div>
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                                      <Clock className="h-4 w-4 mr-1 text-green-500" />
                                      Long-term Actions
                                    </h5>
                                    <ul className="space-y-1">
                                      {insight.actions.longTerm.map((action, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600">
                                          <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                          {action}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>

                              {/* Success Criteria */}
                              {insight.successCriteria.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Success Criteria:</h5>
                                  <ul className="space-y-1">
                                    {insight.successCriteria.map((criteria, i) => (
                                      <li key={i} className="flex items-start text-sm text-gray-600">
                                        <Target className="h-4 w-4 text-indigo-500 mr-2 mt-0.5 flex-shrink-0" />
                                        {criteria}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'recommendations' && (
                <motion.div
                  key="recommendations"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* Optimization Recommendations */}
                  <div className="space-y-6">
                    {aiResult.optimizations?.performanceOptimizations && aiResult.optimizations.performanceOptimizations.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          <Zap className="h-5 w-5 mr-2" />
                          Performance Optimizations
                        </h3>
                        <div className="grid gap-6">
                          {aiResult.optimizations.performanceOptimizations.map((optimization, index) => (
                            <div key={optimization.id} className="bg-white border border-gray-200 rounded-lg p-6">
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                  <div className="flex items-center mb-2">
                                    <span className="px-2 py-1 bg-indigo-100 text-indigo-800 text-xs font-medium rounded capitalize">
                                      {optimization.category}
                                    </span>
                                    <span className={`ml-2 px-2 py-1 text-xs font-medium rounded ${
                                      optimization.impact.riskLevel === 'low' ? 'bg-green-100 text-green-800' :
                                      optimization.impact.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                    }`}>
                                      {optimization.impact.riskLevel} risk
                                    </span>
                                    <span className={`ml-2 px-2 py-1 text-xs font-medium rounded ${
                                      optimization.impact.implementationEffort === 'low' ? 'bg-green-100 text-green-800' :
                                      optimization.impact.implementationEffort === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                      'bg-red-100 text-red-800'
                                    }`}>
                                      {optimization.impact.implementationEffort} effort
                                    </span>
                                  </div>
                                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{optimization.recommendation}</h4>
                                </div>
                              </div>

                              {/* Impact Metrics */}
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div className="bg-blue-50 rounded p-3 text-center">
                                  <div className="text-xs text-blue-600">Response Time</div>
                                  <div className="text-lg font-bold text-blue-700">-{optimization.impact.responseTimeImprovement}%</div>
                                </div>
                                <div className="bg-green-50 rounded p-3 text-center">
                                  <div className="text-xs text-green-600">Throughput</div>
                                  <div className="text-lg font-bold text-green-700">+{optimization.impact.throughputImprovement}%</div>
                                </div>
                                <div className="bg-purple-50 rounded p-3 text-center">
                                  <div className="text-xs text-purple-600">Cost Saving</div>
                                  <div className="text-lg font-bold text-purple-700">{optimization.impact.costSaving}%</div>
                                </div>
                                <div className="bg-orange-50 rounded p-3 text-center">
                                  <div className="text-xs text-orange-600">Timeline</div>
                                  <div className="text-lg font-bold text-orange-700">{optimization.implementation.estimatedTime}h</div>
                                </div>
                              </div>

                              {/* Implementation Steps */}
                              <div className="space-y-4">
                                <div>
                                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Implementation Steps:</h5>
                                  <ol className="space-y-2">
                                    {optimization.implementation.steps.map((step, i) => (
                                      <li key={i} className="flex items-start text-sm text-gray-600">
                                        <span className="flex-shrink-0 w-5 h-5 bg-indigo-100 text-indigo-800 text-xs font-bold rounded-full flex items-center justify-center mr-3 mt-0.5">
                                          {i + 1}
                                        </span>
                                        {step}
                                      </li>
                                    ))}
                                  </ol>
                                </div>

                                {/* Prerequisites */}
                                {optimization.implementation.prerequisites.length > 0 && (
                                  <div>
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Prerequisites:</h5>
                                    <ul className="space-y-1">
                                      {optimization.implementation.prerequisites.map((prereq, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600">
                                          <AlertTriangle className="h-4 w-4 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
                                          {prereq}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {/* Success Metrics */}
                                <div>
                                  <h5 className="text-sm font-semibold text-gray-700 mb-2">Success Metrics:</h5>
                                  <ul className="space-y-1">
                                    {optimization.successMetrics.map((metric, i) => (
                                      <li key={i} className="flex items-start text-sm text-gray-600">
                                        <Target className="h-4 w-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                        {metric}
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                {/* Alternatives */}
                                {optimization.alternatives.length > 0 && (
                                  <div className="pt-4 border-t border-gray-200">
                                    <h5 className="text-sm font-semibold text-gray-700 mb-2">Alternative Approaches:</h5>
                                    <ul className="space-y-1">
                                      {optimization.alternatives.map((alternative, i) => (
                                        <li key={i} className="flex items-start text-sm text-gray-600">
                                          <ArrowRight className="h-4 w-4 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                                          {alternative}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};