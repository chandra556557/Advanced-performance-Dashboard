import React, { useState, useEffect } from 'react';
import { advancedMLEngine } from '../utils/advancedMLEngine';
import { JMeterAnalysis } from '../types';

interface PredictionTestProps {
  theme?: 'light' | 'dark';
}

export const PredictionTest: React.FC<PredictionTestProps> = ({ theme = 'light' }) => {
  const [testResults, setTestResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateTestData = (): JMeterAnalysis => {
    const timeSeriesData = [];
    const responseTimeData = [];
    const throughputData = [];
    const stats = [];

    // Generate realistic test data with gradual changes
    for (let i = 0; i < 20; i++) {
      const timestamp = Date.now() - (20 - i) * 60000; // 1 minute intervals
      const baseResponseTime = 400 + Math.sin(i / 5) * 100 + Math.random() * 50;
      const baseThroughput = 45 + Math.cos(i / 4) * 10 + Math.random() * 5;
      const errorCount = Math.random() < 0.05 ? Math.floor(Math.random() * 3) : 0;
      const sampleCount = 100 + Math.floor(Math.random() * 20);
      const activeThreads = 50 + Math.floor(Math.random() * 30);

      timeSeriesData.push({
        timestamp,
        responseTime: baseResponseTime,
        throughput: baseThroughput,
        errorCount,
        sampleCount,
        activeThreads
      });

      responseTimeData.push({
        timestamp,
        responseTime: baseResponseTime,
        minResponseTime: baseResponseTime * 0.6,
        maxResponseTime: baseResponseTime * 1.4,
        percentile50: baseResponseTime * 0.9,
        percentile95: baseResponseTime * 1.2,
        percentile99: baseResponseTime * 1.3
      });

      throughputData.push({
        timestamp,
        throughput: baseThroughput,
        activeThreads
      });
    }

    // Generate stats
    for (let i = 0; i < 5; i++) {
      stats.push({
        label: `Endpoint_${i + 1}`,
        samples: 800 + Math.floor(Math.random() * 400),
        average: 350 + Math.random() * 300,
        min: 100 + Math.random() * 100,
        max: 600 + Math.random() * 800,
        stdDev: 40 + Math.random() * 60,
        errorCount: Math.floor(Math.random() * 10),
        errorRate: Math.random() * 2,
        throughput: 35 + Math.random() * 20,
        receivedKBytesPerSec: 80 + Math.random() * 120,
        sentKBytesPerSec: 40 + Math.random() * 60
      });
    }

    return {
      totalSamples: stats.reduce((sum, stat) => sum + stat.samples, 0),
      totalErrors: stats.reduce((sum, stat) => sum + stat.errorCount, 0),
      averageResponseTime: stats.reduce((sum, stat) => sum + stat.average, 0) / stats.length,
      maxConcurrentUsers: 80,
      testDuration: 1200, // 20 minutes
      timeSeriesData,
      responseTimeData,
      throughputData,
      stats
    };
  };

  const runPredictionTest = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const testData = generateTestData();
      
      console.log('🧪 Running Prediction Test with Real ML Engine...');
      console.log('📊 Test Data:', {
        timeSeriesPoints: testData.timeSeriesData?.length,
        avgResponseTime: testData.averageResponseTime?.toFixed(2) + 'ms',
        totalSamples: testData.totalSamples,
        totalErrors: testData.totalErrors
      });

      // Test predictions
      const predictions = await advancedMLEngine.predictPerformance(testData, 8);
      
      // Test anomaly detection
      const anomalies = await advancedMLEngine.detectAnomalies(testData);
      
      // Test classification
      const classification = await advancedMLEngine.classifyPerformance(testData);

      // Validate predictions
      const validationResults = {
        predictionsGenerated: predictions.predictions.length > 0,
        confidenceDecreases: predictions.predictions.length > 1 && 
          predictions.predictions[0].confidence > predictions.predictions[predictions.predictions.length - 1].confidence,
        realisticValues: predictions.predictions.every(p => 
          p.responseTime > 0 && p.responseTime < 10000 && p.throughput > 0 && p.throughput < 1000
        ),
        futureTimestamps: predictions.predictions.every(p => p.timestamp > Date.now()),
        riskLevelsAssigned: predictions.predictions.some(p => p.riskLevel),
        anomaliesDetected: anomalies.anomalies !== undefined,
        classificationComplete: classification.class !== undefined
      };

      setTestResults({
        testData,
        predictions,
        anomalies,
        classification,
        validation: validationResults,
        timestamp: new Date().toISOString()
      });

      console.log('✅ Prediction test completed successfully!');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('❌ Prediction test failed:', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Auto-run test on component mount
    runPredictionTest();
  }, []);

  const renderPredictionResults = () => {
    if (!testResults) return null;

    const { predictions, validation } = testResults;

    return (
      <div className="space-y-6">
        {/* Validation Status */}
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <h3 className="text-lg font-semibold mb-3">Validation Results</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(validation).map(([key, value]) => (
              <div key={key} className="flex items-center space-x-2">
                <span className={`w-3 h-3 rounded-full ${value ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}</span>
                <span className="text-xs">{value ? '✅' : '❌'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Summary */}
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <h3 className="text-lg font-semibold mb-3">Prediction Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Model</div>
              <div className="font-medium">{predictions.model}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Accuracy</div>
              <div className="font-medium">{(predictions.accuracy * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Predictions</div>
              <div className="font-medium">{predictions.predictions.length}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Training Points</div>
              <div className="font-medium">{predictions.metadata.trainingDataPoints}</div>
            </div>
          </div>
        </div>

        {/* Sample Predictions */}
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <h3 className="text-lg font-semibold mb-3">Sample Predictions</h3>
          <div className="space-y-2">
            {predictions.predictions.slice(0, 6).map((pred: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-2 rounded bg-white dark:bg-gray-700">
                <div className="flex items-center space-x-4">
                  <span className="font-medium">Hour {pred.hour}</span>
                  <span className="text-sm">RT: {pred.responseTime.toFixed(1)}ms</span>
                  <span className="text-sm">TP: {pred.throughput.toFixed(1)} req/s</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs">Conf: {(pred.confidence * 100).toFixed(1)}%</span>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    pred.riskLevel === 'critical' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                    pred.riskLevel === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300' :
                    pred.riskLevel === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                  }`}>
                    {pred.riskLevel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prediction Analysis */}
        <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
          <h3 className="text-lg font-semibold mb-3">Prediction Analysis</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Response Time Range</div>
              <div className="font-medium">
                {Math.min(...predictions.predictions.map((p: any) => p.responseTime)).toFixed(1)}ms - 
                {Math.max(...predictions.predictions.map((p: any) => p.responseTime)).toFixed(1)}ms
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Throughput Range</div>
              <div className="font-medium">
                {Math.min(...predictions.predictions.map((p: any) => p.throughput)).toFixed(1)} - 
                {Math.max(...predictions.predictions.map((p: any) => p.throughput)).toFixed(1)} req/s
              </div>
            </div>
            <div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Risk Distribution</div>
              <div className="font-medium">
                {Object.entries(
                  predictions.predictions.reduce((acc: any, p: any) => {
                    acc[p.riskLevel] = (acc[p.riskLevel] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([risk, count]) => `${risk}: ${count}`).join(', ')}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">ML Prediction Engine Test</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Real-time validation of prediction functionality
          </p>
        </div>
        
        <button
          onClick={runPredictionTest}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Testing...' : 'Run Test'}
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3">Running prediction tests...</span>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700">
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-2">Test Failed</h3>
          <p className="text-red-700 dark:text-red-400">{error}</p>
        </div>
      )}

      {testResults && !loading && !error && (
        <div>
          <div className="mb-4 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700">
            <div className="flex items-center">
              <span className="text-green-600 dark:text-green-400 font-medium">
                ✅ Prediction test completed successfully!
              </span>
              <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">
                {new Date(testResults.timestamp).toLocaleString()}
              </span>
            </div>
          </div>
          
          {renderPredictionResults()}
        </div>
      )}
    </div>
  );
};

export default PredictionTest;