/**
 * 🔢 Number Formatting Utilities
 * Centralized number formatting for consistent display across the application
 * Ensures all performance metrics show exactly 2 decimal places
 */

/**
 * Format a number to exactly 2 decimal places
 */
export const formatToTwoDecimals = (value: number | undefined | null): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return '0.00';
  }
  return value.toFixed(2);
};

/**
 * Format response time with 2 decimal places and 'ms' unit
 */
export const formatResponseTime = (value: number | undefined | null): string => {
  return `${formatToTwoDecimals(value)}ms`;
};

/**
 * Format percentage with 2 decimal places and '%' symbol
 */
export const formatPercentage = (value: number | undefined | null): string => {
  return `${formatToTwoDecimals(value)}%`;
};

/**
 * Format throughput with 2 decimal places and 'req/s' unit
 */
export const formatThroughput = (value: number | undefined | null): string => {
  return `${formatToTwoDecimals(value)} req/s`;
};

/**
 * Format bandwidth with 2 decimal places and 'KB/s' unit
 */
export const formatBandwidth = (value: number | undefined | null): string => {
  return `${formatToTwoDecimals(value)} KB/s`;
};

/**
 * Format duration in milliseconds to human readable format
 */
export const formatDuration = (milliseconds: number): string => {
  if (milliseconds < 1000) {
    return `${formatToTwoDecimals(milliseconds)}ms`;
  } else if (milliseconds < 60000) {
    return `${formatToTwoDecimals(milliseconds / 1000)}s`;
  } else if (milliseconds < 3600000) {
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = (milliseconds % 60000) / 1000;
    return `${minutes}m ${formatToTwoDecimals(seconds)}s`;
  } else {
    const hours = Math.floor(milliseconds / 3600000);
    const minutes = Math.floor((milliseconds % 3600000) / 60000);
    const seconds = ((milliseconds % 3600000) % 60000) / 1000;
    return `${hours}h ${minutes}m ${formatToTwoDecimals(seconds)}s`;
  }
};

/**
 * Format large numbers with locale-specific thousands separators
 */
export const formatLargeNumber = (value: number | undefined | null): string => {
  if (value === undefined || value === null || isNaN(value)) {
    return '0';
  }
  return value.toLocaleString();
};

/**
 * Format bytes to human readable format
 */
export const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${formatToTwoDecimals(bytes / Math.pow(k, i))} ${sizes[i]}`;
};

/**
 * Performance metrics formatter - ensures consistent formatting across all performance displays
 */
export const PerformanceFormatter = {
  // Response time metrics
  responseTime: formatResponseTime,
  averageResponseTime: formatResponseTime,
  minResponseTime: formatResponseTime,
  maxResponseTime: formatResponseTime,
  medianResponseTime: formatResponseTime,
  percentile90: formatResponseTime,
  percentile95: formatResponseTime,
  percentile99: formatResponseTime,
  
  // Rate and percentage metrics
  errorRate: formatPercentage,
  successRate: formatPercentage,
  percentage: formatPercentage,
  
  // Throughput metrics
  throughput: formatThroughput,
  requestsPerSecond: formatThroughput,
  
  // Bandwidth metrics
  bandwidth: formatBandwidth,
  receivedKBPerSec: formatBandwidth,
  sentKBPerSec: formatBandwidth,
  
  // General number formatting
  twoDecimals: formatToTwoDecimals,
  largeNumber: formatLargeNumber,
  bytes: formatBytes,
  duration: formatDuration
};

/**
 * Performance summary formatter - specifically for summary statistics
 */
export const formatPerformanceSummary = {
  bestResponseTime: (stats: Array<{ average: number }>): string => {
    const best = Math.min(...stats.map(s => s.average));
    return formatResponseTime(best);
  },
  
  worstResponseTime: (stats: Array<{ average: number }>): string => {
    const worst = Math.max(...stats.map(s => s.average));
    return formatResponseTime(worst);
  },
  
  totalThroughput: (stats: Array<{ throughput: number }>): string => {
    const total = stats.reduce((sum, s) => sum + s.throughput, 0);
    return formatThroughput(total);
  },
  
  averageThroughput: (stats: Array<{ throughput: number }>): string => {
    const total = stats.reduce((sum, s) => sum + s.throughput, 0);
    const average = total / stats.length;
    return formatThroughput(average);
  },
  
  peakThroughput: (stats: Array<{ throughput: number }>): string => {
    const peak = Math.max(...stats.map(s => s.throughput));
    return formatThroughput(peak);
  },
  
  overallErrorRate: (totalErrors: number, totalSamples: number): string => {
    const rate = (totalErrors / totalSamples) * 100;
    return formatPercentage(rate);
  },
  
  highestErrorRate: (stats: Array<{ errorRate: number }>): string => {
    const highest = Math.max(...stats.map(s => s.errorRate));
    return formatPercentage(highest);
  }
};

export default PerformanceFormatter;