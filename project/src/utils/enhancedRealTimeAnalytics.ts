import { EventEmitter } from 'events';
import { JMeterAnalysis } from '../types';
import DatadogIntegration, { DatadogConfig } from './datadogIntegration';

export interface RealTimeMetrics {
  timestamp: number;
  responseTime: number;
  throughput: number;
  errorRate: number;
  activeUsers: number;
  cpuUsage?: number;
  memoryUsage?: number;
  networkLatency?: number;
  testName?: string;
  endpoint?: string;
}

export interface AlertConfig {
  metric: string;
  warning: number;
  critical: number;
  unit: string;
  adaptive: boolean;
  trend?: {
    enabled: boolean;
    threshold: number;
  };
  datadog?: {
    enabled: boolean;
    notifyChannels?: string[];
  };
}

export interface DatadogAlert {
  type: 'anomaly' | 'threshold' | 'trend';
  severity: 'low' | 'medium' | 'high' | 'critical';
  metric: string;
  value: number;
  threshold: number;
  description: string;
  timestamp: number;
  testName?: string;
  endpoint?: string;
}

/**
 * Enhanced Real-Time Analytics Engine with Datadog Integration
 */
export class EnhancedRealTimeAnalytics extends EventEmitter {
  private websocket: WebSocket | null = null;
  private datadog: DatadogIntegration | null = null;
  private metricsBuffer: Map<string, RealTimeMetrics[]> = new Map();
  private alertThresholds: Map<string, AlertConfig> = new Map();
  private isConnected = false;
  private isDatadogEnabled = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 5000;
  private analyticsInterval: NodeJS.Timeout | null = null;
  private datadogSyncInterval: NodeJS.Timeout | null = null;
  private alertHistory: DatadogAlert[] = [];
  private performanceBaseline: Map<string, any> = new Map();
  private currentTestName: string = '';
  private streamingMetrics: Map<string, number> = new Map();

  constructor(
    private wsUrl: string = 'ws://localhost:8080/analytics',
    private datadogConfig?: DatadogConfig
  ) {
    super();
    this.initializeThresholds();
    this.initializeBaselines();
    
    if (datadogConfig) {
      this.initializeDatadog(datadogConfig);
    }
  }

  /**
   * Initialize Datadog integration
   */
  private async initializeDatadog(config: DatadogConfig): Promise<void> {
    try {
      console.log('🔗 Initializing Datadog integration...');
      
      this.datadog = new DatadogIntegration(config);
      
      this.datadog.on('connected', () => {
        this.isDatadogEnabled = true;
        console.log('✅ Datadog integration enabled');
        this.emit('datadog:connected');
        this.startDatadogSync();
      });

      this.datadog.on('error', (error) => {
        console.error('❌ Datadog error:', error);
        this.emit('datadog:error', error);
      });

      this.datadog.on('disconnected', () => {
        this.isDatadogEnabled = false;
        console.log('🔌 Datadog integration disconnected');
        this.emit('datadog:disconnected');
        this.stopDatadogSync();
      });

    } catch (error) {
      console.error('❌ Failed to initialize Datadog:', error);
      this.emit('datadog:error', error);
    }
  }

  /**
   * Start periodic sync with Datadog
   */
  private startDatadogSync(): void {
    if (this.datadogSyncInterval) {
      clearInterval(this.datadogSyncInterval);
    }

    this.datadogSyncInterval = setInterval(() => {
      this.syncMetricsToDatadog();
    }, 15000); // Sync every 15 seconds
  }

  /**
   * Stop Datadog sync
   */
  private stopDatadogSync(): void {
    if (this.datadogSyncInterval) {
      clearInterval(this.datadogSyncInterval);
      this.datadogSyncInterval = null;
    }
  }

  /**
   * Initialize default alert thresholds with Datadog integration
   */
  private initializeThresholds(): void {
    this.alertThresholds.set('response_time', {
      metric: 'response_time',
      warning: 1000,
      critical: 3000,
      unit: 'ms',
      adaptive: true,
      trend: { enabled: true, threshold: 20 },
      datadog: { enabled: true, notifyChannels: ['#performance-alerts'] }
    });

    this.alertThresholds.set('error_rate', {
      metric: 'error_rate',
      warning: 2,
      critical: 5,
      unit: '%',
      adaptive: true,
      trend: { enabled: true, threshold: 50 },
      datadog: { enabled: true, notifyChannels: ['#performance-alerts', '#critical-alerts'] }
    });

    this.alertThresholds.set('throughput', {
      metric: 'throughput',
      warning: 10,
      critical: 5,
      unit: 'req/sec',
      adaptive: true,
      trend: { enabled: true, threshold: -30 },
      datadog: { enabled: true, notifyChannels: ['#performance-alerts'] }
    });

    this.alertThresholds.set('active_users', {
      metric: 'active_users',
      warning: 1000,
      critical: 2000,
      unit: 'users',
      adaptive: true,
      trend: { enabled: true, threshold: 100 },
      datadog: { enabled: true, notifyChannels: ['#capacity-alerts'] }
    });
  }

  /**
   * Initialize performance baselines
   */
  private initializeBaselines(): void {
    this.performanceBaseline.set('response_time', {
      mean: 500,
      stdDev: 100,
      samples: 0,
      lastUpdated: Date.now()
    });

    this.performanceBaseline.set('throughput', {
      mean: 50,
      stdDev: 10,
      samples: 0,
      lastUpdated: Date.now()
    });

    this.performanceBaseline.set('error_rate', {
      mean: 1,
      stdDev: 0.5,
      samples: 0,
      lastUpdated: Date.now()
    });
  }

  /**
   * Connect to WebSocket and start real-time monitoring
   */
  async connect(): Promise<void> {
    try {
      console.log('🔗 Connecting to real-time analytics...');
      
      this.websocket = new WebSocket(this.wsUrl);
      
      this.websocket.onopen = () => {
        this.isConnected = true;
        this.reconnectAttempts = 0;
        console.log('✅ Real-time analytics connected');
        this.emit('connected');
        this.startAnalytics();
      };

      this.websocket.onmessage = (event) => {
        this.handleWebSocketMessage(event);
      };

      this.websocket.onclose = () => {
        this.isConnected = false;
        console.log('🔌 Real-time analytics disconnected');
        this.emit('disconnected');
        this.handleReconnection();
      };

      this.websocket.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
        this.emit('error', error);
      };

    } catch (error) {
      console.error('❌ Failed to connect to real-time analytics:', error);
      this.emit('error', error);
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleWebSocketMessage(event: MessageEvent): void {
    try {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'metrics':
          this.processRealTimeMetrics(data.payload);
          break;
        case 'test_start':
          this.handleTestStart(data.payload);
          break;
        case 'test_end':
          this.handleTestEnd(data.payload);
          break;
        case 'alert':
          this.handleExternalAlert(data.payload);
          break;
        default:
          console.log('📨 Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('❌ Error processing WebSocket message:', error);
    }
  }

  /**
   * Process real-time metrics
   */
  private processRealTimeMetrics(metrics: RealTimeMetrics): void {
    // Store metrics in buffer
    const key = metrics.endpoint || 'global';
    if (!this.metricsBuffer.has(key)) {
      this.metricsBuffer.set(key, []);
    }
    
    const buffer = this.metricsBuffer.get(key)!;
    buffer.push(metrics);
    
    // Keep only last 1000 metrics per endpoint
    if (buffer.length > 1000) {
      buffer.shift();
    }

    // Update streaming metrics
    this.updateStreamingMetrics(metrics);

    // Update baselines
    this.updateBaselines(metrics);

    // Check for alerts
    this.checkAlerts(metrics);

    // Send to Datadog if enabled
    if (this.isDatadogEnabled && this.datadog) {
      this.sendMetricsToDatadog(metrics);
    }

    // Emit metrics event
    this.emit('metrics', metrics);
  }

  /**
   * Update streaming metrics for real-time display
   */
  private updateStreamingMetrics(metrics: RealTimeMetrics): void {
    this.streamingMetrics.set('response_time', metrics.responseTime);
    this.streamingMetrics.set('throughput', metrics.throughput);
    this.streamingMetrics.set('error_rate', metrics.errorRate);
    this.streamingMetrics.set('active_users', metrics.activeUsers);
    
    if (metrics.cpuUsage !== undefined) {
      this.streamingMetrics.set('cpu_usage', metrics.cpuUsage);
    }
    
    if (metrics.memoryUsage !== undefined) {
      this.streamingMetrics.set('memory_usage', metrics.memoryUsage);
    }
    
    if (metrics.networkLatency !== undefined) {
      this.streamingMetrics.set('network_latency', metrics.networkLatency);
    }

    this.emit('streaming_metrics', Object.fromEntries(this.streamingMetrics));
  }

  /**
   * Update performance baselines with new data
   */
  private updateBaselines(metrics: RealTimeMetrics): void {
    const updateBaseline = (metric: string, value: number) => {
      const baseline = this.performanceBaseline.get(metric);
      if (baseline) {
        const n = baseline.samples;
        const newMean = (baseline.mean * n + value) / (n + 1);
        const newVariance = ((baseline.stdDev ** 2 * n) + (value - newMean) ** 2) / (n + 1);
        
        baseline.mean = newMean;
        baseline.stdDev = Math.sqrt(newVariance);
        baseline.samples = n + 1;
        baseline.lastUpdated = Date.now();
      }
    };

    updateBaseline('response_time', metrics.responseTime);
    updateBaseline('throughput', metrics.throughput);
    updateBaseline('error_rate', metrics.errorRate);
  }

  /**
   * Check for alerts based on thresholds and trends
   */
  private checkAlerts(metrics: RealTimeMetrics): void {
    const alerts: DatadogAlert[] = [];

    // Check threshold alerts
    this.alertThresholds.forEach((config, metricName) => {
      const value = this.getMetricValue(metrics, metricName);
      if (value === undefined) return;

      let severity: 'low' | 'medium' | 'high' | 'critical' | null = null;
      let threshold = 0;

      if (value >= config.critical) {
        severity = 'critical';
        threshold = config.critical;
      } else if (value >= config.warning) {
        severity = 'high';
        threshold = config.warning;
      }

      if (severity) {
        const alert: DatadogAlert = {
          type: 'threshold',
          severity,
          metric: metricName,
          value,
          threshold,
          description: `${metricName} (${value}${config.unit}) exceeded ${severity} threshold (${threshold}${config.unit})`,
          timestamp: metrics.timestamp,
          testName: metrics.testName || this.currentTestName,
          endpoint: metrics.endpoint
        };

        alerts.push(alert);
      }

      // Check trend alerts
      if (config.trend?.enabled) {
        const trendAlert = this.checkTrendAlert(metricName, value, config, metrics);
        if (trendAlert) {
          alerts.push(trendAlert);
        }
      }
    });

    // Process alerts
    alerts.forEach(alert => this.processAlert(alert));
  }

  /**
   * Check for trend-based alerts
   */
  private checkTrendAlert(
    metricName: string, 
    currentValue: number, 
    config: AlertConfig, 
    metrics: RealTimeMetrics
  ): DatadogAlert | null {
    const key = metrics.endpoint || 'global';
    const buffer = this.metricsBuffer.get(key);
    
    if (!buffer || buffer.length < 10) return null;

    const recentValues = buffer.slice(-10).map(m => this.getMetricValue(m, metricName)).filter(v => v !== undefined) as number[];
    const olderValues = buffer.slice(-20, -10).map(m => this.getMetricValue(m, metricName)).filter(v => v !== undefined) as number[];

    if (recentValues.length < 5 || olderValues.length < 5) return null;

    const recentAvg = recentValues.reduce((a, b) => a + b, 0) / recentValues.length;
    const olderAvg = olderValues.reduce((a, b) => a + b, 0) / olderValues.length;

    const percentChange = ((recentAvg - olderAvg) / olderAvg) * 100;
    const threshold = config.trend!.threshold;

    if (Math.abs(percentChange) >= Math.abs(threshold)) {
      const severity = Math.abs(percentChange) >= Math.abs(threshold) * 2 ? 'critical' : 'high';
      
      return {
        type: 'trend',
        severity,
        metric: metricName,
        value: currentValue,
        threshold: olderAvg,
        description: `${metricName} trend alert: ${percentChange.toFixed(1)}% change detected (threshold: ${threshold}%)`,
        timestamp: metrics.timestamp,
        testName: metrics.testName || this.currentTestName,
        endpoint: metrics.endpoint
      };
    }

    return null;
  }

  /**
   * Get metric value from metrics object
   */
  private getMetricValue(metrics: RealTimeMetrics, metricName: string): number | undefined {
    switch (metricName) {
      case 'response_time': return metrics.responseTime;
      case 'throughput': return metrics.throughput;
      case 'error_rate': return metrics.errorRate;
      case 'active_users': return metrics.activeUsers;
      case 'cpu_usage': return metrics.cpuUsage;
      case 'memory_usage': return metrics.memoryUsage;
      case 'network_latency': return metrics.networkLatency;
      default: return undefined;
    }
  }

  /**
   * Process and handle alerts
   */
  private processAlert(alert: DatadogAlert): void {
    // Add to alert history
    this.alertHistory.push(alert);
    
    // Keep only last 100 alerts
    if (this.alertHistory.length > 100) {
      this.alertHistory.shift();
    }

    // Send to Datadog if enabled
    if (this.isDatadogEnabled && this.datadog) {
      this.datadog.sendAnomalyEvent({
        type: alert.metric,
        severity: alert.severity,
        description: alert.description,
        value: alert.value,
        threshold: alert.threshold,
        timestamp: alert.timestamp,
        testName: alert.testName,
        endpoint: alert.endpoint
      });
    }

    // Emit alert event
    this.emit('alert', alert);

    console.log(`🚨 Alert: ${alert.description}`);
  }

  /**
   * Send metrics to Datadog
   */
  private async sendMetricsToDatadog(metrics: RealTimeMetrics): Promise<void> {
    if (!this.datadog) return;

    try {
      await this.datadog.sendPerformanceMetrics({
        responseTime: metrics.responseTime,
        throughput: metrics.throughput,
        errorRate: metrics.errorRate,
        activeUsers: metrics.activeUsers,
        timestamp: metrics.timestamp,
        testName: metrics.testName || this.currentTestName,
        endpoint: metrics.endpoint
      });

      // Send additional metrics if available
      if (metrics.cpuUsage !== undefined) {
        await this.datadog.sendCustomMetric('cpu_usage', metrics.cpuUsage, 
          [`test:${metrics.testName || this.currentTestName}`], 'gauge');
      }

      if (metrics.memoryUsage !== undefined) {
        await this.datadog.sendCustomMetric('memory_usage', metrics.memoryUsage, 
          [`test:${metrics.testName || this.currentTestName}`], 'gauge');
      }

      if (metrics.networkLatency !== undefined) {
        await this.datadog.sendCustomMetric('network_latency', metrics.networkLatency, 
          [`test:${metrics.testName || this.currentTestName}`], 'gauge');
      }

    } catch (error) {
      console.error('❌ Failed to send metrics to Datadog:', error);
    }
  }

  /**
   * Sync buffered metrics to Datadog
   */
  private async syncMetricsToDatadog(): Promise<void> {
    if (!this.isDatadogEnabled || !this.datadog) return;

    try {
      // Send test logs
      await this.datadog.sendTestLogs({
        message: `Real-time monitoring active - ${this.metricsBuffer.size} endpoints monitored`,
        level: 'INFO',
        testName: this.currentTestName,
        timestamp: Date.now(),
        metadata: {
          endpoints: Array.from(this.metricsBuffer.keys()),
          totalMetrics: Array.from(this.metricsBuffer.values()).reduce((sum, arr) => sum + arr.length, 0),
          alertsInLastPeriod: this.alertHistory.filter(a => Date.now() - a.timestamp < 900000).length // Last 15 minutes
        }
      });

    } catch (error) {
      console.error('❌ Failed to sync metrics to Datadog:', error);
    }
  }

  /**
   * Handle test start event
   */
  private handleTestStart(payload: { testName: string; timestamp: number }): void {
    this.currentTestName = payload.testName;
    console.log(`🚀 Test started: ${payload.testName}`);
    
    if (this.isDatadogEnabled && this.datadog) {
      this.datadog.sendTestLogs({
        message: `Performance test started: ${payload.testName}`,
        level: 'INFO',
        testName: payload.testName,
        timestamp: payload.timestamp,
        status: 'started'
      });
    }

    this.emit('test_start', payload);
  }

  /**
   * Handle test end event
   */
  private handleTestEnd(payload: { testName: string; timestamp: number; duration: number; summary: any }): void {
    console.log(`🏁 Test completed: ${payload.testName} (${payload.duration}ms)`);
    
    if (this.isDatadogEnabled && this.datadog) {
      this.datadog.sendTestLogs({
        message: `Performance test completed: ${payload.testName}`,
        level: 'INFO',
        testName: payload.testName,
        timestamp: payload.timestamp,
        duration: payload.duration,
        status: 'completed',
        metadata: payload.summary
      });
    }

    this.emit('test_end', payload);
  }

  /**
   * Handle external alerts
   */
  private handleExternalAlert(payload: any): void {
    console.log('🚨 External alert received:', payload);
    this.emit('external_alert', payload);
  }

  /**
   * Start analytics processing
   */
  private startAnalytics(): void {
    if (this.analyticsInterval) {
      clearInterval(this.analyticsInterval);
    }

    this.analyticsInterval = setInterval(() => {
      this.performAnalytics();
    }, 5000); // Analyze every 5 seconds
  }

  /**
   * Perform periodic analytics
   */
  private performAnalytics(): void {
    // Calculate aggregated metrics
    const aggregatedMetrics = this.calculateAggregatedMetrics();
    
    // Emit analytics event
    this.emit('analytics', {
      timestamp: Date.now(),
      aggregated: aggregatedMetrics,
      baselines: Object.fromEntries(this.performanceBaseline),
      alertHistory: this.alertHistory.slice(-10), // Last 10 alerts
      bufferStatus: {
        endpoints: this.metricsBuffer.size,
        totalMetrics: Array.from(this.metricsBuffer.values()).reduce((sum, arr) => sum + arr.length, 0)
      }
    });
  }

  /**
   * Calculate aggregated metrics across all endpoints
   */
  private calculateAggregatedMetrics(): any {
    const allMetrics: RealTimeMetrics[] = [];
    
    this.metricsBuffer.forEach(buffer => {
      allMetrics.push(...buffer.slice(-10)); // Last 10 metrics per endpoint
    });

    if (allMetrics.length === 0) return null;

    const responseTimes = allMetrics.map(m => m.responseTime);
    const throughputs = allMetrics.map(m => m.throughput);
    const errorRates = allMetrics.map(m => m.errorRate);
    const activeUsers = allMetrics.map(m => m.activeUsers);

    return {
      responseTime: {
        avg: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
        min: Math.min(...responseTimes),
        max: Math.max(...responseTimes),
        p95: this.calculatePercentile(responseTimes, 95)
      },
      throughput: {
        avg: throughputs.reduce((a, b) => a + b, 0) / throughputs.length,
        min: Math.min(...throughputs),
        max: Math.max(...throughputs),
        total: throughputs.reduce((a, b) => a + b, 0)
      },
      errorRate: {
        avg: errorRates.reduce((a, b) => a + b, 0) / errorRates.length,
        max: Math.max(...errorRates)
      },
      activeUsers: {
        avg: activeUsers.reduce((a, b) => a + b, 0) / activeUsers.length,
        max: Math.max(...activeUsers)
      }
    };
  }

  /**
   * Calculate percentile value
   */
  private calculatePercentile(values: number[], percentile: number): number {
    const sorted = values.slice().sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[index] || 0;
  }

  /**
   * Handle reconnection logic
   */
  private handleReconnection(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
      
      console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      
      setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      console.error('❌ Max reconnection attempts reached. Real-time monitoring disabled.');
      this.emit('max_reconnects_reached');
    }
  }

  /**
   * Get current streaming metrics
   */
  getStreamingMetrics(): Record<string, number> {
    return Object.fromEntries(this.streamingMetrics);
  }

  /**
   * Get alert history
   */
  getAlertHistory(): DatadogAlert[] {
    return [...this.alertHistory];
  }

  /**
   * Get performance baselines
   */
  getBaselines(): Record<string, any> {
    return Object.fromEntries(this.performanceBaseline);
  }

  /**
   * Update alert thresholds
   */
  updateAlertThreshold(metric: string, config: Partial<AlertConfig>): void {
    const existing = this.alertThresholds.get(metric);
    if (existing) {
      this.alertThresholds.set(metric, { ...existing, ...config });
      console.log(`📊 Updated alert threshold for ${metric}`);
    }
  }

  /**
   * Set current test name
   */
  setCurrentTest(testName: string): void {
    this.currentTestName = testName;
  }

  /**
   * Get Datadog connection status
   */
  isDatadogConnected(): boolean {
    return this.isDatadogEnabled;
  }

  /**
   * Get connection status
   */
  isConnectedToAnalytics(): boolean {
    return this.isConnected;
  }

  /**
   * Create Datadog dashboard
   */
  async createDatadogDashboard(): Promise<string | null> {
    if (!this.datadog) return null;
    return await this.datadog.createJMeterDashboard();
  }

  /**
   * Create Datadog monitors
   */
  async createDatadogMonitors(): Promise<void> {
    if (!this.datadog) return;
    await this.datadog.createPerformanceMonitors();
  }

  /**
   * Disconnect from all services
   */
  disconnect(): void {
    this.isConnected = false;
    
    if (this.websocket) {
      this.websocket.close();
      this.websocket = null;
    }

    if (this.analyticsInterval) {
      clearInterval(this.analyticsInterval);
      this.analyticsInterval = null;
    }

    if (this.datadog) {
      this.datadog.disconnect();
    }

    this.stopDatadogSync();
    
    console.log('🔌 Disconnected from real-time analytics');
    this.emit('disconnected');
  }
}

export default EnhancedRealTimeAnalytics;