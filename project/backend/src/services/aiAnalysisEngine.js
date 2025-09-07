import * as math from 'mathjs';
import * as ss from 'simple-statistics';
import moment from 'moment';
import _ from 'lodash';
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.simple(),
  transports: [new winston.transports.Console()]
});

class AIAnalysisEngine {
  constructor() {
    this.anomalyThresholds = {
      responseTime: { z_score: 2.5, iqr_multiplier: 1.5 },
      throughput: { z_score: 2.0, iqr_multiplier: 1.5 },
      errorRate: { threshold: 0.05, spike_multiplier: 3.0 },
      latency: { z_score: 2.5, iqr_multiplier: 1.5 }
    };
  }

  /**
   * Main analysis method that processes JTL data and returns AI insights
   */
  async analyzeJTLData(jtlData) {
    logger.info(`Starting AI analysis for ${jtlData.length} samples`);
    
    const startTime = Date.now();
    
    try {
      // 1. Data preprocessing and cleaning
      const cleanedData = this.preprocessData(jtlData);
      
      // Early return for very small datasets
      if (cleanedData.length < 3) {
        return {
          summary: {
            totalSamples: cleanedData.length,
            processingTime: Date.now() - startTime,
            analysisTimestamp: new Date().toISOString(),
            overallHealth: { score: 100, status: 'insufficient_data', color: 'gray' }
          },
          statistics: { message: 'Insufficient data for analysis' },
          trends: { message: 'Insufficient data for trend analysis' },
          anomalies: [],
          bottlenecks: [],
          capacityInsights: { message: 'Insufficient data for capacity insights' },
          recommendations: [{
            category: 'data',
            priority: 'medium',
            title: 'Collect More Data',
            description: 'More test data is needed for meaningful analysis',
            actions: ['Run longer performance tests', 'Increase test duration', 'Add more test scenarios']
          }],
          riskAssessment: []
        };
      }
      
      // 2. Statistical analysis
      const statistics = this.calculateStatistics(cleanedData);
      
      // 3. Performance trend analysis (skip for small datasets)
      const trends = cleanedData.length >= 10 ? this.analyzeTrends(cleanedData) : { message: 'Insufficient data for trend analysis' };
      
      // 4. Anomaly detection
      const anomalies = this.detectAnomalies(cleanedData);
      
      // 5. Bottleneck identification
      const bottlenecks = this.identifyBottlenecks(cleanedData);
      
      // 6. Capacity planning insights (skip for small datasets)
      const capacityInsights = cleanedData.length >= 20 ? this.generateCapacityInsights(cleanedData, trends) : { message: 'Insufficient data for capacity insights' };
      
      // 7. Performance recommendations
      const recommendations = this.generateRecommendations(cleanedData, anomalies, bottlenecks);
      
      // 8. Risk assessment
      const riskAssessment = this.assessRisks(cleanedData, anomalies);
      
      const processingTime = Date.now() - startTime;
      
      logger.info(`AI analysis completed in ${processingTime}ms`);
      
      return {
        summary: {
          totalSamples: cleanedData.length,
          processingTime,
          analysisTimestamp: new Date().toISOString(),
          overallHealth: this.calculateOverallHealth(statistics, anomalies)
        },
        statistics,
        trends,
        anomalies,
        bottlenecks,
        capacityInsights,
        recommendations,
        riskAssessment
      };
    } catch (error) {
      logger.error('AI analysis failed:', error);
      throw new Error(`AI analysis failed: ${error.message}`);
    }
  }

  /**
   * Preprocess and clean JTL data
   */
  preprocessData(jtlData) {
    logger.info(`Preprocessing ${jtlData.length} JTL records`);
    logger.info('Sample input record:', JSON.stringify(jtlData[0], null, 2));
    
    const filtered = jtlData.filter(sample => {
      const hasElapsed = sample && (sample.elapsed !== undefined || sample.responseTime !== undefined);
      if (!hasElapsed) {
        logger.warn('Filtered out record missing elapsed time:', sample);
      }
      return hasElapsed;
    });
    
    logger.info(`After filtering: ${filtered.length} records`);
    
    const processed = filtered.map(sample => {
      // Handle different timestamp formats
      const timestamp = sample.timeStamp || sample.timestamp_ms || sample.timestamp || Date.now();
      const responseTime = parseFloat(sample.elapsed || sample.responseTime || sample.elapsed_time) || 0;
      
      const result = {
        timestamp_ms: timestamp,
        timestamp: timestamp, // Keep both for compatibility
        elapsed: responseTime,
        responseTime: responseTime,
        elapsed_time: responseTime, // Add this field that other methods expect
        success: sample.success === 'true' || sample.success === true,
        label: sample.label || 'Unknown',
        bytes: parseInt(sample.bytes) || 0,
        sentBytes: parseInt(sample.sentBytes) || 0,
        latency: parseFloat(sample.Latency || sample.latency) || 0,
        connectTime: parseFloat(sample.Connect || sample.connectTime) || 0,
        threadName: sample.tn || sample.threadName || 'Unknown',
        responseCode: sample.rc || sample.responseCode || '200'
      };
      
      return result;
    }).sort((a, b) => a.timestamp - b.timestamp);
    
    logger.info(`Processed ${processed.length} records`);
    logger.info('Sample processed record:', JSON.stringify(processed[0], null, 2));
    
    return processed;
  }

  /**
   * Calculate comprehensive statistics
   */
  calculateStatistics(data) {
    logger.info(`Calculating statistics for ${data.length} data points`);
    logger.info('Sample data for statistics:', JSON.stringify(data.slice(0, 3), null, 2));
    
    const responseTimes = data.map(d => {
      const rt = d.elapsed_time || d.responseTime || d.elapsed || 0;
      return rt;
    }).filter(rt => rt > 0);
    
    logger.info(`Found ${responseTimes.length} valid response times for statistics`);
    logger.info('Response times sample for stats:', responseTimes.slice(0, 10));
    
    const successfulRequests = data.filter(d => d.success);
    const failedRequests = data.filter(d => !d.success);
    
    const duration = data.length > 0 ? (_.last(data).timestamp - data[0].timestamp) / 1000 : 0;
    const throughput = duration > 0 ? data.length / duration : 0;
    
    // Handle empty response times array
    logger.info(`About to calculate response time stats. responseTimes.length = ${responseTimes.length}`);
    const responseTimeStats = responseTimes.length > 0 ? {
      min: ss.min(responseTimes),
      max: ss.max(responseTimes),
      mean: ss.mean(responseTimes),
      median: ss.median(responseTimes),
      p90: ss.quantile(responseTimes, 0.9),
      p95: ss.quantile(responseTimes, 0.95),
      p99: ss.quantile(responseTimes, 0.99),
      stdDev: ss.standardDeviation(responseTimes)
    } : {
      min: 0,
      max: 0,
      mean: 0,
      median: 0,
      p90: 0,
      p95: 0,
      p99: 0,
      stdDev: 0
    };
    
    const bytesData = data.map(d => d.bytes).filter(b => b > 0);
    
    return {
      totalRequests: data.length,
      successfulRequests: successfulRequests.length,
      failedRequests: failedRequests.length,
      errorRate: data.length > 0 ? failedRequests.length / data.length : 0,
      duration: duration,
      throughput: throughput,
      responseTime: responseTimeStats,
      bytes: {
        total: bytesData.length > 0 ? ss.sum(bytesData) : 0,
        average: bytesData.length > 0 ? ss.mean(bytesData) : 0,
        throughputMBps: duration > 0 && bytesData.length > 0 ? (ss.sum(bytesData) / (1024 * 1024)) / duration : 0
      },
      labelDistribution: _.countBy(data, 'label'),
      responseCodeDistribution: _.countBy(data, 'responseCode')
    };
  }

  /**
   * Analyze performance trends over time
   */
  analyzeTrends(data) {
    if (data.length < 10) {
      return { message: 'Insufficient data for trend analysis' };
    }

    // Group data into time windows (e.g., 30-second intervals)
    const windowSize = 30000; // 30 seconds
    const startTime = data[0].timestamp;
    const endTime = _.last(data).timestamp;
    const windows = [];

    for (let time = startTime; time <= endTime; time += windowSize) {
      const windowData = data.filter(d => d.timestamp >= time && d.timestamp < time + windowSize);
      if (windowData.length > 0) {
        const validResponseTimes = windowData.map(d => d.elapsed_time || d.responseTime || d.elapsed || 0).filter(rt => rt > 0);
        const avgResponseTime = validResponseTimes.length > 0 ? ss.mean(validResponseTimes) : 0;
        
        windows.push({
          timestamp: time,
          avgResponseTime,
          throughput: windowData.length / (windowSize / 1000),
          errorRate: windowData.filter(d => !d.success).length / windowData.length,
          requestCount: windowData.length
        });
      }
    }

    if (windows.length < 3) {
      return { message: 'Insufficient time windows for trend analysis' };
    }

    // Calculate trends using simple linear regression with mathjs
    const timePoints = windows.map((w, i) => i);
    const responseTimeTrend = this.calculateLinearRegression(timePoints, windows.map(w => w.avgResponseTime));
    const throughputTrend = this.calculateLinearRegression(timePoints, windows.map(w => w.throughput));
    const errorRateTrend = this.calculateLinearRegression(timePoints, windows.map(w => w.errorRate));

    return {
      windows,
      trends: {
        responseTime: {
          slope: responseTimeTrend.slope,
          direction: responseTimeTrend.slope > 0.1 ? 'increasing' : responseTimeTrend.slope < -0.1 ? 'decreasing' : 'stable',
          r2: responseTimeTrend.r2
        },
        throughput: {
          slope: throughputTrend.slope,
          direction: throughputTrend.slope > 0.1 ? 'increasing' : throughputTrend.slope < -0.1 ? 'decreasing' : 'stable',
          r2: throughputTrend.r2
        },
        errorRate: {
          slope: errorRateTrend.slope,
          direction: errorRateTrend.slope > 0.001 ? 'increasing' : errorRateTrend.slope < -0.001 ? 'decreasing' : 'stable',
          r2: errorRateTrend.r2
        }
      }
    };
  }

  /**
   * Detect anomalies using statistical methods
   */
  detectAnomalies(data) {
    const anomalies = [];
    
    logger.info(`Starting anomaly detection with ${data.length} data points`);
    logger.info('Sample data for anomaly detection:', JSON.stringify(data.slice(0, 3), null, 2));
    
    // Skip anomaly detection for very small datasets
    if (data.length < 3) {
      logger.info('Skipping anomaly detection: dataset too small');
      return anomalies;
    }
    
    // Response time anomalies using Z-score and IQR
    const responseTimes = data.map(d => {
      const rt = d.elapsed_time || d.responseTime || d.elapsed || 0;
      logger.debug(`Response time for sample: ${rt} (elapsed_time: ${d.elapsed_time}, responseTime: ${d.responseTime}, elapsed: ${d.elapsed})`);
      return rt;
    }).filter(rt => rt > 0);
    
    logger.info(`Found ${responseTimes.length} valid response times out of ${data.length} samples`);
    logger.info('Response times sample:', responseTimes.slice(0, 10));
    
    if (responseTimes.length === 0) {
      logger.warn('No valid response times found for anomaly detection');
      return anomalies;
    }
    
    // Double-check responseTimes array before mean calculation
    if (!Array.isArray(responseTimes) || responseTimes.length === 0) {
      logger.error('responseTimes is not a valid array or is empty before mean calculation:', responseTimes);
      return anomalies;
    }
    
    logger.info(`About to calculate mean for ${responseTimes.length} response times:`, responseTimes.slice(0, 5));
    const rtMean = ss.mean(responseTimes);
    logger.info(`Calculated mean: ${rtMean}`);
    const rtStdDev = ss.standardDeviation(responseTimes);
    const rtQ1 = ss.quantile(responseTimes, 0.25);
    const rtQ3 = ss.quantile(responseTimes, 0.75);
    const rtIQR = rtQ3 - rtQ1;
    
    data.forEach((sample, index) => {
      const sampleResponseTime = sample.elapsed_time || sample.responseTime || sample.elapsed || 0;
      if (sampleResponseTime <= 0) return;
      
      const zScore = Math.abs((sampleResponseTime - rtMean) / rtStdDev);
      const isOutlierIQR = sampleResponseTime > rtQ3 + (this.anomalyThresholds.responseTime.iqr_multiplier * rtIQR);
      const isOutlierZScore = zScore > this.anomalyThresholds.responseTime.z_score;
      
      if (isOutlierIQR || isOutlierZScore) {
        anomalies.push({
          type: 'responseTime',
          severity: sampleResponseTime > rtMean + (3 * rtStdDev) ? 'critical' : 'high',
          timestamp: sample.timestamp_ms || sample.timestamp,
          description: `Abnormal response time: ${sampleResponseTime}ms (${zScore.toFixed(2)} standard deviations from mean)`,
          value: sampleResponseTime,
          expectedRange: [rtMean - rtStdDev, rtMean + rtStdDev],
          confidence: Math.min(zScore / 3, 1),
          affectedSample: sample
        });
      }
    });

    // Error rate spikes - only if we have enough data
    if (data.length >= 5) {
      const windowSize = 60000; // 1 minute windows
      const errorWindows = this.createTimeWindows(data, windowSize);
      
      if (errorWindows.length > 0) {
        const errorRates = errorWindows.map(w => w.errorRate).filter(rate => !isNaN(rate));
        if (errorRates.length > 0) {
          const avgErrorRate = ss.mean(errorRates);
          
          errorWindows.forEach(window => {
            if (window.errorRate > this.anomalyThresholds.errorRate.threshold && 
                window.errorRate > avgErrorRate * this.anomalyThresholds.errorRate.spike_multiplier) {
              anomalies.push({
                type: 'error_rate',
                severity: window.errorRate > 0.2 ? 'critical' : 'high',
                timestamp: window.timestamp,
                description: `Error rate spike: ${(window.errorRate * 100).toFixed(1)}% (${window.errorCount}/${window.totalRequests} requests)`,
                value: window.errorRate,
                expectedRange: [0, this.anomalyThresholds.errorRate.threshold],
                confidence: Math.min(window.errorRate / 0.5, 1),
                affectedSamples: window.totalRequests
              });
            }
          });
        }
      }
    }

    return anomalies.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Identify performance bottlenecks
   */
  identifyBottlenecks(data) {
    const bottlenecks = [];
    
    // Analyze by label/endpoint
    const labelGroups = _.groupBy(data, 'label');
    
    Object.entries(labelGroups).forEach(([label, samples]) => {
      if (samples.length < 5) return; // Skip labels with too few samples
      
      const responseTimes = samples.map(s => s.elapsed_time || s.responseTime || s.elapsed || 0);
      const avgResponseTime = ss.mean(responseTimes);
      const errorRate = samples.filter(s => !s.success).length / samples.length;
      
      // Identify slow endpoints
      if (avgResponseTime > 2000) { // > 2 seconds
        bottlenecks.push({
          type: 'slow_endpoint',
          severity: avgResponseTime > 5000 ? 'critical' : 'high',
          endpoint: label,
          description: `Slow endpoint: ${label} (avg: ${avgResponseTime.toFixed(0)}ms)`,
          metrics: {
            avgResponseTime,
            p95ResponseTime: ss.quantile(responseTimes, 0.95),
            requestCount: samples.length,
            errorRate
          },
          impact: 'high',
          recommendations: [
            'Optimize database queries',
            'Implement caching',
            'Review application logic',
            'Consider load balancing'
          ]
        });
      }
      
      // Identify high error rate endpoints
      if (errorRate > 0.1 && samples.length > 10) {
        bottlenecks.push({
          type: 'high_error_endpoint',
          severity: errorRate > 0.3 ? 'critical' : 'high',
          endpoint: label,
          description: `High error rate endpoint: ${label} (${(errorRate * 100).toFixed(1)}%)`,
          metrics: {
            errorRate,
            errorCount: samples.filter(s => !s.success).length,
            totalRequests: samples.length,
            avgResponseTime
          },
          impact: 'high',
          recommendations: [
            'Review error logs',
            'Check input validation',
            'Verify external dependencies',
            'Implement circuit breakers'
          ]
        });
      }
    });
    
    return bottlenecks.sort((a, b) => {
      const severityOrder = { critical: 3, high: 2, medium: 1, low: 0 };
      return severityOrder[b.severity] - severityOrder[a.severity];
    });
  }

  /**
   * Generate capacity planning insights
   */
  generateCapacityInsights(data, trends) {
    const statistics = this.calculateStatistics(data);
    const insights = [];
    
    // Current capacity assessment
    const currentThroughput = statistics.throughput;
    const avgResponseTime = statistics.responseTime.mean;
    const errorRate = statistics.errorRate;
    
    // Capacity recommendations based on current performance
    if (avgResponseTime > 3000) {
      insights.push({
        type: 'capacity_warning',
        title: 'High Response Times Detected',
        description: `Average response time of ${avgResponseTime.toFixed(0)}ms indicates potential capacity constraints`,
        recommendation: 'Consider scaling up resources or optimizing application performance',
        priority: 'high'
      });
    }
    
    if (errorRate > 0.05) {
      insights.push({
        type: 'reliability_concern',
        title: 'Elevated Error Rate',
        description: `Error rate of ${(errorRate * 100).toFixed(1)}% may indicate system stress`,
        recommendation: 'Investigate error causes and consider capacity expansion',
        priority: 'high'
      });
    }
    
    // Trend-based predictions
    if (trends.trends && trends.trends.responseTime.direction === 'increasing') {
      insights.push({
        type: 'performance_degradation',
        title: 'Performance Degradation Trend',
        description: 'Response times are trending upward, indicating potential capacity issues',
        recommendation: 'Monitor closely and prepare for capacity scaling',
        priority: 'medium'
      });
    }
    
    return insights;
  }

  /**
   * Generate AI-powered recommendations
   */
  generateRecommendations(data, anomalies, bottlenecks) {
    const recommendations = [];
    const statistics = this.calculateStatistics(data);
    
    // Performance optimization recommendations
    if (statistics.responseTime.p95 > 5000) {
      recommendations.push({
        category: 'performance',
        priority: 'high',
        title: 'Optimize Response Times',
        description: '95th percentile response time exceeds 5 seconds',
        actions: [
          'Implement database query optimization',
          'Add application-level caching',
          'Review and optimize slow code paths',
          'Consider CDN for static assets'
        ],
        expectedImpact: 'High - Could reduce response times by 30-50%'
      });
    }
    
    // Error handling recommendations
    if (statistics.errorRate > 0.02) {
      recommendations.push({
        category: 'reliability',
        priority: 'high',
        title: 'Improve Error Handling',
        description: `Error rate of ${(statistics.errorRate * 100).toFixed(1)}% is above acceptable threshold`,
        actions: [
          'Implement comprehensive error logging',
          'Add retry mechanisms for transient failures',
          'Implement circuit breakers for external services',
          'Review input validation and error responses'
        ],
        expectedImpact: 'High - Could reduce error rate by 60-80%'
      });
    }
    
    // Capacity recommendations
    if (statistics.throughput < 10) {
      recommendations.push({
        category: 'capacity',
        priority: 'medium',
        title: 'Scale Application Capacity',
        description: 'Low throughput indicates potential capacity constraints',
        actions: [
          'Horizontal scaling - add more application instances',
          'Vertical scaling - increase CPU/memory resources',
          'Implement load balancing',
          'Optimize database connection pooling'
        ],
        expectedImpact: 'Medium - Could increase throughput by 100-200%'
      });
    }
    
    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }

  /**
   * Assess overall system risks
   */
  assessRisks(data, anomalies) {
    const statistics = this.calculateStatistics(data);
    const risks = [];
    
    // Performance risk
    const performanceRisk = this.calculatePerformanceRisk(statistics);
    risks.push({
      category: 'performance',
      level: performanceRisk.level,
      score: performanceRisk.score,
      description: performanceRisk.description,
      factors: performanceRisk.factors
    });
    
    // Reliability risk
    const reliabilityRisk = this.calculateReliabilityRisk(statistics, anomalies);
    risks.push({
      category: 'reliability',
      level: reliabilityRisk.level,
      score: reliabilityRisk.score,
      description: reliabilityRisk.description,
      factors: reliabilityRisk.factors
    });
    
    return risks;
  }

  /**
   * Helper methods
   */
  createTimeWindows(data, windowSize) {
    if (!data || data.length === 0) {
      return [];
    }
    
    const windows = [];
    // Handle both timestamp and timestamp_ms fields
    const getTimestamp = (d) => d.timestamp_ms || d.timestamp || 0;
    
    const startTime = getTimestamp(data[0]);
    const endTime = getTimestamp(_.last(data));
    
    if (startTime === 0 || endTime === 0) {
      logger.warn('Invalid timestamp data for time windows');
      return [];
    }
    
    for (let time = startTime; time <= endTime; time += windowSize) {
      const windowData = data.filter(d => {
        const timestamp = getTimestamp(d);
        return timestamp >= time && timestamp < time + windowSize;
      });
      
      if (windowData.length > 0) {
        const errorCount = windowData.filter(d => !d.success).length;
        windows.push({
          timestamp: time,
          totalRequests: windowData.length,
          errorCount,
          errorRate: errorCount / windowData.length
        });
      }
    }
    
    return windows;
  }

  calculateOverallHealth(statistics, anomalies) {
    let score = 100;
    
    // Deduct points for high error rate
    if (statistics.errorRate > 0.05) score -= 30;
    else if (statistics.errorRate > 0.02) score -= 15;
    
    // Deduct points for slow response times
    if (statistics.responseTime.p95 > 5000) score -= 25;
    else if (statistics.responseTime.p95 > 2000) score -= 10;
    
    // Deduct points for anomalies
    const criticalAnomalies = anomalies.filter(a => a.severity === 'critical').length;
    const highAnomalies = anomalies.filter(a => a.severity === 'high').length;
    score -= (criticalAnomalies * 10) + (highAnomalies * 5);
    
    score = Math.max(0, Math.min(100, score));
    
    if (score >= 90) return { score, status: 'excellent', color: 'green' };
    if (score >= 75) return { score, status: 'good', color: 'lightgreen' };
    if (score >= 60) return { score, status: 'fair', color: 'yellow' };
    if (score >= 40) return { score, status: 'poor', color: 'orange' };
    return { score, status: 'critical', color: 'red' };
  }

  calculatePerformanceRisk(statistics) {
    let score = 0;
    const factors = [];
    
    if (statistics.responseTime.p95 > 10000) {
      score += 40;
      factors.push('Very high 95th percentile response time');
    } else if (statistics.responseTime.p95 > 5000) {
      score += 25;
      factors.push('High 95th percentile response time');
    }
    
    if (statistics.throughput < 5) {
      score += 30;
      factors.push('Very low throughput');
    } else if (statistics.throughput < 20) {
      score += 15;
      factors.push('Low throughput');
    }
    
    const level = score > 60 ? 'high' : score > 30 ? 'medium' : 'low';
    const description = `Performance risk is ${level} based on response times and throughput metrics`;
    
    return { level, score, description, factors };
  }

  calculateReliabilityRisk(statistics, anomalies) {
    let score = 0;
    const factors = [];
    
    if (statistics.errorRate > 0.1) {
      score += 50;
      factors.push('Very high error rate');
    } else if (statistics.errorRate > 0.05) {
      score += 30;
      factors.push('High error rate');
    }
    
    const criticalAnomalies = anomalies.filter(a => a.severity === 'critical').length;
    if (criticalAnomalies > 5) {
      score += 30;
      factors.push('Multiple critical anomalies detected');
    } else if (criticalAnomalies > 0) {
      score += 15;
      factors.push('Critical anomalies detected');
    }
    
    const level = score > 60 ? 'high' : score > 30 ? 'medium' : 'low';
    const description = `Reliability risk is ${level} based on error rates and anomaly patterns`;
    
    return { level, score, description, factors };
  }

  /**
   * Calculate linear regression using mathjs
   */
  calculateLinearRegression(x, y) {
    if (x.length !== y.length || x.length < 2) {
      return { slope: 0, intercept: 0, r2: 0 };
    }

    const n = x.length;
    const sumX = math.sum(x);
    const sumY = math.sum(y);
    const sumXY = math.sum(x.map((xi, i) => xi * y[i]));
    const sumXX = math.sum(x.map(xi => xi * xi));
    const sumYY = math.sum(y.map(yi => yi * yi));

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared
    const yMean = sumY / n;
    const ssRes = math.sum(y.map((yi, i) => math.pow(yi - (slope * x[i] + intercept), 2)));
    const ssTot = math.sum(y.map(yi => math.pow(yi - yMean, 2)));
    const r2 = ssTot === 0 ? 1 : 1 - (ssRes / ssTot);

    return { slope, intercept, r2 };
  }

  /**
   * Generate optimization recommendations based on metrics and goals
   */
  async generateOptimizations(metrics, insights, anomalies, optimizationGoals = ['responseTime', 'throughput', 'errorRate']) {
    logger.info(`Generating optimizations for ${metrics.length} metrics with goals: ${optimizationGoals.join(', ')}`);
    
    const optimizations = [];
    
    // Process each optimization goal
    for (const goal of optimizationGoals) {
      switch (goal) {
        case 'responseTime':
          optimizations.push(...this.generateResponseTimeOptimizations(metrics, anomalies));
          break;
        case 'throughput':
          optimizations.push(...this.generateThroughputOptimizations(metrics, anomalies));
          break;
        case 'error_rate':
          optimizations.push(...this.generateErrorRateOptimizations(metrics, anomalies));
          break;
        default:
          logger.warn(`Unknown optimization goal: ${goal}`);
      }
    }
    
    // Sort by priority and impact
    return optimizations.sort((a, b) => {
      const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
    });
  }

  generateResponseTimeOptimizations(metrics, anomalies) {
    const optimizations = [];
    
    // Check for high response times - handle different data formats
    const avgResponseTime = metrics.reduce((sum, m) => {
      // Handle different possible field names for response time
      const responseTime = m.responseTime || m.elapsed || m.elapsed_time || 0;
      return sum + responseTime;
    }, 0) / metrics.length;
    
    if (avgResponseTime > 1000) {
      optimizations.push({
        type: 'responseTime',
        priority: 'high',
        title: 'Optimize Response Times',
        description: `Average response time is ${avgResponseTime.toFixed(0)}ms, which exceeds recommended thresholds`,
        recommendations: [
          'Implement database query optimization',
          'Add caching layers for frequently accessed data',
          'Review and optimize slow code paths',
          'Consider implementing connection pooling'
        ],
        impact: 'high',
        effort: 'medium'
      });
    }
    
    return optimizations;
  }

  generateThroughputOptimizations(metrics, anomalies) {
    const optimizations = [];
    
    // Analyze throughput patterns
    const throughputData = metrics.map(m => m.throughput || 0).filter(t => t > 0);
    
    if (throughputData.length > 0) {
      const avgThroughput = throughputData.reduce((sum, t) => sum + t, 0) / throughputData.length;
      
      if (avgThroughput < 10) {
        optimizations.push({
          type: 'throughput',
          priority: 'medium',
          title: 'Improve System Throughput',
          description: `Current throughput is ${avgThroughput.toFixed(2)} requests/sec`,
          recommendations: [
            'Optimize database connection pooling',
            'Implement load balancing',
            'Review resource allocation',
            'Consider horizontal scaling'
          ],
          impact: 'medium',
          effort: 'high'
        });
      }
    }
    
    return optimizations;
  }

  generateErrorRateOptimizations(metrics, anomalies) {
    const optimizations = [];
    
    // Check error rates
    const errorCount = metrics.filter(m => !m.success || m.responseCode >= 400).length;
    const errorRate = errorCount / metrics.length;
    
    if (errorRate > 0.01) {
      optimizations.push({
        type: 'error_rate',
        priority: 'high',
        title: 'Reduce Error Rate',
        description: `Error rate is ${(errorRate * 100).toFixed(2)}%, which is above acceptable levels`,
        recommendations: [
          'Implement comprehensive error handling',
          'Add input validation and sanitization',
          'Review and fix failing endpoints',
          'Implement circuit breaker patterns'
        ],
        impact: 'high',
        effort: 'medium'
      });
    }
    
    return optimizations;
  }
}

export default AIAnalysisEngine;