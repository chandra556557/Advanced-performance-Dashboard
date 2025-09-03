import React, { useState, useEffect } from 'react';
import {
  Brain,
  TrendingUp,
  Target,
  Database,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Star,
  AlertCircle,
  CheckCircle,
  BarChart3,
  Activity,
  Zap,
  BookOpen,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Eye,
  Lightbulb
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { selfTrainingAI, TrainingData, UserFeedback, PredictionResult, getAIModelInfo } from '../services/selfTrainingAI';
import { JMeterAnalysis } from '../types';

interface SelfTrainingAIDashboardProps {
  currentAnalysis?: JMeterAnalysis | null;
}

export const SelfTrainingAIDashboard: React.FC<SelfTrainingAIDashboardProps> = ({
  currentAnalysis
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'training' | 'predictions' | 'feedback' | 'settings'>('overview');
  const [modelInfo, setModelInfo] = useState<any>(null);
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [feedbackQueue, setFeedbackQueue] = useState<{ id: string; prediction: PredictionResult; feedback?: UserFeedback }[]>([]);
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);

  useEffect(() => {
    loadModelInfo();
    loadPredictions();
  }, []);

  const loadModelInfo = () => {
    const info = getAIModelInfo();
    setModelInfo(info);
  };

  const loadPredictions = () => {
    // Load recent predictions from localStorage
    try {
      const stored = localStorage.getItem('ai-predictions');
      if (stored) {
        setPredictions(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load predictions:', error);
    }
  };

  const savePredictions = (newPredictions: PredictionResult[]) => {
    try {
      localStorage.setItem('ai-predictions', JSON.stringify(newPredictions));
      setPredictions(newPredictions);
    } catch (error) {
      console.error('Failed to save predictions:', error);
    }
  };

  const handleTrainModel = async () => {
    if (!currentAnalysis) return;

    setIsTraining(true);
    setTrainingProgress(0);

    try {
      // Simulate training progress
      const progressInterval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 100;
          }
          return prev + 10;
        });
      }, 200);

      // Add current analysis as training data
      const trainingId = selfTrainingAI.addTrainingData(currentAnalysis, {
        buildVersion: 'v1.0.0',
        environment: 'Production',
        testType: 'Load Test',
        businessHours: true
      });

      // Generate prediction for current analysis
      const prediction = selfTrainingAI.predict(currentAnalysis, {
        buildVersion: 'v1.0.0',
        environment: 'Production',
        testType: 'Load Test',
        businessHours: true
      });

      // Add to feedback queue
      setFeedbackQueue(prev => [...prev, { id: trainingId, prediction }]);

      // Update predictions list
      const updatedPredictions = [prediction, ...predictions.slice(0, 9)];
      savePredictions(updatedPredictions);

      setTimeout(() => {
        setIsTraining(false);
        setTrainingProgress(0);
        loadModelInfo();
      }, 2000);

    } catch (error) {
      console.error('Training failed:', error);
      setIsTraining(false);
      setTrainingProgress(0);
    }
  };

  const handleFeedback = (predictionId: string, feedback: UserFeedback) => {
    const queueItem = feedbackQueue.find(item => item.id === predictionId);
    if (queueItem) {
      selfTrainingAI.provideFeedback(predictionId, feedback);
      
      // Update feedback queue
      setFeedbackQueue(prev => 
        prev.map(item => 
          item.id === predictionId 
            ? { ...item, feedback }
            : item
        )
      );

      loadModelInfo();
    }
  };

  const exportTrainingData = () => {
    const data = selfTrainingAI.exportTrainingData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-training-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importTrainingData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string;
        const success = selfTrainingAI.importTrainingData(data);
        if (success) {
          loadModelInfo();
          alert('Training data imported successfully!');
        } else {
          alert('Failed to import training data. Please check the file format.');
        }
      } catch (error) {
        alert('Failed to import training data. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  const renderOverview = () => {
    if (!modelInfo) return <div>Loading...</div>;

    const accuracyData = [
      { name: 'Accuracy', value: modelInfo.accuracy * 100, color: '#10B981' },
      { name: 'Precision', value: modelInfo.precision * 100, color: '#3B82F6' },
      { name: 'Recall', value: modelInfo.recall * 100, color: '#8B5CF6' },
      { name: 'F1 Score', value: modelInfo.f1Score * 100, color: '#F59E0B' }
    ];

    const featureImportanceData = Object.entries(modelInfo.featureImportance || {}).map(([feature, importance]) => ({
      feature,
      importance: (importance as number) * 100
    }));

    return (
      <div className="space-y-6">
        {/* Model Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Model Accuracy</p>
                <p className="text-2xl font-bold text-green-600">{(modelInfo.accuracy * 100).toFixed(1)}%</p>
              </div>
              <Target className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Training Data</p>
                <p className="text-2xl font-bold text-blue-600">{modelInfo.trainingDataSize}</p>
              </div>
              <Database className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Model Version</p>
                <p className="text-2xl font-bold text-purple-600">{modelInfo.modelVersion}</p>
              </div>
              <Brain className="h-8 w-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Training</p>
                <p className="text-sm font-bold text-orange-600">
                  {new Date(modelInfo.lastTrainingTime).toLocaleDateString()}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-orange-600" />
            </div>
          </div>
        </div>

        {/* Model Performance Chart */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Performance Metrics</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={accuracyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value) => [`${value.toFixed(1)}%`, 'Score']} />
              <Bar dataKey="value" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Feature Importance */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Feature Importance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={featureImportanceData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis dataKey="feature" type="category" width={100} />
              <Tooltip formatter={(value) => [`${value.toFixed(1)}%`, 'Importance']} />
              <Bar dataKey="importance" fill="#10B981" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const renderTraining = () => (
    <div className="space-y-6">
      {/* Training Controls */}
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Model Training</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <button
            onClick={handleTrainModel}
            disabled={!currentAnalysis || isTraining}
            className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            <Brain className="h-5 w-5" />
            <span>{isTraining ? 'Training...' : 'Train with Current Data'}</span>
          </button>

          <button
            onClick={exportTrainingData}
            className="flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            <Download className="h-5 w-5" />
            <span>Export Training Data</span>
          </button>

          <label className="flex items-center justify-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-4 rounded-lg transition-colors cursor-pointer">
            <Upload className="h-5 w-5" />
            <span>Import Training Data</span>
            <input
              type="file"
              accept=".json"
              onChange={importTrainingData}
              className="hidden"
            />
          </label>
        </div>

        {isTraining && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Training Progress</span>
              <span className="text-sm font-medium text-gray-700">{trainingProgress}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${trainingProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {!currentAnalysis && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-800">Upload test results to enable training</span>
            </div>
          </div>
        )}
      </div>

      {/* Recent Training Data */}
      {modelInfo?.trainingDataSample && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Training Data</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Performance Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Response Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Error Rate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User Feedback
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {modelInfo.trainingDataSample.map((data: TrainingData) => (
                  <tr key={data.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(data.timestamp).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        data.labels.performanceCategory === 'excellent' ? 'bg-green-100 text-green-800' :
                        data.labels.performanceCategory === 'good' ? 'bg-blue-100 text-blue-800' :
                        data.labels.performanceCategory === 'fair' ? 'bg-yellow-100 text-yellow-800' :
                        data.labels.performanceCategory === 'poor' ? 'bg-orange-100 text-orange-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {data.labels.performanceCategory}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {data.features.responseTime}ms
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {data.features.errorRate.toFixed(2)}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {data.userFeedback ? (
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < data.userFeedback!.insightAccuracy
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      ) : (
                        <span className="text-gray-400">No feedback</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderPredictions = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Predictions</h3>
        
        {predictions.length === 0 ? (
          <div className="text-center py-8">
            <Eye className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No predictions yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Train the model with test data to see predictions.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {predictions.map((prediction, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      prediction.prediction.performanceCategory === 'excellent' ? 'bg-green-100 text-green-800' :
                      prediction.prediction.performanceCategory === 'good' ? 'bg-blue-100 text-blue-800' :
                      prediction.prediction.performanceCategory === 'fair' ? 'bg-yellow-100 text-yellow-800' :
                      prediction.prediction.performanceCategory === 'poor' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {prediction.prediction.performanceCategory}
                    </span>
                    <span className="text-sm text-gray-500">
                      Confidence: {(prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  
                  {prediction.prediction.anomalyDetected && (
                    <div className="flex items-center space-x-1 text-red-600">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-sm">Anomaly Detected</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Explanation</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {prediction.explanation.map((exp, i) => (
                        <li key={i} className="flex items-start space-x-2">
                          <span className="text-blue-500">•</span>
                          <span>{exp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Recommendations</h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {prediction.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start space-x-2">
                          <Lightbulb className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderFeedback = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Provide Feedback</h3>
        
        {feedbackQueue.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No predictions to review</h3>
            <p className="mt-1 text-sm text-gray-500">
              Generate predictions to provide feedback and improve the model.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {feedbackQueue.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">Prediction Review</h4>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      item.prediction.prediction.performanceCategory === 'excellent' ? 'bg-green-100 text-green-800' :
                      item.prediction.prediction.performanceCategory === 'good' ? 'bg-blue-100 text-blue-800' :
                      item.prediction.prediction.performanceCategory === 'fair' ? 'bg-yellow-100 text-yellow-800' :
                      item.prediction.prediction.performanceCategory === 'poor' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {item.prediction.prediction.performanceCategory}
                    </span>
                    <span className="text-sm text-gray-500">
                      Confidence: {(item.prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{item.prediction.prediction.recommendedAction}</p>
                </div>

                {!item.feedback ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        How accurate was this insight? (1-5 stars)
                      </label>
                      <div className="flex space-x-1">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            onClick={() => {
                              const feedback: UserFeedback = {
                                insightAccuracy: rating,
                                recommendationHelpfulness: 3,
                                anomalyDetectionAccuracy: 3
                              };
                              handleFeedback(item.id, feedback);
                            }}
                            className="p-1 hover:bg-gray-100 rounded"
                          >
                            <Star className="w-6 h-6 text-gray-300 hover:text-yellow-400" />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          const feedback: UserFeedback = {
                            insightAccuracy: 5,
                            recommendationHelpfulness: 5,
                            anomalyDetectionAccuracy: 5,
                            comments: 'Accurate prediction'
                          };
                          handleFeedback(item.id, feedback);
                        }}
                        className="flex items-center space-x-1 px-3 py-2 bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors"
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>Accurate</span>
                      </button>
                      
                      <button
                        onClick={() => {
                          const feedback: UserFeedback = {
                            insightAccuracy: 2,
                            recommendationHelpfulness: 2,
                            anomalyDetectionAccuracy: 2,
                            comments: 'Inaccurate prediction'
                          };
                          handleFeedback(item.id, feedback);
                        }}
                        className="flex items-center space-x-1 px-3 py-2 bg-red-100 text-red-800 rounded-lg hover:bg-red-200 transition-colors"
                      >
                        <ThumbsDown className="w-4 h-4" />
                        <span>Inaccurate</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-green-800 font-medium">Feedback Provided</span>
                    </div>
                    <div className="mt-2 flex items-center space-x-1">
                      <span className="text-sm text-green-700">Rating:</span>
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < item.feedback.insightAccuracy
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Model Settings</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Auto-Training</h4>
              <p className="text-sm text-gray-600">Automatically retrain model with new data</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900">Anomaly Detection</h4>
              <p className="text-sm text-gray-600">Enable automatic anomaly detection</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Training Data Management</h4>
            <div className="space-y-2">
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to clear all training data? This cannot be undone.')) {
                    selfTrainingAI.clearTrainingData();
                    loadModelInfo();
                    setPredictions([]);
                    setFeedbackQueue([]);
                  }
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
              >
                Clear Training Data
              </button>
              <p className="text-xs text-gray-500">
                This will reset the model to its initial state
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'training', name: 'Training', icon: Brain },
    { id: 'predictions', name: 'Predictions', icon: Eye },
    { id: 'feedback', name: 'Feedback', icon: MessageSquare },
    { id: 'settings', name: 'Settings', icon: Settings }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'training' && renderTraining()}
          {activeTab === 'predictions' && renderPredictions()}
          {activeTab === 'feedback' && renderFeedback()}
          {activeTab === 'settings' && renderSettings()}
        </div>
      </div>
    </div>
  );
};

export default SelfTrainingAIDashboard;