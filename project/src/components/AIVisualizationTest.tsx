import React, { useState, useEffect } from 'react';
import { Brain, Eye, BarChart3, TrendingUp, AlertTriangle, CheckCircle, Zap, Activity } from 'lucide-react';
import { AIVisualizationDashboard } from './AIVisualizationDashboard';
import { JMeterAnalysis } from '../types';
import { AIAnalysisResult } from '../types/aiAnalysis';

interface AIVisualizationTestProps {
  jmeterAnalysis?: JMeterAnalysis | null;
}

export const AIVisualizationTest: React.FC<AIVisualizationTestProps> = ({ jmeterAnalysis }) => {
  const [testData, setTestData] = useState<JMeterAnalysis | null>(null);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate comprehensive test data if no JMeter analysis is provided
  useEffect(() => {
    if (!jmeterAnalysis) {
      const mockData: JMeterAnalysis = {
        testId: 'ai-visualization-test',
        testName: 'AI Visualization Test',
        totalSamples: 5000,
        totalErrors: 125,
        averageResponseTime: 850,
        minResponseTime: 150,
        maxResponseTime: 3500,
        throughput: 200,
        errorRate: 2.5,
        maxConcurrentUsers: 100,
        testDuration: 7200000, // 2 hours
        startTime: Date.now() - 7200000,
        endTime: Date.now(),
        
        // Response time over time data
        responseTimeOverTime: Array.from({ length: 120 }, (_, i) => ({
          timestamp: Date.now() - (120 - i) * 60000,
          value: 600 + Math.sin(i * 0.1) * 300 + Math.random() * 200
        })),
        
        // Throughput over time data
        throughputOverTime: Array.from({ length: 120 }, (_, i) => ({
          timestamp: Date.now() - (120 - i) * 60000,
          value: 150 + Math.cos(i * 0.15) * 80 + Math.random() * 60
        })),
        
        // Error rate over time data
        errorRateOverTime: Array.from({ length: 120 }, (_, i) => ({
          timestamp: Date.now() - (120 - i) * 60000,
          value: Math.max(0, 2 + Math.sin(i * 0.2) * 3 + Math.random() * 2)
        })),
        
        // Response time data for detailed analysis
        responseTimeData: Array.from({ length: 120 }, (_, i) => ({
          timestamp: Date.now() - (120 - i) * 60000,
          responseTime: 600 + Math.sin(i * 0.1) * 300 + Math.random() * 200,
          sampleCount: 40 + Math.random() * 20
        })),
        
        // Throughput data for detailed analysis
        throughputData: Array.from({ length: 120 }, (_, i) => ({
          timestamp: Date.now() - (120 - i) * 60000,
          throughput: 150 + Math.cos(i * 0.15) * 80 + Math.random() * 60,
          activeThreads: 50 + Math.sin(i * 0.1) * 30 + Math.random() * 20
        })),
        
        // Time series data
        timeSeriesData: Array.from({ length: 120 }, (_, i) => ({
          timestamp: Date.now() - (120 - i) * 60000,
          sampleCount: 40 + Math.random() * 20,
          errorCount: Math.floor(Math.random() * 5),
          responseTime: 600 + Math.sin(i * 0.1) * 300 + Math.random() * 200
        })),
        
        // Individual results for anomaly detection
        results: Array.from({ length: 5000 }, (_, i) => ({
          elapsed: 600 + Math.sin(i * 0.01) * 300 + Math.random() * 200,
          success: Math.random() > 0.025, // 2.5% error rate
          timestamp: Date.now() - (5000 - i) * 1440, // Spread over test duration
          threadName: `Thread-${Math.floor(i / 100) + 1}`,
          label: `API-Endpoint-${Math.floor(i / 500) + 1}`,
          responseCode: Math.random() > 0.025 ? '200' : '500',
          responseMessage: Math.random() > 0.025 ? 'OK' : 'Internal Server Error'
        })),
        
        // Statistics for endpoint comparison
        stats: [
          { label: '/api/users', average: 450, throughput: 180, errorRate: 1.2, samples: 1200 },
          { label: '/api/products', average: 680, throughput: 150, errorRate: 2.1, samples: 900 },
          { label: '/api/orders', average: 920, throughput: 120, errorRate: 3.5, samples: 600 },
          { label: '/api/payments', average: 750, throughput: 90, errorRate: 4.2, samples: 450 },
          { label: '/api/inventory', average: 380, throughput: 200, errorRate: 0.8, samples: 1500 },
          { label: '/api/notifications', average: 1100, throughput: 80, errorRate: 5.1, samples: 400 },
          { label: '/api/analytics', average: 850, throughput: 110, errorRate: 2.8, samples: 700 },
          { label: '/api/reports', average: 1200, throughput: 60, errorRate: 6.2, samples: 300 },
          { label: '/api/settings', average: 320, throughput: 250, errorRate: 0.5, samples: 1800 },
          { label: '/api/backup', average: 1500, throughput: 40, errorRate: 7.5, samples: 200 }
        ]
      };
      
      setTestData(mockData);
    } else {
      setTestData(jmeterAnalysis);
    }
  }, [jmeterAnalysis]);

  // Generate mock AI analysis result
  useEffect(() => {
    if (testData) {
      const mockAiResult: AIAnalysisResult = {
        id: 'ai-visualization-test',
        timestamp: Date.now(),
        confidence: 87.5,
        analysisType: 'pattern_recognition',
        insights: {
          naturalLanguageSummary: 'Performance analysis shows stable response times with occasional spikes during peak hours. Error rates are within acceptable limits but show increasing trend.',
          keyFindings: [
            {
              id: 'finding-1',
              title: 'Performance Degradation Pattern',
              description: 'Detected performance degradation pattern in /api/orders endpoint',
              category: 'performance',
              importance: 'high',
              metrics: [
                { name: 'Response Time', value: 920, unit: 'ms', trend: 'degrading' },
                { name: 'Error Rate', value: 3.5, unit: '%', trend: 'degrading' }
              ],
              implications: ['User experience degradation', 'Potential revenue impact'],
              recommendations: ['Scale up database connection pool', 'Implement caching']
            }
          ],
          actionableInsights: [
            {
              id: 'insight-1',
              title: 'Database Connection Pool Optimization',
              description: 'Scale up database connection pool to reduce response time',
              priority: 'high',
              effort: 'medium_effort',
              impact: { performanceGain: 20, costSaving: 0, riskReduction: 15 },
              actions: {
                immediate: ['Monitor current connection usage'],
                shortTerm: ['Increase connection pool size'],
                longTerm: ['Implement connection pooling best practices']
              },
              metrics: ['Response Time', 'Database Connections'],
              successCriteria: ['Response time reduction by 15-20%']
            }
          ],
          riskAssessment: {
            overallRisk: 'medium',
            riskFactors: [
              {
                id: 'risk-1',
                category: 'performance',
                description: 'Response time degradation in critical endpoints',
                probability: 0.7,
                impact: 0.6,
                riskScore: 0.42,
                mitigation: ['Implement caching', 'Scale resources'],
                monitoring: ['Response time trends', 'Error rate patterns']
              }
            ],
            mitigation: {
              immediate: ['Monitor critical endpoints'],
              planned: ['Implement performance optimizations'],
              monitoring: ['Set up alerting for response time thresholds']
            },
            businessImpact: {
              availability: 0.95,
              performance: 0.75,
              revenue: 0.85,
              reputation: 0.80
            }
          }
        },
        anomalies: {
          performanceAnomalies: [
            {
              id: 'anomaly-1',
              type: 'response_time_spike',
              description: 'Response time spike detected in /api/payments',
              severity: 'high',
              detectionTime: Date.now() - 3600000,
              affectedMetrics: [
                {
                  metric: 'Response Time',
                  baseline: 750,
                  anomalousValue: 2800,
                  deviationScore: 2.7
                }
              ],
              possibleCauses: ['Database connection exhaustion', 'External API timeout'],
              recommendedActions: ['Scale database connections', 'Implement circuit breaker'],
              similarIncidents: []
            }
          ],
          trafficAnomalies: [],
          errorAnomalies: [],
          securityAnomalies: []
        }
      };
      
      setAiResult(mockAiResult);
    }
  }, [testData]);

  const runVisualizationTest = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('🔍 Starting AI Visualization Test...');
      console.log('📊 Test Data:', testData);
      console.log('🤖 AI Result:', aiResult);

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('✅ AI Visualization Test Completed Successfully!');

    } catch (err) {
      console.error('❌ AI Visualization Test Failed:', err);
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Eye className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">AI Visualization Dashboard Test</h2>
          <p className="text-gray-600">Test AI-powered data visualization with real JMeter data</p>
        </div>
      </div>

      {/* Test Controls */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={runVisualizationTest}
            disabled={loading || !testData}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Running Test...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Run Visualization Test
              </>
            )}
          </button>
          
          {testData && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">Test Data:</span> {testData.totalSamples} samples, 
              {testData.averageResponseTime}ms avg response time, 
              {testData.throughput} req/s throughput, 
              {testData.errorRate}% error rate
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

      {/* Data Summary */}
      {testData && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-800 mb-3">Data Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Total Samples:</span>
              <div className="font-medium">{testData.totalSamples.toLocaleString()}</div>
            </div>
            <div>
              <span className="text-gray-600">Avg Response Time:</span>
              <div className="font-medium">{testData.averageResponseTime}ms</div>
            </div>
            <div>
              <span className="text-gray-600">Throughput:</span>
              <div className="font-medium">{testData.throughput} req/s</div>
            </div>
            <div>
              <span className="text-gray-600">Error Rate:</span>
              <div className="font-medium">{testData.errorRate}%</div>
            </div>
            <div>
              <span className="text-gray-600">Data Points:</span>
              <div className="font-medium">{testData.responseTimeOverTime?.length || 0}</div>
            </div>
            <div>
              <span className="text-gray-600">Endpoints:</span>
              <div className="font-medium">{testData.stats?.length || 0}</div>
            </div>
            <div>
              <span className="text-gray-600">Test Duration:</span>
              <div className="font-medium">{Math.round(testData.testDuration / 60000)} minutes</div>
            </div>
            <div>
              <span className="text-gray-600">Max Users:</span>
              <div className="font-medium">{testData.maxConcurrentUsers}</div>
            </div>
          </div>
        </div>
      )}

      {/* AI Result Summary */}
      {aiResult && (
        <div className="mb-6 p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-3">AI Analysis Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">AI Confidence:</span>
              <div className="font-medium">{aiResult.confidence}%</div>
            </div>
            <div>
              <span className="text-gray-600">Anomalies Detected:</span>
              <div className="font-medium">{aiResult.anomalies?.performanceAnomalies?.length || 0}</div>
            </div>
            <div>
              <span className="text-gray-600">Key Findings:</span>
              <div className="font-medium">{aiResult.insights?.keyFindings?.length || 0}</div>
            </div>
            <div>
              <span className="text-gray-600">Data Quality:</span>
              <div className="font-medium">
                {testData?.results?.length > 1000 ? 'Excellent' : 
                 testData?.results?.length > 500 ? 'Good' : 'Fair'}
              </div>
            </div>
          </div>
          <div className="mt-3">
            <span className="text-gray-600 text-sm">Summary:</span>
            <p className="text-sm text-gray-700 mt-1">
              {aiResult.insights?.naturalLanguageSummary || 'No summary available'}
            </p>
          </div>
          <div className="mt-3">
            <span className="text-gray-600 text-sm">Key Findings:</span>
            <ul className="mt-1 space-y-1">
              {aiResult.insights?.keyFindings?.slice(0, 2).map((finding, index) => (
                <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                  <CheckCircle className="w-3 h-3 text-green-500 mt-0.5 flex-shrink-0" />
                  {finding.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* AI Visualization Dashboard */}
      {testData && aiResult && (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <h3 className="font-semibold text-gray-800">AI Visualization Dashboard</h3>
            <p className="text-sm text-gray-600">Interactive charts powered by AI analysis</p>
          </div>
          <div className="p-4">
            <AIVisualizationDashboard 
              jmeterAnalysis={testData}
              aiResult={aiResult}
              historicalData={[testData]} // Using same data as historical for demo
            />
          </div>
        </div>
      )}

      {/* Test Status */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Activity className="w-4 h-4" />
          <span>Test Status: {testData && aiResult ? 'Ready' : 'Loading...'}</span>
          {testData && aiResult && (
            <>
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Visualization Dashboard Loaded Successfully</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIVisualizationTest;
