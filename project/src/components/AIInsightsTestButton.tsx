import React from 'react';
import { Button } from './ui/button';
import { TestTube, Brain, Activity } from 'lucide-react';
import { JMeterAnalysis } from '../types';

interface AIInsightsTestButtonProps {
  onTestDataLoad: (analysis: JMeterAnalysis) => void;
}

const AIInsightsTestButton: React.FC<AIInsightsTestButtonProps> = ({ onTestDataLoad }) => {
  const generateTestData = (): JMeterAnalysis => {
    const now = new Date();
    const results = [];
    
    // Generate realistic test data with various scenarios
    for (let i = 0; i < 1000; i++) {
      const timestamp = new Date(now.getTime() - (1000 - i) * 1000);
      const threadGroup = Math.floor(i / 200) + 1;
      const elapsed = 100 + Math.random() * 2000 + (i % 100 > 80 ? 3000 : 0); // Some spikes
      const success = Math.random() > 0.05; // 5% error rate
      const bytes = 1000 + Math.random() * 5000;
      const allThreads = 10 + Math.floor(i / 100) * 5;
      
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
        connect: Math.round(Math.random() * 100),
        latency: Math.round(Math.random() * 50)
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

    // Generate throughput data
    const throughputData = [];
    for (let i = 0; i < 60; i++) {
      throughputData.push({
        timestamp: now.getTime() - (60 - i) * 1000,
        throughput: 15 + Math.random() * 10 + (i > 45 ? 5 : 0), // Slight increase at the end
        activeThreads: 10 + Math.floor(Math.random() * 20)
      });
    }

    // Generate response time data
    const responseTimeData = [];
    for (let i = 0; i < 60; i++) {
      responseTimeData.push({
        timestamp: now.getTime() - (60 - i) * 1000,
        responseTime: 800 + Math.random() * 400 + (i > 45 ? 200 : 0), // Slight increase at the end
        success: Math.floor(Math.random() * 50),
        failure: Math.floor(Math.random() * 5)
      });
    }

    return {
      results: results,
      stats: stats,
      timeSeriesData: [],
      responseTimeData: responseTimeData,
      throughputData: throughputData,
      errorAnalysis: [],
      testDuration: 60000,
      totalSamples: 1000,
      totalErrors: failedResults.length,
      averageResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      maxConcurrentUsers: 50,
      testStartTime: now.getTime() - 60000,
      testEndTime: now.getTime()
    };
  };

  const handleTestDataLoad = () => {
    const testData = generateTestData();
    onTestDataLoad(testData);
  };

  return (
    <Button
      variant="outline"
      onClick={handleTestDataLoad}
      className="flex items-center space-x-2 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 hover:from-purple-100 hover:to-blue-100"
    >
      <TestTube className="w-4 h-4 text-purple-600" />
      <Brain className="w-4 h-4 text-blue-600" />
      <Activity className="w-4 h-4 text-green-600" />
      <span className="font-medium">Load Enhanced AI Test Data</span>
    </Button>
  );
};

export default AIInsightsTestButton; 