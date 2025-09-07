import { LogEntry, JMeterResult, AggregateStats } from '../types';
import { Drain3, LogCluster } from './drain3';
import { DeepLog, AnomalyResult } from './deeplog';
import { AnomalyCorrelationEngine, CorrelatedAnomaly, PerformanceAnomaly } from './anomalyCorrelation';
import { AlertingSystem } from './alertingSystem';

// Enhanced log analysis results
interface EnhancedLogAnalysis {
  // Original log analysis
  entries: LogEntry[];
  errorCount: number;
  warningCount: number;
  timeDistribution: Record<string, number>;
  sourceDistribution: Record<string, number>;
  
  // Drain3 results
  logTemplates: LogCluster[];
  templateStats: {
    totalTemplates: number;
    avgClusterSize: number;
    topTemplates: { template: string; count: number; clusterId: number }[];
  };
  
  // DeepLog results
  logAnomalies: AnomalyResult[];
  anomalyStats: {
    totalAnomalies: number;
    avgAnomalyScore: number;
    anomalyRate: number;
    severityDistribution: { low: number; medium: number; high: number };
  };
  
  // Correlation results
  correlatedAnomalies: CorrelatedAnomaly[];
  correlationStats: {
    totalCorrelations: number;
    impactDistribution: { low: number; medium: number; high: number; critical: number };
    avgCorrelationScore: number;
    topRootCauses: { cause: string; count: number }[];
  };
  
  // Performance anomalies
  performanceAnomalies: PerformanceAnomaly[];
  
  // Real-time alerts
  alerts: LogAlert[];
}

// Alert system
interface LogAlert {
  id: string;
  timestamp: string;
  type: 'template_anomaly' | 'sequence_anomaly' | 'performance_correlation' | 'critical_error';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  recommendations: string[];
  correlatedAnomaly?: CorrelatedAnomaly;
  acknowledged: boolean;
}

// Service configuration
interface LogAnomalyServiceConfig {
  drain3Config?: {
    depth?: number;
    simTh?: number;
    maxChildren?: number;
    maxClusters?: number;
  };
  deepLogConfig?: {
    sequenceLength?: number;
    threshold?: number;
    learningRate?: number;
    epochs?: number;
    hiddenSize?: number;
  };
  correlationConfig?: {
    timeWindowMinutes?: number;
    correlationThreshold?: number;
    performanceThresholds?: {
      responseTime?: number;
      errorRate?: number;
      throughputDrop?: number;
      bandwidthSpike?: number;
    };
  };
  alertConfig?: {
    enableRealTimeAlerts?: boolean;
    criticalAnomalyThreshold?: number;
    maxAlertsPerHour?: number;
  };
}

class LogAnomalyService {
  private drain3: Drain3;
  private deepLog: DeepLog;
  private correlationEngine: AnomalyCorrelationEngine;
  private alertingSystem: AlertingSystem;
  private config: LogAnomalyServiceConfig;
  private alerts: LogAlert[];
  private alertCount: Map<string, number>; // Track alerts per hour

  constructor(config: LogAnomalyServiceConfig = {}) {
    this.config = {
      alertConfig: {
        enableRealTimeAlerts: true,
        criticalAnomalyThreshold: 0.8,
        maxAlertsPerHour: 10,
        ...config.alertConfig
      },
      ...config
    };

    this.drain3 = new Drain3(this.config.drain3Config);
    this.deepLog = new DeepLog(this.config.deepLogConfig);
    this.correlationEngine = new AnomalyCorrelationEngine(this.config.correlationConfig);
    this.alertingSystem = new AlertingSystem({
      enabled: true,
      enableRealTimeMonitoring: true,
      checkIntervalSeconds: 30
    });
    this.alerts = [];
    this.alertCount = new Map();
  }

  // Main analysis method
  async analyzeLogsWithPerformance(
    logEntries: LogEntry[],
    jmeterResults?: JMeterResult[],
    performanceStats?: AggregateStats[]
  ): Promise<EnhancedLogAnalysis> {
    console.log(`Starting enhanced log analysis for ${logEntries.length} log entries`);
    
    // Step 1: Extract log templates using Drain3
    console.log('Step 1: Extracting log templates with Drain3...');
    const { clusters, templates, logToCluster } = this.drain3.processLogEntries(logEntries);
    const templateStats = this.calculateTemplateStats(clusters);
    
    // Step 2: Train DeepLog on normal sequences (first 70% of logs)
    console.log('Step 2: Training DeepLog model...');
    const trainingSize = Math.floor(logEntries.length * 0.7);
    const trainingLogToCluster = new Map();
    for (let i = 0; i < trainingSize; i++) {
      const clusterId = logToCluster.get(i);
      if (clusterId !== undefined) {
        trainingLogToCluster.set(i, clusterId);
      }
    }
    this.deepLog.train(clusters, trainingLogToCluster);
    
    // Step 3: Detect log anomalies
    console.log('Step 3: Detecting log anomalies...');
    const logAnomalies = this.deepLog.detectAnomalies(logEntries, logToCluster);
    const anomalyStats = this.deepLog.getAnomalyStats(logAnomalies);
    
    // Step 4: Detect performance anomalies (if performance data available)
    let performanceAnomalies: PerformanceAnomaly[] = [];
    if (jmeterResults && performanceStats) {
      console.log('Step 4: Detecting performance anomalies...');
      performanceAnomalies = this.correlationEngine.detectPerformanceAnomalies(jmeterResults, performanceStats);
    }
    
    // Step 5: Correlate log and performance anomalies
    console.log('Step 5: Correlating anomalies...');
    const correlatedAnomalies = this.correlationEngine.correlateAnomalies(
      logAnomalies,
      performanceAnomalies,
      clusters
    );
    const correlationStats = this.correlationEngine.getCorrelationStats(correlatedAnomalies);
    
    // Step 6: Generate alerts using alerting system
    console.log('Step 6: Generating alerts...');
    const alerts = this.generateAlerts(logAnomalies, correlatedAnomalies, clusters);
    
    // Also evaluate with the alerting system for enhanced alerts
    const enhancedAlerts = await this.alertingSystem.evaluateAnalysis({
      entries: logEntries,
      errorCount,
      warningCount,
      timeDistribution,
      sourceDistribution,
      logTemplates: clusters,
      templateStats,
      logAnomalies,
      anomalyStats,
      correlatedAnomalies,
      correlationStats,
      performanceAnomalies,
      alerts
    });
    
    // Step 7: Calculate traditional log analysis metrics
    const { errorCount, warningCount, timeDistribution, sourceDistribution } = 
      this.calculateTraditionalMetrics(logEntries);
    
    const result: EnhancedLogAnalysis = {
      entries: logEntries,
      errorCount,
      warningCount,
      timeDistribution,
      sourceDistribution,
      logTemplates: clusters,
      templateStats,
      logAnomalies,
      anomalyStats,
      correlatedAnomalies,
      correlationStats,
      performanceAnomalies,
      alerts: [...alerts, ...enhancedAlerts]
    };
    
    console.log(`Analysis complete: Found ${clusters.length} templates, ${logAnomalies.length} anomalies, ${correlatedAnomalies.length} correlations`);
    return result;
  }

  // Calculate template statistics
  private calculateTemplateStats(clusters: LogCluster[]) {
    const totalTemplates = clusters.length;
    const totalLogs = clusters.reduce((sum, cluster) => sum + cluster.size, 0);
    const avgClusterSize = totalTemplates > 0 ? totalLogs / totalTemplates : 0;
    
    const topTemplates = clusters
      .sort((a, b) => b.size - a.size)
      .slice(0, 10)
      .map(cluster => ({
        template: cluster.logTemplateTokens.join(' '),
        count: cluster.size,
        clusterId: cluster.clusterId
      }));
    
    return {
      totalTemplates,
      avgClusterSize,
      topTemplates
    };
  }

  // Calculate traditional log metrics
  private calculateTraditionalMetrics(logEntries: LogEntry[]) {
    let errorCount = 0;
    let warningCount = 0;
    const timeDistribution: Record<string, number> = {};
    const sourceDistribution: Record<string, number> = {};
    
    logEntries.forEach(entry => {
      // Count by level
      if (entry.level === 'ERROR') errorCount++;
      if (entry.level === 'WARN' || entry.level === 'WARNING') warningCount++;
      
      // Time distribution
      const hour = new Date(entry.timestamp).getHours().toString();
      timeDistribution[hour] = (timeDistribution[hour] || 0) + 1;
      
      // Source distribution
      const source = entry.source || 'unknown';
      sourceDistribution[source] = (sourceDistribution[source] || 0) + 1;
    });
    
    return { errorCount, warningCount, timeDistribution, sourceDistribution };
  }

  // Generate alerts based on anomalies
  private generateAlerts(
    logAnomalies: AnomalyResult[],
    correlatedAnomalies: CorrelatedAnomaly[],
    clusters: LogCluster[]
  ): LogAlert[] {
    const alerts: LogAlert[] = [];
    
    if (!this.config.alertConfig?.enableRealTimeAlerts) {
      return alerts;
    }
    
    // Critical correlated anomalies
    correlatedAnomalies
      .filter(anomaly => anomaly.impact === 'critical' || anomaly.impact === 'high')
      .forEach(anomaly => {
        alerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: anomaly.timestamp,
          type: 'performance_correlation',
          severity: anomaly.impact,
          title: `Critical Performance-Log Correlation Detected`,
          description: `${anomaly.rootCause}. Correlation score: ${(anomaly.correlationScore * 100).toFixed(1)}%`,
          recommendations: anomaly.recommendations,
          correlatedAnomaly: anomaly,
          acknowledged: false
        });
      });
    
    // High-severity standalone log anomalies
    logAnomalies
      .filter(anomaly => anomaly.anomalyScore > (this.config.alertConfig?.criticalAnomalyThreshold || 0.8))
      .forEach(anomaly => {
        const cluster = clusters.find(c => c.clusterId === anomaly.clusterId);
        const template = cluster ? cluster.logTemplateTokens.join(' ') : 'Unknown template';
        
        alerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: anomaly.timestamp,
          type: 'sequence_anomaly',
          severity: anomaly.anomalyScore > 0.9 ? 'critical' : 'high',
          title: `Unusual Log Sequence Detected`,
          description: `Anomalous log pattern detected with score ${(anomaly.anomalyScore * 100).toFixed(1)}%. Template: ${template}`,
          recommendations: [
            'Investigate the context around this log entry',
            'Check for related system issues',
            'Review application behavior at this timestamp'
          ],
          acknowledged: false
        });
      });
    
    // Rate limit alerts
    const currentHour = new Date().getHours().toString();
    const currentHourAlerts = this.alertCount.get(currentHour) || 0;
    const maxAlerts = this.config.alertConfig?.maxAlertsPerHour || 10;
    
    const limitedAlerts = alerts.slice(0, Math.max(0, maxAlerts - currentHourAlerts));
    this.alertCount.set(currentHour, currentHourAlerts + limitedAlerts.length);
    
    this.alerts.push(...limitedAlerts);
    return limitedAlerts;
  }

  // Get real-time alerts
  getActiveAlerts(): LogAlert[] {
    const localAlerts = this.alerts.filter(alert => !alert.acknowledged);
    const systemAlerts = this.alertingSystem.getActiveAlerts();
    return [...localAlerts, ...systemAlerts];
  }

  // Acknowledge alert
  acknowledgeAlert(alertId: string): boolean {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      return true;
    }
    return this.alertingSystem.acknowledgeAlert(alertId);
  }

  // Get alerting system instance
  getAlertingSystem(): AlertingSystem {
    return this.alertingSystem;
  }

  // Subscribe to real-time alerts
  subscribeToAlerts(callback: (alert: LogAlert) => void): () => void {
    return this.alertingSystem.subscribe(callback);
  }

  // Get service statistics
  getServiceStats(): {
    totalAlertsGenerated: number;
    activeAlerts: number;
    acknowledgedAlerts: number;
    alertsByType: Record<string, number>;
    alertsBySeverity: Record<string, number>;
  } {
    const activeAlerts = this.alerts.filter(a => !a.acknowledged).length;
    const acknowledgedAlerts = this.alerts.filter(a => a.acknowledged).length;
    
    const alertsByType: Record<string, number> = {};
    const alertsBySeverity: Record<string, number> = {};
    
    this.alerts.forEach(alert => {
      alertsByType[alert.type] = (alertsByType[alert.type] || 0) + 1;
      alertsBySeverity[alert.severity] = (alertsBySeverity[alert.severity] || 0) + 1;
    });
    
    return {
      totalAlertsGenerated: this.alerts.length,
      activeAlerts,
      acknowledgedAlerts,
      alertsByType,
      alertsBySeverity
    };
  }

  // Process single log entry in real-time
  async processRealTimeLogEntry(logEntry: LogEntry): Promise<{
    clusterId: number;
    template: string;
    isAnomaly: boolean;
    anomalyScore?: number;
    alerts: LogAlert[];
  }> {
    // Add to Drain3
    const { clusterId, template } = this.drain3.addLogMessage(logEntry.message);
    
    // For real-time processing, we'd need a sliding window approach
    // This is a simplified version
    const result = {
      clusterId,
      template,
      isAnomaly: false,
      alerts: [] as LogAlert[]
    };
    
    // In a full implementation, you'd maintain a sliding window of recent logs
    // and run anomaly detection on that window
    
    return result;
  }

  // Export analysis results for reporting
  exportAnalysisReport(analysis: EnhancedLogAnalysis): {
    summary: string;
    keyFindings: string[];
    recommendations: string[];
    technicalDetails: Record<string, any>;
  } {
    const summary = `Analyzed ${analysis.entries.length} log entries and identified ${analysis.logTemplates.length} unique templates. ` +
      `Found ${analysis.logAnomalies.length} log anomalies and ${analysis.correlatedAnomalies.length} performance correlations.`;
    
    const keyFindings: string[] = [];
    
    if (analysis.correlatedAnomalies.length > 0) {
      keyFindings.push(`${analysis.correlatedAnomalies.length} correlated anomalies found between logs and performance metrics`);
    }
    
    if (analysis.anomalyStats.totalAnomalies > 0) {
      keyFindings.push(`${analysis.anomalyStats.totalAnomalies} log sequence anomalies detected (${(analysis.anomalyStats.anomalyRate * 100).toFixed(2)}% anomaly rate)`);
    }
    
    if (analysis.templateStats.totalTemplates > 0) {
      keyFindings.push(`${analysis.templateStats.totalTemplates} unique log templates identified with average cluster size of ${analysis.templateStats.avgClusterSize.toFixed(1)}`);
    }
    
    const recommendations: string[] = [
      'Monitor correlated anomalies closely as they indicate potential system issues',
      'Implement automated alerting for high-severity anomalies',
      'Review and optimize frequently occurring error templates',
      'Consider implementing circuit breakers for services showing connection issues'
    ];
    
    const technicalDetails = {
      templateStats: analysis.templateStats,
      anomalyStats: analysis.anomalyStats,
      correlationStats: analysis.correlationStats,
      alertStats: this.getServiceStats()
    };
    
    return {
      summary,
      keyFindings,
      recommendations,
      technicalDetails
    };
  }
}

export { LogAnomalyService, EnhancedLogAnalysis, LogAlert, LogAnomalyServiceConfig };
export type { PerformanceAnomaly, CorrelatedAnomaly };