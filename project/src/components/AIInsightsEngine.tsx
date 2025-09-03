import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Lightbulb, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Zap,
  Shield,
  Activity,
  ArrowRight,
  Star,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  ExternalLink
} from 'lucide-react';

interface AIInsightsEngineProps {
  analysisData: any;
  logType: string;
}

export const AIInsightsEngine: React.FC<AIInsightsEngineProps> = ({ analysisData, logType }) => {
  const [insights, setInsights] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);

  useEffect(() => {
    generateAIInsights();
  }, [analysisData]);

  const generateAIInsights = async () => {
    setLoading(true);
    
    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const generatedInsights = await processAnalysisWithAI(analysisData, logType);
      setInsights(generatedInsights.insights);
      setRecommendations(generatedInsights.recommendations);
      setPredictions(generatedInsights.predictions);
    } catch (error) {
      console.error('Failed to generate AI insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <AIInsightsLoader />;
  }

  return (
    <div className="space-y-6">
      {/* AI Insights Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8" />
          <div>
            <h2 className="text-2xl font-bold">AI-Powered Insights</h2>
            <p className="text-purple-100">
              Advanced machine learning analysis of your {logType} logs
            </p>
          </div>
        </div>
        
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-sm text-purple-100">Insights Generated</div>
            <div className="text-xl font-bold">{insights.length}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-sm text-purple-100">Recommendations</div>
            <div className="text-xl font-bold">{recommendations.length}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-sm text-purple-100">Predictions</div>
            <div className="text-xl font-bold">{predictions.length}</div>
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-5 w-5 text-yellow-600" />
              <h3 className="text-lg font-medium text-gray-900">Key Insights</h3>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {insights.slice(0, 5).map((insight, index) => (
              <InsightCard
                key={index}
                insight={insight}
                onClick={() => setSelectedInsight(insight)}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-medium text-gray-900">Smart Recommendations</h3>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {recommendations.slice(0, 5).map((rec, index) => (
              <RecommendationCard key={index} recommendation={rec} />
            ))}
          </div>
        </div>
      </div>

      {/* Predictive Analytics */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-medium text-gray-900">Predictive Analytics</h3>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictions.map((prediction, index) => (
              <PredictionCard key={index} prediction={prediction} />
            ))}
          </div>
        </div>
      </div>

      {/* AI Learning Progress */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <h3 className="text-lg font-medium text-gray-900">AI Learning Progress</h3>
            </div>
            <div className="text-sm text-gray-500">
              Model Confidence: {calculateModelConfidence(analysisData)}%
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <AILearningProgress analysisData={analysisData} />
        </div>
      </div>

      {/* Insight Detail Modal */}
      {selectedInsight && (
        <InsightDetailModal
          insight={selectedInsight}
          onClose={() => setSelectedInsight(null)}
        />
      )}
    </div>
  );
};

// Component: AI Insights Loader
const AIInsightsLoader: React.FC = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-8">
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
        <Brain className="h-8 w-8 text-purple-600 animate-pulse" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">AI Processing Your Data</h3>
      <p className="text-gray-600 mb-4">
        Our advanced machine learning models are analyzing your logs to generate insights...
      </p>
      <div className="w-64 mx-auto bg-gray-200 rounded-full h-2">
        <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
      </div>
      <div className="mt-4 text-sm text-gray-500">
        This may take a few moments for large datasets
      </div>
    </div>
  </div>
);

// Component: Insight Card
const InsightCard: React.FC<{ insight: any; onClick: () => void }> = ({ insight, onClick }) => {
  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'anomaly': return AlertTriangle;
      case 'pattern': return Activity;
      case 'security': return Shield;
      case 'performance': return Zap;
      default: return Lightbulb;
    }
  };

  const Icon = getInsightIcon(insight.type);

  return (
    <div 
      className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all"
      onClick={onClick}
    >
      <div className="flex items-start space-x-3">
        <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">{insight.title}</h4>
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-gray-600">{insight.confidence}%</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
          <div className="flex items-center justify-between mt-2">
            <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(insight.priority)}`}>
              {insight.priority.toUpperCase()}
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Component: Recommendation Card
const RecommendationCard: React.FC<{ recommendation: any }> = ({ recommendation }) => (
  <div className="p-4 border border-gray-200 rounded-lg">
    <div className="flex items-start space-x-3">
      <div className="p-2 bg-blue-100 rounded-lg">
        <Target className="h-4 w-4 text-blue-600" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-gray-900">{recommendation.title}</h4>
        <p className="text-sm text-gray-600 mt-1">{recommendation.description}</p>
        
        <div className="mt-3 space-y-2">
          <div className="text-xs text-gray-500">Action Steps:</div>
          {recommendation.actions.slice(0, 3).map((action: string, index: number) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              <CheckCircle className="h-3 w-3 text-green-500" />
              <span>{action}</span>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(recommendation.priority)}`}>
            {recommendation.priority.toUpperCase()}
          </span>
          <div className="flex items-center space-x-2">
            <button className="text-xs text-green-600 hover:text-green-700">
              <ThumbsUp className="h-3 w-3" />
            </button>
            <button className="text-xs text-red-600 hover:text-red-700">
              <ThumbsDown className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Component: Prediction Card
const PredictionCard: React.FC<{ prediction: any }> = ({ prediction }) => (
  <div className="p-4 border border-gray-200 rounded-lg">
    <div className="flex items-center space-x-2 mb-2">
      <Clock className="h-4 w-4 text-gray-600" />
      <span className="text-sm font-medium text-gray-900">{prediction.title}</span>
    </div>
    
    <div className="text-2xl font-bold text-gray-900 mb-1">
      {prediction.value}
    </div>
    
    <div className="text-sm text-gray-600 mb-3">
      {prediction.description}
    </div>
    
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500">
        Confidence: {prediction.confidence}%
      </span>
      <span className="text-xs text-gray-500">
        {prediction.timeframe}
      </span>
    </div>
    
    <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
      <div 
        className="bg-green-600 h-1 rounded-full" 
        style={{ width: `${prediction.confidence}%` }}
      />
    </div>
  </div>
);

// Component: AI Learning Progress
const AILearningProgress: React.FC<{ analysisData: any }> = ({ analysisData }) => {
  const learningMetrics = [
    { name: 'Pattern Recognition', progress: 85, description: 'Identifying recurring patterns' },
    { name: 'Anomaly Detection', progress: 92, description: 'Detecting unusual behaviors' },
    { name: 'Correlation Analysis', progress: 78, description: 'Finding data relationships' },
    { name: 'Predictive Modeling', progress: 71, description: 'Forecasting future trends' }
  ];

  return (
    <div className="space-y-4">
      {learningMetrics.map((metric, index) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-900">{metric.name}</span>
            <span className="text-sm text-gray-600">{metric.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-1000" 
              style={{ width: `${metric.progress}%` }}
            />
          </div>
          <div className="text-xs text-gray-500">{metric.description}</div>
        </div>
      ))}
    </div>
  );
};

// Component: Insight Detail Modal
const InsightDetailModal: React.FC<{ insight: any; onClose: () => void }> = ({ insight, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">{insight.title}</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="p-6 space-y-4">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-lg ${getInsightColor(insight.type)}`}>
            <Lightbulb className="h-6 w-6" />
          </div>
          <div>
            <div className="text-sm text-gray-600">Insight Type</div>
            <div className="font-medium capitalize">{insight.type}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Confidence</div>
            <div className="font-medium">{insight.confidence}%</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Priority</div>
            <div className={`font-medium capitalize ${getPriorityTextColor(insight.priority)}`}>
              {insight.priority}
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Detailed Analysis</h4>
          <p className="text-gray-700">{insight.detailedDescription || insight.description}</p>
        </div>
        
        {insight.evidence && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Supporting Evidence</h4>
            <ul className="space-y-1">
              {insight.evidence.map((item: string, index: number) => (
                <li key={index} className="text-sm text-gray-600 flex items-center space-x-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {insight.recommendations && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Recommended Actions</h4>
            <div className="space-y-2">
              {insight.recommendations.map((rec: string, index: number) => (
                <div key={index} className="p-3 bg-blue-50 rounded-lg text-sm">
                  {rec}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
          <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
            <BookOpen className="h-4 w-4" />
            <span>Learn More</span>
          </button>
          <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-700">
            <ExternalLink className="h-4 w-4" />
            <span>Export Insight</span>
          </button>
        </div>
      </div>
    </div>
  </div>
);

// Helper Functions
async function processAnalysisWithAI(analysisData: any, logType: string) {
  // Simulate AI processing
  const insights = generateInsights(analysisData, logType);
  const recommendations = generateRecommendations(analysisData, logType);
  const predictions = generatePredictions(analysisData, logType);
  
  return { insights, recommendations, predictions };
}

function generateInsights(analysisData: any, logType: string) {
  const insights = [];
  
  // Anomaly insights
  if (analysisData.advancedAnalytics?.anomalyDetection) {
    insights.push({
      type: 'anomaly',
      title: 'Unusual Error Pattern Detected',
      description: 'AI detected an abnormal spike in database connection errors',
      confidence: 87,
      priority: 'high',
      evidence: [
        '15x increase in connection timeouts',
        'Pattern occurs during peak hours',
        'Correlates with memory usage spikes'
      ],
      recommendations: [
        'Increase database connection pool size',
        'Implement connection retry logic',
        'Monitor memory usage patterns'
      ]
    });
  }
  
  // Pattern insights
  insights.push({
    type: 'pattern',
    title: 'Recurring Performance Degradation',
    description: 'System performance drops predictably every 4 hours',
    confidence: 92,
    priority: 'medium',
    evidence: [
      'Response times increase by 40%',
      'Pattern repeats every 4.2 hours',
      'Coincides with garbage collection cycles'
    ],
    recommendations: [
      'Optimize garbage collection settings',
      'Implement performance monitoring',
      'Consider memory allocation tuning'
    ]
  });
  
  // Security insights
  if (analysisData.advancedAnalytics?.securityAnalysis) {
    insights.push({
      type: 'security',
      title: 'Potential Security Vulnerability',
      description: 'Repeated failed authentication attempts from specific IPs',
      confidence: 78,
      priority: 'high',
      evidence: [
        '50+ failed login attempts',
        'Attempts from 3 suspicious IP ranges',
        'Pattern suggests brute force attack'
      ],
      recommendations: [
        'Implement IP-based rate limiting',
        'Enable account lockout policies',
        'Add suspicious IP monitoring'
      ]
    });
  }
  
  return insights;
}

function generateRecommendations(analysisData: any, logType: string) {
  return [
    {
      title: 'Optimize Database Connection Pool',
      description: 'Increase connection pool size to handle peak loads',
      priority: 'high',
      actions: [
        'Increase max connections from 10 to 25',
        'Set connection timeout to 30 seconds',
        'Enable connection validation'
      ]
    },
    {
      title: 'Implement Proactive Monitoring',
      description: 'Set up alerts for early problem detection',
      priority: 'medium',
      actions: [
        'Configure error rate alerts',
        'Set up performance threshold monitoring',
        'Enable anomaly detection alerts'
      ]
    },
    {
      title: 'Enhance Security Measures',
      description: 'Strengthen authentication and access controls',
      priority: 'high',
      actions: [
        'Enable multi-factor authentication',
        'Implement IP whitelisting',
        'Add security event logging'
      ]
    }
  ];
}

function generatePredictions(analysisData: any, logType: string) {
  return [
    {
      title: 'Error Rate Forecast',
      value: '12%',
      description: 'Predicted error rate in next 24 hours',
      confidence: 85,
      timeframe: 'Next 24 hours'
    },
    {
      title: 'Peak Load Time',
      value: '2:30 PM',
      description: 'Expected peak system load',
      confidence: 92,
      timeframe: 'Today'
    },
    {
      title: 'Storage Usage',
      value: '78%',
      description: 'Predicted storage utilization',
      confidence: 76,
      timeframe: 'Next 7 days'
    }
  ];
}

function getInsightColor(type: string) {
  const colors = {
    anomaly: 'bg-red-100 text-red-600',
    pattern: 'bg-blue-100 text-blue-600',
    security: 'bg-orange-100 text-orange-600',
    performance: 'bg-green-100 text-green-600'
  };
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600';
}

function getPriorityColor(priority: string) {
  const colors = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-green-100 text-green-700'
  };
  return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-700';
}

function getPriorityTextColor(priority: string) {
  const colors = {
    high: 'text-red-600',
    medium: 'text-yellow-600',
    low: 'text-green-600'
  };
  return colors[priority as keyof typeof colors] || 'text-gray-600';
}

function calculateModelConfidence(analysisData: any) {
  // Calculate based on data quality and analysis results
  const dataPoints = analysisData?.result?.totalEntries || 0;
  const hasAdvanced = analysisData?.result?.advancedAnalytics ? 20 : 0;
  const hasML = analysisData?.result?.mlAnalytics ? 30 : 0;
  
  let confidence = Math.min(50 + (dataPoints / 10), 50) + hasAdvanced + hasML;
  return Math.min(Math.round(confidence), 95);
}import React, { useState, useEffect } from 'react';
import { 
  Brain, 
  Lightbulb, 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  Zap,
  Shield,
  Activity,
  ArrowRight,
  Star,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  ExternalLink
} from 'lucide-react';

interface AIInsightsEngineProps {
  analysisData: any;
  logType: string;
}

export const AIInsightsEngine: React.FC<AIInsightsEngineProps> = ({ analysisData, logType }) => {
  const [insights, setInsights] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);

  useEffect(() => {
    generateAIInsights();
  }, [analysisData]);

  const generateAIInsights = async () => {
    setLoading(true);
    
    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const generatedInsights = await processAnalysisWithAI(analysisData, logType);
      setInsights(generatedInsights.insights);
      setRecommendations(generatedInsights.recommendations);
      setPredictions(generatedInsights.predictions);
    } catch (error) {
      console.error('Failed to generate AI insights:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <AIInsightsLoader />;
  }

  return (
    <div className="space-y-6">
      {/* AI Insights Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 text-white">
        <div className="flex items-center space-x-3">
          <Brain className="h-8 w-8" />
          <div>
            <h2 className="text-2xl font-bold">AI-Powered Insights</h2>
            <p className="text-purple-100">
              Advanced machine learning analysis of your {logType} logs
            </p>
          </div>
        </div>
        
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-sm text-purple-100">Insights Generated</div>
            <div className="text-xl font-bold">{insights.length}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-sm text-purple-100">Recommendations</div>
            <div className="text-xl font-bold">{recommendations.length}</div>
          </div>
          <div className="bg-white/10 rounded-lg p-3">
            <div className="text-sm text-purple-100">Predictions</div>
            <div className="text-xl font-bold">{predictions.length}</div>
          </div>
        </div>
      </div>

      {/* Key Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <Lightbulb className="h-5 w-5 text-yellow-600" />
              <h3 className="text-lg font-medium text-gray-900">Key Insights</h3>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {insights.slice(0, 5).map((insight, index) => (
              <InsightCard
                key={index}
                insight={insight}
                onClick={() => setSelectedInsight(insight)}
              />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-medium text-gray-900">Smart Recommendations</h3>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            {recommendations.slice(0, 5).map((rec, index) => (
              <RecommendationCard key={index} recommendation={rec} />
            ))}
          </div>
        </div>
      </div>

      {/* Predictive Analytics */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-medium text-gray-900">Predictive Analytics</h3>
          </div>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictions.map((prediction, index) => (
              <PredictionCard key={index} prediction={prediction} />
            ))}
          </div>
        </div>
      </div>

      {/* AI Learning Progress */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <h3 className="text-lg font-medium text-gray-900">AI Learning Progress</h3>
            </div>
            <div className="text-sm text-gray-500">
              Model Confidence: {calculateModelConfidence(analysisData)}%
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <AILearningProgress analysisData={analysisData} />
        </div>
      </div>

      {/* Insight Detail Modal */}
      {selectedInsight && (
        <InsightDetailModal
          insight={selectedInsight}
          onClose={() => setSelectedInsight(null)}
        />
      )}
    </div>
  );
};

// Component: AI Insights Loader
const AIInsightsLoader: React.FC = () => (
  <div className="bg-white rounded-lg border border-gray-200 p-8">
    <div className="text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
        <Brain className="h-8 w-8 text-purple-600 animate-pulse" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">AI Processing Your Data</h3>
      <p className="text-gray-600 mb-4">
        Our advanced machine learning models are analyzing your logs to generate insights...
      </p>
      <div className="w-64 mx-auto bg-gray-200 rounded-full h-2">
        <div className="bg-purple-600 h-2 rounded-full animate-pulse" style={{ width: '60%' }} />
      </div>
      <div className="mt-4 text-sm text-gray-500">
        This may take a few moments for large datasets
      </div>
    </div>
  </div>
);

// Component: Insight Card
const InsightCard: React.FC<{ insight: any; onClick: () => void }> = ({ insight, onClick }) => {
  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'anomaly': return AlertTriangle;
      case 'pattern': return Activity;
      case 'security': return Shield;
      case 'performance': return Zap;
      default: return Lightbulb;
    }
  };

  const Icon = getInsightIcon(insight.type);

  return (
    <div 
      className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all"
      onClick={onClick}
    >
      <div className="flex items-start space-x-3">
        <div className={`p-2 rounded-lg ${getInsightColor(insight.type)}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-gray-900">{insight.title}</h4>
            <div className="flex items-center space-x-1">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="text-sm text-gray-600">{insight.confidence}%</span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
          <div className="flex items-center justify-between mt-2">
            <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(insight.priority)}`}>
              {insight.priority.toUpperCase()}
            </span>
            <ArrowRight className="h-4 w-4 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

// Component: Recommendation Card
const RecommendationCard: React.FC<{ recommendation: any }> = ({ recommendation }) => (
  <div className="p-4 border border-gray-200 rounded-lg">
    <div className="flex items-start space-x-3">
      <div className="p-2 bg-blue-100 rounded-lg">
        <Target className="h-4 w-4 text-blue-600" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-gray-900">{recommendation.title}</h4>
        <p className="text-sm text-gray-600 mt-1">{recommendation.description}</p>
        
        <div className="mt-3 space-y-2">
          <div className="text-xs text-gray-500">Action Steps:</div>
          {recommendation.actions.slice(0, 3).map((action: string, index: number) => (
            <div key={index} className="flex items-center space-x-2 text-sm">
              <CheckCircle className="h-3 w-3 text-green-500" />
              <span>{action}</span>
            </div>
          ))}
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <span className={`text-xs px-2 py-1 rounded ${getPriorityColor(recommendation.priority)}`}>
            {recommendation.priority.toUpperCase()}
          </span>
          <div className="flex items-center space-x-2">
            <button className="text-xs text-green-600 hover:text-green-700">
              <ThumbsUp className="h-3 w-3" />
            </button>
            <button className="text-xs text-red-600 hover:text-red-700">
              <ThumbsDown className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// Component: Prediction Card
const PredictionCard: React.FC<{ prediction: any }> = ({ prediction }) => (
  <div className="p-4 border border-gray-200 rounded-lg">
    <div className="flex items-center space-x-2 mb-2">
      <Clock className="h-4 w-4 text-gray-600" />
      <span className="text-sm font-medium text-gray-900">{prediction.title}</span>
    </div>
    
    <div className="text-2xl font-bold text-gray-900 mb-1">
      {prediction.value}
    </div>
    
    <div className="text-sm text-gray-600 mb-3">
      {prediction.description}
    </div>
    
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500">
        Confidence: {prediction.confidence}%
      </span>
      <span className="text-xs text-gray-500">
        {prediction.timeframe}
      </span>
    </div>
    
    <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
      <div 
        className="bg-green-600 h-1 rounded-full" 
        style={{ width: `${prediction.confidence}%` }}
      />
    </div>
  </div>
);

// Component: AI Learning Progress
const AILearningProgress: React.FC<{ analysisData: any }> = ({ analysisData }) => {
  const learningMetrics = [
    { name: 'Pattern Recognition', progress: 85, description: 'Identifying recurring patterns' },
    { name: 'Anomaly Detection', progress: 92, description: 'Detecting unusual behaviors' },
    { name: 'Correlation Analysis', progress: 78, description: 'Finding data relationships' },
    { name: 'Predictive Modeling', progress: 71, description: 'Forecasting future trends' }
  ];

  return (
    <div className="space-y-4">
      {learningMetrics.map((metric, index) => (
        <div key={index} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-900">{metric.name}</span>
            <span className="text-sm text-gray-600">{metric.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-1000" 
              style={{ width: `${metric.progress}%` }}
            />
          </div>
          <div className="text-xs text-gray-500">{metric.description}</div>
        </div>
      ))}
    </div>
  );
};

// Component: Insight Detail Modal
const InsightDetailModal: React.FC<{ insight: any; onClose: () => void }> = ({ insight, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">{insight.title}</h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        </div>
      </div>
      
      <div className="p-6 space-y-4">
        <div className="flex items-center space-x-4">
          <div className={`p-3 rounded-lg ${getInsightColor(insight.type)}`}>
            <Lightbulb className="h-6 w-6" />
          </div>
          <div>
            <div className="text-sm text-gray-600">Insight Type</div>
            <div className="font-medium capitalize">{insight.type}</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Confidence</div>
            <div className="font-medium">{insight.confidence}%</div>
          </div>
          <div>
            <div className="text-sm text-gray-600">Priority</div>
            <div className={`font-medium capitalize ${getPriorityTextColor(insight.priority)}`}>
              {insight.priority}
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Detailed Analysis</h4>
          <p className="text-gray-700">{insight.detailedDescription || insight.description}</p>
        </div>
        
        {insight.evidence && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Supporting Evidence</h4>
            <ul className="space-y-1">
              {insight.evidence.map((item: string, index: number) => (
                <li key={index} className="text-sm text-gray-600 flex items-center space-x-2">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {insight.recommendations && (
          <div>
            <h4 className="font-medium text-gray-900 mb-2">Recommended Actions</h4>
            <div className="space-y-2">
              {insight.recommendations.map((rec: string, index: number) => (
                <div key={index} className="p-3 bg-blue-50 rounded-lg text-sm">
                  {rec}
                </div>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex items-center space-x-4 pt-4 border-t border-gray-200">
          <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700">
            <BookOpen className="h-4 w-4" />
            <span>Learn More</span>
          </button>
          <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-700">
            <ExternalLink className="h-4 w-4" />
            <span>Export Insight</span>
          </button>
        </div>
      </div>
    </div>
  </div>
);

// Helper Functions
async function processAnalysisWithAI(analysisData: any, logType: string) {
  // Simulate AI processing
  const insights = generateInsights(analysisData, logType);
  const recommendations = generateRecommendations(analysisData, logType);
  const predictions = generatePredictions(analysisData, logType);
  
  return { insights, recommendations, predictions };
}

function generateInsights(analysisData: any, logType: string) {
  const insights = [];
  
  // Anomaly insights
  if (analysisData.advancedAnalytics?.anomalyDetection) {
    insights.push({
      type: 'anomaly',
      title: 'Unusual Error Pattern Detected',
      description: 'AI detected an abnormal spike in database connection errors',
      confidence: 87,
      priority: 'high',
      evidence: [
        '15x increase in connection timeouts',
        'Pattern occurs during peak hours',
        'Correlates with memory usage spikes'
      ],
      recommendations: [
        'Increase database connection pool size',
        'Implement connection retry logic',
        'Monitor memory usage patterns'
      ]
    });
  }
  
  // Pattern insights
  insights.push({
    type: 'pattern',
    title: 'Recurring Performance Degradation',
    description: 'System performance drops predictably every 4 hours',
    confidence: 92,
    priority: 'medium',
    evidence: [
      'Response times increase by 40%',
      'Pattern repeats every 4.2 hours',
      'Coincides with garbage collection cycles'
    ],
    recommendations: [
      'Optimize garbage collection settings',
      'Implement performance monitoring',
      'Consider memory allocation tuning'
    ]
  });
  
  // Security insights
  if (analysisData.advancedAnalytics?.securityAnalysis) {
    insights.push({
      type: 'security',
      title: 'Potential Security Vulnerability',
      description: 'Repeated failed authentication attempts from specific IPs',
      confidence: 78,
      priority: 'high',
      evidence: [
        '50+ failed login attempts',
        'Attempts from 3 suspicious IP ranges',
        'Pattern suggests brute force attack'
      ],
      recommendations: [
        'Implement IP-based rate limiting',
        'Enable account lockout policies',
        'Add suspicious IP monitoring'
      ]
    });
  }
  
  return insights;
}

function generateRecommendations(analysisData: any, logType: string) {
  return [
    {
      title: 'Optimize Database Connection Pool',
      description: 'Increase connection pool size to handle peak loads',
      priority: 'high',
      actions: [
        'Increase max connections from 10 to 25',
        'Set connection timeout to 30 seconds',
        'Enable connection validation'
      ]
    },
    {
      title: 'Implement Proactive Monitoring',
      description: 'Set up alerts for early problem detection',
      priority: 'medium',
      actions: [
        'Configure error rate alerts',
        'Set up performance threshold monitoring',
        'Enable anomaly detection alerts'
      ]
    },
    {
      title: 'Enhance Security Measures',
      description: 'Strengthen authentication and access controls',
      priority: 'high',
      actions: [
        'Enable multi-factor authentication',
        'Implement IP whitelisting',
        'Add security event logging'
      ]
    }
  ];
}

function generatePredictions(analysisData: any, logType: string) {
  return [
    {
      title: 'Error Rate Forecast',
      value: '12%',
      description: 'Predicted error rate in next 24 hours',
      confidence: 85,
      timeframe: 'Next 24 hours'
    },
    {
      title: 'Peak Load Time',
      value: '2:30 PM',
      description: 'Expected peak system load',
      confidence: 92,
      timeframe: 'Today'
    },
    {
      title: 'Storage Usage',
      value: '78%',
      description: 'Predicted storage utilization',
      confidence: 76,
      timeframe: 'Next 7 days'
    }
  ];
}

function getInsightColor(type: string) {
  const colors = {
    anomaly: 'bg-red-100 text-red-600',
    pattern: 'bg-blue-100 text-blue-600',
    security: 'bg-orange-100 text-orange-600',
    performance: 'bg-green-100 text-green-600'
  };
  return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-600';
}

function getPriorityColor(priority: string) {
  const colors = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-green-100 text-green-700'
  };
  return colors[priority as keyof typeof colors] || 'bg-gray-100 text-gray-700';
}

function getPriorityTextColor(priority: string) {
  const colors = {
    high: 'text-red-600',
    medium: 'text-yellow-600',
    low: 'text-green-600'
  };
  return colors[priority as keyof typeof colors] || 'text-gray-600';
}

function calculateModelConfidence(analysisData: any) {
  // Calculate based on data quality and analysis results
  const dataPoints = analysisData?.result?.totalEntries || 0;
  const hasAdvanced = analysisData?.result?.advancedAnalytics ? 20 : 0;
  const hasML = analysisData?.result?.mlAnalytics ? 30 : 0;
  
  let confidence = Math.min(50 + (dataPoints / 10), 50) + hasAdvanced + hasML;
  return Math.min(Math.round(confidence), 95);
}