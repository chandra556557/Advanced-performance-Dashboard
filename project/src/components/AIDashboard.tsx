import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Zap, 
  TrendingUp, 
  AlertTriangle, 
  Target, 
  Activity,
  BarChart3,
  Eye,
  Cpu,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Lightbulb,
  Download
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import aiApi from '../services/aiApi';
import { getModernAIService } from '../services/modernAIService';
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';
import { AIConfiguration } from '../types/aiAnalysis';
import { getTrainingHistory, predictPerformance, getModelMetrics } from '../services/selfTrainingAI';
import { DashboardPDFExport } from './PDFExport';

interface AIDashboardProps {
  jmeterAnalysis: JMeterAnalysis | null;
}

interface AIAnalysisState {
  isLoading: boolean;
  insights: any;
  patterns: any;
  anomalies: any;
  predictions: any;
  recommendations: any;
  error: string | null;
  lastUpdate: Date | null;
  selfTrainingMetrics: any;
  trainingHistory: any[];
  aiPredictions: any;
}

const AIDashboard: React.FC<AIDashboardProps> = ({ jmeterAnalysis }) => {
  const [aiState, setAiState] = useState<AIAnalysisState>({
    isLoading: false,
    insights: null,
    patterns: null,
    anomalies: null,
    predictions: null,
    recommendations: null,
    error: null,
    lastUpdate: null,
    selfTrainingMetrics: null,
    trainingHistory: [],
    aiPredictions: null
  });

  const [selectedEngine, setSelectedEngine] = useState<'backend' | 'frontend' | 'enterprise'>('frontend');
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Check backend status
  useEffect(() => {
    checkBackendStatus();
  }, []);

  const checkBackendStatus = async () => {
    try {
      const response = await aiApi.checkHealth();
      setBackendStatus(response.success ? 'online' : 'offline');
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const runAIAnalysis = async () => {
    if (!jmeterAnalysis) {
      setAiState(prev => ({ ...prev, error: 'No JMeter data available for analysis' }));
      return;
    }

    setAiState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      let results;

      switch (selectedEngine) {
        case 'backend':
          if (backendStatus !== 'online') {
            throw new Error('Backend AI engine is not available');
          }
          results = await runBackendAIAnalysis();
          break;
        
        case 'frontend':
          results = await runFrontendAIAnalysis();
          break;
        
        case 'enterprise':
          results = await runEnterpriseAIAnalysis();
          break;
        
        default:
          results = await runFrontendAIAnalysis();
      }

      // Get self-training AI data
      const [trainingHistory, modelMetrics, aiPredictions] = await Promise.all([
        getTrainingHistory().catch(() => []),
        getModelMetrics().catch(() => null),
        predictPerformance({
          userCount: jmeterAnalysis.maxConcurrentUsers || 100,
          duration: jmeterAnalysis.testDuration || 300,
          environment: 'production'
        }).catch(() => null)
      ]);

      setAiState(prev => ({
        ...prev,
        ...results,
        isLoading: false,
        lastUpdate: new Date(),
        selfTrainingMetrics: modelMetrics,
        trainingHistory,
        aiPredictions
      }));

    } catch (error) {
      setAiState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'AI analysis failed'
      }));
    }
  };

  const runBackendAIAnalysis = async () => {
    const response = await aiApi.comprehensiveAnalysis(jmeterAnalysis!);
    if (!response.success) {
      throw new Error(response.error || 'Backend AI analysis failed');
    }
    return response.data;
  };

  const runFrontendAIAnalysis = async () => {
    const modernAIService = getModernAIService();
    const results = await modernAIService.analyzePerformanceData(jmeterAnalysis!);
    return {
      insights: results.insights,
      patterns: results.patterns,
      anomalies: results.patterns.anomalies,
      predictions: results.predictions,
      recommendations: results.recommendations
    };
  };

  const runEnterpriseAIAnalysis = async () => {
    const config: AIConfiguration = {
      enabledFeatures: {
        patternRecognition: true,
        predictiveAnalytics: true,
        rootCauseAnalysis: true,
        optimizationRecommendations: true,
        anomalyDetection: true
      },
      thresholds: {
        anomalyThreshold: 0.8,
        confidenceThreshold: 0.7,
        performanceThreshold: 1000
      },
      modelSettings: {
        learningRate: 0.01,
        epochs: 100,
        batchSize: 32
      }
    };

    const engine = new EnterpriseAIEngine(config);
    const results = await engine.analyzePerformanceData(jmeterAnalysis!);
    
    return {
      insights: results.insights,
      patterns: results.patterns,
      anomalies: results.anomalies,
      predictions: results.predictions,
      recommendations: results.optimizations
    };
  };

  const getEngineStatusIcon = () => {
    switch (selectedEngine) {
      case 'backend':
        return backendStatus === 'online' ? 
          <CheckCircle className="w-4 h-4 text-green-500" /> : 
          <XCircle className="w-4 h-4 text-red-500" />;
      case 'frontend':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'enterprise':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getEngineDescription = () => {
    switch (selectedEngine) {
      case 'backend':
        return 'Advanced server-side AI with ML algorithms and NLP processing';
      case 'frontend':
        return 'Client-side AI with modern algorithms and real-time analysis';
      case 'enterprise':
        return 'Enterprise-grade AI with deep learning and predictive analytics';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain className="w-8 h-8" />
            <div>
              <h1 className="text-2xl font-bold">AI Performance Analysis</h1>
              <p className="text-purple-100">Advanced machine learning insights for JMeter data</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {jmeterAnalysis && aiState.insights && (
              <DashboardPDFExport 
                dashboardData={{
                  analysis: jmeterAnalysis,
                  aiInsights: aiState.insights,
                  patterns: aiState.patterns,
                  anomalies: aiState.anomalies,
                  predictions: aiState.predictions,
                  recommendations: aiState.recommendations,
                  engine: selectedEngine
                }}
                className="flex items-center space-x-2 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white border border-white/30"
              />
            )}
            <div className="flex items-center space-x-2">
              {getEngineStatusIcon()}
              <span className="text-sm">{selectedEngine.toUpperCase()} Engine</span>
            </div>
          </div>
        </div>
      </div>

      {/* Engine Selection */}
      <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
        <h2 className="text-lg font-semibold mb-4 flex items-center">
          <Cpu className="w-5 h-5 mr-2 text-blue-600" />
          AI Engine Selection
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {[
            { 
              id: 'frontend', 
              name: 'Frontend AI', 
              icon: <Zap className="w-5 h-5" />,
              status: 'online',
              description: 'Client-side processing with modern ML algorithms'
            },
            { 
              id: 'backend', 
              name: 'Backend AI', 
              icon: <Activity className="w-5 h-5" />,
              status: backendStatus,
              description: 'Server-side AI with advanced analytics'
            },
            { 
              id: 'enterprise', 
              name: 'Enterprise AI', 
              icon: <Brain className="w-5 h-5" />,
              status: 'online',
              description: 'Enterprise-grade deep learning engine'
            }
          ].map((engine) => (
            <div
              key={engine.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedEngine === engine.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedEngine(engine.id as any)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {engine.icon}
                  <span className="font-medium">{engine.name}</span>
                </div>
                {engine.status === 'online' ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : engine.status === 'offline' ? (
                  <XCircle className="w-4 h-4 text-red-500" />
                ) : (
                  <Clock className="w-4 h-4 text-yellow-500" />
                )}
              </div>
              <p className="text-sm text-gray-600">{engine.description}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">{getEngineDescription()}</p>
          <button
            onClick={runAIAnalysis}
            disabled={aiState.isLoading || !jmeterAnalysis}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {aiState.isLoading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Brain className="w-4 h-4" />
            )}
            <span>{aiState.isLoading ? 'Analyzing...' : 'Run AI Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Error Display */}
      {aiState.error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center space-x-2 text-red-800">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">Analysis Error</span>
          </div>
          <p className="text-red-700 mt-2">{aiState.error}</p>
        </div>
      )}

      {/* Results Display */}
      {aiState.lastUpdate && !aiState.isLoading && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Insights Generated</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {aiState.insights?.keyFindings?.length || 0}
                  </p>
                </div>
                <Eye className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Patterns Detected</p>
                  <p className="text-2xl font-bold text-green-600">
                    {(aiState.patterns?.trafficPatterns?.length || 0) + 
                     (aiState.patterns?.performancePatterns?.length || 0)}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Anomalies Found</p>
                  <p className="text-2xl font-bold text-red-600">
                    {Array.isArray(aiState.anomalies) ? aiState.anomalies.length : 0}
                  </p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Recommendations</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {Array.isArray(aiState.recommendations) ? aiState.recommendations.length : 0}
                  </p>
                </div>
                <Lightbulb className="w-8 h-8 text-purple-500" />
              </div>
            </div>
          </div>

          {/* Self-Training AI Section */}
          {(aiState.selfTrainingMetrics || aiState.trainingHistory.length > 0 || aiState.aiPredictions) && (
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
              <h3 className="text-lg font-semibold mb-4 flex items-center text-emerald-800">
                <Brain className="w-5 h-5 mr-2 text-emerald-600" />
                Self-Training AI Status
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {aiState.selfTrainingMetrics && (
                  <div className="bg-white rounded-lg p-4 border border-emerald-100">
                    <h4 className="font-medium text-emerald-800 mb-2">Model Performance</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Accuracy:</span>
                        <span className="font-medium text-emerald-600">
                          {(aiState.selfTrainingMetrics.accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Training Sessions:</span>
                        <span className="font-medium text-emerald-600">
                          {aiState.selfTrainingMetrics.totalTrainingSessions}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                {aiState.trainingHistory.length > 0 && (
                  <div className="bg-white rounded-lg p-4 border border-emerald-100">
                    <h4 className="font-medium text-emerald-800 mb-2">Recent Training</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Training:</span>
                        <span className="font-medium text-emerald-600">
                          {new Date(aiState.trainingHistory[0]?.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total Sessions:</span>
                        <span className="font-medium text-emerald-600">
                          {aiState.trainingHistory.length}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                {aiState.aiPredictions && (
                  <div className="bg-white rounded-lg p-4 border border-emerald-100">
                    <h4 className="font-medium text-emerald-800 mb-2">AI Predictions</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Response Time:</span>
                        <span className="font-medium text-emerald-600">
                          {Math.round(aiState.aiPredictions.predictedResponseTime)}ms
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Confidence:</span>
                        <span className="font-medium text-emerald-600">
                          {(aiState.aiPredictions.confidence * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <p className="text-sm text-emerald-700">
                  AI model continuously learns from your performance data to provide better insights.
                </p>
                <button
                  onClick={() => window.location.hash = '#/self-training-ai'}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm rounded-lg transition-colors"
                >
                  View Full AI Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Detailed Results */}
          {aiState.insights && (
            <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-blue-600" />
                AI Insights
              </h3>
              
              {aiState.insights.naturalLanguageSummary && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                  <p className="text-blue-800">{aiState.insights.naturalLanguageSummary}</p>
                </div>
              )}

              {aiState.insights.keyFindings && aiState.insights.keyFindings.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-800">Key Findings:</h4>
                  {aiState.insights.keyFindings.map((finding: any, index: number) => (
                    <div key={index} className="flex items-start space-x-2 p-2 bg-gray-50 rounded">
                      <Target className="w-4 h-4 text-blue-500 mt-0.5" />
                      <span className="text-sm text-gray-700">{finding.description || finding}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Analysis Timestamp */}
          <div className="text-center text-sm text-gray-500">
            Last analysis: {aiState.lastUpdate.toLocaleString()} using {selectedEngine.toUpperCase()} engine
          </div>
        </div>
      )}

      {/* No Data State */}
      {!jmeterAnalysis && (
        <div className="bg-gray-50 rounded-xl p-8 text-center">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-2">No Data Available</h3>
          <p className="text-gray-500">Upload JMeter test results to enable AI analysis</p>
        </div>
      )}
    </div>
  );
};

export default AIDashboard;