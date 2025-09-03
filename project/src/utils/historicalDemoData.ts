import { JMeterAnalysis } from '../types';

// Generate demo historical test data
export const generateDemoHistoricalData = () => {
  const baseDate = new Date();
  const tests = [];

  // Generate 10 historical tests over the past 30 days
  for (let i = 0; i < 10; i++) {
    const testDate = new Date(baseDate.getTime() - (i * 3 * 24 * 60 * 60 * 1000)); // Every 3 days
    const variance = 0.8 + (Math.random() * 0.4); // 0.8 to 1.2 multiplier for variance
    
    const analysis: JMeterAnalysis = {
      totalSamples: Math.floor(10000 + (Math.random() * 5000)),
      totalErrors: Math.floor(50 + (Math.random() * 200)),
      averageResponseTime: Math.floor((200 + (Math.random() * 300)) * variance),
      minResponseTime: Math.floor(50 + (Math.random() * 50)),
      maxResponseTime: Math.floor((1000 + (Math.random() * 2000)) * variance),
      percentile90: Math.floor((400 + (Math.random() * 600)) * variance),
      percentile95: Math.floor((600 + (Math.random() * 800)) * variance),
      percentile99: Math.floor((1200 + (Math.random() * 1800)) * variance),
      throughput: parseFloat(((100 + (Math.random() * 200)) * variance).toFixed(2)),
      errorRate: parseFloat(((0.5 + (Math.random() * 2)) * variance).toFixed(2)),
      testDuration: 300 + Math.floor(Math.random() * 600), // 5-15 minutes
      maxConcurrentUsers: 50 + Math.floor(Math.random() * 200),
      
      // Sample data arrays
      samples: [],
      responseTimeData: [],
      throughputData: [],
      errorData: [],
      
      // Additional metrics
      bytesReceived: Math.floor(1000000 + (Math.random() * 5000000)),
      bytesSent: Math.floor(500000 + (Math.random() * 2000000)),
      connectTime: Math.floor((10 + (Math.random() * 50)) * variance),
      latency: Math.floor((150 + (Math.random() * 200)) * variance),
      
      // Labels and endpoints
      labels: [
        'Login API',
        'User Profile',
        'Product Search',
        'Add to Cart',
        'Checkout',
        'Payment Processing'
      ],
      
      // Error analysis
      errorsByType: {
        'Connection Timeout': Math.floor(Math.random() * 20),
        'HTTP 500': Math.floor(Math.random() * 15),
        'HTTP 404': Math.floor(Math.random() * 10),
        'HTTP 503': Math.floor(Math.random() * 8),
        'Socket Exception': Math.floor(Math.random() * 5)
      },
      
      // Performance over time
      performanceOverTime: [],
      
      // Resource utilization
      resourceUtilization: {
        cpu: parseFloat((30 + (Math.random() * 40)).toFixed(1)),
        memory: parseFloat((40 + (Math.random() * 30)).toFixed(1)),
        disk: parseFloat((20 + (Math.random() * 20)).toFixed(1)),
        network: parseFloat((50 + (Math.random() * 40)).toFixed(1))
      }
    };

    const environments = ['Production', 'Staging', 'Development', 'QA'];
    const testTypes = ['Load Test', 'Stress Test', 'Spike Test', 'Volume Test', 'Endurance Test'];
    const versions = ['v1.2.3', 'v1.2.4', 'v1.3.0', 'v1.3.1', 'v1.4.0'];

    tests.push({
      id: `demo-test-${i + 1}`,
      timestamp: testDate.getTime(),
      testName: `Performance Test ${i + 1}`,
      analysis,
      metadata: {
        testEnvironment: environments[Math.floor(Math.random() * environments.length)],
        testType: testTypes[Math.floor(Math.random() * testTypes.length)],
        buildVersion: versions[Math.floor(Math.random() * versions.length)],
        userCount: analysis.maxConcurrentUsers,
        duration: analysis.testDuration,
        description: `Automated performance test run on ${testDate.toDateString()}`
      }
    });
  }

  return tests.sort((a, b) => b.timestamp - a.timestamp);
};

// Performance insights based on historical data
export const generatePerformanceInsights = (tests: any[]) => {
  if (tests.length < 2) return [];

  const insights = [];
  const latest = tests[0];
  const previous = tests[1];

  // Response time trend
  const responseTimeDiff = latest.analysis.averageResponseTime - previous.analysis.averageResponseTime;
  const responseTimePercent = (responseTimeDiff / previous.analysis.averageResponseTime) * 100;

  if (Math.abs(responseTimePercent) > 10) {
    insights.push({
      type: responseTimePercent > 0 ? 'warning' : 'success',
      title: 'Response Time Trend',
      message: `Average response time ${responseTimePercent > 0 ? 'increased' : 'decreased'} by ${Math.abs(responseTimePercent).toFixed(1)}% compared to previous test`,
      impact: Math.abs(responseTimePercent) > 20 ? 'high' : 'medium'
    });
  }

  // Error rate trend
  const errorRateDiff = latest.analysis.errorRate - previous.analysis.errorRate;
  if (Math.abs(errorRateDiff) > 0.5) {
    insights.push({
      type: errorRateDiff > 0 ? 'error' : 'success',
      title: 'Error Rate Change',
      message: `Error rate ${errorRateDiff > 0 ? 'increased' : 'decreased'} by ${Math.abs(errorRateDiff).toFixed(2)}% compared to previous test`,
      impact: Math.abs(errorRateDiff) > 1 ? 'high' : 'medium'
    });
  }

  // Throughput trend
  const throughputDiff = latest.analysis.throughput - previous.analysis.throughput;
  const throughputPercent = (throughputDiff / previous.analysis.throughput) * 100;

  if (Math.abs(throughputPercent) > 15) {
    insights.push({
      type: throughputPercent > 0 ? 'success' : 'warning',
      title: 'Throughput Performance',
      message: `Throughput ${throughputPercent > 0 ? 'improved' : 'decreased'} by ${Math.abs(throughputPercent).toFixed(1)}% compared to previous test`,
      impact: Math.abs(throughputPercent) > 25 ? 'high' : 'medium'
    });
  }

  return insights;
};