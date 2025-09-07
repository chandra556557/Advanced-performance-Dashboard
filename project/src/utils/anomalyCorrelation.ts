import { JMeterResult, LogEntry, AggregateStats } from '../types';
import { AnomalyResult } from './deeplog';
import { LogCluster } from './drain3';

// Performance anomaly detection
interface PerformanceAnomaly {
  timestamp: string;
  metric: 'response_time' | 'error_rate' | 'throughput' | 'bandwidth';
  value: number;
  threshold: number;
  severity: 'low' | 'medium' | 'high';
  endpoint?: string;
}

// Correlated anomaly (log + performance)
interface CorrelatedAnomaly {
  id: string;
  timestamp: string;
  logAnomaly: AnomalyResult;
  performanceAnomalies: PerformanceAnomaly[];
  correlationScore: number;
  rootCause: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
}

// Time window for correlation
interface TimeWindow {
  start: Date;
  end: Date;
}

// Correlation configuration
interface CorrelationConfig {
  timeWindowMinutes: number;
  correlationThreshold: number;
  performanceThresholds: {
    responseTime: number; // ms
    errorRate: number; // percentage
    throughputDrop: number; // percentage
    bandwidthSpike: number; // percentage
  };
}

class AnomalyCorrelationEngine {
  private config: CorrelationConfig;

  constructor(config: Partial<CorrelationConfig> = {}) {
    this.config = {
      timeWindowMinutes: 5,
      correlationThreshold: 0.6,
      performanceThresholds: {
        responseTime: 2000, // 2 seconds
        errorRate: 5, // 5%
        throughputDrop: 20, // 20% drop
        bandwidthSpike: 50 // 50% increase
      },
      ...config
    };
  }

  // Detect performance anomalies from JMeter results
  detectPerformanceAnomalies(results: JMeterResult[], stats: AggregateStats[]): PerformanceAnomaly[] {
    const anomalies: PerformanceAnomaly[] = [];
    
    // Group results by endpoint
    const endpointGroups = new Map<string, JMeterResult[]>();
    results.forEach(result => {
      const key = result.label || 'unknown';
      if (!endpointGroups.has(key)) {
        endpointGroups.set(key, []);
      }
      endpointGroups.get(key)!.push(result);
    });

    // Analyze each endpoint
    endpointGroups.forEach((endpointResults, endpoint) => {
      const endpointStats = stats.find(s => s.label === endpoint);
      if (!endpointStats) return;

      // Response time anomalies
      if (endpointStats.average > this.config.performanceThresholds.responseTime) {
        anomalies.push({
          timestamp: this.getLatestTimestamp(endpointResults),
          metric: 'response_time',
          value: endpointStats.average,
          threshold: this.config.performanceThresholds.responseTime,
          severity: this.calculateSeverity(endpointStats.average, this.config.performanceThresholds.responseTime),
          endpoint
        });
      }

      // Error rate anomalies
      if (endpointStats.errorRate > this.config.performanceThresholds.errorRate) {
        anomalies.push({
          timestamp: this.getLatestTimestamp(endpointResults),
          metric: 'error_rate',
          value: endpointStats.errorRate,
          threshold: this.config.performanceThresholds.errorRate,
          severity: this.calculateSeverity(endpointStats.errorRate, this.config.performanceThresholds.errorRate),
          endpoint
        });
      }

      // Throughput anomalies (detect drops)
      const expectedThroughput = this.calculateExpectedThroughput(endpointResults);
      const actualThroughput = endpointStats.throughput;
      const throughputDrop = ((expectedThroughput - actualThroughput) / expectedThroughput) * 100;
      
      if (throughputDrop > this.config.performanceThresholds.throughputDrop) {
        anomalies.push({
          timestamp: this.getLatestTimestamp(endpointResults),
          metric: 'throughput',
          value: actualThroughput,
          threshold: expectedThroughput * (1 - this.config.performanceThresholds.throughputDrop / 100),
          severity: this.calculateSeverity(throughputDrop, this.config.performanceThresholds.throughputDrop),
          endpoint
        });
      }
    });

    return anomalies;
  }

  // Correlate log anomalies with performance anomalies
  correlateAnomalies(
    logAnomalies: AnomalyResult[],
    performanceAnomalies: PerformanceAnomaly[],
    logClusters: LogCluster[]
  ): CorrelatedAnomaly[] {
    const correlatedAnomalies: CorrelatedAnomaly[] = [];

    logAnomalies.forEach(logAnomaly => {
      const logTime = new Date(logAnomaly.timestamp);
      const timeWindow = this.createTimeWindow(logTime);
      
      // Find performance anomalies within time window
      const relatedPerfAnomalies = performanceAnomalies.filter(perfAnomaly => {
        const perfTime = new Date(perfAnomaly.timestamp);
        return perfTime >= timeWindow.start && perfTime <= timeWindow.end;
      });

      if (relatedPerfAnomalies.length > 0) {
        const correlationScore = this.calculateCorrelationScore(logAnomaly, relatedPerfAnomalies, logClusters);
        
        if (correlationScore >= this.config.correlationThreshold) {
          const rootCause = this.identifyRootCause(logAnomaly, relatedPerfAnomalies, logClusters);
          const impact = this.assessImpact(logAnomaly, relatedPerfAnomalies);
          const recommendations = this.generateRecommendations(logAnomaly, relatedPerfAnomalies, rootCause);

          correlatedAnomalies.push({
            id: `corr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            timestamp: logAnomaly.timestamp,
            logAnomaly,
            performanceAnomalies: relatedPerfAnomalies,
            correlationScore,
            rootCause,
            impact,
            recommendations
          });
        }
      }
    });

    return correlatedAnomalies.sort((a, b) => b.correlationScore - a.correlationScore);
  }

  // Create time window around a timestamp
  private createTimeWindow(centerTime: Date): TimeWindow {
    const halfWindow = this.config.timeWindowMinutes * 60 * 1000 / 2; // Convert to milliseconds
    return {
      start: new Date(centerTime.getTime() - halfWindow),
      end: new Date(centerTime.getTime() + halfWindow)
    };
  }

  // Calculate correlation score between log and performance anomalies
  private calculateCorrelationScore(
    logAnomaly: AnomalyResult,
    perfAnomalies: PerformanceAnomaly[],
    logClusters: LogCluster[]
  ): number {
    let score = 0;
    
    // Base score from log anomaly severity
    score += logAnomaly.anomalyScore * 0.3;
    
    // Score from performance anomaly severity
    const avgPerfSeverity = perfAnomalies.reduce((sum, anomaly) => {
      const severityScore = anomaly.severity === 'high' ? 1 : anomaly.severity === 'medium' ? 0.6 : 0.3;
      return sum + severityScore;
    }, 0) / perfAnomalies.length;
    score += avgPerfSeverity * 0.4;
    
    // Score from log template analysis
    const logCluster = logClusters.find(c => c.clusterId === logAnomaly.clusterId);
    if (logCluster) {
      const template = logCluster.logTemplateTokens.filter(token => token).join(' ').toLowerCase();
      
      // Higher score for error-related templates
      if (template.includes('error') || template.includes('exception') || template.includes('failed')) {
        score += 0.2;
      }
      
      // Higher score for performance-related templates
      if (template.includes('timeout') || template.includes('slow') || template.includes('memory')) {
        score += 0.1;
      }
    }
    
    return Math.min(score, 1.0);
  }

  // Identify root cause based on anomalies
  private identifyRootCause(
    logAnomaly: AnomalyResult,
    perfAnomalies: PerformanceAnomaly[],
    logClusters: LogCluster[]
  ): string {
    const logCluster = logClusters.find(c => c.clusterId === logAnomaly.clusterId);
    const template = logCluster ? logCluster.logTemplateTokens.filter(token => token).join(' ').toLowerCase() : '';
    
    // Analyze log template for clues
    if (template.includes('timeout')) {
      return 'Request timeout - possible network or database connectivity issues';
    }
    if (template.includes('memory') || template.includes('outofmemory')) {
      return 'Memory exhaustion - application may need memory optimization';
    }
    if (template.includes('connection') && template.includes('refused')) {
      return 'Connection refused - downstream service unavailable';
    }
    if (template.includes('database') || template.includes('sql')) {
      return 'Database-related issue - possible query performance or connectivity problem';
    }
    
    // Analyze performance anomalies
    const hasResponseTimeIssue = perfAnomalies.some(a => a.metric === 'response_time');
    const hasErrorRateIssue = perfAnomalies.some(a => a.metric === 'error_rate');
    const hasThroughputIssue = perfAnomalies.some(a => a.metric === 'throughput');
    
    if (hasResponseTimeIssue && hasErrorRateIssue) {
      return 'Application performance degradation with increased error rate';
    }
    if (hasThroughputIssue && hasResponseTimeIssue) {
      return 'System overload - high response times with reduced throughput';
    }
    if (hasErrorRateIssue) {
      return 'Application errors - possible code defects or configuration issues';
    }
    
    return 'Unknown root cause - requires further investigation';
  }

  // Assess impact level
  private assessImpact(logAnomaly: AnomalyResult, perfAnomalies: PerformanceAnomaly[]): 'low' | 'medium' | 'high' | 'critical' {
    const logScore = logAnomaly.anomalyScore;
    const perfScore = Math.max(...perfAnomalies.map(a => {
      switch (a.severity) {
        case 'high': return 0.8;
        case 'medium': return 0.5;
        case 'low': return 0.2;
        default: return 0;
      }
    }));
    
    const combinedScore = (logScore + perfScore) / 2;
    
    if (combinedScore >= 0.8) return 'critical';
    if (combinedScore >= 0.6) return 'high';
    if (combinedScore >= 0.4) return 'medium';
    return 'low';
  }

  // Generate recommendations
  private generateRecommendations(
    logAnomaly: AnomalyResult,
    perfAnomalies: PerformanceAnomaly[],
    rootCause: string
  ): string[] {
    const recommendations: string[] = [];
    
    // General recommendations
    recommendations.push('Monitor this pattern closely for recurrence');
    recommendations.push('Review application logs around the anomaly timestamp');
    
    // Specific recommendations based on root cause
    if (rootCause.includes('timeout')) {
      recommendations.push('Increase timeout configurations if appropriate');
      recommendations.push('Check network connectivity and latency');
      recommendations.push('Review database query performance');
    }
    
    if (rootCause.includes('memory')) {
      recommendations.push('Analyze memory usage patterns');
      recommendations.push('Consider increasing heap size or optimizing memory usage');
      recommendations.push('Look for memory leaks in the application');
    }
    
    if (rootCause.includes('connection')) {
      recommendations.push('Verify downstream service availability');
      recommendations.push('Check connection pool configurations');
      recommendations.push('Implement circuit breaker patterns');
    }
    
    // Performance-specific recommendations
    perfAnomalies.forEach(anomaly => {
      switch (anomaly.metric) {
        case 'response_time':
          recommendations.push('Optimize slow endpoints and database queries');
          break;
        case 'error_rate':
          recommendations.push('Implement better error handling and retry mechanisms');
          break;
        case 'throughput':
          recommendations.push('Scale application resources or optimize bottlenecks');
          break;
      }
    });
    
    return [...new Set(recommendations)]; // Remove duplicates
  }

  // Helper methods
  private getLatestTimestamp(results: JMeterResult[]): string {
    return results.reduce((latest, result) => {
      return new Date(result.timeStamp) > new Date(latest) ? result.timeStamp : latest;
    }, results[0]?.timeStamp || new Date().toISOString());
  }

  private calculateExpectedThroughput(results: JMeterResult[]): number {
    // Simple heuristic: average throughput over time
    const timeSpan = this.getTimeSpan(results);
    return timeSpan > 0 ? (results.length / timeSpan) * 1000 : 0; // requests per second
  }

  private getTimeSpan(results: JMeterResult[]): number {
    if (results.length < 2) return 0;
    const timestamps = results.map(r => new Date(r.timeStamp).getTime()).sort((a, b) => a - b);
    return timestamps[timestamps.length - 1] - timestamps[0];
  }

  private calculateSeverity(value: number, threshold: number): 'low' | 'medium' | 'high' {
    const ratio = value / threshold;
    if (ratio >= 3) return 'high';
    if (ratio >= 2) return 'medium';
    return 'low';
  }

  // Get correlation statistics
  getCorrelationStats(correlatedAnomalies: CorrelatedAnomaly[]): {
    totalCorrelations: number;
    impactDistribution: { low: number; medium: number; high: number; critical: number };
    avgCorrelationScore: number;
    topRootCauses: { cause: string; count: number }[];
  } {
    const impactDistribution = {
      low: correlatedAnomalies.filter(a => a.impact === 'low').length,
      medium: correlatedAnomalies.filter(a => a.impact === 'medium').length,
      high: correlatedAnomalies.filter(a => a.impact === 'high').length,
      critical: correlatedAnomalies.filter(a => a.impact === 'critical').length
    };
    
    const avgCorrelationScore = correlatedAnomalies.length > 0
      ? correlatedAnomalies.reduce((sum, a) => sum + a.correlationScore, 0) / correlatedAnomalies.length
      : 0;
    
    const rootCauseCounts = new Map<string, number>();
    correlatedAnomalies.forEach(a => {
      rootCauseCounts.set(a.rootCause, (rootCauseCounts.get(a.rootCause) || 0) + 1);
    });
    
    const topRootCauses = Array.from(rootCauseCounts.entries())
      .map(([cause, count]) => ({ cause, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    return {
      totalCorrelations: correlatedAnomalies.length,
      impactDistribution,
      avgCorrelationScore,
      topRootCauses
    };
  }
}

export { AnomalyCorrelationEngine, CorrelatedAnomaly, PerformanceAnomaly, CorrelationConfig };
export type { TimeWindow };