/**
 * 🧪 Unit Tests for Number Formatter
 * Comprehensive testing for all formatting functions
 */

import {
  formatToTwoDecimals,
  formatResponseTime,
  formatPercentage,
  formatThroughput,
  formatBandwidth,
  formatDuration,
  formatLargeNumber,
  formatBytes,
  PerformanceFormatter,
  formatPerformanceSummary
} from './numberFormatter';

describe('🔢 Number Formatter Tests', () => {
  
  describe('formatToTwoDecimals', () => {
    test('should format numbers to exactly 2 decimal places', () => {
      expect(formatToTwoDecimals(381.0396981672886)).toBe('381.04');
      expect(formatToTwoDecimals(9034.581855539043)).toBe('9034.58');
      expect(formatToTwoDecimals(123.456789)).toBe('123.46');
      expect(formatToTwoDecimals(100)).toBe('100.00');
      expect(formatToTwoDecimals(0.1)).toBe('0.10');
      expect(formatToTwoDecimals(0.999)).toBe('1.00');
    });

    test('should handle edge cases', () => {
      expect(formatToTwoDecimals(null)).toBe('0.00');
      expect(formatToTwoDecimals(undefined)).toBe('0.00');
      expect(formatToTwoDecimals(NaN)).toBe('0.00');
      expect(formatToTwoDecimals(0)).toBe('0.00');
      expect(formatToTwoDecimals(-123.456)).toBe('-123.46');
    });
  });

  describe('formatResponseTime', () => {
    test('should format response times with ms unit', () => {
      expect(formatResponseTime(381.0396981672886)).toBe('381.04ms');
      expect(formatResponseTime(9034.581855539043)).toBe('9034.58ms');
      expect(formatResponseTime(0)).toBe('0.00ms');
      expect(formatResponseTime(1000.5)).toBe('1000.50ms');
    });

    test('should handle null/undefined values', () => {
      expect(formatResponseTime(null)).toBe('0.00ms');
      expect(formatResponseTime(undefined)).toBe('0.00ms');
      expect(formatResponseTime(NaN)).toBe('0.00ms');
    });
  });

  describe('formatPercentage', () => {
    test('should format percentages with % symbol', () => {
      expect(formatPercentage(2.5678)).toBe('2.57%');
      expect(formatPercentage(100)).toBe('100.00%');
      expect(formatPercentage(0.123)).toBe('0.12%');
      expect(formatPercentage(99.999)).toBe('100.00%');
    });

    test('should handle edge cases', () => {
      expect(formatPercentage(null)).toBe('0.00%');
      expect(formatPercentage(undefined)).toBe('0.00%');
      expect(formatPercentage(0)).toBe('0.00%');
    });
  });

  describe('formatThroughput', () => {
    test('should format throughput with req/s unit', () => {
      expect(formatThroughput(15.789123)).toBe('15.79 req/s');
      expect(formatThroughput(1000.5)).toBe('1000.50 req/s');
      expect(formatThroughput(0.123)).toBe('0.12 req/s');
    });

    test('should handle edge cases', () => {
      expect(formatThroughput(null)).toBe('0.00 req/s');
      expect(formatThroughput(undefined)).toBe('0.00 req/s');
      expect(formatThroughput(0)).toBe('0.00 req/s');
    });
  });

  describe('formatBandwidth', () => {
    test('should format bandwidth with KB/s unit', () => {
      expect(formatBandwidth(1024.567)).toBe('1024.57 KB/s');
      expect(formatBandwidth(0.123)).toBe('0.12 KB/s');
      expect(formatBandwidth(500)).toBe('500.00 KB/s');
    });
  });

  describe('formatDuration', () => {
    test('should format milliseconds correctly', () => {
      expect(formatDuration(500)).toBe('500.00ms');
      expect(formatDuration(999)).toBe('999.00ms');
    });

    test('should format seconds correctly', () => {
      expect(formatDuration(1000)).toBe('1.00s');
      expect(formatDuration(5500)).toBe('5.50s');
      expect(formatDuration(59999)).toBe('60.00s');
    });

    test('should format minutes correctly', () => {
      expect(formatDuration(60000)).toBe('1m 0.00s');
      expect(formatDuration(90000)).toBe('1m 30.00s');
      expect(formatDuration(3599000)).toBe('59m 59.00s');
    });

    test('should format hours correctly', () => {
      expect(formatDuration(3600000)).toBe('1h 0m 0.00s');
      expect(formatDuration(3661000)).toBe('1h 1m 1.00s');
      expect(formatDuration(7323000)).toBe('2h 2m 3.00s');
    });
  });

  describe('formatLargeNumber', () => {
    test('should format large numbers with locale separators', () => {
      expect(formatLargeNumber(1000)).toBe('1,000');
      expect(formatLargeNumber(1234567)).toBe('1,234,567');
      expect(formatLargeNumber(999)).toBe('999');
    });

    test('should handle edge cases', () => {
      expect(formatLargeNumber(null)).toBe('0');
      expect(formatLargeNumber(undefined)).toBe('0');
      expect(formatLargeNumber(0)).toBe('0');
    });
  });

  describe('formatBytes', () => {
    test('should format bytes correctly', () => {
      expect(formatBytes(0)).toBe('0 Bytes');
      expect(formatBytes(1024)).toBe('1.00 KB');
      expect(formatBytes(1048576)).toBe('1.00 MB');
      expect(formatBytes(1073741824)).toBe('1.00 GB');
      expect(formatBytes(1536)).toBe('1.50 KB');
    });
  });

  describe('PerformanceFormatter object', () => {
    test('should have all required formatter methods', () => {
      expect(typeof PerformanceFormatter.responseTime).toBe('function');
      expect(typeof PerformanceFormatter.percentage).toBe('function');
      expect(typeof PerformanceFormatter.throughput).toBe('function');
      expect(typeof PerformanceFormatter.twoDecimals).toBe('function');
      expect(typeof PerformanceFormatter.largeNumber).toBe('function');
    });

    test('should format response times consistently', () => {
      expect(PerformanceFormatter.responseTime(381.0396981672886)).toBe('381.04ms');
      expect(PerformanceFormatter.averageResponseTime(9034.581855539043)).toBe('9034.58ms');
      expect(PerformanceFormatter.percentile95(1234.567)).toBe('1234.57ms');
    });

    test('should format percentages consistently', () => {
      expect(PerformanceFormatter.errorRate(2.5678)).toBe('2.57%');
      expect(PerformanceFormatter.percentage(99.999)).toBe('100.00%');
    });

    test('should format throughput consistently', () => {
      expect(PerformanceFormatter.throughput(15.789)).toBe('15.79 req/s');
      expect(PerformanceFormatter.requestsPerSecond(100.123)).toBe('100.12 req/s');
    });
  });

  describe('formatPerformanceSummary', () => {
    const mockStats = [
      { average: 381.0396981672886, throughput: 15.789, errorRate: 2.5678 },
      { average: 9034.581855539043, throughput: 8.123, errorRate: 0.123 },
      { average: 500.25, throughput: 25.456, errorRate: 5.789 }
    ];

    test('should find best response time', () => {
      expect(formatPerformanceSummary.bestResponseTime(mockStats)).toBe('381.04ms');
    });

    test('should find worst response time', () => {
      expect(formatPerformanceSummary.worstResponseTime(mockStats)).toBe('9034.58ms');
    });

    test('should calculate total throughput', () => {
      const expected = (15.789 + 8.123 + 25.456).toFixed(2);
      expect(formatPerformanceSummary.totalThroughput(mockStats)).toBe(`${expected} req/s`);
    });

    test('should calculate average throughput', () => {
      const total = 15.789 + 8.123 + 25.456;
      const average = (total / 3).toFixed(2);
      expect(formatPerformanceSummary.averageThroughput(mockStats)).toBe(`${average} req/s`);
    });

    test('should find peak throughput', () => {
      expect(formatPerformanceSummary.peakThroughput(mockStats)).toBe('25.46 req/s');
    });

    test('should calculate overall error rate', () => {
      const rate = ((100 / 1000) * 100).toFixed(2);
      expect(formatPerformanceSummary.overallErrorRate(100, 1000)).toBe(`${rate}%`);
    });

    test('should find highest error rate', () => {
      expect(formatPerformanceSummary.highestErrorRate(mockStats)).toBe('5.79%');
    });
  });

  describe('Real-world scenarios', () => {
    test('should handle the original problem values', () => {
      // Original problem values
      expect(formatResponseTime(381.0396981672886)).toBe('381.04ms');
      expect(formatResponseTime(9034.581855539043)).toBe('9034.58ms');
      
      // Verify they are exactly 2 decimal places
      const result1 = formatResponseTime(381.0396981672886);
      const result2 = formatResponseTime(9034.581855539043);
      
      expect(result1).toMatch(/^\d+\.\d{2}ms$/);
      expect(result2).toMatch(/^\d+\.\d{2}ms$/);
    });

    test('should handle typical JMeter performance data', () => {
      const typicalData = {
        averageResponseTime: 1234.56789,
        errorRate: 3.14159,
        throughput: 42.987654,
        samples: 10000
      };

      expect(PerformanceFormatter.responseTime(typicalData.averageResponseTime)).toBe('1234.57ms');
      expect(PerformanceFormatter.percentage(typicalData.errorRate)).toBe('3.14%');
      expect(PerformanceFormatter.throughput(typicalData.throughput)).toBe('42.99 req/s');
      expect(PerformanceFormatter.largeNumber(typicalData.samples)).toBe('10,000');
    });

    test('should maintain consistency across all formatters', () => {
      const testValue = 123.456789;
      
      // All formatters should use exactly 2 decimal places for the numeric part
      expect(PerformanceFormatter.twoDecimals(testValue)).toBe('123.46');
      expect(PerformanceFormatter.responseTime(testValue)).toBe('123.46ms');
      expect(PerformanceFormatter.percentage(testValue)).toBe('123.46%');
      expect(PerformanceFormatter.throughput(testValue)).toBe('123.46 req/s');
      expect(PerformanceFormatter.bandwidth(testValue)).toBe('123.46 KB/s');
    });
  });

  describe('Performance and edge cases', () => {
    test('should handle very large numbers', () => {
      expect(formatResponseTime(999999.999)).toBe('1000000.00ms');
      expect(formatLargeNumber(1234567890)).toBe('1,234,567,890');
    });

    test('should handle very small numbers', () => {
      expect(formatResponseTime(0.001)).toBe('0.00ms');
      expect(formatPercentage(0.001)).toBe('0.00%');
      expect(formatThroughput(0.001)).toBe('0.00 req/s');
    });

    test('should handle negative numbers', () => {
      expect(formatToTwoDecimals(-123.456)).toBe('-123.46');
      expect(formatResponseTime(-100)).toBe('-100.00ms');
    });

    test('should be consistent with rounding', () => {
      // Test rounding edge cases
      expect(formatToTwoDecimals(1.234)).toBe('1.23'); // Round down
      expect(formatToTwoDecimals(1.235)).toBe('1.24'); // Round up (banker's rounding)
      expect(formatToTwoDecimals(1.236)).toBe('1.24'); // Round up
    });
  });
});

// Integration tests with mock JMeter data
describe('🔗 Integration Tests', () => {
  const mockJMeterAnalysis = {
    totalSamples: 50000,
    totalErrors: 125,
    averageResponseTime: 381.0396981672886,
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
        samples: 25000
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
        samples: 25000
      }
    ]
  };

  test('should format all performance summary metrics correctly', () => {
    const bestTime = formatPerformanceSummary.bestResponseTime(mockJMeterAnalysis.stats);
    const worstTime = formatPerformanceSummary.worstResponseTime(mockJMeterAnalysis.stats);
    const totalThroughput = formatPerformanceSummary.totalThroughput(mockJMeterAnalysis.stats);
    const overallErrorRate = formatPerformanceSummary.overallErrorRate(
      mockJMeterAnalysis.totalErrors, 
      mockJMeterAnalysis.totalSamples
    );

    expect(bestTime).toBe('381.04ms');
    expect(worstTime).toBe('1200.99ms');
    expect(totalThroughput).toBe('24.25 req/s');
    expect(overallErrorRate).toBe('0.25%');

    // Verify all results have exactly 2 decimal places
    expect(bestTime).toMatch(/^\d+\.\d{2}ms$/);
    expect(worstTime).toMatch(/^\d+\.\d{2}ms$/);
    expect(totalThroughput).toMatch(/^\d+\.\d{2} req\/s$/);
    expect(overallErrorRate).toMatch(/^\d+\.\d{2}%$/);
  });

  test('should format dashboard metrics consistently', () => {
    const avgResponseTime = PerformanceFormatter.responseTime(mockJMeterAnalysis.averageResponseTime);
    const totalSamples = PerformanceFormatter.largeNumber(mockJMeterAnalysis.totalSamples);
    
    expect(avgResponseTime).toBe('381.04ms');
    expect(totalSamples).toBe('50,000');
  });
});

export {};