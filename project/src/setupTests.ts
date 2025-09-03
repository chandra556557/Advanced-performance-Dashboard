/**
 * 🧪 Test Setup Configuration
 * Global test setup and utilities
 */

import '@testing-library/jest-dom';

// Mock console methods to reduce noise in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is deprecated')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };

  console.warn = (...args: any[]) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('componentWillReceiveProps') ||
       args[0].includes('componentWillUpdate'))
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Global test utilities
global.mockJMeterData = {
  totalSamples: 50000,
  totalErrors: 125,
  averageResponseTime: 381.0396981672886,
  maxConcurrentUsers: 100,
  testDuration: 300,
  testStartTime: Date.now() - 300000,
  percentile95: 500.789,
  percentile99: 750.456,
  throughput: 166.67,
  errorRate: 0.25,
  responseTimeData: [
    { timestamp: Date.now() - 300000, responseTime: 381.04, success: true },
    { timestamp: Date.now() - 250000, responseTime: 425.67, success: true },
    { timestamp: Date.now() - 200000, responseTime: 9034.58, success: false }
  ],
  throughputData: [
    { timestamp: Date.now() - 300000, throughput: 15.79, activeThreads: 50 },
    { timestamp: Date.now() - 250000, throughput: 18.23, activeThreads: 75 },
    { timestamp: Date.now() - 200000, throughput: 12.45, activeThreads: 100 }
  ],
  errorAnalysis: [
    { errorCode: '500', count: 75, percentage: 60.0 },
    { errorCode: '404', count: 30, percentage: 24.0 },
    { errorCode: '503', count: 20, percentage: 16.0 }
  ],
  stats: [
    {
      label: 'GET /api/users',
      average: 381.0396981672886,
      median: 350.25,
      percentile90: 450.123,
      percentile95: 500.789,
      percentile99: 750.456,
      min: 100.1,
      max: 9034.581855539043,
      throughput: 15.789123,
      errorRate: 2.5678,
      samples: 25000,
      p90: 450.123,
      p95: 500.789,
      p99: 750.456
    },
    {
      label: 'POST /api/orders',
      average: 1200.987654,
      median: 1100.5,
      percentile90: 1500.25,
      percentile95: 1800.75,
      percentile99: 2500.123,
      min: 200.05,
      max: 5000.999,
      throughput: 8.456789,
      errorRate: 1.234,
      samples: 25000,
      p90: 1500.25,
      p95: 1800.75,
      p99: 2500.123
    }
  ]
};

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Mock IntersectionObserver
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

export {};