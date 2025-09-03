import React from 'react';
import { AlertTriangle, Sparkles } from 'lucide-react';
import { JMeterAnalysis, JMeterResult, AggregateStats, DetailedTimeSeriesData, AggregatedResponseTimeData, ThroughputData, ErrorAnalysis } from '../types';

interface ErrorAnalysisDemoButtonProps {
  onDemoLoad: (analysis: JMeterAnalysis) => void;
  className?: string;
}

export const ErrorAnalysisDemoButton: React.FC<ErrorAnalysisDemoButtonProps> = ({
  onDemoLoad,
  className = ''
}) => {
  const generateErrorAnalysisDemoData = (): JMeterAnalysis => {
    const baseTime = Date.now() - 300000; // 5 minutes ago
    
    // Generate sample JMeter results with realistic error patterns
    const results: JMeterResult[] = [];
    const endpoints = [
      '/api/users/login',
      '/api/products/search', 
      '/api/orders/create',
      '/api/payments/process',
      '/api/dashboard/metrics',
      '/api/inventory/update'
    ];
    
    const errorTypes = [
      { code: '500', message: 'Internal Server Error', probability: 0.35 },
      { code: '404', message: 'Not Found', probability: 0.25 },
      { code: '503', message: 'Service Unavailable', probability: 0.15 },
      { code: '401', message: 'Unauthorized', probability: 0.12 },
      { code: '429', message: 'Too Many Requests', probability: 0.08 },
      { code: '408', message: 'Request Timeout', probability: 0.05 }
    ];

    // Generate 1000 sample results with realistic error patterns
    for (let i = 0; i < 1000; i++) {
      const timestamp = baseTime + (i * 300); // 300ms intervals
      const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
      const threadNum = Math.floor(Math.random() * 100) + 1;
      
      // Determine if this should be an error (higher error rate for demo)
      const shouldError = Math.random() < 0.15; // 15% error rate for demonstration
      
      let responseCode = '200';
      let responseMessage = 'OK';
      let success = true;
      let responseTime = Math.floor(Math.random() * 500) + 100;
      
      if (shouldError) {
        // Select error type based on probability
        let cumulative = 0;
        const rand = Math.random();
        
        for (const errorType of errorTypes) {
          cumulative += errorType.probability;
          if (rand <= cumulative) {
            responseCode = errorType.code;
            responseMessage = errorType.message;
            success = false;
            
            // Error responses typically take longer or timeout
            if (responseCode === '408' || responseCode === '503') {
              responseTime = Math.floor(Math.random() * 10000) + 5000; // 5-15 seconds
            } else {
              responseTime = Math.floor(Math.random() * 2000) + 200; // 200ms-2.2s
            }
            break;
          }
        }
      }

      results.push({
        timeStamp: timestamp,
        elapsed: responseTime,
        label: endpoint,
        responseCode,
        responseMessage,
        threadName: `Thread Group 1-${threadNum}`,
        success,
        bytes: Math.floor(Math.random() * 5000) + 1000,
        latency: Math.floor(responseTime * 0.8),
        grpThreads: threadNum,
        allThreads: threadNum,
        connect: Math.floor(Math.random() * 50) + 10,
        sentBytes: Math.floor(Math.random() * 1000) + 100,
        url: `https://api.example.com${endpoint}`
      });
    }

    // Generate aggregate stats
    const stats: AggregateStats[] = [
      {
        label: '/api/users/login',
        samples: 180,
        average: 245,
        median: 210,
        min: 89,
        max: 1256,
        errorRate: 2.5,
        throughput: 11.67,
        percentile90: 456,
        percentile95: 612,
        percentile99: 987,
        errorDistribution: { '401': 15, '500': 25, '503': 10 },
        bandwidth: 1200,
        stdDev: 85
      },
      {
        label: '/api/products/search',
        samples: 165,
        average: 178,
        median: 150,
        min: 56,
        max: 2145,
        errorRate: 8.5,
        throughput: 14.0,
        percentile90: 298,
        percentile95: 456,
        percentile99: 1245,
        errorDistribution: { '404': 35, '500': 18, '503': 5 },
        bandwidth: 950,
        stdDev: 65
      },
      {
        label: '/api/orders/create',
        samples: 175,
        average: 512,
        median: 450,
        min: 156,
        max: 3456,
        errorRate: 12.2,
        throughput: 9.33,
        percentile90: 987,
        percentile95: 1345,
        percentile99: 2456,
        errorDistribution: { '500': 85, '503': 35, '429': 25 },
        bandwidth: 2100,
        stdDev: 145
      }
    ];

    // Generate time series data
    const timeSeriesData: DetailedTimeSeriesData[] = [];
    for (let i = 0; i < 300; i++) {
      const timestamp = baseTime + (i * 1000);
      timeSeriesData.push({
        timestamp,
        activeThreads: Math.floor(Math.random() * 100) + 50,
        responseTime: Math.floor(Math.random() * 500) + 200,
        sampleCount: Math.floor(Math.random() * 10) + 5,
        errorCount: Math.floor(Math.random() * 3)
      });
    }

    // Generate response time data
    const responseTimeData: AggregatedResponseTimeData[] = [];
    for (let i = 0; i < 300; i++) {
      const timestamp = baseTime + (i * 1000);
      responseTimeData.push({
        timestamp,
        responseTime: Math.floor(Math.random() * 500) + 200,
        success: Math.floor(Math.random() * 8) + 2,
        failure: Math.floor(Math.random() * 2)
      });
    }

    // Generate throughput data
    const throughputData: ThroughputData[] = [];
    for (let i = 0; i < 300; i++) {
      const timestamp = baseTime + (i * 1000);
      throughputData.push({
        timestamp,
        throughput: Math.random() * 20 + 10,
        activeThreads: Math.floor(Math.random() * 100) + 50
      });
    }

    // Generate error analysis
    const errorAnalysis: ErrorAnalysis[] = [
      {
        errorCode: '500',
        errorMessage: 'Internal Server Error',
        count: 125,
        percentage: 35.2,
        samples: results.filter(r => r.responseCode === '500')
      },
      {
        errorCode: '404',
        errorMessage: 'Not Found',
        count: 95,
        percentage: 26.8,
        samples: results.filter(r => r.responseCode === '404')
      },
      {
        errorCode: '503',
        errorMessage: 'Service Unavailable',
        count: 65,
        percentage: 18.3,
        samples: results.filter(r => r.responseCode === '503')
      },
      {
        errorCode: '401',
        errorMessage: 'Unauthorized',
        count: 45,
        percentage: 12.7,
        samples: results.filter(r => r.responseCode === '401')
      },
      {
        errorCode: '429',
        errorMessage: 'Too Many Requests',
        count: 25,
        percentage: 7.0,
        samples: results.filter(r => r.responseCode === '429')
      }
    ];

    return {
      results,
      stats,
      timeSeriesData,
      responseTimeData,
      throughputData,
      errorAnalysis,
      testDuration: 300,
      totalSamples: 1000,
      totalErrors: 355,
      averageResponseTime: 285,
      maxConcurrentUsers: 100,
      testStartTime: baseTime,
      testEndTime: baseTime + 300000
    };
  };

  const handleLoadDemo = () => {
    const demoData = generateErrorAnalysisDemoData();
    onDemoLoad(demoData);
  };

  return (
    <button
      onClick={handleLoadDemo}
      className={`inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-orange-600 text-white rounded-lg hover:from-red-600 hover:to-orange-700 transition-all duration-200 shadow-lg hover:shadow-xl ${className}`}
    >
      <AlertTriangle className="h-4 w-4" />
      <Sparkles className="h-4 w-4" />
      Load Error Analysis Demo
    </button>
  );
}; 