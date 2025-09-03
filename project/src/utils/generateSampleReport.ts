import { JMeterAnalysis } from '../types';
import { exportToEnhancedHTML } from './enhancedHtmlExport';

/**
 * Generate a sample HTML report for testing
 */
export const generateSampleEnhancedReport = (): void => {
  // Create sample JMeter analysis data
  const sampleAnalysis: JMeterAnalysis = {
    totalSamples: 5000,
    totalErrors: 125,
    averageResponseTime: 245,
    maxConcurrentUsers: 100,
    testDuration: 300000, // 5 minutes
    testStartTime: new Date(Date.now() - 300000).getTime(),
    testEndTime: Date.now(),
    maxActiveThreads: 100,
    
    aggregateStats: {
      totalSamples: 5000,
      totalErrors: 125,
      averageResponseTime: 245,
      medianResponseTime: 210,
      percentile90: 380,
      percentile95: 450,
      percentile99: 620,
      minResponseTime: 45,
      maxResponseTime: 1250,
      errorRate: 2.5,
      throughputPerSecond: 16.67,
      standardDeviation: 85.5
    },
    
    stats: [
      {
        label: 'GET /api/users',
        samples: 1500,
        average: 185,
        median: 170,
        percentile90: 280,
        percentile95: 320,
        percentile99: 450,
        min: 45,
        max: 680,
        errorRate: 1.2,
        throughput: 5.0
      },
      {
        label: 'POST /api/login',
        samples: 800,
        average: 320,
        median: 290,
        percentile90: 480,
        percentile95: 550,
        percentile99: 720,
        min: 120,
        max: 1250,
        errorRate: 4.8,
        throughput: 2.67
      },
      {
        label: 'GET /api/dashboard',
        samples: 1200,
        average: 210,
        median: 195,
        percentile90: 340,
        percentile95: 380,
        percentile99: 480,
        min: 85,
        max: 750,
        errorRate: 2.1,
        throughput: 4.0
      },
      {
        label: 'PUT /api/profile',
        samples: 700,
        average: 280,
        median: 250,
        percentile90: 420,
        percentile95: 480,
        percentile99: 580,
        min: 110,
        max: 890,
        errorRate: 3.2,
        throughput: 2.33
      },
      {
        label: 'DELETE /api/sessions',
        samples: 800,
        average: 165,
        median: 145,
        percentile90: 260,
        percentile95: 300,
        percentile99: 380,
        min: 55,
        max: 520,
        errorRate: 1.8,
        throughput: 2.67
      }
    ],
    
    timeSeriesData: generateTimeSeriesData(),
    responseTimeData: generateResponseTimeData(),
    throughputData: generateThroughputData(),
    errorAnalysis: {
      totalErrors: 125,
      errorsByType: [
        {
          errorType: 'Connection timeout',
          count: 45,
          percentage: 36.0
        },
        {
          errorType: '500 Internal Server Error',
          count: 35,
          percentage: 28.0
        },
        {
          errorType: '404 Not Found',
          count: 25,
          percentage: 20.0
        },
        {
          errorType: '403 Forbidden',
          count: 15,
          percentage: 12.0
        },
        {
          errorType: 'Socket Exception',
          count: 5,
          percentage: 4.0
        }
      ]
    },
    
    results: generateSampleResults()
  };

  // Export the sample report
  exportToEnhancedHTML(sampleAnalysis, {
    includeCharts: true,
    includeRawData: true,
    includeRecommendations: true,
    title: 'Sample JMeter Performance Analysis Report',
    theme: 'light'
  });
};

function generateTimeSeriesData() {
  const data = [];
  const startTime = Date.now() - 300000; // 5 minutes ago
  
  for (let i = 0; i < 60; i++) { // 60 data points
    const timestamp = startTime + (i * 5000); // Every 5 seconds
    data.push({
      timestamp,
      activeThreads: Math.floor(Math.random() * 20) + 80, // 80-100 threads
      responseTime: Math.floor(Math.random() * 100) + 200, // 200-300ms
      sampleCount: Math.floor(Math.random() * 10) + 15, // 15-25 samples
      errorCount: Math.floor(Math.random() * 3) // 0-2 errors
    });
  }
  
  return data;
}

function generateResponseTimeData() {
  const data = [];
  const startTime = Date.now() - 300000;
  
  for (let i = 0; i < 100; i++) { // 100 data points
    const timestamp = startTime + (i * 3000); // Every 3 seconds
    data.push({
      timestamp,
      responseTime: Math.floor(Math.random() * 200) + 150, // 150-350ms
      success: Math.random() > 0.025 // 97.5% success rate
    });
  }
  
  return data;
}

function generateThroughputData() {
  const data = [];
  const startTime = Date.now() - 300000;
  
  for (let i = 0; i < 60; i++) { // 60 data points
    const timestamp = startTime + (i * 5000); // Every 5 seconds
    data.push({
      timestamp,
      throughput: Math.random() * 5 + 14, // 14-19 req/sec
      activeThreads: Math.floor(Math.random() * 20) + 80
    });
  }
  
  return data;
}

function generateSampleResults() {
  const results = [];
  const startTime = Date.now() - 300000;
  const labels = [
    'GET /api/users',
    'POST /api/login',
    'GET /api/dashboard',
    'PUT /api/profile',
    'DELETE /api/sessions'
  ];
  
  for (let i = 0; i < 100; i++) { // First 100 results
    const timestamp = startTime + (i * 3000);
    const label = labels[Math.floor(Math.random() * labels.length)];
    const success = Math.random() > 0.025;
    
    results.push({
      timestamp,
      label,
      responseTime: Math.floor(Math.random() * 300) + 100,
      success,
      bytes: Math.floor(Math.random() * 5000) + 1000,
      threadName: `Thread Group 1-${Math.floor(Math.random() * 100) + 1}`,
      responseCode: success ? '200' : ['404', '500', '403'][Math.floor(Math.random() * 3)],
      responseMessage: success ? 'OK' : 'Error'
    });
  }
  
  return results;
}