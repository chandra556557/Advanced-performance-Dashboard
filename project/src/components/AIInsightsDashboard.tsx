import React, { useState, useEffect, useMemo, useCallback, memo, Suspense, lazy } from 'react';
import {
  Brain,
  TrendingUp,
  Activity, 
  BarChart3, 
  Target,
  Lightbulb,
  AlertTriangle,
  CheckCircle,
  Clock,
  Network,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { getFastAIService } from '../services/fastAIService';
import { AIAnalysisResult } from '../services/modernAIService';

// Lazy load heavy components
const PerformanceTab = lazy(() => import('./tabs/PerformanceTab'));
const AnomaliesTab = lazy(() => import('./tabs/AnomaliesTab'));
const PredictionsTab = lazy(() => import('./tabs/PredictionsTab'));
const RecommendationsTab = lazy(() => import('./tabs/RecommendationsTab'));

interface AIInsightsDashboardProps {
  data: JMeterAnalysis;
}

// Loading spinner for lazy-loaded tabs
const TabLoadingSpinner: React.FC = () => (
  <div className="flex items-center justify-center py-12">
    <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
    <span className="ml-2 text-gray-600">Loading...</span>
  </div>
);

export const AIInsightsDashboard: React.FC<AIInsightsDashboardProps> = memo(({ data }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize Fast AI Service (memoized)
  const aiService = useMemo(() => getFastAIService(), []);

  // Memoized data validation
  const hasValidData = useMemo(() => 
    data && data.results && data.results.length > 0, 
    [data]
  );

  // Memoized tab change handler
  const handleTabChange = useCallback((tabId: string) => {
    setActiveTab(tabId);
  }, []);

  // Optimized AI analysis with memoized validation
  useEffect(() => {
    const runAIAnalysis = async () => {
      if (!hasValidData) {
        setError('No real JMeter data available for AI analysis');
        return;
      }

      setIsAnalyzing(true);
      setError(null);

      try {
        console.log('⚡ Running Fast AI Analysis on real data...');
        const result = await aiService.analyzePerformanceData(data);
        setAiAnalysis(result);
        console.log('✅ Fast AI Analysis completed successfully');
      } catch (err) {
        console.error('❌ AI Analysis failed:', err);
        setError(err instanceof Error ? err.message : 'AI analysis failed');
      } finally {
        setIsAnalyzing(false);
      }
    };

    runAIAnalysis();
  }, [hasValidData, data, aiService]);

  // Legacy analysis for basic metrics (kept for compatibility)
  const basicAnalysis = useMemo(() => {
    if (!data || !data.results || data.results.length === 0) {
      return null;
    }

    const results = data.results;
    const totalRequests = results.length;
    const successfulRequests = results.filter(r => r.success).length;
    const failedRequests = totalRequests - successfulRequests;
    const errorRate = (failedRequests / totalRequests) * 100;
    
    const responseTimes = results.map(r => r.elapsed);
    const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    const maxResponseTime = Math.max(...responseTimes);
    const minResponseTime = Math.min(...responseTimes);
    
    const throughput = results.reduce((sum, r) => sum + (r.bytes || 0), 0) / ((data.endTime - data.startTime) / 1000 || 1);
    const requestsPerSecond = totalRequests / ((data.endTime - data.startTime) / 1000 || 1);
    
    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      errorRate,
      avgResponseTime,
      maxResponseTime,
      minResponseTime,
      throughput,
      requestsPerSecond
    };
  }, [data]);

  const tabs = [
    { id: 'overview', label: 'AI Overview', icon: Brain },
    { id: 'performance', label: 'Performance Analysis', icon: BarChart3 },
    { id: 'anomalies', label: 'Anomaly Detection', icon: AlertTriangle },
    { id: 'predictions', label: 'Predictions', icon: TrendingUp },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb }
  ];

  if (!data || !data.results || data.results.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center">
            <Brain className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">AI Insights Dashboard</h2>
            <p className="text-gray-600">Upload JMeter results to see AI-powered insights</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900">AI Insights Dashboard</h1>
              </div>
              <div className="flex items-center space-x-2">
                {aiAnalysis && (
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getGradeColor(aiAnalysis.insights.performanceGrade)}`}>
                    Grade {aiAnalysis.insights.performanceGrade} Performance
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
              <button
                onClick={() => window.location.reload()}
                className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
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
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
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
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && <OverviewTab aiAnalysis={aiAnalysis} basicAnalysis={basicAnalysis} isAnalyzing={isAnalyzing} />}
        {activeTab === 'performance' && (
          <Suspense fallback={<TabLoadingSpinner />}>
            <PerformanceTab aiAnalysis={aiAnalysis} basicAnalysis={basicAnalysis} />
          </Suspense>
        )}
        {activeTab === 'anomalies' && (
          <Suspense fallback={<TabLoadingSpinner />}>
            <AnomaliesTab aiAnalysis={aiAnalysis} />
          </Suspense>
        )}
        {activeTab === 'predictions' && (
          <Suspense fallback={<TabLoadingSpinner />}>
            <PredictionsTab aiAnalysis={aiAnalysis} />
          </Suspense>
        )}
        {activeTab === 'recommendations' && (
          <Suspense fallback={<TabLoadingSpinner />}>
            <RecommendationsTab aiAnalysis={aiAnalysis} />
          </Suspense>
        )}
      </div>
    </div>
  );
});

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

// MetricCard Component
const MetricCard: React.FC<{
  title: string;
  value: string;
  icon: React.ComponentType<any>;
  color: string;
}> = ({ title, value, icon: Icon, color }) => {
  const getColorClasses = (color: string) => {
    switch (color) {
      case 'red': return 'text-red-600 bg-red-50 border-red-200';
      case 'green': return 'text-green-600 bg-green-50 border-green-200';
      case 'blue': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'yellow': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className={`rounded-xl p-6 border ${getColorClasses(color)}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <Icon className="h-8 w-8 text-gray-400" />
      </div>
    </div>
  );
};

// Overview Tab Component (memoized)
const OverviewTab: React.FC<{ 
  aiAnalysis: AIAnalysisResult | null; 
  basicAnalysis: any; 
  isAnalyzing: boolean 
}> = memo(({ aiAnalysis, basicAnalysis, isAnalyzing }) => {
  if (isAnalyzing) {
    return (
      <div className="text-center py-12">
        <Loader2 className="h-12 w-12 mx-auto mb-4 text-blue-600 animate-spin" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Fast AI Analysis in Progress</h3>
        <p className="text-gray-600">Processing data with optimized algorithms...</p>
      </div>
    );
  }

  if (!aiAnalysis && !basicAnalysis) {
    return (
      <div className="text-center py-12">
        <Brain className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">No analysis available. Please upload JMeter data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {aiAnalysis ? (
          <>
            <MetricCard
              title="Performance Grade"
              value={aiAnalysis.insights.performanceGrade}
              icon={Target}
              color="blue"
            />
            <MetricCard
              title="Error Rate"
              value={`${aiAnalysis.insights.keyMetrics.errorRate.toFixed(2)}%`}
              icon={AlertTriangle}
              color={aiAnalysis.insights.keyMetrics.errorRate > 5 ? 'red' : 'green'}
            />
            <MetricCard
              title="Avg Response Time"
              value={`${aiAnalysis.insights.keyMetrics.averageResponseTime.toFixed(0)}ms`}
              icon={Clock}
              color={aiAnalysis.insights.keyMetrics.averageResponseTime > 1000 ? 'red' : 'green'}
            />
            <MetricCard
              title="Risk Level"
              value={aiAnalysis.insights.riskLevel}
              icon={Network}
              color={aiAnalysis.insights.riskLevel === 'Low' ? 'green' : aiAnalysis.insights.riskLevel === 'Medium' ? 'yellow' : 'red'}
            />
          </>
        ) : basicAnalysis ? (
          <>
            <MetricCard
              title="Total Requests"
              value={basicAnalysis.totalRequests.toString()}
              icon={Target}
              color="blue"
            />
            <MetricCard
              title="Error Rate"
              value={`${basicAnalysis.errorRate.toFixed(1)}%`}
              icon={AlertTriangle}
              color={basicAnalysis.errorRate > 5 ? 'red' : 'green'}
            />
            <MetricCard
              title="Avg Response Time"
              value={`${basicAnalysis.avgResponseTime.toFixed(0)}ms`}
              icon={Clock}
              color={basicAnalysis.avgResponseTime > 1000 ? 'red' : 'green'}
            />
            <MetricCard
              title="Throughput"
              value={`${(basicAnalysis.throughput / 1024).toFixed(1)} KB/s`}
              icon={Network}
              color="blue"
            />
          </>
        ) : null}
      </div>

      {/* Analysis Summary */}
      {aiAnalysis && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
          <div className="flex items-start space-x-4">
            <Brain className="h-8 w-8 text-blue-600 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Analysis Summary</h3>
              <p className="text-gray-700 mb-4">{aiAnalysis.insights.summary}</p>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Key Findings</h4>
                  <ul className="space-y-1">
                    <li className="text-sm text-gray-600">• {aiAnalysis.insights.keyMetrics.trendsDetected} performance trends detected</li>
                    <li className="text-sm text-gray-600">• {aiAnalysis.insights.keyMetrics.totalAnomalies} anomalies identified</li>
                    <li className="text-sm text-gray-600">• Processing time: {aiAnalysis.processingTime}ms</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Next Steps</h4>
                  <ul className="space-y-1">
                    {aiAnalysis.insights.nextSteps.slice(0, 3).map((step: string, index: number) => (
                      <li key={index} className="text-sm text-gray-600">• {step}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Basic Analysis Summary */}
      {!aiAnalysis && basicAnalysis && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
            Performance Summary
          </h3>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total Requests:</span>
                <span className="font-medium">{basicAnalysis.totalRequests.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Success Rate:</span>
                <span className="font-medium">{((basicAnalysis.successfulRequests / basicAnalysis.totalRequests) * 100).toFixed(1)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Requests/sec:</span>
                <span className="font-medium">{basicAnalysis.requestsPerSecond.toFixed(1)}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Max Response Time:</span>
                <span className="font-medium">{basicAnalysis.maxResponseTime.toFixed(0)}ms</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Min Response Time:</span>
                <span className="font-medium">{basicAnalysis.minResponseTime.toFixed(0)}ms</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Throughput:</span>
                <span className="font-medium">{(basicAnalysis.throughput / 1024).toFixed(1)} KB/s</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

// Helper functions
const getSeverityColor = (severity: string) => {
  switch (severity.toLowerCase()) {
    case 'high': return 'bg-red-100 text-red-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'low': return 'bg-blue-100 text-blue-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'high': return 'bg-red-100 text-red-800';
    case 'medium': return 'bg-yellow-100 text-yellow-800';
    case 'low': return 'bg-green-100 text-green-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export default AIInsightsDashboard;