export interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
  threshold: number;
  duration: number; // seconds
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  actions: AlertAction[];
}

export interface AlertAction {
  type: 'notification' | 'webhook' | 'email' | 'slack';
  config: any;
}

export interface Alert {
  id: string;
  ruleId: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  value: number;
  threshold: number;
  status: 'active' | 'resolved' | 'acknowledged';
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
}

class AlertService {
  private alerts: Alert[] = [];
  private rules: AlertRule[] = [];
  private listeners: Map<string, Set<(alert: Alert) => void>> = new Map();
  private metricHistory: Map<string, Array<{ value: number; timestamp: Date }>> = new Map();

  constructor() {
    this.initializeDefaultRules();
  }

  private initializeDefaultRules() {
    this.rules = [
      {
        id: 'response_time_high',
        name: 'High Response Time',
        metric: 'response_time',
        condition: 'gt',
        threshold: 2000,
        duration: 30,
        severity: 'high',
        enabled: true,
        actions: [
          { type: 'notification', config: { message: 'Response time exceeded 2 seconds' } }
        ]
      },
      {
        id: 'error_rate_critical',
        name: 'Critical Error Rate',
        metric: 'error_rate',
        condition: 'gt',
        threshold: 10,
        duration: 15,
        severity: 'critical',
        enabled: true,
        actions: [
          { type: 'notification', config: { message: 'Error rate exceeded 10%' } },
          { type: 'webhook', config: { url: 'http://localhost:3003/api/alerts/webhook' } }
        ]
      },
      {
        id: 'throughput_low',
        name: 'Low Throughput',
        metric: 'throughput',
        condition: 'lt',
        threshold: 10,
        duration: 60,
        severity: 'medium',
        enabled: true,
        actions: [
          { type: 'notification', config: { message: 'Throughput dropped below 10 req/s' } }
        ]
      },
      {
        id: 'response_time_critical',
        name: 'Critical Response Time',
        metric: 'response_time',
        condition: 'gt',
        threshold: 5000,
        duration: 10,
        severity: 'critical',
        enabled: true,
        actions: [
          { type: 'notification', config: { message: 'Response time exceeded 5 seconds' } },
          { type: 'slack', config: { channel: '#alerts', message: 'Critical performance issue detected' } }
        ]
      }
    ];
  }

  public addRule(rule: AlertRule) {
    this.rules.push(rule);
  }

  public removeRule(ruleId: string) {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
  }

  public getRules(): AlertRule[] {
    return this.rules;
  }

  public getActiveAlerts(): Alert[] {
    return this.alerts.filter(alert => alert.status === 'active');
  }

  public getAllAlerts(): Alert[] {
    return this.alerts;
  }

  public acknowledgeAlert(alertId: string, acknowledgedBy: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = 'acknowledged';
      alert.acknowledgedBy = acknowledgedBy;
      alert.acknowledgedAt = new Date();
    }
  }

  public resolveAlert(alertId: string) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.status = 'resolved';
    }
  }

  public on(event: string, callback: (alert: Alert) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off(event: string, callback: (alert: Alert) => void) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
    }
  }

  private emit(event: string, alert: Alert) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(alert);
        } catch (error) {
          console.error(`Error in alert listener for ${event}:`, error);
        }
      });
    }
  }

  public processMetric(metricName: string, value: number, timestamp: Date = new Date()) {
    // Store metric in history
    if (!this.metricHistory.has(metricName)) {
      this.metricHistory.set(metricName, []);
    }
    
    const history = this.metricHistory.get(metricName)!;
    history.push({ value, timestamp });
    
    // Keep only last 1000 data points
    if (history.length > 1000) {
      history.shift();
    }

    // Check rules for this metric
    const relevantRules = this.rules.filter(rule => 
      rule.metric === metricName && rule.enabled
    );

    relevantRules.forEach(rule => {
      this.evaluateRule(rule, value, timestamp);
    });
  }

  private evaluateRule(rule: AlertRule, currentValue: number, timestamp: Date) {
    const history = this.metricHistory.get(rule.metric) || [];
    const cutoffTime = new Date(timestamp.getTime() - rule.duration * 1000);
    
    // Get recent values within the duration window
    const recentValues = history
      .filter(h => h.timestamp >= cutoffTime)
      .map(h => h.value);

    if (recentValues.length === 0) return;

    // Check if condition is met for the duration
    const conditionMet = recentValues.every(value => {
      switch (rule.condition) {
        case 'gt': return value > rule.threshold;
        case 'gte': return value >= rule.threshold;
        case 'lt': return value < rule.threshold;
        case 'lte': return value <= rule.threshold;
        case 'eq': return value === rule.threshold;
        default: return false;
      }
    });

    if (conditionMet) {
      // Check if alert already exists
      const existingAlert = this.alerts.find(alert => 
        alert.ruleId === rule.id && alert.status === 'active'
      );

      if (!existingAlert) {
        // Create new alert
        const alert: Alert = {
          id: `${rule.id}_${Date.now()}`,
          ruleId: rule.id,
          message: this.generateAlertMessage(rule, currentValue),
          severity: rule.severity,
          timestamp,
          value: currentValue,
          threshold: rule.threshold,
          status: 'active'
        };

        this.alerts.push(alert);
        this.emit('alert_triggered', alert);
        this.executeActions(rule.actions, alert);
      }
    } else {
      // Condition no longer met, resolve existing alert
      const existingAlert = this.alerts.find(alert => 
        alert.ruleId === rule.id && alert.status === 'active'
      );

      if (existingAlert) {
        existingAlert.status = 'resolved';
        this.emit('alert_resolved', existingAlert);
      }
    }
  }

  private generateAlertMessage(rule: AlertRule, value: number): string {
    const conditionText = {
      'gt': 'exceeded',
      'gte': 'reached or exceeded',
      'lt': 'dropped below',
      'lte': 'reached or dropped below',
      'eq': 'equals'
    }[rule.condition];

    return `${rule.name}: ${rule.metric} ${conditionText} ${rule.threshold} (current: ${value.toFixed(2)})`;
  }

  private async executeActions(actions: AlertAction[], alert: Alert) {
    for (const action of actions) {
      try {
        switch (action.type) {
          case 'notification':
            console.log(`🔔 Alert: ${action.config.message}`);
            break;
          
          case 'webhook':
            await this.sendWebhook(action.config.url, alert);
            break;
          
          case 'email':
            await this.sendEmail(action.config, alert);
            break;
          
          case 'slack':
            await this.sendSlackMessage(action.config, alert);
            break;
        }
      } catch (error) {
        console.error(`Error executing action ${action.type}:`, error);
      }
    }
  }

  private async sendWebhook(url: string, alert: Alert) {
    try {
      await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alert)
      });
    } catch (error) {
      console.error('Error sending webhook:', error);
    }
  }

  private async sendEmail(config: any, alert: Alert) {
    // Email implementation would go here
    console.log(`📧 Email alert: ${alert.message}`);
  }

  private async sendSlackMessage(config: any, alert: Alert) {
    // Slack implementation would go here
    console.log(`💬 Slack alert: ${config.message}`);
  }

  public getAlertStatistics() {
    const total = this.alerts.length;
    const active = this.alerts.filter(a => a.status === 'active').length;
    const resolved = this.alerts.filter(a => a.status === 'resolved').length;
    const acknowledged = this.alerts.filter(a => a.status === 'acknowledged').length;

    const severityBreakdown = {
      low: this.alerts.filter(a => a.severity === 'low').length,
      medium: this.alerts.filter(a => a.severity === 'medium').length,
      high: this.alerts.filter(a => a.severity === 'high').length,
      critical: this.alerts.filter(a => a.severity === 'critical').length
    };

    return {
      total,
      active,
      resolved,
      acknowledged,
      severityBreakdown
    };
  }

  public clearOldAlerts(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    this.alerts = this.alerts.filter(alert => alert.timestamp > cutoffDate);
  }
}

export const alertService = new AlertService();
export default alertService;