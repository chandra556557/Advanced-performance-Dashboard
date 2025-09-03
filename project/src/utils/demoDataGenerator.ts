import { JMeterAnalysis, AggregateStats, ResponseTimeData, ThroughputData, TimeSeriesData, JMeterResult } from '../types';

/**
 * Generate realistic demo data for showcasing AI features including comprehensive error analysis
 */
export const generateDemoJMeterAnalysis = (): JMeterAnalysis => {
  // Generate realistic test data with errors
  const totalSamples = 15000;
  const totalErrors = 450; // 3% error rate for better demonstration
  const testDuration = 300; // 5 minutes
  const maxActiveThreads = 100;

  // Generate sample JMeter results with errors for error analysis
  const sampleResults: JMeterResult[] = generateSampleJMeterResults();

  // Generate aggregate stats for different API endpoints
  const stats: AggregateStats[] = [
    {
      label: '/api/users/login',
      samples: 3500,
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
      samples: 4200,
      average: 178,
      median: 150,
      min: 56,
      max: 2145,
      errorRate: 1.8,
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
      samples: 2800,
      average: 512,
      median: 450,
      min: 156,
      max: 3456,
      errorRate: 5.2,
      throughput: 9.33,
      percentile90: 987,
      percentile95: 1345,
      percentile99: 2456,
      errorDistribution: { '500': 85, '503': 35, '429': 25 },
      bandwidth: 2100,
      stdDev: 145
    },
    {
      label: '/api/payments/process',
      samples: 2100,
      average: 756,
      median: 650,
      min: 234,
      max: 4567,
      errorRate: 3.1,
      throughput: 7.0,
      percentile90: 1456,
      percentile95: 2134,
      percentile99: 3456,
      errorDistribution: { '500': 45, '503': 15, '401': 5 },
      bandwidth: 1800,
      stdDev: 195
    },
    {
      label: '/api/dashboard/metrics',
      samples: 2400,
      average: 98,
      median: 85,
      min: 23,
      max: 567,
      errorRate: 0.5,
      throughput: 8.0,
      percentile90: 178,
      percentile95: 234,
      percentile99: 456,
      errorDistribution: { '500': 8, '503': 4 },
      bandwidth: 450,
      stdDev: 35
    }
  ];

  // Generate time series data showing load progression
  const timeSeriesData: TimeSeriesData[] = [];
  const responseTimeData: ResponseTimeData[] = [];
  const throughputData: ThroughputData[] = [];

  for (let i = 0; i < 300; i++) { // 5 minutes, 1 data point per second
    const timestamp = Date.now() - (300 - i) * 1000;
    const phase = Math.floor(i / 60); // 5 phases of 1 minute each
    
    // Simulate different load phases
    let activeThreads: number;
    let avgResponseTime: number;
    let throughputValue: number;
    let errorRate: number;

    switch (phase) {
      case 0: // Ramp up
        activeThreads = Math.floor((i / 60) * 20);
        avgResponseTime = 150 + (i / 60) * 50;
        throughputValue = (i / 60) * 10;
        errorRate = 0;
        break;
      case 1: // Light load
        activeThreads = 20 + Math.sin(i * 0.1) * 5;
        avgResponseTime = 200 + Math.sin(i * 0.05) * 30;
        throughputValue = 10 + Math.sin(i * 0.08) * 2;
        errorRate = 0.1;
        break;
      case 2: // Medium load
        activeThreads = 50 + Math.sin(i * 0.15) * 10;
        avgResponseTime = 350 + Math.sin(i * 0.1) * 80;
        throughputValue = 25 + Math.sin(i * 0.12) * 5;
        errorRate = 0.2;
        break;
      case 3: // Heavy load (showing stress)
        activeThreads = 80 + Math.sin(i * 0.2) * 15;
        avgResponseTime = 650 + Math.sin(i * 0.15) * 150;
        throughputValue = 35 + Math.sin(i * 0.18) * 8;
        errorRate = 0.5 + Math.sin(i * 0.1) * 0.3;
        break;
      case 4: // Peak load (bottleneck demonstration)
        activeThreads = 100;
        avgResponseTime = 1200 + Math.sin(i * 0.3) * 300;
        throughputValue = 30 + Math.sin(i * 0.25) * 10; // Throughput starts to drop
        errorRate = 1.2 + Math.sin(i * 0.2) * 0.8;
        break;
      default:
        activeThreads = 50;
        avgResponseTime = 300;
        throughputValue = 20;
        errorRate = 0.3;
    }

    timeSeriesData.push({
      timestamp,
      activeThreads: Math.max(0, Math.round(activeThreads)),
      averageResponseTime: Math.max(50, Math.round(avgResponseTime)),
      throughput: Math.max(0, Number(throughputValue.toFixed(2))),
      errorRate: Math.max(0, Number(errorRate.toFixed(3)))
    });

    responseTimeData.push({
      timestamp,
      averageResponseTime: Math.max(50, Math.round(avgResponseTime)),
      responseTime: Math.max(50, Math.round(avgResponseTime)) // Same as average for simplicity
    });

    throughputData.push({
      timestamp,
      throughput: Math.max(0, Number(throughputValue.toFixed(2))),
      activeThreads: Math.max(0, Math.round(activeThreads))
    });
  }

  const averageResponseTime = timeSeriesData.reduce((sum, d) => sum + d.averageResponseTime, 0) / timeSeriesData.length;

  return {
    totalSamples,
    totalErrors,
    averageResponseTime: Math.round(averageResponseTime),
    testDuration,
    maxActiveThreads,
    stats,
    timeSeriesData,
    responseTimeData,
    throughputData,
    results: sampleResults, // Add the sample results for error analysis
    errorAnalysis: {
      errorsByType: {
        'Connection Timeout': 85,
        'HTTP 500 - Internal Server Error': 125,
        'HTTP 404 - Not Found': 95,
        'HTTP 503 - Service Unavailable': 65,
        'HTTP 401 - Unauthorized': 45,
        'HTTP 429 - Too Many Requests': 35
      },
      errorsByEndpoint: {
        '/api/orders/create': 145,
        '/api/products/search': 75,
        '/api/users/login': 88,
        '/api/payments/process': 65,
        '/api/dashboard/metrics': 12,
        '/api/inventory/update': 65
      },
      errorTrend: 'increasing',
      criticalErrors: 190
    }
  };
};

/**
 * Generate sample JMeter results with realistic error patterns for error analysis
 */
function generateSampleJMeterResults(): JMeterResult[] {
  const results: JMeterResult[] = [];
  const baseTime = Date.now() - 300000; // 5 minutes ago
  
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
      dataType: 'text',
      success,
      failureMessage: success ? '' : `${responseCode} - ${responseMessage}`,
      bytes: Math.floor(Math.random() * 5000) + 1000,
      sentBytes: Math.floor(Math.random() * 1000) + 100,
      grpThreads: threadNum,
      allThreads: threadNum,
      URL: `https://api.example.com${endpoint}`,
      Filename: '',
      Latency: Math.floor(responseTime * 0.8),
      Encoding: 'UTF-8',
      SampleCount: 1,
      ErrorCount: success ? 0 : 1,
      Hostname: 'api-server-01',
      IdleTime: 0,
      Connect: Math.floor(Math.random() * 50) + 10
    });
  }

  return results;
}

/**
 * Generate multiple historical analyses for comparison demos
 */
export const generateHistoricalDemoData = (): JMeterAnalysis[] => {
  const baseAnalysis = generateDemoJMeterAnalysis();
  const historical: JMeterAnalysis[] = [];

  // Generate 5 historical test results with variations
  for (let i = 0; i < 5; i++) {
    const variation = (i - 2) * 0.1; // -20%, -10%, 0%, +10%, +20% variation
    
    const historicalAnalysis: JMeterAnalysis = {
      ...baseAnalysis,
      totalSamples: Math.round(baseAnalysis.totalSamples * (1 + variation * 0.5)),
      totalErrors: Math.round(baseAnalysis.totalErrors * (1 + variation)),
      averageResponseTime: Math.round(baseAnalysis.averageResponseTime * (1 + variation)),
      maxActiveThreads: Math.round(baseAnalysis.maxActiveThreads * (1 + variation * 0.3)),
      stats: baseAnalysis.stats.map(stat => ({
        ...stat,
        average: Math.round(stat.average * (1 + variation)),
        throughput: Number((stat.throughput * (1 - variation * 0.5)).toFixed(2)),
        errorRate: Math.max(0, Number((stat.errorRate * (1 + variation * 2)).toFixed(3)))
      }))
    };

    historical.push(historicalAnalysis);
  }

  return historical;
};

/**
 * Check if we should show demo data (no real data available)
 */
export const shouldShowDemoData = (jmeterAnalysis: JMeterAnalysis | null): boolean => {
  return jmeterAnalysis === null;
};

/**
 * Get demo data with historical comparisons
 */
export const getDemoDataWithHistory = () => {
  return {
    current: generateDemoJMeterAnalysis(),
    historical: generateHistoricalDemoData()
  };
};