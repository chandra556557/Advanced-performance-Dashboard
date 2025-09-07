import { LogAlert, AnomalyResult, CorrelatedAnomaly, EnhancedLogAnalysis } from '../types';

export interface AlertRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  conditions: AlertCondition[];
  actions: AlertAction[];
  cooldownMinutes: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  tags: string[];
}

export interface AlertCondition {
  type: 'anomaly_score' | 'error_rate' | 'correlation_score' | 'template_frequency' | 'performance_threshold';
  operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte' | 'contains';
  value: number | string;
  timeWindowMinutes?: number;
}

export interface AlertAction {
  type: 'email' | 'webhook' | 'slack' | 'dashboard' | 'log';
  config: Record<string, any>;
  enabled: boolean;
}

export interface AlertNotification {
  id: string;
  alertId: string;
  ruleId: string;
  timestamp: Date;
  message: string;
  severity: string;
  data: any;
  delivered: boolean;
  deliveryAttempts: number;
  lastDeliveryAttempt?: Date;
}

export interface AlertingSystemConfig {
  enabled: boolean;
  checkIntervalSeconds: number;
  maxRetryAttempts: number;
  retryDelaySeconds: number;
  enableRealTimeMonitoring: boolean;
  persistAlerts: boolean;
  maxAlertsInMemory: number;
}

export class AlertingSystem {
  private rules: Map<string, AlertRule> = new Map();
  private activeAlerts: Map<string, LogAlert> = new Map();
  private notifications: AlertNotification[] = [];
  private cooldowns: Map<string, Date> = new Map();
  private config: AlertingSystemConfig;
  private monitoringInterval?: NodeJS.Timeout;
  private subscribers: ((alert: LogAlert) => void)[] = [];

  constructor(config: Partial<AlertingSystemConfig> = {}) {
    this.config = {
      enabled: true,
      checkIntervalSeconds: 30,
      maxRetryAttempts: 3,
      retryDelaySeconds: 60,
      enableRealTimeMonitoring: true,
      persistAlerts: true,
      maxAlertsInMemory: 1000,
      ...config
    };

    this.initializeDefaultRules();
    
    if (this.config.enableRealTimeMonitoring) {
      this.startMonitoring();
    }
  }

  private initializeDefaultRules(): void {
    // High anomaly score rule
    this.addRule({
      id: 'high-anomaly-score',
      name: 'High Anomaly Score Detected',
      description: 'Triggers when log anomaly score exceeds threshold',
      enabled: true,
      conditions: [
        {
          type: 'anomaly_score',
          operator: 'gte',
          value: 0.8,
          timeWindowMinutes: 5
        }
      ],
      actions: [
        {
          type: 'dashboard',
          config: { priority: 'high' },
          enabled: true
        },
        {
          type: 'log',
          config: { level: 'warn' },
          enabled: true
        }
      ],
      cooldownMinutes: 10,
      severity: 'high',
      tags: ['anomaly', 'performance']
    });

    // Critical error rate rule
    this.addRule({
      id: 'critical-error-rate',
      name: 'Critical Error Rate',
      description: 'Triggers when error rate exceeds critical threshold',
      enabled: true,
      conditions: [
        {
          type: 'error_rate',
          operator: 'gte',
          value: 0.1, // 10% error rate
          timeWindowMinutes: 5
        }
      ],
      actions: [
        {
          type: 'dashboard',
          config: { priority: 'critical' },
          enabled: true
        },
        {
          type: 'webhook',
          config: { 
            url: '/api/alerts/critical',
            method: 'POST'
          },
          enabled: false // Disabled by default, requires configuration
        }
      ],
      cooldownMinutes: 5,
      severity: 'critical',
      tags: ['error', 'critical']
    });

    // Performance correlation rule
    this.addRule({
      id: 'performance-correlation',
      name: 'Performance-Log Correlation',
      description: 'Triggers when strong correlation between logs and performance issues is detected',
      enabled: true,
      conditions: [
        {
          type: 'correlation_score',
          operator: 'gte',
          value: 0.7,
          timeWindowMinutes: 10
        }
      ],
      actions: [
        {
          type: 'dashboard',
          config: { priority: 'medium' },
          enabled: true
        }
      ],
      cooldownMinutes: 15,
      severity: 'medium',
      tags: ['correlation', 'performance']
    });

    // Template frequency anomaly rule
    this.addRule({
      id: 'template-frequency-anomaly',
      name: 'Unusual Template Frequency',
      description: 'Triggers when log template frequency deviates significantly from normal',
      enabled: true,
      conditions: [
        {
          type: 'template_frequency',
          operator: 'gt',
          value: 100, // More than 100 occurrences in time window
          timeWindowMinutes: 5
        }
      ],
      actions: [
        {
          type: 'dashboard',
          config: { priority: 'low' },
          enabled: true
        }
      ],
      cooldownMinutes: 20,
      severity: 'low',
      tags: ['template', 'frequency']
    });
  }

  public addRule(rule: AlertRule): void {
    this.rules.set(rule.id, rule);
  }

  public removeRule(ruleId: string): boolean {
    return this.rules.delete(ruleId);
  }

  public updateRule(ruleId: string, updates: Partial<AlertRule>): boolean {
    const rule = this.rules.get(ruleId);
    if (!rule) return false;
    
    this.rules.set(ruleId, { ...rule, ...updates });
    return true;
  }

  public getRules(): AlertRule[] {
    return Array.from(this.rules.values());
  }

  public getActiveRules(): AlertRule[] {
    return this.getRules().filter(rule => rule.enabled);
  }

  public subscribe(callback: (alert: LogAlert) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  public async evaluateAnalysis(analysis: EnhancedLogAnalysis): Promise<LogAlert[]> {
    if (!this.config.enabled) return [];

    const newAlerts: LogAlert[] = [];
    const activeRules = this.getActiveRules();

    for (const rule of activeRules) {
      // Check cooldown
      const lastTriggered = this.cooldowns.get(rule.id);
      if (lastTriggered) {
        const cooldownEnd = new Date(lastTriggered.getTime() + rule.cooldownMinutes * 60000);
        if (new Date() < cooldownEnd) {
          continue; // Still in cooldown
        }
      }

      // Evaluate conditions
      const conditionsMet = await this.evaluateConditions(rule.conditions, analysis);
      
      if (conditionsMet) {
        const alert = await this.createAlert(rule, analysis);
        newAlerts.push(alert);
        this.activeAlerts.set(alert.id, alert);
        this.cooldowns.set(rule.id, new Date());
        
        // Execute actions
        await this.executeActions(rule.actions, alert, analysis);
        
        // Notify subscribers
        this.notifySubscribers(alert);
      }
    }

    return newAlerts;
  }

  private async evaluateConditions(conditions: AlertCondition[], analysis: EnhancedLogAnalysis): Promise<boolean> {
    for (const condition of conditions) {
      const result = await this.evaluateCondition(condition, analysis);
      if (!result) return false; // All conditions must be met
    }
    return true;
  }

  private async evaluateCondition(condition: AlertCondition, analysis: EnhancedLogAnalysis): Promise<boolean> {
    switch (condition.type) {
      case 'anomaly_score':
        const maxAnomalyScore = Math.max(...analysis.logAnomalies.map(a => a.anomalyScore), 0);
        return this.compareValues(maxAnomalyScore, condition.operator, condition.value as number);
      
      case 'error_rate':
        const errorRate = analysis.errorCount / Math.max(analysis.entries.length, 1);
        return this.compareValues(errorRate, condition.operator, condition.value as number);
      
      case 'correlation_score':
        const maxCorrelationScore = Math.max(...analysis.correlatedAnomalies.map(c => c.correlationScore), 0);
        return this.compareValues(maxCorrelationScore, condition.operator, condition.value as number);
      
      case 'template_frequency':
        const maxTemplateCount = Math.max(...analysis.templateStats.topTemplates.map(t => t.count), 0);
        return this.compareValues(maxTemplateCount, condition.operator, condition.value as number);
      
      case 'performance_threshold':
        // This would require additional performance metrics
        return false;
      
      default:
        return false;
    }
  }

  private compareValues(actual: number, operator: string, expected: number): boolean {
    switch (operator) {
      case 'gt': return actual > expected;
      case 'gte': return actual >= expected;
      case 'lt': return actual < expected;
      case 'lte': return actual <= expected;
      case 'eq': return actual === expected;
      default: return false;
    }
  }

  private async createAlert(rule: AlertRule, analysis: EnhancedLogAnalysis): Promise<LogAlert> {
    const alertId = `alert_${rule.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Determine alert type based on rule conditions
    let alertType: LogAlert['type'] = 'template_anomaly';
    if (rule.conditions.some(c => c.type === 'correlation_score')) {
      alertType = 'performance_correlation';
    } else if (rule.conditions.some(c => c.type === 'error_rate')) {
      alertType = 'critical_error';
    } else if (rule.conditions.some(c => c.type === 'anomaly_score')) {
      alertType = 'sequence_anomaly';
    }

    // Generate context-specific recommendations
    const recommendations = this.generateRecommendations(rule, analysis);

    return {
      id: alertId,
      type: alertType,
      severity: rule.severity,
      title: rule.name,
      description: rule.description,
      timestamp: new Date(),
      acknowledged: false,
      data: {
        ruleId: rule.id,
        conditions: rule.conditions,
        analysisSnapshot: {
          totalAnomalies: analysis.anomalyStats.totalAnomalies,
          avgAnomalyScore: analysis.anomalyStats.avgAnomalyScore,
          errorCount: analysis.errorCount,
          totalCorrelations: analysis.correlationStats.totalCorrelations
        }
      },
      recommendations
    };
  }

  private generateRecommendations(rule: AlertRule, analysis: EnhancedLogAnalysis): string[] {
    const recommendations: string[] = [];

    if (rule.conditions.some(c => c.type === 'anomaly_score')) {
      recommendations.push('Investigate recent log patterns for unusual activity');
      recommendations.push('Check system resources and application health');
      if (analysis.correlatedAnomalies.length > 0) {
        recommendations.push('Review correlated performance metrics for root cause analysis');
      }
    }

    if (rule.conditions.some(c => c.type === 'error_rate')) {
      recommendations.push('Examine error logs for common failure patterns');
      recommendations.push('Verify system dependencies and external services');
      recommendations.push('Consider scaling resources if load-related');
    }

    if (rule.conditions.some(c => c.type === 'correlation_score')) {
      recommendations.push('Analyze the correlation between log anomalies and performance degradation');
      recommendations.push('Focus on the identified root causes in the correlation analysis');
    }

    if (rule.conditions.some(c => c.type === 'template_frequency')) {
      recommendations.push('Review log template patterns for configuration changes');
      recommendations.push('Check for potential log flooding or verbose logging issues');
    }

    // Add general recommendations if none specific
    if (recommendations.length === 0) {
      recommendations.push('Monitor system metrics and application performance');
      recommendations.push('Review recent deployments or configuration changes');
    }

    return recommendations;
  }

  private async executeActions(actions: AlertAction[], alert: LogAlert, analysis: EnhancedLogAnalysis): Promise<void> {
    for (const action of actions.filter(a => a.enabled)) {
      try {
        await this.executeAction(action, alert, analysis);
      } catch (error) {
        console.error(`Failed to execute action ${action.type}:`, error);
        // Continue with other actions even if one fails
      }
    }
  }

  private async executeAction(action: AlertAction, alert: LogAlert, analysis: EnhancedLogAnalysis): Promise<void> {
    switch (action.type) {
      case 'dashboard':
        // Alert is already added to activeAlerts, dashboard will pick it up
        break;
      
      case 'log':
        const level = action.config.level || 'info';
        console[level as keyof Console](`[ALERT] ${alert.title}: ${alert.description}`);
        break;
      
      case 'webhook':
        if (action.config.url) {
          await this.sendWebhook(action.config, alert, analysis);
        }
        break;
      
      case 'email':
        // Email implementation would go here
        console.log(`Email alert would be sent: ${alert.title}`);
        break;
      
      case 'slack':
        // Slack implementation would go here
        console.log(`Slack alert would be sent: ${alert.title}`);
        break;
    }
  }

  private async sendWebhook(config: any, alert: LogAlert, analysis: EnhancedLogAnalysis): Promise<void> {
    const payload = {
      alert,
      analysis: {
        totalAnomalies: analysis.anomalyStats.totalAnomalies,
        avgAnomalyScore: analysis.anomalyStats.avgAnomalyScore,
        errorCount: analysis.errorCount,
        totalCorrelations: analysis.correlationStats.totalCorrelations
      },
      timestamp: new Date().toISOString()
    };

    try {
      const response = await fetch(config.url, {
        method: config.method || 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...config.headers
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Webhook failed with status ${response.status}`);
      }
    } catch (error) {
      console.error('Webhook delivery failed:', error);
      throw error;
    }
  }

  private notifySubscribers(alert: LogAlert): void {
    this.subscribers.forEach(callback => {
      try {
        callback(alert);
      } catch (error) {
        console.error('Subscriber notification failed:', error);
      }
    });
  }

  public acknowledgeAlert(alertId: string): boolean {
    const alert = this.activeAlerts.get(alertId);
    if (alert) {
      alert.acknowledged = true;
      return true;
    }
    return false;
  }

  public getActiveAlerts(): LogAlert[] {
    return Array.from(this.activeAlerts.values()).filter(alert => !alert.acknowledged);
  }

  public getAllAlerts(): LogAlert[] {
    return Array.from(this.activeAlerts.values());
  }

  public clearAcknowledgedAlerts(): number {
    const acknowledged = Array.from(this.activeAlerts.entries())
      .filter(([, alert]) => alert.acknowledged);
    
    acknowledged.forEach(([id]) => this.activeAlerts.delete(id));
    return acknowledged.length;
  }

  public startMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    this.monitoringInterval = setInterval(() => {
      // This would be called with real-time analysis data
      // For now, it's a placeholder for the monitoring loop
    }, this.config.checkIntervalSeconds * 1000);
  }

  public stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
  }

  public getConfig(): AlertingSystemConfig {
    return { ...this.config };
  }

  public updateConfig(updates: Partial<AlertingSystemConfig>): void {
    this.config = { ...this.config, ...updates };
    
    if (updates.enableRealTimeMonitoring !== undefined) {
      if (updates.enableRealTimeMonitoring) {
        this.startMonitoring();
      } else {
        this.stopMonitoring();
      }
    }
  }

  public getStatistics(): {
    totalRules: number;
    activeRules: number;
    totalAlerts: number;
    activeAlerts: number;
    acknowledgedAlerts: number;
  } {
    const allAlerts = this.getAllAlerts();
    return {
      totalRules: this.rules.size,
      activeRules: this.getActiveRules().length,
      totalAlerts: allAlerts.length,
      activeAlerts: this.getActiveAlerts().length,
      acknowledgedAlerts: allAlerts.filter(a => a.acknowledged).length
    };
  }

  public dispose(): void {
    this.stopMonitoring();
    this.rules.clear();
    this.activeAlerts.clear();
    this.notifications = [];
    this.cooldowns.clear();
    this.subscribers = [];
  }
}