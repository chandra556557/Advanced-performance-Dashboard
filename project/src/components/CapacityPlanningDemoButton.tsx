import React from 'react';
import { Calculator } from 'lucide-react';
import { JMeterAnalysis } from '../types';

interface CapacityPlanningDemoButtonProps {
  onDemoLoad: (analysis: JMeterAnalysis) => void;
}

export const CapacityPlanningDemoButton: React.FC<CapacityPlanningDemoButtonProps> = ({ onDemoLoad }) => {
  const generateCapacityPlanningDemoData = (): JMeterAnalysis => {
    const now = new Date();
    const results = [];
    
    // Generate realistic test data with varying load patterns
    for (let i = 0; i < 1000; i++) {
      const timestamp = new Date(now.getTime() - (1000 - i) * 1000);
      const threadGroup = Math.floor(i / 200) + 1;
      
      // Simulate increasing load over time
      const loadFactor = 1 + (i / 1000) * 0.5; // 50% increase over test duration
      const baseElapsed = 200 + Math.random() * 1500;
      const elapsed = baseElapsed * loadFactor;
      
      const success = Math.random() > 0.03; // 3% error rate
      const bytes = 1500 + Math.random() * 8000;
      const allThreads = 20 + Math.floor(i / 100) * 10; // Increasing thread count
      
      results.push({
        timeStamp: timestamp.getTime(),
        elapsed: Math.round(elapsed),
        label: `HTTP Request ${threadGroup}`,
        responseCode: success ? '200' : '500',
        responseMessage: success ? 'OK' : 'Internal Server Error',
        threadName: `Thread Group ${threadGroup}-1`,
        success: success,
        bytes: Math.round(bytes),
        sentBytes: 0,
        grpThreads: allThreads,
        allThreads: allThreads,
        url: `https://api.example.com/endpoint${threadGroup}`,
        connect: Math.round(Math.random() * 150),
        latency: Math.round(Math.random() * 100)
      });
    }

    // Calculate statistics
    const successfulResults = results.filter(r => r.success);
    const failedResults = results.filter(r => !r.success);
    const responseTimes = results.map(r => r.elapsed);
    
    const stats = [
      {
        label: 'HTTP Request 1',
        samples: 200,
        average: responseTimes.slice(0, 200).reduce((a, b) => a + b, 0) / 200,
        median: responseTimes.slice(0, 200).sort((a, b) => a - b)[100],
        min: Math.min(...responseTimes.slice(0, 200)),
        max: Math.max(...responseTimes.slice(0, 200)),
        stdDev: 0,
        errorRate: (failedResults.filter(r => r.label === 'HTTP Request 1').length / 200) * 100,
        throughput: 200 / 60,
        percentile90: responseTimes.slice(0, 200).sort((a, b) => a - b)[180],
        percentile95: responseTimes.slice(0, 200).sort((a, b) => a - b)[190],
        percentile99: responseTimes.slice(0, 200).sort((a, b) => a - b)[198],
        errorDistribution: { '500': failedResults.filter(r => r.label === 'HTTP Request 1').length },
        bandwidth: 0
      },
      {
        label: 'HTTP Request 2',
        samples: 200,
        average: responseTimes.slice(200, 400).reduce((a, b) => a + b, 0) / 200,
        median: responseTimes.slice(200, 400).sort((a, b) => a - b)[100],
        min: Math.min(...responseTimes.slice(200, 400)),
        max: Math.max(...responseTimes.slice(200, 400)),
        stdDev: 0,
        errorRate: (failedResults.filter(r => r.label === 'HTTP Request 2').length / 200) * 100,
        throughput: 200 / 60,
        percentile90: responseTimes.slice(200, 400).sort((a, b) => a - b)[180],
        percentile95: responseTimes.slice(200, 400).sort((a, b) => a - b)[190],
        percentile99: responseTimes.slice(200, 400).sort((a, b) => a - b)[198],
        errorDistribution: { '500': failedResults.filter(r => r.label === 'HTTP Request 2').length },
        bandwidth: 0
      },
      {
        label: 'HTTP Request 3',
        samples: 200,
        average: responseTimes.slice(400, 600).reduce((a, b) => a + b, 0) / 200,
        median: responseTimes.slice(400, 600).sort((a, b) => a - b)[100],
        min: Math.min(...responseTimes.slice(400, 600)),
        max: Math.max(...responseTimes.slice(400, 600)),
        stdDev: 0,
        errorRate: (failedResults.filter(r => r.label === 'HTTP Request 3').length / 200) * 100,
        throughput: 200 / 60,
        percentile90: responseTimes.slice(400, 600).sort((a, b) => a - b)[180],
        percentile95: responseTimes.slice(400, 600).sort((a, b) => a - b)[190],
        percentile99: responseTimes.slice(400, 600).sort((a, b) => a - b)[198],
        errorDistribution: { '500': failedResults.filter(r => r.label === 'HTTP Request 3').length },
        bandwidth: 0
      },
      {
        label: 'HTTP Request 4',
        samples: 200,
        average: responseTimes.slice(600, 800).reduce((a, b) => a + b, 0) / 200,
        median: responseTimes.slice(600, 800).sort((a, b) => a - b)[100],
        min: Math.min(...responseTimes.slice(600, 800)),
        max: Math.max(...responseTimes.slice(600, 800)),
        stdDev: 0,
        errorRate: (failedResults.filter(r => r.label === 'HTTP Request 4').length / 200) * 100,
        throughput: 200 / 60,
        percentile90: responseTimes.slice(600, 800).sort((a, b) => a - b)[180],
        percentile95: responseTimes.slice(600, 800).sort((a, b) => a - b)[190],
        percentile99: responseTimes.slice(600, 800).sort((a, b) => a - b)[198],
        errorDistribution: { '500': failedResults.filter(r => r.label === 'HTTP Request 4').length },
        bandwidth: 0
      },
      {
        label: 'HTTP Request 5',
        samples: 200,
        average: responseTimes.slice(800, 1000).reduce((a, b) => a + b, 0) / 200,
        median: responseTimes.slice(800, 1000).sort((a, b) => a - b)[100],
        min: Math.min(...responseTimes.slice(800, 1000)),
        max: Math.max(...responseTimes.slice(800, 1000)),
        stdDev: 0,
        errorRate: (failedResults.filter(r => r.label === 'HTTP Request 5').length / 200) * 100,
        throughput: 200 / 60,
        percentile90: responseTimes.slice(800, 1000).sort((a, b) => a - b)[180],
        percentile95: responseTimes.slice(800, 1000).sort((a, b) => a - b)[190],
        percentile99: responseTimes.slice(800, 1000).sort((a, b) => a - b)[198],
        errorDistribution: { '500': failedResults.filter(r => r.label === 'HTTP Request 5').length },
        bandwidth: 0
      }
    ];

    // Generate throughput data with increasing trend
    const throughputData = [];
    for (let i = 0; i < 60; i++) {
      const baseThroughput = 15;
      const trendFactor = 1 + (i / 60) * 0.3; // 30% increase over time
      throughputData.push({
        timestamp: now.getTime() - (60 - i) * 1000,
        throughput: (baseThroughput * trendFactor) + Math.random() * 5,
        activeThreads: 20 + Math.floor((i / 60) * 30) + Math.floor(Math.random() * 10)
      });
    }

    // Generate response time data with degradation pattern
    const responseTimeData = [];
    for (let i = 0; i < 60; i++) {
      const baseResponseTime = 800;
      const degradationFactor = 1 + (i / 60) * 0.4; // 40% degradation over time
      responseTimeData.push({
        timestamp: now.getTime() - (60 - i) * 1000,
        responseTime: (baseResponseTime * degradationFactor) + Math.random() * 200,
        success: Math.floor(Math.random() * 50),
        failure: Math.floor(Math.random() * 3)
      });
    }

    return {
      results: results,
      stats: stats,
      timeSeriesData: [],
      responseTimeData: responseTimeData,
      throughputData: throughputData,
      errorAnalysis: [],
      testDuration: 60000, // 60 seconds
      totalSamples: 1000,
      totalErrors: failedResults.length,
      averageResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      maxConcurrentUsers: 80, // Higher for capacity planning demo
      testStartTime: now.getTime() - 60000,
      testEndTime: now.getTime()
    };
  };

  const handleClick = () => {
    const demoData = generateCapacityPlanningDemoData();
    onDemoLoad(demoData);
  };

  return (
    <button
      onClick={handleClick}
      className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-blue-600 text-white rounded-lg hover:from-green-700 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
    >
      <Calculator className="w-5 h-5" />
      Load Capacity Planning Demo
    </button>
  );
};
