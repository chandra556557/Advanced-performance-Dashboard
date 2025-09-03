import React, { useState, useEffect } from 'react';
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
  RefreshCw,
  Play,
  Pause,
  Settings,
  Download,
  Upload,
  RotateCcw,
  CheckCircle,
  AlertCircle,
  Clock,
  Database
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import AdaptiveLearningEngine, { LearningInsights, AdaptiveModel } from '../utils/adaptiveLearningEngine';

interface AdaptiveLearningDashboardProps {
  analysis: JMeterAnalysis;
  onLearningToggle?: (enabled: boolean) => void;
}

export const AdaptiveLearningDashboard: React.FC<AdaptiveLearningDashboardProps> = ({
  analysis,
  onLearningToggle
}) => {
  const [learningEngine] = useState(() => new AdaptiveLearningEngine());
  const [insights, setInsights] = useState<LearningInsights | null>(null);
  const [modelStats, setModelStats] = useState<any>(null);
  const [isLearning, setIsLearning] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (analysis && analysis.results && analysis.results.length > 0) {
      processLearningData();
    }
  }, [analysis]);

  const processLearningData = async () => {
    setIsProcessing(true);
    try {
      const learningInsights = await learningEngine.learnFromTestData(analysis);
      setInsights(learningInsights);
      setModelStats(learningEngine.getModelStats());
    } catch (error) {
      console.error('Learning processing failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleLearning = () => {
    const newState = !isLearning;
    setIsLearning(newState);
    learningEngine.setLearningEnabled(newState);
    onLearningToggle?.(newState);
  };

  const resetModels = () => {
    learningEngine.resetModels();
    setInsights(null);
    setModelStats(learningEngine.getModelStats());
  };

  const exportData = () => {
    const data = learningEngine.exportLearningData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adaptive-learning-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: 'overview', label: 'Learning Overview', icon: Brain },
    { id: 'models', label: 'Model Progress', icon: BarChart3 },
    { id: 'insights', label: 'Learning Insights', icon: Lightbulb },
    { id: 'recommendations', label: 'Recommendations', icon: Target },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">Adaptive Learning Dashboard</h1>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  isLearning ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
                }`}>
                  {isLearning ? 'Learning Active' : 'Learning Paused'}
                </div>
                {insights && (
                  <div className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceColor(insights.confidence)} bg-gray-100`}>
                    Confidence: {Math.round(insights.confidence * 100)}%
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Learning Controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleLearning}
                  className={`p-2 rounded-lg transition-colors ${
                    isLearning ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                  }`}
                >
                  {isLearning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  onClick={processLearningData}
                  disabled={isProcessing}
                  className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${isProcessing ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Data Management */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={exportData}
                  className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
                  title="Export Learning Data"
                >
                  <Download className="h-4 w-4" />
                </button>
                <button
                  onClick={resetModels}
                  className="p-2 bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition-colors"
                  title="Reset All Models"
                >
                  <RotateCcw className="h-4 w-4" />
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
        {activeTab === 'overview' && <OverviewTab insights={insights} modelStats={modelStats} />}
        {activeTab === 'models' && <ModelsTab modelStats={modelStats} />}
        {activeTab === 'insights' && <InsightsTab insights={insights} />}
        {activeTab === 'recommendations' && <RecommendationsTab insights={insights} />}
        {activeTab === 'settings' && <SettingsTab learningEngine={learningEngine} />}
      </div>
    </div>
  );
};

// Overview Tab Component
const OverviewTab: React.FC<{ insights: LearningInsights | null; modelStats: any }> = ({ insights, modelStats }) => {
  if (!insights || !modelStats) {
    return (
      <div className="text-center py-12">
        <Brain className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">No learning data available. Run tests to start learning.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard
          title="Total Samples"
          value={modelStats.totalSamples.toLocaleString()}
          icon={Database}
          color="blue"
        />
        <MetricCard
          title="Overall Confidence"
          value={`${Math.round(insights.confidence * 100)}%`}
          icon={Brain}
          color="purple"
        />
        <MetricCard
          title="Active Models"
          value={modelStats.models.length.toString()}
          icon={BarChart3}
          color="green"
        />
        <MetricCard
          title="Learning Status"
          value={modelStats.learningEnabled ? 'Active' : 'Paused'}
          icon={modelStats.learningEnabled ? CheckCircle : AlertCircle}
          color={modelStats.learningEnabled ? 'green' : 'red'}
        />
      </div>

      {/* Performance Trends */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
          Learning Performance Trends
        </h3>
        
        <div className="space-y-4">
          {insights.performanceTrends.map((trend, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                {getTrendIcon(trend.trend)}
                <span className="font-medium text-gray-900">{trend.metric}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`text-sm font-medium ${
                  trend.trend === 'improving' ? 'text-green-600' : 
                  trend.trend === 'declining' ? 'text-red-600' : 'text-yellow-600'
                }`}>
                  {trend.trend}
                </span>
                <span className="text-sm text-gray-500">
                  {trend.improvementRate > 0 ? '+' : ''}{Math.round(trend.improvementRate * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Model Improvements */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Zap className="h-5 w-5 text-yellow-600 mr-2" />
          Recent Model Improvements
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          {insights.modelImprovements.map((improvement, index) => (
            <div key={index} className="border border-green-200 rounded-lg p-4 bg-green-50">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-green-900 capitalize">{improvement.modelId.replace('_', ' ')}</span>
                <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">
                  +{Math.round(improvement.accuracyGain * 100)}%
                </span>
              </div>
              <div className="text-sm text-green-700">
                {improvement.samplesAdded} new samples • {improvement.newFeatures.length} new features
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Models Tab Component
const ModelsTab: React.FC<{ modelStats: any }> = ({ modelStats }) => {
  if (!modelStats) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">No model data available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
          Model Performance Overview
        </h3>
        
        <div className="grid md:grid-cols-2 gap-6">
          {modelStats.models.map((model: any) => (
            <div key={model.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900 capitalize">{model.id.replace('_', ' ')}</h4>
                <span className="text-sm text-gray-500">v{model.version}</span>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Accuracy:</span>
                  <span className={`font-medium ${model.accuracy >= 0.8 ? 'text-green-600' : model.accuracy >= 0.6 ? 'text-yellow-600' : 'text-red-600'}`}>
                    {Math.round(model.accuracy * 100)}%
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Training Samples:</span>
                  <span className="font-medium">{model.trainingSamples}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Last Updated:</span>
                  <span className="font-medium">{new Date(model.lastUpdated).toLocaleDateString()}</span>
                </div>
              </div>
              
              {/* Accuracy Progress Bar */}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progress</span>
                  <span>{Math.round(model.accuracy * 100)}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${
                      model.accuracy >= 0.8 ? 'bg-green-500' : model.accuracy >= 0.6 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${model.accuracy * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Insights Tab Component
const InsightsTab: React.FC<{ insights: LearningInsights | null }> = ({ insights }) => {
  if (!insights) {
    return (
      <div className="text-center py-12">
        <Lightbulb className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">No learning insights available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Learning Confidence */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Brain className="h-5 w-5 text-purple-600 mr-2" />
          Learning Confidence Analysis
        </h3>
        
        <div className="text-center">
          <div className={`text-4xl font-bold mb-2 ${getConfidenceColor(insights.confidence)}`}>
            {Math.round(insights.confidence * 100)}%
          </div>
          <p className="text-gray-600">
            Overall confidence in the learning system
          </p>
        </div>
      </div>

      {/* Model Improvements */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
          Model Improvement Details
        </h3>
        
        <div className="space-y-4">
          {insights.modelImprovements.map((improvement, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900 capitalize">{improvement.modelId.replace('_', ' ')}</h4>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-green-600 bg-green-100 px-2 py-1 rounded">
                    +{Math.round(improvement.accuracyGain * 100)}% accuracy
                  </span>
                </div>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Samples Added:</span>
                  <span className="font-medium ml-2">{improvement.samplesAdded}</span>
                </div>
                <div>
                  <span className="text-gray-600">New Features:</span>
                  <span className="font-medium ml-2">{improvement.newFeatures.length}</span>
                </div>
              </div>
              
              {improvement.newFeatures.length > 0 && (
                <div className="mt-2">
                  <span className="text-xs text-gray-500">New Features: </span>
                  <span className="text-xs text-blue-600">{improvement.newFeatures.join(', ')}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Recommendations Tab Component
const RecommendationsTab: React.FC<{ insights: LearningInsights | null }> = ({ insights }) => {
  if (!insights) {
    return (
      <div className="text-center py-12">
        <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p className="text-gray-500">No recommendations available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Target className="h-5 w-5 text-blue-600 mr-2" />
          AI Learning Recommendations
        </h3>
        
        <div className="space-y-4">
          {insights.recommendations.map((recommendation, index) => (
            <div key={index} className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <Lightbulb className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-blue-900">{recommendation}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Settings Tab Component
const SettingsTab: React.FC<{ learningEngine: AdaptiveLearningEngine }> = ({ learningEngine }) => {
  const [modelStats, setModelStats] = useState(learningEngine.getModelStats());

  const resetModels = () => {
    learningEngine.resetModels();
    setModelStats(learningEngine.getModelStats());
  };

  const exportData = () => {
    const data = learningEngine.exportLearningData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adaptive-learning-data-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Settings className="h-5 w-5 text-gray-600 mr-2" />
          Learning System Settings
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Learning Status</h4>
              <p className="text-sm text-gray-600">Enable or disable adaptive learning</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              modelStats.learningEnabled ? 'text-green-600 bg-green-100' : 'text-red-600 bg-red-100'
            }`}>
              {modelStats.learningEnabled ? 'Active' : 'Paused'}
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Total Learning Samples</h4>
              <p className="text-sm text-gray-600">Number of test runs used for training</p>
            </div>
            <span className="font-medium text-gray-900">{modelStats.totalSamples}</span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Overall Confidence</h4>
              <p className="text-sm text-gray-600">System confidence in predictions</p>
            </div>
            <span className={`font-medium ${getConfidenceColor(modelStats.overallConfidence)}`}>
              {Math.round(modelStats.overallConfidence * 100)}%
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Database className="h-5 w-5 text-gray-600 mr-2" />
          Data Management
        </h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <button
            onClick={exportData}
            className="flex items-center justify-center space-x-2 p-3 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <Download className="h-4 w-4 text-blue-600" />
            <span className="text-blue-600 font-medium">Export Learning Data</span>
          </button>
          
          <button
            onClick={resetModels}
            className="flex items-center justify-center space-x-2 p-3 border border-red-200 rounded-lg hover:bg-red-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4 text-red-600" />
            <span className="text-red-600 font-medium">Reset All Models</span>
          </button>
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
}> = ({ title, value, icon: Icon, color }) => {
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
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default AdaptiveLearningDashboard;
