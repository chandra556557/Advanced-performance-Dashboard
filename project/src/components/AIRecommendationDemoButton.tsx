import React from 'react';
import { Brain, Sparkles, Lightbulb, AlertTriangle } from 'lucide-react';
import { JMeterAnalysis, JMeterResult, AggregateStats, DetailedTimeSeriesData, AggregatedResponseTimeData, ThroughputData, ErrorAnalysis } from '../types';

interface AIRecommendationDemoButtonProps {
  onDemoLoad: (analysis: JMeterAnalysis) => void;
  className?: string;
}

export const AIRecommendationDemoButton: React.FC<AIRecommendationDemoButtonProps> = ({
  onDemoLoad,
  className = ''
}) => {
  const generateAIRecommendationDemoData = (): JMeterAnalysis => {
    const baseTime = Date.now() - 300000; // 5 minutes ago
    
    // Generate sample JMeter results with performance issues to trigger AI recommendations
    const results: JMeterResult[] = [];
    const endpoints = [
      '/api/users/login',
      '/api/products/search', 
      '/api/orders/create',
      '/api/payments/process',
      '/api/dashboard/metrics',
      '/api/inventory/update',
      '/api/reports/generate',
      '/api/analytics/process'
    ];

    // Generate 1000 sample results with exactly 67% error rate for Real AI testing
    const totalSamples = 1000;
    const targetErrorRate = 0.67; // 67% error rate to match user's scenario
    const targetErrors = Math.floor(totalSamples * targetErrorRate);
    
    for (let i = 0; i < totalSamples; i++) {
      const timestamp = baseTime + (i * 300); // 300ms intervals
      const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
      const threadNum = Math.floor(Math.random() * 200) + 1;
      
      // Force exactly 67% error rate
      const shouldError = i < targetErrors;
      let responseTime = Math.floor(Math.random() * 400) + 100;
      let success = !shouldError;
      let responseCode = '200';
      let responseMessage = 'OK';
      
      if (shouldError) {
        // Distribute errors across different types to create realistic failure patterns
        const errorType = Math.random();
        if (errorType < 0.4) {
          // 40% of errors - Server errors (500)
          responseCode = '500';
          responseMessage = 'Internal Server Error';
          responseTime = Math.floor(Math.random() * 3000) + 1000;
        } else if (errorType < 0.6) {
          // 20% of errors - Service unavailable (503)
          responseCode = '503';
          responseMessage = 'Service Unavailable';
          responseTime = Math.floor(Math.random() * 1500) + 500;
        } else if (errorType < 0.75) {
          // 15% of errors - Timeout errors (408)
          responseCode = '408';
          responseMessage = 'Request Timeout';
          responseTime = 30000;
        } else if (errorType < 0.85) {
          // 10% of errors - Bad gateway (502)
          responseCode = '502';
          responseMessage = 'Bad Gateway';
          responseTime = Math.floor(Math.random() * 2000) + 800;
        } else if (errorType < 0.95) {
          // 10% of errors - Too many requests (429)
          responseCode = '429';
          responseMessage = 'Too Many Requests';
          responseTime = Math.floor(Math.random() * 1000) + 300;
        } else {
          // 5% of errors - Not found (404)
          responseCode = '404';
          responseMessage = 'Not Found';
          responseTime = Math.floor(Math.random() * 200) + 50;
        }
      } else {
        // Successful requests have normal response times
        responseTime = Math.floor(Math.random() * 800) + 100;
      }

      results.push({
        timeStamp: timestamp,
        elapsed: responseTime,
        label: endpoint,
        responseCode,
        responseMessage,
        threadName: `Thread Group 1-${threadNum}`,
        success,
        bytes: Math.floor(Math.random() * 8000) + 1000,
        latency: Math.floor(responseTime * 0.9),
        grpThreads: threadNum,
        allThreads: threadNum,
        connect: Math.floor(Math.random() * 100) + 20,
        sentBytes: Math.floor(Math.random() * 2000) + 500,
        url: `https://api.example.com${endpoint}`
      });
    }

    // Generate aggregate stats that show clear performance problems
    const stats: AggregateStats[] = [
      {
        label: '/api/orders/create',
        samples: 220,
        average: 3250,  // Very slow
        median: 2800,
        min: 156,
        max: 8456,
        errorRate: 8.5,  // High error rate
        throughput: 4.2,  // Low throughput
        percentile90: 5987,
        percentile95: 7345,
        percentile99: 8456,
        errorDistribution: { '500': 12, '503': 6, '408': 1 },
        bandwidth: 3200,
        stdDev: 1850  // High variance
      },
      {
        label: '/api/reports/generate',
        samples: 85,
        average: 5650,  // Extremely slow
        median: 5200,
        min: 2800,
        max: 12000,
        errorRate: 4.7,
        throughput: 1.8,  // Very low throughput
        percentile90: 8900,
        percentile95: 10500,
        percentile99: 12000,
        errorDistribution: { '500': 3, '408': 1 },
        bandwidth: 4500,
        stdDev: 2200
      },
      {
        label: '/api/products/search',
        samples: 380,
        average: 1850,  // Moderately slow
        median: 1600,
        min: 200,
        max: 30000,  // Occasional timeouts
        errorRate: 12.1,  // High error rate
        throughput: 8.5,
        percentile90: 3200,
        percentile95: 5600,
        percentile99: 15000,
        errorDistribution: { '408': 25, '500': 18, '503': 3 },
        bandwidth: 1850,
        stdDev: 2100
      },
      {
        label: '/api/payments/process',
        samples: 125,
        average: 2100,
        median: 1800,
        min: 800,
        max: 6500,
        errorRate: 6.4,
        throughput: 6.2,
        percentile90: 3800,
        percentile95: 4900,
        percentile99: 6500,
        errorDistribution: { '503': 6, '500': 2 },
        bandwidth: 2800,
        stdDev: 980
      }
    ];

    // Generate time series data showing performance degradation
    const timeSeriesData: DetailedTimeSeriesData[] = [];
    for (let i = 0; i < 300; i++) {
      const timestamp = baseTime + (i * 1000);
      const loadFactor = Math.min(1.5, i / 200); // Increasing load over time
      
      timeSeriesData.push({
        timestamp,
        activeThreads: Math.floor((50 + i * 0.3) * loadFactor),
        responseTime: Math.floor((200 + i * 2) * loadFactor + Math.random() * 500),
        sampleCount: Math.floor(Math.random() * 15) + 5,
        errorCount: Math.floor(Math.random() * 3 * loadFactor)
      });
    }

    // Generate response time data showing degradation
    const responseTimeData: AggregatedResponseTimeData[] = [];
    for (let i = 0; i < 300; i++) {
      const timestamp = baseTime + (i * 1000);
      const degradationFactor = 1 + (i / 300) * 0.8; // 80% degradation over time
      
      responseTimeData.push({
        timestamp,
        responseTime: Math.floor((250 * degradationFactor) + Math.random() * 200),
        success: Math.max(1, Math.floor(10 - (i / 50))), // Decreasing success
        failure: Math.floor((i / 100) + Math.random() * 2) // Increasing failures
      });
    }

    // Generate throughput data showing capacity issues
    const throughputData: ThroughputData[] = [];
    for (let i = 0; i < 300; i++) {
      const timestamp = baseTime + (i * 1000);
      const capacityLimit = Math.max(5, 25 - (i / 30)); // Decreasing throughput under load
      
      throughputData.push({
        timestamp,
        throughput: capacityLimit + Math.random() * 5,
        activeThreads: Math.floor(50 + i * 0.3)
      });
    }

    // Generate error analysis showing various error types
    const errorAnalysis: ErrorAnalysis[] = [
      {
        errorCode: '500',
        errorMessage: 'Internal Server Error',
        count: 85,
        percentage: 42.5,
        samples: results.filter(r => r.responseCode === '500')
      },
      {
        errorCode: '408',
        errorMessage: 'Request Timeout',
        count: 55,
        percentage: 27.5,
        samples: results.filter(r => r.responseCode === '408')
      },
      {
        errorCode: '503',
        errorMessage: 'Service Unavailable',
        count: 35,
        percentage: 17.5,
        samples: results.filter(r => r.responseCode === '503')
      },
      {
        errorCode: '429',
        errorMessage: 'Too Many Requests',
        count: 25,
        percentage: 12.5,
        samples: results.filter(r => r.responseCode === '429')
      }
    ];

    // Calculate actual error statistics
    const actualErrors = results.filter(r => !r.success).length;
    const actualErrorRate = actualErrors / totalSamples;
    
    console.log(`🚨 Generated ${actualErrors} errors out of ${totalSamples} samples = ${(actualErrorRate * 100).toFixed(1)}% error rate`);

    return {
      results,
      stats,
      timeSeriesData,
      responseTimeData,
      throughputData,
      errorAnalysis,
      testDuration: 300,
      totalSamples: totalSamples,
      totalErrors: actualErrors,
      averageResponseTime: Math.round(results.reduce((sum, r) => sum + r.elapsed, 0) / results.length),
      maxConcurrentUsers: 200,
      testStartTime: baseTime,
      testEndTime: baseTime + 300000
    };
  };

  const handleLoadDemo = () => {
    const demoData = generateAIRecommendationDemoData();
    onDemoLoad(demoData);
  };

  return (
    <button
      onClick={handleLoadDemo}
      className={`inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg hover:from-purple-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl ${className}`}
    >
      <Brain className="h-4 w-4" />
      <AlertTriangle className="h-4 w-4" />
      <Sparkles className="h-4 w-4" />
      Load 67% Error Rate Demo
    </button>
  );
}; 