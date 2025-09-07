import { ServerLogEntry } from '../types';

export interface AnomalyDetectionResult {
  timestamp: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  type: 'SPIKE' | 'DROP' | 'PATTERN_CHANGE' | 'OUTLIER';
  description: string;
  confidence: number;
  affectedMetrics: string[];
  recommendations: string[];
}

export interface CorrelationResult {
  sourceA: string;
  sourceB: string;
  correlationStrength: number;
  relationship: 'POSITIVE' | 'NEGATIVE' | 'LAGGED';
  lagTime?: number;
  confidence: number;
}

export interface RootCauseAnalysis {
  primaryCause: string;
  contributingFactors: string[];
  confidence: number;
  evidence: string[];
  timeline: Array<{
    timestamp: string;
    event: string;
    impact: 'LOW' | 'MEDIUM' | 'HIGH';
  }>;
  recommendations: string[];
}

export interface PredictiveInsight {
  metric: string;
  prediction: number;
  confidence: number;
  trend: 'INCREASING' | 'DECREASING' | 'STABLE';
  timeframe: string;
  factors: string[];
}

export class AdvancedAnalytics {
  private static readonly ANOMALY_THRESHOLD = 2.5; // Standard deviations for outlier detection
  private static readonly CORRELATION_THRESHOLD = 0.7; // Minimum correlation strength
  private static readonly PREDICTION_HORIZON = 24; // Hours to predict ahead

  /**
   * Detect anomalies in log patterns using statistical analysis
   */
  static detectAnomalies(entries: ServerLogEntry[]): AnomalyDetectionResult[] {
    const anomalies: AnomalyDetectionResult[] = [];
    
    // Group entries by hour for time-series analysis
    const hourlyStats = this.calculateHourlyStatistics(entries);
    
    // Detect volume anomalies
    const volumeAnomalies = this.detectVolumeAnomalies(hourlyStats);
    anomalies.push(...volumeAnomalies);
    
    // Detect error rate anomalies
    const errorAnomalies = this.detectErrorRateAnomalies(hourlyStats);
    anomalies.push(...errorAnomalies);
    
    // Detect response time anomalies
    const responseTimeAnomalies = this.detectResponseTimeAnomalies(entries);
    anomalies.push(...responseTimeAnomalies);
    
    // Detect pattern changes
    const patternAnomalies = this.detectPatternChanges(entries);
    anomalies.push(...patternAnomalies);
    
    return anomalies.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Find correlations between different log sources and metrics
   */
  static findCorrelations(entries: ServerLogEntry[]): CorrelationResult[] {
    const correlations: CorrelationResult[] = [];
    
    // Get unique sources
    const sources = [...new Set(entries.map(e => e.source))];
    
    // Calculate correlations between all source pairs
    for (let i = 0; i < sources.length; i++) {
      for (let j = i + 1; j < sources.length; j++) {
        const sourceA = sources[i];
        const sourceB = sources[j];
        
        const correlation = this.calculateCorrelation(entries, sourceA, sourceB);
        
        if (correlation.strength >= this.CORRELATION_THRESHOLD) {
          correlations.push({
            sourceA,
            sourceB,
            correlationStrength: correlation.strength,
            relationship: correlation.relationship,
            lagTime: correlation.lagTime,
            confidence: correlation.confidence
          });
        }
      }
    }
    
    return correlations.sort((a, b) => b.correlationStrength - a.correlationStrength);
  }

  /**
   * Perform root cause analysis for errors and issues
   */
  static analyzeRootCause(entries: ServerLogEntry[], targetError?: string): RootCauseAnalysis[] {
    const analyses: RootCauseAnalysis[] = [];
    
    // Find all error entries
    const errorEntries = entries.filter(e => e.level === 'ERROR');
    
    if (errorEntries.length === 0) {
      return analyses;
    }
    
    // Group errors by type/pattern
    const errorGroups = this.groupErrorsByPattern(errorEntries);
    
    // Analyze each error group
    for (const [pattern, errors] of Object.entries(errorGroups)) {
      const analysis = this.analyzeErrorGroup(pattern, errors, entries);
      analyses.push(analysis);
    }
    
    return analyses.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Generate predictive insights based on historical patterns
   */
  static generatePredictions(entries: ServerLogEntry[]): PredictiveInsight[] {
    const insights: PredictiveInsight[] = [];
    
    // Predict error rates
    const errorPrediction = this.predictErrorRates(entries);
    insights.push(errorPrediction);
    
    // Predict response times
    const responseTimePrediction = this.predictResponseTimes(entries);
    insights.push(responseTimePrediction);
    
    // Predict volume trends
    const volumePrediction = this.predictVolumeTrends(entries);
    insights.push(volumePrediction);
    
    // Predict resource usage
    const resourcePrediction = this.predictResourceUsage(entries);
    insights.push(resourcePrediction);
    
    return insights;
  }

  /**
   * Calculate statistical metrics for anomaly detection
   */
  private static calculateHourlyStatistics(entries: ServerLogEntry[]) {
    const hourlyStats: Record<string, {
      total: number;
      errors: number;
      warnings: number;
      avgResponseTime: number;
      responseTimes: number[];
    }> = {};
    
    entries.forEach(entry => {
      const hour = new Date(entry.timestamp).getHours().toString().padStart(2, '0') + ':00';
      
      if (!hourlyStats[hour]) {
        hourlyStats[hour] = {
          total: 0,
          errors: 0,
          warnings: 0,
          avgResponseTime: 0,
          responseTimes: []
        };
      }
      
      hourlyStats[hour].total++;
      
      if (entry.level === 'ERROR') hourlyStats[hour].errors++;
      if (entry.level === 'WARN') hourlyStats[hour].warnings++;
      
      if (entry.responseTime) {
        hourlyStats[hour].responseTimes.push(entry.responseTime);
      }
    });
    
    // Calculate averages
    Object.values(hourlyStats).forEach(stats => {
      if (stats.responseTimes.length > 0) {
        stats.avgResponseTime = stats.responseTimes.reduce((a, b) => a + b, 0) / stats.responseTimes.length;
      }
    });
    
    return hourlyStats;
  }

  /**
   * Detect volume anomalies using statistical outlier detection
   */
  private static detectVolumeAnomalies(hourlyStats: Record<string, any>): AnomalyDetectionResult[] {
    const anomalies: AnomalyDetectionResult[] = [];
    const volumes = Object.values(hourlyStats).map(stats => stats.total);
    
    if (volumes.length < 3) return anomalies;
    
    const mean = volumes.reduce((a, b) => a + b, 0) / volumes.length;
    const variance = volumes.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / volumes.length;
    const stdDev = Math.sqrt(variance);
    
    Object.entries(hourlyStats).forEach(([hour, stats]) => {
      const zScore = Math.abs(stats.total - mean) / stdDev;
      
      if (zScore > this.ANOMALY_THRESHOLD) {
        const severity = zScore > 4 ? 'CRITICAL' : zScore > 3 ? 'HIGH' : zScore > 2.5 ? 'MEDIUM' : 'LOW';
        
        anomalies.push({
          timestamp: hour,
          severity,
          type: stats.total > mean ? 'SPIKE' : 'DROP',
          description: `Unusual log volume: ${stats.total} entries (expected ~${Math.round(mean)})`,
          confidence: Math.min(95, zScore * 20),
          affectedMetrics: ['log_volume'],
          recommendations: [
            'Check for system issues or increased load',
            'Verify if this is expected behavior',
            'Monitor system resources'
          ]
        });
      }
    });
    
    return anomalies;
  }

  /**
   * Detect error rate anomalies
   */
  private static detectErrorRateAnomalies(hourlyStats: Record<string, any>): AnomalyDetectionResult[] {
    const anomalies: AnomalyDetectionResult[] = [];
    const errorRates = Object.values(hourlyStats).map(stats => 
      stats.total > 0 ? (stats.errors / stats.total) * 100 : 0
    );
    
    if (errorRates.length < 3) return anomalies;
    
    const mean = errorRates.reduce((a, b) => a + b, 0) / errorRates.length;
    const variance = errorRates.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / errorRates.length;
    const stdDev = Math.sqrt(variance);
    
    Object.entries(hourlyStats).forEach(([hour, stats]) => {
      const errorRate = stats.total > 0 ? (stats.errors / stats.total) * 100 : 0;
      const zScore = Math.abs(errorRate - mean) / stdDev;
      
      if (zScore > this.ANOMALY_THRESHOLD && errorRate > mean) {
        const severity = zScore > 4 ? 'CRITICAL' : zScore > 3 ? 'HIGH' : zScore > 2.5 ? 'MEDIUM' : 'LOW';
        
        anomalies.push({
          timestamp: hour,
          severity,
          type: 'SPIKE',
          description: `High error rate: ${errorRate.toFixed(1)}% (expected ~${mean.toFixed(1)}%)`,
          confidence: Math.min(95, zScore * 20),
          affectedMetrics: ['error_rate'],
          recommendations: [
            'Investigate error patterns immediately',
            'Check system health and dependencies',
            'Review recent deployments or changes'
          ]
        });
      }
    });
    
    return anomalies;
  }

  /**
   * Detect response time anomalies
   */
  private static detectResponseTimeAnomalies(entries: ServerLogEntry[]): AnomalyDetectionResult[] {
    const anomalies: AnomalyDetectionResult[] = [];
    const responseTimes = entries.filter(e => e.responseTime).map(e => e.responseTime!);
    
    if (responseTimes.length < 10) return anomalies;
    
    const mean = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const variance = responseTimes.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / responseTimes.length;
    const stdDev = Math.sqrt(variance);
    
    // Find entries with unusually high response times
    entries.forEach(entry => {
      if (entry.responseTime) {
        const zScore = (entry.responseTime - mean) / stdDev;
        
        if (zScore > this.ANOMALY_THRESHOLD) {
          const severity = zScore > 4 ? 'CRITICAL' : zScore > 3 ? 'HIGH' : zScore > 2.5 ? 'MEDIUM' : 'LOW';
          
          anomalies.push({
            timestamp: entry.timestamp,
            severity,
            type: 'OUTLIER',
            description: `Slow response time: ${entry.responseTime}ms (expected ~${Math.round(mean)}ms)`,
            confidence: Math.min(95, zScore * 20),
            affectedMetrics: ['response_time'],
            recommendations: [
              'Check database performance',
              'Verify external service health',
              'Review resource utilization'
            ]
          });
        }
      }
    });
    
    return anomalies;
  }

  /**
   * Detect pattern changes in log entries
   */
  private static detectPatternChanges(entries: ServerLogEntry[]): AnomalyDetectionResult[] {
    const anomalies: AnomalyDetectionResult[] = [];
    
    // Group entries by source and analyze patterns
    const sourceGroups = this.groupEntriesBySource(entries);
    
    Object.entries(sourceGroups).forEach(([source, sourceEntries]) => {
      if (sourceEntries.length < 20) return;
      
      // Check for sudden changes in log level distribution
      const levelDistribution = this.calculateLevelDistribution(sourceEntries);
      const recentEntries = sourceEntries.slice(-10);
      const recentLevelDistribution = this.calculateLevelDistribution(recentEntries);
      
      // Compare distributions
      const changeScore = this.calculateDistributionChange(levelDistribution, recentLevelDistribution);
      
      if (changeScore > 0.3) { // 30% change threshold
        anomalies.push({
          timestamp: recentEntries[recentEntries.length - 1].timestamp,
          severity: changeScore > 0.5 ? 'HIGH' : 'MEDIUM',
          type: 'PATTERN_CHANGE',
          description: `Log pattern change detected for ${source}`,
          confidence: Math.min(90, changeScore * 100),
          affectedMetrics: ['log_pattern', 'level_distribution'],
          recommendations: [
            'Review recent system changes',
            'Check for configuration updates',
            'Monitor for related issues'
          ]
        });
      }
    });
    
    return anomalies;
  }

  /**
   * Calculate correlation between two sources
   */
  private static calculateCorrelation(entries: ServerLogEntry[], sourceA: string, sourceB: string) {
    const sourceAEntries = entries.filter(e => e.source === sourceA);
    const sourceBEntries = entries.filter(e => e.source === sourceB);
    
    if (sourceAEntries.length < 10 || sourceBEntries.length < 10) {
      return { strength: 0, relationship: 'POSITIVE' as const, lagTime: 0, confidence: 0 };
    }
    
    // Create hourly time series for both sources
    const hourlyData = this.createHourlyTimeSeries(entries);
    const sourceASeries = hourlyData.map(hour => hour[sourceA] || 0);
    const sourceBSeries = hourlyData.map(hour => hour[sourceB] || 0);
    
    // Calculate Pearson correlation
    const correlation = this.calculatePearsonCorrelation(sourceASeries, sourceBSeries);
    
    // Check for lagged correlations
    let bestLag = 0;
    let bestCorrelation = Math.abs(correlation);
    
    for (let lag = 1; lag <= 6; lag++) {
      const laggedCorrelation = this.calculateLaggedCorrelation(sourceASeries, sourceBSeries, lag);
      if (Math.abs(laggedCorrelation) > bestCorrelation) {
        bestCorrelation = Math.abs(laggedCorrelation);
        bestLag = lag;
      }
    }
    
    return {
      strength: bestCorrelation,
      relationship: bestCorrelation > 0 ? 'POSITIVE' : 'NEGATIVE',
      lagTime: bestLag,
      confidence: Math.min(95, bestCorrelation * 100)
    };
  }

  /**
   * Group errors by pattern for root cause analysis
   */
  private static groupErrorsByPattern(errorEntries: ServerLogEntry[]) {
    const groups: Record<string, ServerLogEntry[]> = {};
    
    errorEntries.forEach(entry => {
      const pattern = this.extractErrorPattern(entry.message);
      
      if (!groups[pattern]) {
        groups[pattern] = [];
      }
      
      groups[pattern].push(entry);
    });
    
    return groups;
  }

  /**
   * Analyze a group of errors for root cause
   */
  private static analyzeErrorGroup(pattern: string, errors: ServerLogEntry[], allEntries: ServerLogEntry[]): RootCauseAnalysis {
    const firstError = errors[0];
    const lastError = errors[errors.length - 1];
    
    // Find related events before the first error
    const timeWindow = 30 * 60 * 1000; // 30 minutes
    const startTime = new Date(firstError.timestamp).getTime() - timeWindow;
    
    const relatedEvents = allEntries.filter(e => {
      const eventTime = new Date(e.timestamp).getTime();
      return eventTime >= startTime && eventTime <= new Date(lastError.timestamp).getTime();
    });
    
    // Analyze patterns in related events
    const contributingFactors = this.identifyContributingFactors(relatedEvents, errors);
    const timeline = this.buildEventTimeline(relatedEvents, errors);
    
    return {
      primaryCause: pattern,
      contributingFactors,
      confidence: Math.min(90, errors.length * 10),
      evidence: errors.map(e => e.message).slice(0, 5),
      timeline,
      recommendations: this.generateRecommendations(pattern, contributingFactors)
    };
  }

  /**
   * Predict future error rates
   */
  private static predictErrorRates(entries: ServerLogEntry[]): PredictiveInsight {
    const hourlyStats = this.calculateHourlyStatistics(entries);
    const errorRates = Object.values(hourlyStats).map(stats => 
      stats.total > 0 ? (stats.errors / stats.total) * 100 : 0
    );
    
    const trend = this.calculateTrend(errorRates);
    const prediction = this.extrapolateValue(errorRates, this.PREDICTION_HORIZON);
    
    return {
      metric: 'Error Rate',
      prediction: Math.max(0, prediction),
      confidence: Math.min(85, errorRates.length * 3),
      trend: trend > 0.1 ? 'INCREASING' : trend < -0.1 ? 'DECREASING' : 'STABLE',
      timeframe: `${this.PREDICTION_HORIZON} hours`,
      factors: ['historical_patterns', 'time_of_day', 'system_load']
    };
  }

  /**
   * Predict response times
   */
  private static predictResponseTimes(entries: ServerLogEntry[]): PredictiveInsight {
    const responseTimes = entries.filter(e => e.responseTime).map(e => e.responseTime!);
    
    if (responseTimes.length < 10) {
      return {
        metric: 'Response Time',
        prediction: 0,
        confidence: 0,
        trend: 'STABLE',
        timeframe: `${this.PREDICTION_HORIZON} hours`,
        factors: ['insufficient_data']
      };
    }
    
    const trend = this.calculateTrend(responseTimes);
    const prediction = this.extrapolateValue(responseTimes, this.PREDICTION_HORIZON);
    
    return {
      metric: 'Response Time',
      prediction: Math.max(0, prediction),
      confidence: Math.min(80, responseTimes.length * 2),
      trend: trend > 10 ? 'INCREASING' : trend < -10 ? 'DECREASING' : 'STABLE',
      timeframe: `${this.PREDICTION_HORIZON} hours`,
      factors: ['historical_performance', 'system_health', 'load_patterns']
    };
  }

  /**
   * Predict volume trends
   */
  private static predictVolumeTrends(entries: ServerLogEntry[]): PredictiveInsight {
    const hourlyStats = this.calculateHourlyStatistics(entries);
    const volumes = Object.values(hourlyStats).map(stats => stats.total);
    
    const trend = this.calculateTrend(volumes);
    const prediction = this.extrapolateValue(volumes, this.PREDICTION_HORIZON);
    
    return {
      metric: 'Log Volume',
      prediction: Math.max(0, prediction),
      confidence: Math.min(90, volumes.length * 3),
      trend: trend > 5 ? 'INCREASING' : trend < -5 ? 'DECREASING' : 'STABLE',
      timeframe: `${this.PREDICTION_HORIZON} hours`,
      factors: ['business_activity', 'system_usage', 'seasonal_patterns']
    };
  }

  /**
   * Predict resource usage
   */
  private static predictResourceUsage(entries: ServerLogEntry[]): PredictiveInsight {
    // This would typically use system metrics, but we'll estimate from log patterns
    const errorRates = entries.filter(e => e.level === 'ERROR').length / entries.length;
    const warningRates = entries.filter(e => e.level === 'WARN').length / entries.length;
    
    const healthScore = 100 - (errorRates * 50) - (warningRates * 20);
    const prediction = Math.max(0, healthScore);
    
    return {
      metric: 'System Health Score',
      prediction,
      confidence: Math.min(75, entries.length),
      trend: healthScore > 80 ? 'STABLE' : healthScore > 60 ? 'DECREASING' : 'DECREASING',
      timeframe: `${this.PREDICTION_HORIZON} hours`,
      factors: ['error_patterns', 'warning_frequency', 'system_stability']
    };
  }

  // Helper methods
  private static groupEntriesBySource(entries: ServerLogEntry[]) {
    const groups: Record<string, ServerLogEntry[]> = {};
    entries.forEach(entry => {
      if (!groups[entry.source]) groups[entry.source] = [];
      groups[entry.source].push(entry);
    });
    return groups;
  }

  private static calculateLevelDistribution(entries: ServerLogEntry[]) {
    const distribution: Record<string, number> = {};
    entries.forEach(entry => {
      distribution[entry.level] = (distribution[entry.level] || 0) + 1;
    });
    return distribution;
  }

  private static calculateDistributionChange(original: Record<string, number>, recent: Record<string, number>) {
    let totalChange = 0;
    const allLevels = new Set([...Object.keys(original), ...Object.keys(recent)]);
    
    allLevels.forEach(level => {
      const originalCount = original[level] || 0;
      const recentCount = recent[level] || 0;
      const change = Math.abs(recentCount - originalCount) / Math.max(originalCount, 1);
      totalChange += change;
    });
    
    return totalChange / allLevels.size;
  }

  private static createHourlyTimeSeries(entries: ServerLogEntry[]) {
    const hourlyData: Record<string, Record<string, number>> = {};
    
    entries.forEach(entry => {
      const hour = new Date(entry.timestamp).getHours().toString().padStart(2, '0') + ':00';
      if (!hourlyData[hour]) hourlyData[hour] = {};
      if (!hourlyData[hour][entry.source]) hourlyData[hour][entry.source] = 0;
      hourlyData[hour][entry.source]++;
    });
    
    return Object.entries(hourlyData).map(([hour, sources]) => ({ hour, ...sources }));
  }

  private static calculatePearsonCorrelation(x: number[], y: number[]) {
    const n = Math.min(x.length, y.length);
    if (n === 0) return 0;
    
    const sumX = x.slice(0, n).reduce((a, b) => a + b, 0);
    const sumY = y.slice(0, n).reduce((a, b) => a + b, 0);
    const sumXY = x.slice(0, n).reduce((acc, val, i) => acc + val * y[i], 0);
    const sumX2 = x.slice(0, n).reduce((acc, val) => acc + val * val, 0);
    const sumY2 = y.slice(0, n).reduce((acc, val) => acc + val * val, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
  }

  private static calculateLaggedCorrelation(x: number[], y: number[], lag: number) {
    if (lag >= x.length) return 0;
    return this.calculatePearsonCorrelation(x.slice(lag), y.slice(0, -lag));
  }

  private static extractErrorPattern(message: string): string {
    if (message.includes('NullPointerException')) return 'NullPointerException';
    if (message.includes('SQLException')) return 'SQLException';
    if (message.includes('TimeoutException')) return 'TimeoutException';
    if (message.includes('Connection refused')) return 'Connection refused';
    if (message.includes('404')) return 'HTTP 404 Not Found';
    if (message.includes('500')) return 'HTTP 500 Internal Server Error';
    if (message.includes('403')) return 'HTTP 403 Forbidden';
    if (message.includes('401')) return 'HTTP 401 Unauthorized';
    
    const classMatch = message.match(/at\s+([a-zA-Z0-9_.]+)\./);
    if (classMatch) return `${classMatch[1]} Error`;
    
    return 'Unknown Error';
  }

  private static identifyContributingFactors(relatedEvents: ServerLogEntry[], errors: ServerLogEntry[]): string[] {
    const factors: string[] = [];
    
    // Check for warnings before errors
    const warningsBeforeErrors = relatedEvents.filter(e => 
      e.level === 'WARN' && 
      new Date(e.timestamp) < new Date(errors[0].timestamp)
    );
    
    if (warningsBeforeErrors.length > 0) {
      factors.push('Warnings preceded errors');
    }
    
    // Check for high response times
    const slowResponses = relatedEvents.filter(e => e.responseTime && e.responseTime > 1000);
    if (slowResponses.length > 0) {
      factors.push('Performance degradation detected');
    }
    
    // Check for specific error patterns
    const errorMessages = errors.map(e => e.message || '').filter(msg => msg).join(' ').toLowerCase();
    if (errorMessages.includes('database') || errorMessages.includes('sql')) {
      factors.push('Database connectivity issues');
    }
    
    if (errorMessages.includes('timeout') || errorMessages.includes('connection')) {
      factors.push('Network connectivity issues');
    }
    
    return factors;
  }

  private static buildEventTimeline(relatedEvents: ServerLogEntry[], errors: ServerLogEntry[]) {
    const allEvents = [...relatedEvents, ...errors];
    allEvents.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    return allEvents.slice(-10).map(event => ({
      timestamp: event.timestamp,
      event: `${event.level}: ${event.message.substring(0, 100)}...`,
      impact: event.level === 'ERROR' ? 'HIGH' : event.level === 'WARN' ? 'MEDIUM' : 'LOW'
    }));
  }

  private static generateRecommendations(pattern: string, factors: string[]): string[] {
    const recommendations: string[] = [];
    
    if (pattern.includes('Database') || factors.includes('Database connectivity issues')) {
      recommendations.push('Check database connection pool health');
      recommendations.push('Verify database server status');
      recommendations.push('Review database query performance');
    }
    
    if (pattern.includes('Timeout') || factors.includes('Network connectivity issues')) {
      recommendations.push('Check network connectivity to external services');
      recommendations.push('Review timeout configurations');
      recommendations.push('Verify service dependencies');
    }
    
    if (factors.includes('Performance degradation detected')) {
      recommendations.push('Monitor system resource usage');
      recommendations.push('Check for memory leaks');
      recommendations.push('Review application performance');
    }
    
    recommendations.push('Implement proper error handling and retry logic');
    recommendations.push('Add monitoring and alerting for similar patterns');
    
    return recommendations;
  }

  private static calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = values.reduce((acc, val, i) => acc + val * i, 0);
    const sumX2 = values.reduce((acc, val, i) => acc + i * i, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    return slope;
  }

  private static extrapolateValue(values: number[], steps: number): number {
    if (values.length < 2) return values[0] || 0;
    
    const trend = this.calculateTrend(values);
    const lastValue = values[values.length - 1];
    
    return lastValue + (trend * steps);
  }
}
