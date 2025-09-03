import React from 'react';
import { AdaptiveLearningDashboard } from './AdaptiveLearningDashboard';
import { JMeterAnalysis } from '../types';

// Simple test data
const testAnalysis: JMeterAnalysis = {
  results: [
    {
      timeStamp: Date.now(),
      elapsed: 250,
      success: true,
      bytes: 1500,
      allThreads: 10,
      responseCode: '200',
      responseMessage: 'OK',
      threadName: 'Thread Group 1-1',
      dataType: 'text',
      fileName: '',
      latency: 200,
      connect: 10,
      sampleCount: 1,
      errorCount: 0,
      grpThreads: 10,
      URL: 'https://test.example.com',
      threadCounts: { active: 10, started: 10, finished: 0 },
      IdleTime: 0,
      SenderCount: 1
    },
    {
      timeStamp: Date.now() + 1000,
      elapsed: 300,
      success: true,
      bytes: 2000,
      allThreads: 15,
      responseCode: '200',
      responseMessage: 'OK',
      threadName: 'Thread Group 1-2',
      dataType: 'text',
      fileName: '',
      latency: 250,
      connect: 15,
      sampleCount: 1,
      errorCount: 0,
      grpThreads: 15,
      URL: 'https://test.example.com',
      threadCounts: { active: 15, started: 15, finished: 0 },
      IdleTime: 0,
      SenderCount: 1
    }
  ],
  totalSamples: 2,
  totalErrors: 0,
  totalBytes: 3500,
  testDuration: 2000,
  startTime: Date.now(),
  endTime: Date.now() + 2000,
  averageResponseTime: 275,
  medianResponseTime: 275,
  minResponseTime: 250,
  maxResponseTime: 300,
  throughput: 1750,
  errorRate: 0,
  p95ResponseTime: 300,
  p99ResponseTime: 300,
  concurrentUsers: 15,
  requestsPerSecond: 1,
  successRate: 1,
  averageBytesPerRequest: 1750,
  totalRequests: 2,
  failedRequests: 0,
  successfulRequests: 2,
  averageLatency: 225,
  averageConnectTime: 12.5,
  standardDeviation: 25,
  coefficientOfVariation: 0.091,
  activeThreads: 15,
  startedThreads: 15,
  finishedThreads: 0,
  averageActiveThreads: 12.5,
  averageStartedThreads: 12.5,
  averageFinishedThreads: 0,
  threadGrowthRate: 0,
  threadCompletionRate: 0,
  averageThreadLifetime: 0,
  threadUtilization: 0.833,
  averageResponseSize: 1750,
  responseSizeDistribution: {
    small: 0,
    medium: 2,
    large: 0
  },
  responseTimeDistribution: {
    fast: 2,
    normal: 0,
    slow: 0
  },
  errorDistribution: {
    '500': 0,
    '404': 0,
    '403': 0,
    '401': 0,
    '400': 0,
    'other': 0
  },
  statusCodeDistribution: {
    '200': 2,
    '300': 0,
    '400': 0,
    '500': 0
  },
  responseTimePercentiles: {
    p50: 275,
    p90: 300,
    p95: 300,
    p99: 300
  },
  throughputOverTime: [],
  responseTimeOverTime: [],
  errorRateOverTime: [],
  concurrentUsersOverTime: []
};

export const AdaptiveLearningTest: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            🧠 Adaptive Learning Dashboard Test
          </h1>
          <p className="text-gray-600 mb-4">
            This is a test page to verify the Adaptive Learning Dashboard is working correctly.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-green-600 font-bold">✓</span>
                </div>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">
                  Adaptive Learning Dashboard Ready
                </h3>
                <p className="text-sm text-green-700 mt-1">
                  The dashboard should be displayed below with test data.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <AdaptiveLearningDashboard 
          analysis={testAnalysis}
          onLearningToggle={(enabled) => {
            console.log('Learning toggled:', enabled);
          }}
        />
      </div>
    </div>
  );
};

export default AdaptiveLearningTest;
