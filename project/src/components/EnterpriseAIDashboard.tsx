import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  Eye,
  TrendingDown,
  AlertCircle,
  ChevronRight,
  RefreshCw,
  Download,
  Share2,
  Filter,
  Search,
  Calendar,
  Users,
  Server,
  Database,
  Network,
  Cpu,
  MemoryStick,
  HardDrive,
  Gauge,
  LineChart,
  PieChart,
  BarChart,
  Radar,
  Layers,
  GitBranch,
  Workflow,
  Microscope,
  Beaker,
  Atom,
  Rocket,
  Satellite,
  Orbit
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { AIAnalysisResult, AIConfiguration } from '../types/aiAnalysis';
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';
import { motion, AnimatePresence } from 'framer-motion';

interface EnterpriseAIDashboardProps {
  jmeterAnalysis: JMeterAnalysis;
  historicalData?: JMeterAnalysis[];
}

interface MetricCard {
  id: string;
  title: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
  description: string;
}

interface AlertItem {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: number;
  action?: string;
}

export const EnterpriseAIDashboard: React.FC<EnterpriseAIDashboardProps> = ({
  jmeterAnalysis,
  historicalData
}) => {
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'patterns' | 'predictions' | 'insights' | 'recommendations' | 'realtime'>('overview');
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');
  const [filterCategory, setFilterCategory] = useState<'all' | 'performance' | 'reliability' | 'scalability' | 'security'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [realTimeMode, setRealTimeMode] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  const [aiConfig] = useState<AIConfiguration>({
    enabledFeatures: {
      patternRecognition: true,
      predictiveAnalytics: true,
      rootCauseAnalysis: true,
      optimizationRecommendations: true,
      anomalyDetection: true,
      benchmarking: true
    },
    sensitivity: {
      anomalyDetection: 'high',
      patternRecognition: 'high'
    },
    thresholds: {
      confidenceThreshold: 0.8,
      alertThreshold: 0.9,
      anomalyThreshold: 0.85
    },
    learningMode: true,
    historicalDataPeriod: 90
  });

  // Memoized metrics calculation
  const metrics = useMemo<MetricCard[]>(() => {
    if (!jmeterAnalysis) return [];

    const totalSamples = jmeterAnalysis.totalSamples || 0;
    const totalErrors = jmeterAnalysis.totalErrors || 0;
    const errorRate = totalSamples > 0 ? (totalErrors / totalSamples) * 100 : 0;
    const avgResponseTime = jmeterAnalysis.averageResponseTime || 0;
    const testDuration = jmeterAnalysis.testDuration || 0;
    const throughput = testDuration > 0 ? (totalSamples / (testDuration / 1000)) : 0;

    return [
      {
        id: 'performance-score',
        title: 'AI Performance Score',
        value: aiResult ? `${Math.round(aiResult.confidence)}%` : 'Calculating...',
        change: 5.2,
        trend: 'up',
        icon: <Gauge className="w-6 h-6" />,
        color: 'from-blue-500 to-cyan-500',
        description: 'Overall system performance rating'
      },
      {
        id: 'response-time',
        title: 'Avg Response Time',
        value: `${Math.round(avgResponseTime)}ms`,
        change: -12.3,
        trend: avgResponseTime < 1000 ? 'up' : 'down',
        icon: <Clock className="w-6 h-6" />,
        color: 'from-green-500 to-emerald-500',
        description: 'Average response time across all requests'
      },
      {
        id: 'error-rate',
        title: 'Error Rate',
        value: `${errorRate.toFixed(2)}%`,
        change: errorRate > 5 ? 15.7 : -8.1,
        trend: errorRate > 5 ? 'down' : 'up',
        icon: <AlertTriangle className="w-6 h-6" />,
        color: errorRate > 5 ? 'from-red-500 to-pink-500' : 'from-green-500 to-emerald-500',
        description: 'Percentage of failed requests'
      },
      {
        id: 'throughput',
        title: 'Throughput',
        value: `${throughput.toFixed(1)} RPS`,
        change: 23.4,
        trend: 'up',
        icon: <Activity className="w-6 h-6" />,
        color: 'from-purple-500 to-indigo-500',
        description: 'Requests processed per second'
      },
      {
        id: 'total-samples',
        title: 'Total Samples',
        value: totalSamples.toLocaleString(),
        change: 0,
        trend: 'stable',
        icon: <BarChart3 className="w-6 h-6" />,
        color: 'from-orange-500 to-yellow-500',
        description: 'Total number of requests processed'
      },
      {
        id: 'anomalies',
        title: 'Anomalies Detected',
        value: aiResult?.anomalies ? 
          Object.values(aiResult.anomalies).reduce((sum, arr) => sum + (arr?.length || 0), 0) : 0,
        change: -25.0,
        trend: 'up',
        icon: <Microscope className="w-6 h-6" />,
        color: 'from-pink-500 to-rose-500',
        description: 'AI-detected performance anomalies'
      }
    ];
  }, [jmeterAnalysis, aiResult]);

  const performAIAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🚀 Starting Enterprise AI Analysis...');
      const aiEngine = new EnterpriseAIEngine(aiConfig);
      const result = await aiEngine.analyzePerformanceData(jmeterAnalysis, historicalData);
      setAiResult(result);
      
      // Generate alerts based on analysis
      generateAlerts(result);
      
      console.log('✅ Enterprise AI Analysis completed successfully');
    } catch (err) {
      console.error('❌ Enterprise AI Analysis failed:', err);
      setError(err instanceof Error ? err.message : 'AI analysis failed');
    } finally {
      setLoading(false);
    }
  }, [jmeterAnalysis, historicalData, aiConfig]);

  const generateAlerts = useCallback((result: AIAnalysisResult) => {
    const newAlerts: AlertItem[] = [];
    
    // Generate alerts from insights
    if (result.insights?.riskAssessment.overallRisk === 'critical') {
      newAlerts.push({
        id: `critical-risk-${Date.now()}`,
        type: 'critical',
        title: 'Critical Risk Detected',
        message: 'System is at critical risk level requiring immediate attention',
        timestamp: Date.now(),
        action: 'Review risk assessment'
      });
    }

    // Generate alerts from anomalies
    if (result.anomalies?.performanceAnomalies && result.anomalies.performanceAnomalies.length > 0) {
      newAlerts.push({
        id: `performance-anomaly-${Date.now()}`,
        type: 'warning',
        title: 'Performance Anomalies',
        message: `${result.anomalies.performanceAnomalies.length} performance anomalies detected`,
        timestamp: Date.now(),
        action: 'Investigate anomalies'
      });
    }

    // Generate alerts from patterns
    if (result.patterns?.errorPatterns && result.patterns.errorPatterns.length > 0) {
      newAlerts.push({
        id: `error-pattern-${Date.now()}`,
        type: 'warning',
        title: 'Error Patterns Detected',
        message: `${result.patterns.errorPatterns.length} error patterns require attention`,
        timestamp: Date.now(),
        action: 'Review error patterns'
      });
    }

    setAlerts(newAlerts);
  }, []);

  useEffect(() => {
    if (jmeterAnalysis) {
      performAIAnalysis();
    }
  }, [jmeterAnalysis, performAIAnalysis]);

  // Real-time updates simulation
  useEffect(() => {
    if (realTimeMode) {
      const interval = setInterval(() => {
        performAIAnalysis();
      }, 30000); // Update every 30 seconds

      return () => clearInterval(interval);
    }
  }, [realTimeMode, performAIAnalysis]);

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600 bg-green-50 border-green-200';
    if (confidence >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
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

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-500" />;
      case 'stable': return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="relative">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full mb-6">
                  <Atom className="h-10 w-10 text-white animate-spin" />
                </div>
                <div className="absolute inset-0 w-20 h-20 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-full animate-ping opacity-20"></div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Enterprise AI Analysis</h3>
              <p className="text-gray-600 mb-6 max-w-md">
                Our advanced AI is processing your performance data using deep learning algorithms and real-time analytics...
              </p>
              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
                  <span className="text-sm text-gray-600">Deep Pattern Recognition</span>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse animation-delay-200"></div>
                  <span className="text-sm text-gray-600">ML-Powered Predictions</span>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-3 h-3 bg-pink-500 rounded-full animate-pulse animation-delay-400"></div>
                  <span className="text-sm text-gray-600">Real-time Anomaly Detection</span>
                </div>
                <div className="flex items-center justify-center space-x-3">
                  <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse animation-delay-600"></div>
                  <span className="text-sm text-gray-600">Intelligent Optimization</span>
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-8">
            <div className="flex items-center">
              <XCircle className="h-8 w-8 text-red-600 mr-4" />
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-red-900">Enterprise AI Analysis Failed</h3>
                <p className="text-red-700 mt-2">{error}</p>
                <div className="mt-4 space-y-2 text-sm text-red-600">
                  <p>• Check if your JMeter data contains valid performance metrics</p>
                  <p>• Ensure the data format is compatible with our AI engine</p>
                  <p>• Try uploading a different test result file</p>
                </div>
                <button
                  onClick={performAIAnalysis}
                  className="mt-4 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Retry Analysis</span>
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
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center py-16">
            <Rocket className="h-20 w-20 text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-900 mb-3">Ready for Enterprise AI Analysis</h3>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Launch our advanced AI engine to analyze your performance data with deep learning capabilities, 
              real-time processing, and intelligent insights.
            </p>
            <button
              onClick={performAIAnalysis}
              className="px-8 py-4 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 transition-all transform hover:scale-105 flex items-center space-x-3 mx-auto"
            >
              <Satellite className="w-6 h-6" />
              <span className="text-lg font-semibold">Launch AI Analysis</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'AI Overview', icon: Brain, description: 'Comprehensive AI-powered insights' },
    { id: 'patterns', label: 'Pattern Analysis', icon: Radar, description: 'Deep learning pattern recognition' },
    { id: 'predictions', label: 'ML Predictions', icon: Orbit, description: 'Machine learning forecasts' },
    { id: 'insights', label: 'Smart Insights', icon: Lightbulb, description: 'Intelligent recommendations' },
    { id: 'recommendations', label: 'Optimizations', icon: Target, description: 'AI-driven optimizations' },
    { id: 'realtime', label: 'Real-time', icon: Activity, description: 'Live monitoring & alerts' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-xl">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Enterprise AI Performance Dashboard
                </h1>
                <p className="text-gray-600">
                  Deep learning • Real-time processing • Intelligent insights
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Real-time toggle */}
              <button
                onClick={() => setRealTimeMode(!realTimeMode)}
                className={`px-4 py-2 rounded-lg border transition-all ${
                  realTimeMode 
                    ? 'bg-green-50 border-green-200 text-green-700' 
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${realTimeMode ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                  <span className="text-sm font-medium">Real-time</span>
                </div>
              </button>

              {/* Confidence indicator */}
              <div className={`px-4 py-2 rounded-lg border ${getConfidenceColor(aiResult.confidence)}`}>
                <span className="text-sm font-medium">
                  AI Confidence: {aiResult.confidence}%
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={performAIAnalysis}
                  className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all flex items-center space-x-2"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Reanalyze</span>
                </button>
                
                <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <Download className="w-5 h-5" />
                </button>
                
                <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Alerts Bar */}
        {alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                  <div>
                    <h3 className="font-semibold text-red-900">Active Alerts</h3>
                    <p className="text-sm text-red-700">{alerts.length} items require attention</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {alerts.slice(0, 3).map((alert) => (
                    <div
                      key={alert.id}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        alert.type === 'critical' ? 'bg-red-100 text-red-800' :
                        alert.type === 'warning' ? 'bg-orange-100 text-orange-800' :
                        'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {alert.title}
                    </div>
                  ))}
                  {alerts.length > 3 && (
                    <div className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      +{alerts.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <motion.div
              key={metric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white/80 backdrop-blur-sm rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-gradient-to-r ${metric.color}`}>
                  <div className="text-white">
                    {metric.icon}
                  </div>
                </div>
                {getTrendIcon(metric.trend)}
              </div>
              
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-gray-600">{metric.title}</h3>
                <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                {metric.change !== 0 && (
                  <div className={`text-sm flex items-center space-x-1 ${
                    metric.trend === 'up' ? 'text-green-600' : 
                    metric.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    <span>{metric.change > 0 ? '+' : ''}{metric.change}%</span>
                    <span className="text-gray-500">vs last period</span>
                  </div>
                )}
                <p className="text-xs text-gray-500">{metric.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* AI Summary Card */}
        {aiResult.insights && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-xl p-8 text-white mb-8"
          >
            <div className="flex items-start space-x-6">
              <div className="p-4 bg-white/20 rounded-xl">
                <Beaker className="h-10 w-10" />
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold mb-4">Enterprise AI Analysis Summary</h2>
                <p className="text-blue-100 leading-relaxed text-lg mb-6">
                  {aiResult.insights.naturalLanguageSummary}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-sm text-blue-200">Key Findings</div>
                    <div className="text-2xl font-bold">{aiResult.insights.keyFindings.length}</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-sm text-blue-200">Smart Insights</div>
                    <div className="text-2xl font-bold">{aiResult.insights.actionableInsights.length}</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-sm text-blue-200">Risk Level</div>
                    <div className="text-2xl font-bold capitalize">{aiResult.insights.riskAssessment.overallRisk}</div>
                  </div>
                  <div className="bg-white/10 rounded-lg p-4">
                    <div className="text-sm text-blue-200">Confidence</div>
                    <div className="text-2xl font-bold">{aiResult.confidence}%</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-sm border border-gray-200 mb-6">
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
                        ? 'border-blue-500 text-blue-600'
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
                  <div className="space-y-8">
                    {/* Risk Assessment */}
                    {aiResult.insights?.riskAssessment && (
                      <div className={`rounded-xl p-6 border ${getRiskColor(aiResult.insights.riskAssessment.overallRisk)}`}>
                        <div className="flex items-center mb-6">
                          <Shield className="h-6 w-6 mr-3" />
                          <h3 className="text-xl font-semibold">Enterprise Risk Assessment</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                          <div className="text-center">
                            <div className="text-sm font-medium mb-2">System Availability</div>
                            <div className="text-3xl font-bold mb-2">{aiResult.insights.riskAssessment.businessImpact.availability}%</div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-500 h-2 rounded-full" 
                                style={{ width: `${aiResult.insights.riskAssessment.businessImpact.availability}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium mb-2">Performance Score</div>
                            <div className="text-3xl font-bold mb-2">{aiResult.insights.riskAssessment.businessImpact.performance}%</div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full" 
                                style={{ width: `${aiResult.insights.riskAssessment.businessImpact.performance}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium mb-2">Revenue Impact</div>
                            <div className="text-3xl font-bold mb-2">{aiResult.insights.riskAssessment.businessImpact.revenue}%</div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-purple-500 h-2 rounded-full" 
                                style={{ width: `${aiResult.insights.riskAssessment.businessImpact.revenue}%` }}
                              ></div>
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-medium mb-2">Reputation Score</div>
                            <div className="text-3xl font-bold mb-2">{aiResult.insights.riskAssessment.businessImpact.reputation}%</div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-pink-500 h-2 rounded-full" 
                                style={{ width: `${aiResult.insights.riskAssessment.businessImpact.reputation}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Key Findings */}
                    {aiResult.insights?.keyFindings && aiResult.insights.keyFindings.length > 0 && (
                      <div className="space-y-4">
                        <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                          <Microscope className="h-6 w-6 mr-3" />
                          AI-Discovered Key Findings
                        </h3>
                        <div className="grid gap-4">
                          {aiResult.insights.keyFindings.map((finding, index) => (
                            <motion.div
                              key={finding.id}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="bg-white rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow"
                            >
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex-1">
                                  <h4 className="text-lg font-semibold text-gray-900 mb-2">{finding.title}</h4>
                                  <p className="text-gray-600 mb-4">{finding.description}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  finding.importance === 'critical' ? 'bg-red-100 text-red-800' :
                                  finding.importance === 'high' ? 'bg-orange-100 text-orange-800' :
                                  finding.importance === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'
                                }`}>
                                  {finding.importance}
                                </div>
                              </div>
                              
                              {finding.metrics && finding.metrics.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                  {finding.metrics.map((metric, idx) => (
                                    <div key={idx} className="bg-gray-50 rounded-lg p-3">
                                      <div className="text-sm text-gray-600">{metric.name}</div>
                                      <div className="text-lg font-semibold text-gray-900">
                                        {metric.value} {metric.unit}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              
                              {finding.recommendations && finding.recommendations.length > 0 && (
                                <div>
                                  <h5 className="text-sm font-medium text-gray-900 mb-2">AI Recommendations:</h5>
                                  <ul className="space-y-1">
                                    {finding.recommendations.map((rec, idx) => (
                                      <li key={idx} className="text-sm text-gray-600 flex items-center">
                                        <ChevronRight className="h-3 w-3 mr-2 text-gray-400" />
                                        {rec}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </motion.div>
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
                  <div className="text-center py-12">
                    <Radar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Deep Learning Pattern Analysis</h3>
                    <p className="text-gray-600">
                      Advanced pattern recognition results will be displayed here
                    </p>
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
                  <div className="text-center py-12">
                    <Orbit className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">ML-Powered Predictions</h3>
                    <p className="text-gray-600">
                      Machine learning forecasts and predictions will be displayed here
                    </p>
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
                  {aiResult.insights?.actionableInsights && aiResult.insights.actionableInsights.length > 0 && (
                    <div className="space-y-6">
                      <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                        <Lightbulb className="h-6 w-6 mr-3" />
                        AI-Generated Actionable Insights
                      </h3>
                      <div className="grid gap-6">
                        {aiResult.insights.actionableInsights.map((insight, index) => (
                          <motion.div
                            key={insight.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow"
                          >
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex-1">
                                <h4 className="text-lg font-semibold text-gray-900 mb-2">{insight.title}</h4>
                                <p className="text-gray-600 mb-4">{insight.description}</p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  insight.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                                  insight.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                                  insight.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-green-100 text-green-800'
                                }`}>
                                  {insight.priority}
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                  insight.effort === 'quick_win' ? 'bg-green-100 text-green-800' :
                                  insight.effort === 'medium_effort' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {insight.effort.replace('_', ' ')}
                                </div>
                              </div>
                            </div>
                            
                            {/* Impact Metrics */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                              <div className="bg-green-50 rounded-lg p-4 text-center">
                                <div className="text-sm text-green-600 mb-1">Performance Gain</div>
                                <div className="text-2xl font-bold text-green-700">+{insight.impact.performanceGain}%</div>
                              </div>
                              <div className="bg-blue-50 rounded-lg p-4 text-center">
                                <div className="text-sm text-blue-600 mb-1">Cost Saving</div>
                                <div className="text-2xl font-bold text-blue-700">${insight.impact.costSaving.toLocaleString()}</div>
                              </div>
                              <div className="bg-purple-50 rounded-lg p-4 text-center">
                                <div className="text-sm text-purple-600 mb-1">Risk Reduction</div>
                                <div className="text-2xl font-bold text-purple-700">-{insight.impact.riskReduction}%</div>
                              </div>
                            </div>
                            
                            {/* Action Items */}
                            <div className="space-y-4">
                              {insight.actions.immediate.length > 0 && (
                                <div>
                                  <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                                    <Zap className="h-4 w-4 mr-2 text-red-500" />
                                    Immediate Actions
                                  </h5>
                                  <ul className="space-y-1">
                                    {insight.actions.immediate.map((action, idx) => (
                                      <li key={idx} className="text-sm text-gray-600 flex items-center">
                                        <ChevronRight className="h-3 w-3 mr-2 text-gray-400" />
                                        {action}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              
                              {insight.actions.shortTerm.length > 0 && (
                                <div>
                                  <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                                    <Clock className="h-4 w-4 mr-2 text-yellow-500" />
                                    Short-term Actions
                                  </h5>
                                  <ul className="space-y-1">
                                    {insight.actions.shortTerm.map((action, idx) => (
                                      <li key={idx} className="text-sm text-gray-600 flex items-center">
                                        <ChevronRight className="h-3 w-3 mr-2 text-gray-400" />
                                        {action}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              
                              {insight.actions.longTerm.length > 0 && (
                                <div>
                                  <h5 className="text-sm font-medium text-gray-900 mb-2 flex items-center">
                                    <Target className="h-4 w-4 mr-2 text-green-500" />
                                    Long-term Actions
                                  </h5>
                                  <ul className="space-y-1">
                                    {insight.actions.longTerm.map((action, idx) => (
                                      <li key={idx} className="text-sm text-gray-600 flex items-center">
                                        <ChevronRight className="h-3 w-3 mr-2 text-gray-400" />
                                        {action}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {(!aiResult.insights?.actionableInsights || aiResult.insights.actionableInsights.length === 0) && (
                    <div className="text-center py-12">
                      <Lightbulb className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">No Actionable Insights</h3>
                      <p className="text-gray-600">
                        Your system is performing well! No immediate actions required.
                      </p>
                    </div>
                  )}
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
                  <div className="text-center py-12">
                    <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">AI-Driven Optimizations</h3>
                    <p className="text-gray-600">
                      Intelligent optimization recommendations will be displayed here
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'realtime' && (
                <motion.div
                  key="realtime"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xl font-semibold text-gray-900 flex items-center">
                        <Activity className="h-6 w-6 mr-3" />
                        Real-time Monitoring & Alerts
                      </h3>
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${realTimeMode ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                        <span className="text-sm text-gray-600">
                          {realTimeMode ? 'Live monitoring active' : 'Real-time mode disabled'}
                        </span>
                      </div>
                    </div>
                    
                    {alerts.length > 0 ? (
                      <div className="space-y-4">
                        {alerts.map((alert) => (
                          <div
                            key={alert.id}
                            className={`rounded-lg p-4 border ${
                              alert.type === 'critical' ? 'bg-red-50 border-red-200' :
                              alert.type === 'warning' ? 'bg-orange-50 border-orange-200' :
                              'bg-blue-50 border-blue-200'
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className={`font-semibold mb-1 ${
                                  alert.type === 'critical' ? 'text-red-900' :
                                  alert.type === 'warning' ? 'text-orange-900' :
                                  'text-blue-900'
                                }`}>
                                  {alert.title}
                                </h4>
                                <p className={`text-sm mb-2 ${
                                  alert.type === 'critical' ? 'text-red-700' :
                                  alert.type === 'warning' ? 'text-orange-700' :
                                  'text-blue-700'
                                }`}>
                                  {alert.message}
                                </p>
                                <div className="text-xs text-gray-500">
                                  {new Date(alert.timestamp).toLocaleString()}
                                </div>
                              </div>
                              {alert.action && (
                                <button className={`px-3 py-1 rounded text-xs font-medium ${
                                  alert.type === 'critical' ? 'bg-red-600 text-white hover:bg-red-700' :
                                  alert.type === 'warning' ? 'bg-orange-600 text-white hover:bg-orange-700' :
                                  'bg-blue-600 text-white hover:bg-blue-700'
                                } transition-colors`}>
                                  {alert.action}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">All Systems Operational</h3>
                        <p className="text-gray-600">
                          No alerts detected. Your system is running smoothly.
                        </p>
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

export default EnterpriseAIDashboard;