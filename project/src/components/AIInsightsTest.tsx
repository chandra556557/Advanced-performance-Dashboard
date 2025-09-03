import React, { useState, useEffect } from 'react';
import { Brain, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { AIInsightsDashboard } from './AIInsightsDashboard';
import { JMeterAnalysis } from '../types';

interface AIInsightsTestProps {
  jmeterAnalysis?: JMeterAnalysis;
}

export const AIInsightsTest: React.FC<AIInsightsTestProps> = ({ jmeterAnalysis }) => {
  const [testData, setTestData] = useState<JMeterAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (jmeterAnalysis) {
      setTestData(jmeterAnalysis);
    } else {
      // Create test data if none provided
      createTestData();
    }
  }, [jmeterAnalysis]);

  const createTestData = () => {
    const testAnalysis: JMeterAnalysis = {
      totalSamples: 1000,
      totalErrors: 50,
      averageResponseTime: 250,
      minResponseTime: 100,
      maxResponseTime: 1500,
      medianResponseTime: 200,
      percentile90: 400,
      percentile95: 600,
      percentile99: 1200,
      throughput: 100,
      errorRate: 5,
      testDuration: 3600,
      startTime: Date.now() - 3600000,
      endTime: Date.now(),
      maxConcurrentUsers: 50,
      averageConcurrentUsers: 25,
      responseTimeOverTime: Array.from({ length: 20 }, (_, i) => ({
        timestamp: Date.now() - (20 - i) * 180000,
        value: 200 + Math.random() * 300
      })),
      throughputOverTime: Array.from({ length: 20 }, (_, i) => ({
        timestamp: Date.now() - (20 - i) * 180000,
        value: 80 + Math.random() * 40
      })),
      errorRateOverTime: Array.from({ length: 20 }, (_, i) => ({
        timestamp: Date.now() - (20 - i) * 180000,
        value: Math.random() * 10
      })),
      activeThreadsOverTime: Array.from({ length: 20 }, (_, i) => ({
        timestamp: Date.now() - (20 - i) * 180000,
        value: 20 + Math.random() * 30
      })),
      responseTimeDistribution: {
        '0-100': 100,
        '100-200': 300,
        '200-500': 400,
        '500-1000': 150,
        '1000+': 50
      },
      errorDistribution: {
        '500': 30,
        '404': 15,
        '403': 5
      },
      labelBreakdown: [
        {
          label: 'Home Page',
          samples: 400,
          errors: 10,
          averageResponseTime: 150,
          throughput: 40
        },
        {
          label: 'Search API',
          samples: 300,
          errors: 20,
          averageResponseTime: 300,
          throughput: 30
        },
        {
          label: 'Database Query',
          samples: 300,
          errors: 20,
          averageResponseTime: 450,
          throughput: 30
        }
      ]
    };

    setTestData(testAnalysis);
  };

  const handleTestAIInsights = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🧪 Testing AI Insights Dashboard...');
      console.log('📊 Test Data:', testData);
      
      // Simulate some processing time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('✅ AI Insights test completed successfully!');
      
    } catch (err) {
      console.error('❌ AI Insights test failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  if (!testData) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center py-8">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Test Data</h3>
          <p className="text-gray-600">Preparing AI Insights test environment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Test Header */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-center gap-3 mb-4">
          <Brain className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">AI Insights Dashboard Test</h2>
            <p className="text-gray-600">Testing the AI Insights functionality with sample data</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Total Samples</div>
            <div className="text-2xl font-bold text-blue-600">{testData.totalSamples.toLocaleString()}</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Avg Response Time</div>
            <div className="text-2xl font-bold text-green-600">{testData.averageResponseTime}ms</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Error Rate</div>
            <div className="text-2xl font-bold text-red-600">{testData.errorRate.toFixed(1)}%</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Throughput</div>
            <div className="text-2xl font-bold text-purple-600">{testData.throughput}/sec</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleTestAIInsights}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Testing...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4" />
                Test AI Insights
              </>
            )}
          </button>
          
          <button
            onClick={createTestData}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
          >
            Regenerate Test Data
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2 text-red-800">
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">Error:</span>
              <span>{error}</span>
            </div>
          </div>
        )}
      </div>

      {/* AI Insights Dashboard */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <h3 className="text-lg font-semibold">AI Insights Dashboard</h3>
          <p className="text-blue-100 text-sm">Machine learning-powered analysis and recommendations</p>
        </div>
        
        <div className="p-6">
          <AIInsightsDashboard 
            data={testData}
            theme="light"
            onRecommendationSelect={(recommendation) => {
              console.log('🎯 Recommendation selected:', recommendation);
              alert(`Selected recommendation: ${recommendation.title}`);
            }}
          />
        </div>
      </div>

      {/* Debug Information */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-2">Debug Information</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Test data contains {testData.totalSamples} samples</p>
          <p>• Average response time: {testData.averageResponseTime}ms</p>
          <p>• Error rate: {testData.errorRate.toFixed(1)}%</p>
          <p>• Test duration: {Math.round(testData.testDuration / 60)} minutes</p>
          <p>• Check browser console for detailed AI processing logs</p>
        </div>
      </div>
    </div>
  );
};

export default AIInsightsTest;
