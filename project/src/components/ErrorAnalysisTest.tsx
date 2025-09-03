import React, { useState, useEffect } from 'react';
import { Bug, AlertTriangle, CheckCircle, Clock, Database, Server, Network } from 'lucide-react';
import ErrorAnalysisDashboard from './ErrorAnalysisDashboard';
import { JMeterAnalysis } from '../types';

interface ErrorAnalysisTestProps {
  jmeterAnalysis?: JMeterAnalysis;
}

export const ErrorAnalysisTest: React.FC<ErrorAnalysisTestProps> = ({ jmeterAnalysis }) => {
  const [testData, setTestData] = useState<JMeterAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (jmeterAnalysis) {
      setTestData(jmeterAnalysis);
    } else {
      // Create test data with errors if none provided
      createTestDataWithErrors();
    }
  }, [jmeterAnalysis]);

  const createTestDataWithErrors = () => {
    const testAnalysis: JMeterAnalysis = {
      totalSamples: 1000,
      totalErrors: 150, // 15% error rate for testing
      averageResponseTime: 250,
      minResponseTime: 100,
      maxResponseTime: 1500,
      medianResponseTime: 200,
      percentile90: 400,
      percentile95: 600,
      percentile99: 1200,
      throughput: 100,
      errorRate: 15,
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
        value: 10 + Math.random() * 10 // Higher error rate for testing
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
        '500': 60, // Server errors
        '404': 30, // Not found
        '403': 20, // Forbidden
        '408': 25, // Timeout
        '502': 15  // Bad gateway
      },
      labelBreakdown: [
        {
          label: 'Home Page',
          samples: 400,
          errors: 20,
          averageResponseTime: 150,
          throughput: 40
        },
        {
          label: 'Search API',
          samples: 300,
          errors: 60, // High error rate
          averageResponseTime: 300,
          throughput: 30
        },
        {
          label: 'Database Query',
          samples: 300,
          errors: 70, // Very high error rate
          averageResponseTime: 450,
          throughput: 30
        }
      ],
      // Add results array with error samples for testing
      results: Array.from({ length: 1000 }, (_, i) => {
        const isError = i < 150; // 15% error rate
        const errorTypes = ['500', '404', '403', '408', '502'];
        const errorType = errorTypes[Math.floor(Math.random() * errorTypes.length)];
        
        return {
          timeStamp: Date.now() - (1000 - i) * 3600,
          elapsed: isError ? 1000 + Math.random() * 2000 : 100 + Math.random() * 300,
          label: ['Home Page', 'Search API', 'Database Query'][Math.floor(Math.random() * 3)],
          responseCode: isError ? errorType : '200',
          responseMessage: isError ? 'Error' : 'OK',
          threadName: `Thread Group 1-${(i % 10) + 1}`,
          success: !isError,
          bytes: isError ? 0 : 1024 + Math.random() * 2048,
          latency: isError ? 800 + Math.random() * 1000 : 50 + Math.random() * 200,
          grpThreads: Math.min(10, Math.max(1, Math.ceil(i / 100))),
          allThreads: Math.min(10, Math.max(1, Math.ceil(i / 100))),
          connect: isError ? 500 + Math.random() * 1000 : 10 + Math.random() * 50,
          sentBytes: isError ? 0 : 512 + Math.random() * 1024,
          url: isError ? '/api/error' : '/api/success'
        };
      })
    };

    setTestData(testAnalysis);
  };

  const handleTestErrorAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🧪 Testing Error Analysis Dashboard...');
      console.log('📊 Test Data:', testData);
      console.log('🐛 Error Count:', testData?.totalErrors);
      console.log('📈 Error Rate:', testData?.errorRate + '%');
      
      // Simulate some processing time
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('✅ Error Analysis test completed successfully!');
      
    } catch (err) {
      console.error('❌ Error Analysis test failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  if (!testData) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center py-8">
          <Bug className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Loading Test Data</h3>
          <p className="text-gray-600">Preparing Error Analysis test environment...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Test Header */}
      <div className="mb-6 p-4 bg-red-50 rounded-lg border border-red-200">
        <div className="flex items-center gap-3 mb-4">
          <Bug className="w-8 h-8 text-red-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Error Analysis Dashboard Test</h2>
            <p className="text-gray-600">Testing the Error Analysis functionality with sample error data</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Total Samples</div>
            <div className="text-2xl font-bold text-blue-600">{testData.totalSamples.toLocaleString()}</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Total Errors</div>
            <div className="text-2xl font-bold text-red-600">{testData.totalErrors.toLocaleString()}</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Error Rate</div>
            <div className="text-2xl font-bold text-orange-600">{testData.errorRate.toFixed(1)}%</div>
          </div>
          <div className="p-3 bg-white rounded-lg border">
            <div className="text-sm text-gray-600">Error Types</div>
            <div className="text-2xl font-bold text-purple-600">{Object.keys(testData.errorDistribution).length}</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleTestErrorAnalysis}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Testing...
              </>
            ) : (
              <>
                <Bug className="w-4 h-4" />
                Test Error Analysis
              </>
            )}
          </button>
          
          <button
            onClick={createTestDataWithErrors}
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

      {/* Error Distribution Preview */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-3">Error Distribution Preview</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(testData.errorDistribution).map(([code, count]) => (
            <div key={code} className="p-3 bg-white rounded-lg border text-center">
              <div className="text-lg font-bold text-red-600">{code}</div>
              <div className="text-sm text-gray-600">{count} errors</div>
            </div>
          ))}
        </div>
      </div>

      {/* Error Analysis Dashboard */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 bg-gradient-to-r from-red-600 to-orange-600 text-white">
          <h3 className="text-lg font-semibold">Error Analysis Dashboard</h3>
          <p className="text-red-100 text-sm">Comprehensive error analysis and debugging tools</p>
        </div>
        
        <div className="p-6">
          <ErrorAnalysisDashboard 
            analysis={testData}
            className=""
          />
        </div>
      </div>

      {/* Debug Information */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-semibold text-gray-900 mb-2">Debug Information</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Test data contains {testData.totalSamples} samples with {testData.totalErrors} errors</p>
          <p>• Error rate: {testData.errorRate.toFixed(1)}%</p>
          <p>• Error types: {Object.keys(testData.errorDistribution).join(', ')}</p>
          <p>• Results array length: {testData.results?.length || 0}</p>
          <p>• Check browser console for detailed error analysis logs</p>
        </div>
      </div>
    </div>
  );
};

export default ErrorAnalysisTest;
