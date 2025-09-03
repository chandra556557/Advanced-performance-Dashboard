import React, { useState, useEffect } from 'react';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Clock, Zap, BarChart3, Activity } from 'lucide-react';
import { optimizedMLEngine } from '../utils/optimizedMLEngine';
import { JMeterAnalysis } from '../types';

interface PredictiveAnalyticsTestProps {
  jmeterAnalysis?: JMeterAnalysis | null;
}

export const PredictiveAnalyticsTest: React.FC<PredictiveAnalyticsTestProps> = ({ jmeterAnalysis }) => {
  const [testResults, setTestResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [testData, setTestData] = useState<JMeterAnalysis | null>(null);

  // Generate test data if no JMeter analysis is provided
  useEffect(() => {
    if (!jmeterAnalysis) {
      const mockData: JMeterAnalysis = {
        testId: 'test-predictive-analytics',
        testName: 'Predictive Analytics Test',
        totalSamples: 1000,
        totalErrors: 25,
        averageResponseTime: 750,
        minResponseTime: 200,
        maxResponseTime: 2500,
        throughput: 150,
        errorRate: 2.5,
        maxConcurrentUsers: 50,
        testDuration: 3600000, // 1 hour
        startTime: Date.now() - 3600000,
        endTime: Date.now(),
        responseTimeOverTime: Array.from({ length: 60 }, (_, i) => ({
          timestamp: Date.now() - (60 - i) * 60000,
          value: 500 + Math.sin(i * 0.1) * 200 + Math.random() * 100
        })),
        throughputOverTime: Array.from({ length: 60 }, (_, i) => ({
          timestamp: Date.now() - (60 - i) * 60000,
          value: 100 + Math.cos(i * 0.1) * 50 + Math.random() * 30
        })),
        errorRateOverTime: Array.from({ length: 60 }, (_, i) => ({
          timestamp: Date.now() - (60 - i) * 60000,
          value: Math.max(0, 2 + Math.sin(i * 0.2) * 3 + Math.random() * 2)
        }))
      };
      setTestData(mockData);
    } else {
      setTestData(jmeterAnalysis);
    }
  }, [jmeterAnalysis]);

  const runPredictiveAnalyticsTest = async () => {
    if (!testData) return;

    setLoading(true);
    setError(null);
    setTestResults(null);

    try {
      console.log('🧠 Starting Predictive Analytics Test...');
      console.log('📊 Test Data:', testData);

      // Test 1: Performance Prediction
      console.log('🔮 Testing Performance Prediction...');
      const performancePrediction = await optimizedMLEngine.predictPerformance(testData, 24);
      console.log('✅ Performance Prediction Result:', performancePrediction);

      // Test 2: Capacity Prediction
      console.log('📈 Testing Capacity Prediction...');
      const capacityPrediction = await optimizedMLEngine.predictCapacity(testData);
      console.log('✅ Capacity Prediction Result:', capacityPrediction);

      // Test 3: Anomaly Detection
      console.log('🚨 Testing Anomaly Detection...');
      const anomalyDetection = await optimizedMLEngine.detectAnomalies(testData);
      console.log('✅ Anomaly Detection Result:', anomalyDetection);

      // Test 4: Pattern Analysis
      console.log('🔍 Testing Pattern Analysis...');
      const patternAnalysis = await optimizedMLEngine.analyzePatterns(testData);
      console.log('✅ Pattern Analysis Result:', patternAnalysis);

      // Test 5: Performance Classification
      console.log('📊 Testing Performance Classification...');
      const performanceClassification = await optimizedMLEngine.classifyPerformance(testData);
      console.log('✅ Performance Classification Result:', performanceClassification);

      // Compile results
      const results = {
        performancePrediction,
        capacityPrediction,
        anomalyDetection,
        patternAnalysis,
        performanceClassification,
        timestamp: new Date().toISOString(),
        testDataSummary: {
          totalSamples: testData.totalSamples,
          averageResponseTime: testData.averageResponseTime,
          throughput: testData.throughput,
          errorRate: testData.errorRate,
          dataPoints: testData.responseTimeOverTime?.length || 0
        }
      };

      setTestResults(results);
      console.log('🎉 Predictive Analytics Test Completed Successfully!');

    } catch (err) {
      console.error('❌ Predictive Analytics Test Failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const renderTestResult = (title: string, result: any, icon: React.ReactNode) => (
    <div className="p-4 border border-gray-200 rounded-lg mb-4">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>
      
      {result ? (
        <div className="space-y-2">
          <pre className="text-sm bg-gray-50 p-3 rounded overflow-auto max-h-40">
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      ) : (
        <p className="text-gray-500">No result available</p>
      )}
    </div>
  );

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Brain className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Predictive Analytics Test</h2>
          <p className="text-gray-600">Debug and test predictive analytics functionality</p>
        </div>
      </div>

      {/* Test Controls */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={runPredictiveAnalyticsTest}
            disabled={loading || !testData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Running Tests...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Run Predictive Analytics Test
              </>
            )}
          </button>
          
          {testData && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">Test Data:</span> {testData.totalSamples} samples, 
              {testData.averageResponseTime}ms avg response time, 
              {testData.throughput} req/s throughput
            </div>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 text-red-800">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">Test Error:</span>
          </div>
          <p className="text-red-700 mt-2">{error}</p>
        </div>
      )}

      {/* Test Results */}
      {testResults && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold mb-4">Test Results</h3>
          
          {renderTestResult(
            'Performance Prediction (24h)',
            testResults.performancePrediction,
            <TrendingUp className="w-5 h-5 text-blue-600" />
          )}
          
          {renderTestResult(
            'Capacity Prediction',
            testResults.capacityPrediction,
            <BarChart3 className="w-5 h-5 text-green-600" />
          )}
          
          {renderTestResult(
            'Anomaly Detection',
            testResults.anomalyDetection,
            <AlertTriangle className="w-5 h-5 text-orange-600" />
          )}
          
          {renderTestResult(
            'Pattern Analysis',
            testResults.patternAnalysis,
            <Activity className="w-5 h-5 text-purple-600" />
          )}
          
          {renderTestResult(
            'Performance Classification',
            testResults.performanceClassification,
            <CheckCircle className="w-5 h-5 text-green-600" />
          )}

          {/* Summary */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">Test Summary</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Test Data Points:</span>
                <div className="font-medium">{testResults.testDataSummary.dataPoints}</div>
              </div>
              <div>
                <span className="text-gray-600">Avg Response Time:</span>
                <div className="font-medium">{testResults.testDataSummary.averageResponseTime}ms</div>
              </div>
              <div>
                <span className="text-gray-600">Throughput:</span>
                <div className="font-medium">{testResults.testDataSummary.throughput} req/s</div>
              </div>
              <div>
                <span className="text-gray-600">Error Rate:</span>
                <div className="font-medium">{testResults.testDataSummary.errorRate}%</div>
              </div>
            </div>
            <div className="mt-2 text-xs text-blue-600">
              Test completed at: {new Date(testResults.timestamp).toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictiveAnalyticsTest;
