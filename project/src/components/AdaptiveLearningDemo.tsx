import React, { useState, useEffect } from 'react';
import { Brain, Play, Pause, RefreshCw, TrendingUp, Zap, Target } from 'lucide-react';
import AdaptiveLearningDashboard from './AdaptiveLearningDashboard';
import { JMeterAnalysis } from '../types';

export const AdaptiveLearningDemo: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [demoData, setDemoData] = useState<JMeterAnalysis | null>(null);
  const [learningProgress, setLearningProgress] = useState(0);

  // Generate realistic demo data
  const generateDemoData = (): JMeterAnalysis => {
    const baseTime = Date.now();
    const results = [];
    
    // Generate varied test results to simulate real learning scenarios
    for (let i = 0; i < 150; i++) {
      const timestamp = baseTime + i * 1000;
      const elapsed = 200 + Math.random() * 800; // 200-1000ms response time
      const success = Math.random() > 0.1; // 90% success rate
      const bytes = 1000 + Math.random() * 5000; // 1-6KB response size
      const allThreads = 10 + Math.floor(Math.random() * 20); // 10-30 concurrent users
      
      results.push({
        timeStamp: timestamp,
        elapsed,
        success,
        bytes,
        allThreads,
        responseCode: success ? '200' : '500',
        responseMessage: success ? 'OK' : 'Internal Server Error',
        threadName: `Thread Group 1-${i + 1}`,
        dataType: 'text',
        fileName: '',
        latency: elapsed - 50,
        connect: 10,
        sampleCount: 1,
        errorCount: success ? 0 : 1,
        grpThreads: allThreads,
        URL: 'https://demo-api.example.com/test',
        threadCounts: { active: allThreads, started: allThreads, finished: 0 },
        IdleTime: 0,
        SenderCount: 1
      });
    }

    return {
      results,
      totalSamples: results.length,
      totalErrors: results.filter(r => !r.success).length,
      totalBytes: results.reduce((sum, r) => sum + r.bytes, 0),
      testDuration: 150000, // 2.5 minutes
      startTime: baseTime,
      endTime: baseTime + 150000,
      averageResponseTime: results.reduce((sum, r) => sum + r.elapsed, 0) / results.length,
      medianResponseTime: results.sort((a, b) => a.elapsed - b.elapsed)[Math.floor(results.length / 2)].elapsed,
      minResponseTime: Math.min(...results.map(r => r.elapsed)),
      maxResponseTime: Math.max(...results.map(r => r.elapsed)),
      throughput: results.reduce((sum, r) => sum + r.bytes, 0) / (150000 / 1000), // bytes per second
      errorRate: results.filter(r => !r.success).length / results.length,
      p95ResponseTime: results.sort((a, b) => a.elapsed - b.elapsed)[Math.floor(results.length * 0.95)].elapsed,
      p99ResponseTime: results.sort((a, b) => a.elapsed - b.elapsed)[Math.floor(results.length * 0.99)].elapsed,
      concurrentUsers: Math.max(...results.map(r => r.allThreads)),
      requestsPerSecond: results.length / (150000 / 1000),
      successRate: results.filter(r => r.success).length / results.length,
      averageBytesPerRequest: results.reduce((sum, r) => sum + r.bytes, 0) / results.length,
      totalRequests: results.length,
      failedRequests: results.filter(r => !r.success).length,
      successfulRequests: results.filter(r => r.success).length,
      averageLatency: results.reduce((sum, r) => sum + r.latency, 0) / results.length,
      averageConnectTime: results.reduce((sum, r) => sum + r.connect, 0) / results.length,
      standardDeviation: calculateStandardDeviation(results.map(r => r.elapsed)),
      coefficientOfVariation: calculateStandardDeviation(results.map(r => r.elapsed)) / (results.reduce((sum, r) => sum + r.elapsed, 0) / results.length),
      activeThreads: Math.max(...results.map(r => r.allThreads)),
      startedThreads: Math.max(...results.map(r => r.allThreads)),
      finishedThreads: 0,
      averageActiveThreads: results.reduce((sum, r) => sum + r.allThreads, 0) / results.length,
      averageStartedThreads: results.reduce((sum, r) => sum + r.allThreads, 0) / results.length,
      averageFinishedThreads: 0,
      threadGrowthRate: 0,
      threadCompletionRate: 0,
      averageThreadLifetime: 0,
      threadUtilization: results.reduce((sum, r) => sum + r.allThreads, 0) / results.length / Math.max(...results.map(r => r.allThreads)),
      averageResponseSize: results.reduce((sum, r) => sum + r.bytes, 0) / results.length,
      responseSizeDistribution: {
        small: results.filter(r => r.bytes < 2000).length,
        medium: results.filter(r => r.bytes >= 2000 && r.bytes < 4000).length,
        large: results.filter(r => r.bytes >= 4000).length
      },
      responseTimeDistribution: {
        fast: results.filter(r => r.elapsed < 300).length,
        normal: results.filter(r => r.elapsed >= 300 && r.elapsed < 700).length,
        slow: results.filter(r => r.elapsed >= 700).length
      },
      errorDistribution: {
        '500': results.filter(r => !r.success).length,
        '404': 0,
        '403': 0,
        '401': 0,
        '400': 0,
        'other': 0
      },
      statusCodeDistribution: {
        '200': results.filter(r => r.success).length,
        '500': results.filter(r => !r.success).length,
        '404': 0,
        '403': 0,
        '401': 0,
        '400': 0,
        'other': 0
      },
      timeBasedAnalysis: {
        hourly: generateHourlyDistribution(results),
        daily: generateDailyDistribution(results),
        weekly: generateWeeklyDistribution(results)
      },
      performanceTrends: {
        responseTimeTrend: 'stable',
        throughputTrend: 'stable',
        errorRateTrend: 'stable',
        concurrencyTrend: 'stable'
      },
      bottlenecks: [
        {
          type: 'response_time',
          severity: 'medium',
          description: 'Response times occasionally spike above 800ms',
          impact: 'User experience degradation',
          recommendations: ['Optimize database queries', 'Implement caching']
        }
      ],
      recommendations: [
        'Consider implementing response caching for frequently accessed data',
        'Monitor database connection pool usage',
        'Implement circuit breaker pattern for external dependencies'
      ],
      alerts: [
        {
          type: 'warning',
          message: 'Response time exceeded 800ms threshold',
          timestamp: baseTime + 75000,
          severity: 'medium'
        }
      ],
      metadata: {
        testName: 'Adaptive Learning Demo Test',
        testDescription: 'Demonstration of adaptive learning capabilities',
        testEnvironment: 'Demo Environment',
        testDate: new Date().toISOString(),
        testDuration: '2.5 minutes',
        totalRequests: results.length,
        concurrentUsers: Math.max(...results.map(r => r.allThreads)),
        rampUpPeriod: '30 seconds',
        testData: 'Synthetic load patterns for learning'
      }
    };
  };

  // Helper functions for demo data generation
  const calculateStandardDeviation = (values: number[]): number => {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    const avgSquaredDiff = squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
    return Math.sqrt(avgSquaredDiff);
  };

  const generateHourlyDistribution = (results: any[]) => {
    const hourly = new Array(24).fill(0);
    results.forEach(result => {
      const hour = new Date(result.timeStamp).getHours();
      hourly[hour]++;
    });
    return hourly;
  };

  const generateDailyDistribution = (results: any[]) => {
    const daily = new Array(7).fill(0);
    results.forEach(result => {
      const day = new Date(result.timeStamp).getDay();
      daily[day]++;
    });
    return daily;
  };

  const generateWeeklyDistribution = (results: any[]) => {
    const weekly = new Array(52).fill(0);
    results.forEach(result => {
      const week = Math.floor(new Date(result.timeStamp).getTime() / (7 * 24 * 60 * 60 * 1000)) % 52;
      weekly[week]++;
    });
    return weekly;
  };

  // Simulate learning process
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setLearningProgress(prev => {
          if (prev >= 100) {
            setIsRunning(false);
            return 100;
          }
          return prev + Math.random() * 10;
        });
      }, 500);

      return () => clearInterval(interval);
    }
  }, [isRunning]);

  const startDemo = () => {
    setIsRunning(true);
    setLearningProgress(0);
    setDemoData(generateDemoData());
  };

  const stopDemo = () => {
    setIsRunning(false);
  };

  const resetDemo = () => {
    setIsRunning(false);
    setLearningProgress(0);
    setDemoData(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">Adaptive Learning Demo</h1>
              </div>
              <div className="flex items-center space-x-2">
                <div className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-600">
                  Demo Mode
                </div>
                {isRunning && (
                  <div className="px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-600">
                    Learning Active
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={isRunning ? stopDemo : startDemo}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                  isRunning 
                    ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                    : 'bg-green-100 text-green-600 hover:bg-green-200'
                }`}
              >
                {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{isRunning ? 'Stop Learning' : 'Start Learning'}</span>
              </button>
              
              <button
                onClick={resetDemo}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Controls */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Learning Progress:</span>
                <span className="text-sm text-gray-900">{Math.round(learningProgress)}%</span>
              </div>
              
              {isRunning && (
                <div className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-yellow-600 animate-pulse" />
                  <span className="text-sm text-gray-700">Models updating...</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                <span className="font-medium">Demo Features:</span>
                <span className="ml-2">Self-learning models • Real-time updates • Performance insights</span>
              </div>
            </div>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${learningProgress}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Demo Information */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6 mb-6">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-purple-900 mb-2">
                Adaptive Learning System Demo
              </h3>
              <p className="text-purple-700 mb-4">
                This demo showcases our self-improving AI models that learn from test data. 
                The system continuously adapts and improves its predictions based on real performance patterns.
              </p>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-white rounded-lg p-3 border border-purple-200">
                  <div className="font-medium text-purple-900 mb-1">🧠 Smart Learning</div>
                  <div className="text-purple-700">Models adapt to your specific test patterns</div>
                </div>
                <div className="bg-white rounded-lg p-3 border border-purple-200">
                  <div className="font-medium text-purple-900 mb-1">📈 Continuous Improvement</div>
                  <div className="text-purple-700">Accuracy improves with each test run</div>
                </div>
                <div className="bg-white rounded-lg p-3 border border-purple-200">
                  <div className="font-medium text-purple-900 mb-1">🎯 Predictive Insights</div>
                  <div className="text-purple-700">Anticipate performance issues before they occur</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Adaptive Learning Dashboard */}
        {demoData && (
          <AdaptiveLearningDashboard 
            analysis={demoData}
            onLearningToggle={(enabled) => {
              console.log('Learning toggled:', enabled);
            }}
          />
        )}

        {/* Demo Instructions */}
        {!demoData && (
          <div className="text-center py-12">
            <Brain className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Ready to Start Learning?
            </h3>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Click "Start Learning" to begin the adaptive learning demo. 
              The system will generate realistic test data and show how AI models improve over time.
            </p>
            <button
              onClick={startDemo}
              className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors mx-auto"
            >
              <Play className="h-4 w-4" />
              <span>Start Learning Demo</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdaptiveLearningDemo;
