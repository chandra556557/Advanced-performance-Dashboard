import { JMeterAnalysis, JMeterResult } from '../types';

export interface PerformanceScore {
  overall: number;
  responseTime: number;
  throughput: number;
  errorRate: number;
  stability: number;
  scalability: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  recommendations: string[];
}

export interface BottleneckAnalysis {
  type: 'response_time' | 'throughput' | 'error_rate' | 'memory' | 'cpu';
  severity: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  impact: string;
  recommendation: string;
  affectedRequests: string[];
}

export interface PerformanceTrend {
  metric: string;
  trend: 'improving' | 'degrading' | 'stable';
  changePercent: number;
  description: string;
}

// Calculate comprehensive performance score
export const calculatePerformanceScore = (analysis: JMeterAnalysis): PerformanceScore => {
  const { totalSamples, totalErrors, averageResponseTime, stats } = analysis;
  
  // Response Time Score (0-100)
  const responseTimeScore = calculateResponseTimeScore(averageResponseTime, stats);
  
  // Throughput Score (0-100)
  const throughputScore = calculateThroughputScore(analysis);
  
  // Error Rate Score (0-100)
  const errorRateScore = calculateErrorRateScore(totalErrors, totalSamples);
  
  // Stability Score (0-100)
  const stabilityScore = calculateStabilityScore(analysis);
  
  // Scalability Score (0-100)
  const scalabilityScore = calculateScalabilityScore(analysis);
  
  // Overall Score (weighted average)
  const overall = Math.round(
    responseTimeScore * 0.25 +
    throughputScore * 0.20 +
    errorRateScore * 0.25 +
    stabilityScore * 0.15 +
    scalabilityScore * 0.15
  );
  
  const grade = getPerformanceGrade(overall);
  const recommendations = generateRecommendations(analysis, {
    responseTime: responseTimeScore,
    throughput: throughputScore,
    errorRate: errorRateScore,
    stability: stabilityScore,
    scalability: scalabilityScore
  });
  
  return {
    overall,
    responseTime: responseTimeScore,
    throughput: throughputScore,
    errorRate: errorRateScore,
    stability: stabilityScore,
    scalability: scalabilityScore,
    grade,
    recommendations
  };
};

// Detect performance bottlenecks
export const detectBottlenecks = (analysis: JMeterAnalysis): BottleneckAnalysis[] => {
  const bottlenecks: BottleneckAnalysis[] = [];
  const { stats, totalSamples, totalErrors, averageResponseTime } = analysis;
  
  // High response time bottleneck
  if (averageResponseTime > 2000) {
    bottlenecks.push({
      type: 'response_time',
      severity: averageResponseTime > 5000 ? 'critical' : 'high',
      description: `Average response time is ${Math.round(averageResponseTime)}ms`,
      impact: 'Poor user experience and reduced system throughput',
      recommendation: 'Optimize database queries, add caching, or scale infrastructure',
      affectedRequests: stats.filter(s => s.average > averageResponseTime * 1.2).map(s => s.label)
    });
  }
  
  // High error rate bottleneck
  const errorRate = (totalErrors / totalSamples) * 100;
  if (errorRate > 5) {
    bottlenecks.push({
      type: 'error_rate',
      severity: errorRate > 15 ? 'critical' : errorRate > 10 ? 'high' : 'medium',
      description: `Error rate is ${errorRate.toFixed(2)}%`,
      impact: 'System reliability issues and potential data loss',
      recommendation: 'Investigate error logs, fix application bugs, and improve error handling',
      affectedRequests: stats.filter(s => s.errorRate > errorRate).map(s => s.label)
    });
  }
  
  // Low throughput bottleneck
  const avgThroughput = stats.reduce((sum, s) => sum + s.throughput, 0) / stats.length;
  if (avgThroughput < 1) {
    bottlenecks.push({
      type: 'throughput',
      severity: avgThroughput < 0.5 ? 'high' : 'medium',
      description: `Low throughput: ${avgThroughput.toFixed(2)} req/sec`,
      impact: 'System cannot handle expected load',
      recommendation: 'Scale horizontally, optimize code, or upgrade hardware',
      affectedRequests: stats.filter(s => s.throughput < avgThroughput * 0.8).map(s => s.label)
    });
  }
  
  // Response time variability bottleneck
  stats.forEach(stat => {
    const variability = (stat.max - stat.min) / stat.average;
    if (variability > 3) {
      bottlenecks.push({
        type: 'response_time',
        severity: variability > 5 ? 'high' : 'medium',
        description: `High response time variability for ${stat.label}`,
        impact: 'Inconsistent user experience',
        recommendation: 'Investigate resource contention and optimize critical paths',
        affectedRequests: [stat.label]
      });
    }
  });
  
  return bottlenecks.sort((a, b) => {
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
    return severityOrder[b.severity] - severityOrder[a.severity];
  });
};

// Analyze performance trends with AI-powered insights
export const analyzePerformanceTrends = (analysis: JMeterAnalysis): PerformanceTrend[] => {
  const trends: PerformanceTrend[] = [];
  const { responseTimeData, throughputData, timeSeriesData } = analysis;
  
  // Advanced trend analysis using linear regression
  if (responseTimeData && responseTimeData.length > 10) {
    const responseTrend = calculateTrendDirection(responseTimeData.map(d => d.averageResponseTime));
    trends.push({
      metric: 'Response Time',
      trend: responseTrend.direction,
      changePercent: responseTrend.changePercent,
      description: generateTrendDescription('Response Time', responseTrend)
    });
  }
  
  if (throughputData && throughputData.length > 10) {
    const throughputTrend = calculateTrendDirection(throughputData.map(d => d.throughput));
    trends.push({
      metric: 'Throughput',
      trend: throughputTrend.direction,
      changePercent: throughputTrend.changePercent,
      description: generateTrendDescription('Throughput', throughputTrend)
    });
  }
  
  // Error rate trend analysis
  if (timeSeriesData && timeSeriesData.length > 10) {
    const errorRates = timeSeriesData.map(d => d.errorRate || 0);
    const errorTrend = calculateTrendDirection(errorRates);
    trends.push({
      metric: 'Error Rate',
      trend: errorTrend.direction,
      changePercent: errorTrend.changePercent,
      description: generateTrendDescription('Error Rate', errorTrend)
    });
  }
  
  return trends;
};

// AI-powered trend analysis using linear regression
const calculateTrendDirection = (values: number[]) => {
  if (values.length < 3) return { direction: 'stable' as const, changePercent: 0, slope: 0 };
  
  const n = values.length;
  const x = Array.from({ length: n }, (_, i) => i);
  
  // Linear regression calculation
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((acc, xi, i) => acc + xi * values[i], 0);
  const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  
  // Calculate R-squared for trend strength
  const yMean = sumY / n;
  const predicted = x.map(xi => slope * xi + intercept);
  const ssRes = values.reduce((acc, yi, i) => acc + Math.pow(yi - predicted[i], 2), 0);
  const ssTot = values.reduce((acc, yi) => acc + Math.pow(yi - yMean, 2), 0);
  const rSquared = 1 - (ssRes / ssTot);
  
  // Calculate percentage change
  const firstValue = values[0];
  const lastValue = values[values.length - 1];
  const changePercent = ((lastValue - firstValue) / firstValue) * 100;
  
  // Determine trend direction based on slope and significance
  let direction: 'improving' | 'degrading' | 'stable';
  if (Math.abs(changePercent) < 5 || rSquared < 0.3) {
    direction = 'stable';
  } else if (slope > 0) {
    direction = values[0] > 0 && slope > 0 ? 'improving' : 'degrading';
  } else {
    direction = values[0] > 0 && slope < 0 ? 'degrading' : 'improving';
  }
  
  return {
    direction,
    changePercent: Math.abs(changePercent),
    slope,
    rSquared,
    confidence: rSquared > 0.7 ? 'high' : rSquared > 0.4 ? 'medium' : 'low'
  };
};

const generateTrendDescription = (metric: string, trend: any): string => {
  const { direction, changePercent, confidence } = trend;
  
  const confidenceText = confidence === 'high' ? 'clear' : confidence === 'medium' ? 'moderate' : 'weak';
  
  switch (direction) {
    case 'improving':
      return `${metric} shows ${confidenceText} improvement trend with ${changePercent.toFixed(1)}% positive change`;
    case 'degrading':
      return `${metric} shows ${confidenceText} degradation trend with ${changePercent.toFixed(1)}% negative change`;
    case 'stable':
      return `${metric} remains stable with minimal variation (${changePercent.toFixed(1)}% change)`;
    default:
      return `${metric} trend analysis inconclusive`;
  }
};

// Historical performance comparison
export interface HistoricalComparison {
  metric: string;
  current: number;
  historical: number[];
  percentile: number;
  comparison: 'better' | 'worse' | 'similar';
  description: string;
}

export const compareWithHistorical = (
  currentAnalysis: JMeterAnalysis,
  historicalAnalyses: JMeterAnalysis[]
): HistoricalComparison[] => {
  if (historicalAnalyses.length === 0) return [];
  
  const comparisons: HistoricalComparison[] = [];
  
  // Response time comparison
  const currentResponseTime = currentAnalysis.averageResponseTime;
  const historicalResponseTimes = historicalAnalyses.map(a => a.averageResponseTime);
  comparisons.push(createHistoricalComparison(
    'Average Response Time',
    currentResponseTime,
    historicalResponseTimes,
    'lower_is_better'
  ));
  
  // Throughput comparison
  const currentThroughput = currentAnalysis.stats.reduce((sum, s) => sum + s.throughput, 0) / currentAnalysis.stats.length;
  const historicalThroughputs = historicalAnalyses.map(a => 
    a.stats.reduce((sum, s) => sum + s.throughput, 0) / a.stats.length
  );
  comparisons.push(createHistoricalComparison(
    'Average Throughput',
    currentThroughput,
    historicalThroughputs,
    'higher_is_better'
  ));
  
  // Error rate comparison
  const currentErrorRate = (currentAnalysis.totalErrors / currentAnalysis.totalSamples) * 100;
  const historicalErrorRates = historicalAnalyses.map(a => (a.totalErrors / a.totalSamples) * 100);
  comparisons.push(createHistoricalComparison(
    'Error Rate',
    currentErrorRate,
    historicalErrorRates,
    'lower_is_better'
  ));
  
  return comparisons;
};

const createHistoricalComparison = (
  metric: string,
  current: number,
  historical: number[],
  betterDirection: 'higher_is_better' | 'lower_is_better'
): HistoricalComparison => {
  const sortedHistorical = [...historical].sort((a, b) => a - b);
  
  // Calculate percentile
  let percentile = 0;
  for (let i = 0; i < sortedHistorical.length; i++) {
    if (current <= sortedHistorical[i]) {
      percentile = (i / sortedHistorical.length) * 100;
      break;
    }
  }
  if (percentile === 0 && current > sortedHistorical[sortedHistorical.length - 1]) {
    percentile = 100;
  }
  
  // Determine comparison
  const median = sortedHistorical[Math.floor(sortedHistorical.length / 2)];
  const threshold = median * 0.1; // 10% threshold for "similar"
  
  let comparison: 'better' | 'worse' | 'similar';
  if (Math.abs(current - median) <= threshold) {
    comparison = 'similar';
  } else if (betterDirection === 'higher_is_better') {
    comparison = current > median ? 'better' : 'worse';
  } else {
    comparison = current < median ? 'better' : 'worse';
  }
  
  const description = generateComparisonDescription(metric, current, median, percentile, comparison);
  
  return {
    metric,
    current,
    historical,
    percentile,
    comparison,
    description
  };
};

const generateComparisonDescription = (
  metric: string,
  current: number,
  median: number,
  percentile: number,
  comparison: 'better' | 'worse' | 'similar'
): string => {
  const diff = ((current - median) / median * 100);
  
  switch (comparison) {
    case 'better':
      return `${metric} is performing ${Math.abs(diff).toFixed(1)}% better than historical median (${percentile.toFixed(0)}th percentile)`;
    case 'worse':
      return `${metric} is performing ${Math.abs(diff).toFixed(1)}% worse than historical median (${percentile.toFixed(0)}th percentile)`;
    case 'similar':
      return `${metric} is performing similarly to historical median (${percentile.toFixed(0)}th percentile)`;
  }
};

// Enhanced smart recommendations with AI-powered insights
export const generateAdvancedRecommendations = (
  analysis: JMeterAnalysis,
  bottlenecks: BottleneckAnalysis[],
  trends: PerformanceTrend[],
  historical?: HistoricalComparison[]
): string[] => {
  const recommendations: string[] = [];
  
  // Bottleneck-based recommendations
  bottlenecks.forEach(bottleneck => {
    switch (bottleneck.type) {
      case 'response_time':
        if (bottleneck.severity === 'critical') {
          recommendations.push('🚨 URGENT: Implement database query optimization and add Redis caching layer');
          recommendations.push('⚡ Consider implementing CDN for static assets and enable compression');
        } else {
          recommendations.push('📊 Optimize slow API endpoints and implement async processing for heavy operations');
        }
        break;
      case 'error_rate':
        recommendations.push('🔍 Implement comprehensive error logging and monitoring with alerting');
        recommendations.push('🛡️ Add circuit breaker pattern for external service calls');
        break;
      case 'throughput':
        recommendations.push('📈 Scale horizontally with load balancers or upgrade to higher-tier infrastructure');
        recommendations.push('⚙️ Optimize connection pooling and implement request queuing');
        break;
    }
  });
  
  // Trend-based recommendations
  trends.forEach(trend => {
    if (trend.trend === 'degrading' && trend.changePercent > 15) {
      recommendations.push(`📉 ${trend.metric} is degrading rapidly - investigate recent changes and rollback if necessary`);
    }
  });
  
  // Historical comparison recommendations
  if (historical) {
    historical.forEach(comp => {
      if (comp.comparison === 'worse' && comp.percentile < 25) {
        recommendations.push(`⚠️ ${comp.metric} is in bottom 25% of historical performance - immediate attention required`);
      }
    });
  }
  
  // AI-powered general recommendations based on analysis patterns
  const errorRate = (analysis.totalErrors / analysis.totalSamples) * 100;
  const avgResponseTime = analysis.averageResponseTime;
  
  if (errorRate > 1 && avgResponseTime > 1000) {
    recommendations.push('🔄 High error rate with slow response times suggests system overload - implement graceful degradation');
  }
  
  if (analysis.stats.some(s => s.max > s.average * 5)) {
    recommendations.push('📊 High response time variance detected - implement request timeout and retry logic');
  }
  
  // Remove duplicates and limit to top 8 recommendations
  return [...new Set(recommendations)].slice(0, 8);
};

// Helper functions
const calculateResponseTimeScore = (avgResponseTime: number, stats: any[]): number => {
  // Excellent: <500ms, Good: <1000ms, Fair: <2000ms, Poor: >2000ms
  if (avgResponseTime < 500) return 100;
  if (avgResponseTime < 1000) return 85;
  if (avgResponseTime < 2000) return 70;
  if (avgResponseTime < 3000) return 50;
  if (avgResponseTime < 5000) return 30;
  return 10;
};

const calculateThroughputScore = (analysis: JMeterAnalysis): number => {
  const avgThroughput = analysis.stats.reduce((sum, s) => sum + s.throughput, 0) / analysis.stats.length;
  // Score based on throughput per second
  if (avgThroughput > 100) return 100;
  if (avgThroughput > 50) return 90;
  if (avgThroughput > 20) return 80;
  if (avgThroughput > 10) return 70;
  if (avgThroughput > 5) return 60;
  if (avgThroughput > 1) return 50;
  return 20;
};

const calculateErrorRateScore = (totalErrors: number, totalSamples: number): number => {
  const errorRate = (totalErrors / totalSamples) * 100;
  if (errorRate === 0) return 100;
  if (errorRate < 1) return 95;
  if (errorRate < 2) return 85;
  if (errorRate < 5) return 70;
  if (errorRate < 10) return 50;
  if (errorRate < 20) return 30;
  return 10;
};

const calculateStabilityScore = (analysis: JMeterAnalysis): number => {
  // Based on response time consistency
  let totalVariability = 0;
  analysis.stats.forEach(stat => {
    const variability = (stat.max - stat.min) / stat.average;
    totalVariability += variability;
  });
  const avgVariability = totalVariability / analysis.stats.length;
  
  if (avgVariability < 1) return 100;
  if (avgVariability < 2) return 85;
  if (avgVariability < 3) return 70;
  if (avgVariability < 5) return 50;
  return 30;
};

const calculateScalabilityScore = (analysis: JMeterAnalysis): number => {
  // Based on throughput vs active threads correlation
  const { throughputData } = analysis;
  if (throughputData.length < 5) return 75; // Default score for insufficient data
  
  // Calculate correlation between active threads and throughput
  const correlation = calculateCorrelation(
    throughputData.map(d => d.activeThreads),
    throughputData.map(d => d.throughput)
  );
  
  if (correlation > 0.8) return 100; // Excellent scalability
  if (correlation > 0.6) return 85;  // Good scalability
  if (correlation > 0.4) return 70;  // Fair scalability
  if (correlation > 0.2) return 50;  // Poor scalability
  return 30; // Very poor scalability
};

const calculateCorrelation = (x: number[], y: number[]): number => {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
  
  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
  
  return denominator === 0 ? 0 : numerator / denominator;
};

const getPerformanceGrade = (score: number): PerformanceScore['grade'] => {
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 85) return 'B+';
  if (score >= 80) return 'B';
  if (score >= 75) return 'C+';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
};

const generateRecommendations = (analysis: JMeterAnalysis, scores: any): string[] => {
  const recommendations: string[] = [];
  
  if (scores.responseTime < 70) {
    recommendations.push('Optimize response times by implementing caching strategies and database query optimization');
  }
  
  if (scores.throughput < 70) {
    recommendations.push('Improve throughput by scaling infrastructure or optimizing application code');
  }
  
  if (scores.errorRate < 80) {
    recommendations.push('Reduce error rates by implementing better error handling and fixing application bugs');
  }
  
  if (scores.stability < 70) {
    recommendations.push('Improve stability by addressing resource contention and optimizing critical code paths');
  }
  
  if (scores.scalability < 70) {
    recommendations.push('Enhance scalability by implementing horizontal scaling and load balancing');
  }
  
  // Add specific recommendations based on bottlenecks
  const bottlenecks = detectBottlenecks(analysis);
  bottlenecks.slice(0, 3).forEach(bottleneck => {
    recommendations.push(bottleneck.recommendation);
  });
  
  return [...new Set(recommendations)]; // Remove duplicates
};