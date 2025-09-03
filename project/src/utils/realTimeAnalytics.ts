import { EventEmitter } from 'events';

/**
 * Real-Time Analytics Engine with WebSocket integration
 * Provides streaming analytics, live monitoring, and intelligent alerting
 */
export class RealTimeAnalyticsEngine extends EventEmitter {
  private websocket: WebSocket | null = null;
  private metricsBuffer: Map<string, any[]> = new Map();
  private alertThresholds: Map<string, any> = new Map();
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 5000;
  private analyticsInterval: NodeJS.Timeout | null = null;
  private alertHistory: any[] = [];
  private performanceBaseline: Map<string, any> = new Map();

  constructor(private wsUrl: string = 'ws://localhost:8080/analytics') {
    super();
    this.initializeThresholds();
    this.initializeBaselines();
  }

  /**
   * Initialize default alert thresholds with adaptive capabilities
   */
  private initializeThresholds() {
    this.alertThresholds.set('response_time', {
      warning: 1000,
      critical: 3000,
      unit: 'ms',
      adaptive: true,
      trend: { enabled: true, threshold: 20 } // 20% increase
    });

    this.alertThresholds.set('error_rate', {
      warning: 2,
      critical: 5,
      unit: '%',
      adaptive: true,
      trend: { enabled: true, threshold: 50 } // 50% increase
    });

    this.alertThresholds.set('throughput', {
      warning: 10,
      critical: 5,
      unit: 'req/sec',
      adaptive: true,
      trend: { enabled: true, threshold: -30 } // 30% decrease
    });

    this.alertThresholds.set('cpu_usage', {
      warning: 70,
      critical: 85,
      unit: '%',
      adaptive: false
    });

    this.alertThresholds.set('memory_usage', {
      warning: 75,
      critical: 90,
      unit: '%',
      adaptive: false
    });

    this.alertThresholds.set('network_latency', {
      warning: 100,
      critical: 200,
      unit: 'ms',
      adaptive: true
    });
  }

  /**
   * Initialize performance baselines for adaptive thresholds
   */
  private initializeBaselines() {
    this.performanceBaseline.set('response_time', {
      baseline: 500,
      samples: [],
      lastUpdated: Date.now()
    });

    this.performanceBaseline.set('throughput', {
      baseline: 50,
      samples: [],
      lastUpdated: Date.now()
    });

    this.performanceBaseline.set('error_rate', {
      baseline: 1,
      samples: [],
      lastUpdated: Date.now()
    });
  }

  /**
   * Connect to real-time analytics WebSocket with enhanced error handling
   */
  async connect(): Promise<void> {
    try {
      console.log(`🔗 Connecting to real-time analytics at ${this.wsUrl}`);
      this.websocket = new WebSocket(this.wsUrl);
      
      this.websocket.onopen = () => {
        console.log('✅ Connected to real-time analytics');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.startAnalyticsEngine();
        this.emit('connected');
      };

      this.websocket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.processRealTimeData(data);
        } catch (error) {
          console.error('❌ Error processing real-time data:', error);
          this.emit('error', { type: 'data_processing', error });
        }
      };

      this.websocket.onclose = (event) => {
        console.log(`🔌 Disconnected from real-time analytics (Code: ${event.code})`);
        this.isConnected = false;
        this.stopAnalyticsEngine();
        this.emit('disconnected', { code: event.code, reason: event.reason });
        
        if (event.code !== 1000) { // Not a normal closure
          this.attemptReconnect();
        }
      };

      this.websocket.onerror = (error) => {
        console.error('🚨 WebSocket error:', error);
        this.emit('error', { type: 'websocket', error });
      };

    } catch (error) {
      console.error('❌ Failed to connect to real-time analytics:', error);
      throw error;
    }
  }

  /**
   * Disconnect from WebSocket with cleanup
   */
  disconnect(): void {
    if (this.websocket) {
      this.websocket.close(1000, 'Client disconnect');
      this.websocket = null;
    }
    this.isConnected = false;
    this.stopAnalyticsEngine();
  }

  /**
   * Start the analytics engine for continuous processing
   */
  private startAnalyticsEngine(): void {
    if (this.analyticsInterval) {
      clearInterval(this.analyticsInterval);
    }

    this.analyticsInterval = setInterval(() => {
      this.performContinuousAnalysis();
      this.updateAdaptiveThresholds();
      this.cleanupOldData();
    }, 10000); // Run every 10 seconds
  }

  /**
   * Stop the analytics engine
   */
  private stopAnalyticsEngine(): void {
    if (this.analyticsInterval) {
      clearInterval(this.analyticsInterval);
      this.analyticsInterval = null;
    }
  }

  /**
   * Attempt to reconnect with exponential backoff
   */
  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ Max reconnection attempts reached');
      this.emit('reconnect_failed');
      return;
    }

    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts);
    this.reconnectAttempts++;

    console.log(`🔄 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.error('❌ Reconnection failed:', error);
      });
    }, delay);
  }

  /**
   * Process incoming real-time data with enhanced analytics
   */
  private processRealTimeData(data: any): void {
    const { type, metrics, timestamp = Date.now() } = data;

    // Validate data
    if (!type || !metrics) {
      console.warn('⚠️ Invalid data received:', data);
      return;
    }

    // Store metrics in buffer
    if (!this.metricsBuffer.has(type)) {
      this.metricsBuffer.set(type, []);
    }

    const buffer = this.metricsBuffer.get(type)!;
    const enrichedMetrics = {
      ...metrics,
      timestamp,
      id: `${type}_${timestamp}_${Math.random().toString(36).substr(2, 9)}`
    };

    buffer.push(enrichedMetrics);

    // Keep only last 1000 data points per type
    if (buffer.length > 1000) {
      buffer.shift();
    }

    // Update performance baselines
    this.updateBaselines(type, metrics);

    // Check for alerts with enhanced logic
    this.checkAdvancedAlerts(type, metrics, buffer);

    // Emit processed data
    this.emit('data', { type, metrics: enrichedMetrics, timestamp });

    // Perform real-time analysis
    this.performRealTimeAnalysis(type, metrics, buffer);
  }

  /**
   * Update performance baselines for adaptive thresholds
   */
  private updateBaselines(type: string, metrics: any): void {
    const relevantMetrics = ['response_time', 'throughput', 'error_rate'];
    
    for (const metricName of relevantMetrics) {
      if (metrics[metricName] !== undefined) {
        const baseline = this.performanceBaseline.get(metricName);
        if (baseline) {
          baseline.samples.push(metrics[metricName]);
          
          // Keep only last 100 samples for baseline calculation
          if (baseline.samples.length > 100) {
            baseline.samples.shift();
          }
          
          // Update baseline every 50 samples
          if (baseline.samples.length >= 50 && baseline.samples.length % 50 === 0) {
            baseline.baseline = this.calculateBaseline(baseline.samples);
            baseline.lastUpdated = Date.now();
          }
        }
      }
    }
  }

  /**
   * Calculate baseline from samples using statistical methods
   */
  private calculateBaseline(samples: number[]): number {
    // Use median as baseline to reduce impact of outliers
    const sorted = [...samples].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0 
      ? (sorted[mid - 1] + sorted[mid]) / 2 
      : sorted[mid];
  }

  /**
   * Update adaptive thresholds based on baselines
   */
  private updateAdaptiveThresholds(): void {
    for (const [metricName, baseline] of this.performanceBaseline.entries()) {
      const threshold = this.alertThresholds.get(metricName);
      if (threshold && threshold.adaptive && baseline.samples.length >= 20) {
        // Update thresholds based on baseline with safety margins
        const baselineValue = baseline.baseline;
        
        switch (metricName) {
          case 'response_time':
            threshold.warning = Math.max(500, baselineValue * 1.5);
            threshold.critical = Math.max(1000, baselineValue * 2.5);
            break;
          case 'throughput':
            threshold.warning = Math.max(5, baselineValue * 0.7);
            threshold.critical = Math.max(2, baselineValue * 0.5);
            break;
          case 'error_rate':
            threshold.warning = Math.max(1, baselineValue * 2);
            threshold.critical = Math.max(2, baselineValue * 4);
            break;
        }
        
        console.log(`📊 Updated adaptive thresholds for ${metricName}:`, {
          baseline: baselineValue,
          warning: threshold.warning,
          critical: threshold.critical
        });
      }
    }
  }

  /**
   * Advanced alert checking with trend analysis and correlation
   */
  private checkAdvancedAlerts(type: string, metrics: any, buffer: any[]): void {
    const thresholds = this.alertThresholds.get(type);
    if (!thresholds) return;

    for (const [metricName, value] of Object.entries(metrics)) {
      if (typeof value !== 'number') continue;

      const threshold = thresholds[metricName] || thresholds;
      
      // Standard threshold alerts
      if (value >= threshold.critical) {
        this.emitAlert({
          level: 'critical',
          type,
          metric: metricName,
          value,
          threshold: threshold.critical,
          message: `🚨 CRITICAL: ${metricName} is ${value}${threshold.unit}, exceeding critical threshold of ${threshold.critical}${threshold.unit}`,
          context: this.getAlertContext(type, metricName, buffer)
        });
      } else if (value >= threshold.warning) {
        this.emitAlert({
          level: 'warning',
          type,
          metric: metricName,
          value,
          threshold: threshold.warning,
          message: `⚠️ WARNING: ${metricName} is ${value}${threshold.unit}, exceeding warning threshold of ${threshold.warning}${threshold.unit}`,
          context: this.getAlertContext(type, metricName, buffer)
        });
      }

      // Trend-based alerts
      if (threshold.trend && threshold.trend.enabled && buffer.length >= 10) {
        const trendAlert = this.checkTrendAlert(metricName, value, buffer, threshold.trend);
        if (trendAlert) {
          this.emitAlert(trendAlert);
        }
      }
    }

    // Correlation-based alerts
    this.checkCorrelationAlerts(type, metrics, buffer);
  }

  /**
   * Check for trend-based alerts
   */
  private checkTrendAlert(metricName: string, currentValue: number, buffer: any[], trendConfig: any): any | null {
    const recentValues = buffer.slice(-10).map(b => b[metricName]).filter(v => typeof v === 'number');
    if (recentValues.length < 5) return null;

    const oldAvg = recentValues.slice(0, Math.floor(recentValues.length / 2)).reduce((a, b) => a + b, 0) / Math.floor(recentValues.length / 2);
    const newAvg = recentValues.slice(Math.floor(recentValues.length / 2)).reduce((a, b) => a + b, 0) / Math.ceil(recentValues.length / 2);
    
    const changePercent = ((newAvg - oldAvg) / oldAvg) * 100;
    
    if (Math.abs(changePercent) >= Math.abs(trendConfig.threshold)) {
      const isNegativeTrend = (trendConfig.threshold < 0 && changePercent <= trendConfig.threshold) ||
                             (trendConfig.threshold > 0 && changePercent >= trendConfig.threshold);
      
      if (isNegativeTrend) {
        return {
          level: Math.abs(changePercent) > Math.abs(trendConfig.threshold) * 2 ? 'critical' : 'warning',
          type: 'trend',
          metric: metricName,
          value: currentValue,
          changePercent,
          message: `📈 TREND ALERT: ${metricName} has ${changePercent > 0 ? 'increased' : 'decreased'} by ${Math.abs(changePercent).toFixed(1)}% over recent samples`,
          context: {
            oldAverage: oldAvg,
            newAverage: newAvg,
            sampleSize: recentValues.length
          }
        };
      }
    }

    return null;
  }

  /**
   * Check for correlation-based alerts (e.g., high response time + high CPU)
   */
  private checkCorrelationAlerts(type: string, metrics: any, buffer: any[]): void {
    // Example: High response time correlated with high CPU usage
    if (metrics.response_time > 2000 && metrics.cpu_usage > 80) {
      this.emitAlert({
        level: 'critical',
        type: 'correlation',
        metric: 'response_time_cpu_correlation',
        value: { response_time: metrics.response_time, cpu_usage: metrics.cpu_usage },
        message: `🔗 CORRELATION ALERT: High response time (${metrics.response_time}ms) correlated with high CPU usage (${metrics.cpu_usage}%)`,
        context: {
          correlation: 'response_time_cpu',
          strength: 'strong'
        }
      });
    }

    // Example: Error rate spike with memory pressure
    if (metrics.error_rate > 5 && metrics.memory_usage > 85) {
      this.emitAlert({
        level: 'critical',
        type: 'correlation',
        metric: 'error_rate_memory_correlation',
        value: { error_rate: metrics.error_rate, memory_usage: metrics.memory_usage },
        message: `🔗 CORRELATION ALERT: High error rate (${metrics.error_rate}%) correlated with memory pressure (${metrics.memory_usage}%)`,
        context: {
          correlation: 'error_rate_memory',
          strength: 'strong'
        }
      });
    }
  }

  /**
   * Get contextual information for alerts
   */
  private getAlertContext(type: string, metricName: string, buffer: any[]): any {
    const recentData = buffer.slice(-5);
    const values = recentData.map(d => d[metricName]).filter(v => typeof v === 'number');
    
    return {
      recentValues: values,
      average: values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0,
      trend: this.calculateSimpleTrend(values),
      dataPoints: buffer.length,
      timeWindow: recentData.length > 0 ? 
        new Date(recentData[recentData.length - 1].timestamp).toISOString() : 
        new Date().toISOString()
    };
  }

  /**
   * Calculate simple trend direction
   */
  private calculateSimpleTrend(values: number[]): string {
    if (values.length < 2) return 'stable';
    
    const first = values[0];
    const last = values[values.length - 1];
    const change = ((last - first) / first) * 100;
    
    if (change > 10) return 'increasing';
    if (change < -10) return 'decreasing';
    return 'stable';
  }

  /**
   * Emit alert with deduplication and history tracking
   */
  private emitAlert(alert: any): void {
    const alertId = `${alert.type}_${alert.metric}_${alert.level}`;
    const now = Date.now();
    
    // Check for recent duplicate alerts (within 5 minutes)
    const recentDuplicate = this.alertHistory.find(h => 
      h.id === alertId && (now - h.timestamp) < 300000
    );
    
    if (recentDuplicate) {
      recentDuplicate.count = (recentDuplicate.count || 1) + 1;
      recentDuplicate.lastSeen = now;
      return; // Don't emit duplicate
    }

    // Add to history
    const alertRecord = {
      id: alertId,
      ...alert,
      timestamp: now,
      count: 1,
      acknowledged: false
    };

    this.alertHistory.push(alertRecord);
    
    // Keep only last 100 alerts
    if (this.alertHistory.length > 100) {
      this.alertHistory.shift();
    }

    this.emit('alert', alertRecord);
  }

  /**
   * Perform continuous analysis on all metrics
   */
  private performContinuousAnalysis(): void {
    for (const [type, buffer] of this.metricsBuffer.entries()) {
      if (buffer.length < 10) continue;

      // Calculate moving averages
      const movingAverages = this.calculateMovingAverages(buffer);
      
      // Detect trends
      const trends = this.detectTrends(buffer);
      
      // Detect anomalies
      const anomalies = this.detectRealTimeAnomalies(buffer);
      
      // Calculate performance scores
      const performanceScore = this.calculatePerformanceScore(buffer);

      // Emit comprehensive analysis
      this.emit('analysis', {
        type,
        timestamp: Date.now(),
        movingAverages,
        trends,
        anomalies,
        performanceScore,
        dataQuality: this.assessDataQuality(buffer)
      });
    }
  }

  /**
   * Calculate moving averages for different time windows
   */
  private calculateMovingAverages(buffer: any[]): any {
    const windows = [5, 10, 30, 60]; // Different time windows in minutes
    const averages: any = {};

    for (const window of windows) {
      if (buffer.length < window) continue;

      const recentData = buffer.slice(-window);
      const metrics = Object.keys(recentData[0]).filter(key => 
        key !== 'timestamp' && key !== 'id' && typeof recentData[0][key] === 'number'
      );

      averages[`${window}min`] = {};
      
      for (const metric of metrics) {
        const values = recentData.map(d => d[metric]).filter(v => typeof v === 'number');
        if (values.length > 0) {
          averages[`${window}min`][metric] = {
            value: values.reduce((a, b) => a + b, 0) / values.length,
            min: Math.min(...values),
            max: Math.max(...values),
            stdDev: this.calculateStandardDeviation(values)
          };
        }
      }
    }

    return averages;
  }

  /**
   * Detect trends in real-time data with statistical significance
   */
  private detectTrends(buffer: any[]): any {
    if (buffer.length < 20) return {};

    const trends: any = {};
    const recentData = buffer.slice(-20);
    const metrics = Object.keys(recentData[0]).filter(key => 
      key !== 'timestamp' && key !== 'id' && typeof recentData[0][key] === 'number'
    );

    for (const metric of metrics) {
      const values = recentData.map(d => d[metric]).filter(v => typeof v === 'number');
      if (values.length < 10) continue;

      const trendAnalysis = this.performLinearRegression(values);
      
      trends[metric] = {
        direction: this.getTrendDirection(trendAnalysis.slope),
        strength: Math.abs(trendAnalysis.slope),
        confidence: trendAnalysis.rSquared,
        changePercent: this.calculateChangePercent(values),
        significance: trendAnalysis.rSquared > 0.7 ? 'high' : trendAnalysis.rSquared > 0.4 ? 'medium' : 'low'
      };
    }

    return trends;
  }

  /**
   * Perform linear regression for trend analysis
   */
  private performLinearRegression(values: number[]): any {
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * values[i], 0);
    const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX) || 0;
    const intercept = (sumY - slope * sumX) / n || 0;
    
    // Calculate R-squared
    const yMean = sumY / n;
    const predicted = x.map(xi => slope * xi + intercept);
    const ssRes = values.reduce((acc, yi, i) => acc + Math.pow(yi - predicted[i], 2), 0);
    const ssTot = values.reduce((acc, yi) => acc + Math.pow(yi - yMean, 2), 0);
    const rSquared = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);
    
    return { slope, intercept, rSquared };
  }

  /**
   * Get trend direction from slope
   */
  private getTrendDirection(slope: number): string {
    if (Math.abs(slope) < 0.01) return 'stable';
    return slope > 0 ? 'increasing' : 'decreasing';
  }

  /**
   * Calculate percentage change
   */
  private calculateChangePercent(values: number[]): number {
    if (values.length < 2) return 0;
    const first = values[0];
    const last = values[values.length - 1];
    return first === 0 ? 0 : ((last - first) / first) * 100;
  }

  /**
   * Detect anomalies using multiple statistical methods
   */
  private detectRealTimeAnomalies(buffer: any[]): any {
    if (buffer.length < 30) return {};

    const anomalies: any = {};
    const metrics = Object.keys(buffer[0]).filter(key => 
      key !== 'timestamp' && key !== 'id' && typeof buffer[0][key] === 'number'
    );

    for (const metric of metrics) {
      const values = buffer.map(d => d[metric]).filter(v => typeof v === 'number');
      if (values.length < 30) continue;

      // Z-Score method
      const zScoreAnomalies = this.detectZScoreAnomalies(values);
      
      // IQR method
      const iqrAnomalies = this.detectIQRAnomalies(values);
      
      // Combine results
      const combinedAnomalies = [...new Set([...zScoreAnomalies, ...iqrAnomalies])];
      
      if (combinedAnomalies.length > 0) {
        anomalies[metric] = {
          detected: true,
          count: combinedAnomalies.length,
          indices: combinedAnomalies,
          methods: ['z-score', 'iqr'],
          severity: this.calculateAnomalySeverity(combinedAnomalies.length, values.length),
          recentAnomalies: combinedAnomalies.filter(idx => idx >= values.length - 10).length
        };
      }
    }

    return anomalies;
  }

  /**
   * Detect anomalies using Z-Score method
   */
  private detectZScoreAnomalies(values: number[], threshold: number = 3): number[] {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const stdDev = this.calculateStandardDeviation(values);
    
    const anomalies: number[] = [];
    values.forEach((value, index) => {
      const zScore = stdDev === 0 ? 0 : Math.abs(value - mean) / stdDev;
      if (zScore > threshold) {
        anomalies.push(index);
      }
    });
    
    return anomalies;
  }

  /**
   * Detect anomalies using Interquartile Range (IQR) method
   */
  private detectIQRAnomalies(values: number[]): number[] {
    const sorted = [...values].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    const anomalies: number[] = [];
    values.forEach((value, index) => {
      if (value < lowerBound || value > upperBound) {
        anomalies.push(index);
      }
    });
    
    return anomalies;
  }

  /**
   * Calculate standard deviation
   */
  private calculateStandardDeviation(values: number[]): number {
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    return Math.sqrt(variance);
  }

  /**
   * Calculate anomaly severity
   */
  private calculateAnomalySeverity(anomalyCount: number, totalCount: number): string {
    const anomalyRate = (anomalyCount / totalCount) * 100;
    if (anomalyRate > 20) return 'critical';
    if (anomalyRate > 10) return 'high';
    if (anomalyRate > 5) return 'medium';
    return 'low';
  }

  /**
   * Calculate overall performance score
   */
  private calculatePerformanceScore(buffer: any[]): any {
    if (buffer.length === 0) return { score: 0, grade: 'F' };

    const latest = buffer[buffer.length - 1];
    let score = 100;

    // Response time impact
    if (latest.response_time) {
      if (latest.response_time > 5000) score -= 40;
      else if (latest.response_time > 3000) score -= 30;
      else if (latest.response_time > 1000) score -= 20;
      else if (latest.response_time > 500) score -= 10;
    }

    // Error rate impact
    if (latest.error_rate) {
      if (latest.error_rate > 10) score -= 30;
      else if (latest.error_rate > 5) score -= 20;
      else if (latest.error_rate > 2) score -= 10;
      else if (latest.error_rate > 1) score -= 5;
    }

    // Throughput impact
    if (latest.throughput) {
      if (latest.throughput < 5) score -= 20;
      else if (latest.throughput < 10) score -= 10;
      else if (latest.throughput < 20) score -= 5;
    }

    score = Math.max(0, score);
    
    const grade = score >= 90 ? 'A+' : 
                  score >= 80 ? 'A' : 
                  score >= 70 ? 'B' : 
                  score >= 60 ? 'C' : 
                  score >= 50 ? 'D' : 'F';

    return { score, grade, factors: this.getScoreFactors(latest) };
  }

  /**
   * Get factors affecting performance score
   */
  private getScoreFactors(metrics: any): any {
    return {
      responseTime: metrics.response_time || 0,
      errorRate: metrics.error_rate || 0,
      throughput: metrics.throughput || 0,
      cpuUsage: metrics.cpu_usage || 0,
      memoryUsage: metrics.memory_usage || 0
    };
  }

  /**
   * Assess data quality
   */
  private assessDataQuality(buffer: any[]): any {
    const totalPoints = buffer.length;
    const recentPoints = buffer.slice(-10);
    
    // Check for missing data
    const missingDataPoints = recentPoints.filter(point => 
      Object.values(point).some(value => value === null || value === undefined)
    ).length;

    // Check for data consistency
    const inconsistentPoints = this.detectInconsistentData(recentPoints);
    
    const qualityScore = Math.max(0, 100 - (missingDataPoints * 10) - (inconsistentPoints * 5));
    
    return {
      score: qualityScore,
      grade: qualityScore >= 90 ? 'Excellent' : 
             qualityScore >= 70 ? 'Good' : 
             qualityScore >= 50 ? 'Fair' : 'Poor',
      issues: {
        missingData: missingDataPoints,
        inconsistentData: inconsistentPoints,
        totalPoints: recentPoints.length
      }
    };
  }

  /**
   * Detect inconsistent data points
   */
  private detectInconsistentData(points: any[]): number {
    let inconsistentCount = 0;
    
    for (let i = 1; i < points.length; i++) {
      const current = points[i];
      const previous = points[i - 1];
      
      // Check for impossible jumps in response time
      if (current.response_time && previous.response_time) {
        const change = Math.abs(current.response_time - previous.response_time);
        if (change > previous.response_time * 5) { // 500% jump
          inconsistentCount++;
        }
      }
      
      // Check for negative values where they shouldn't be
      if (current.throughput < 0 || current.response_time < 0) {
        inconsistentCount++;
      }
    }
    
    return inconsistentCount;
  }

  /**
   * Clean up old data to prevent memory leaks
   */
  private cleanupOldData(): void {
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    const cutoffTime = Date.now() - maxAge;
    
    for (const [type, buffer] of this.metricsBuffer.entries()) {
      const filteredBuffer = buffer.filter(item => item.timestamp > cutoffTime);
      this.metricsBuffer.set(type, filteredBuffer);
    }
    
    // Clean up alert history
    this.alertHistory = this.alertHistory.filter(alert => 
      (Date.now() - alert.timestamp) < maxAge
    );
  }

  /**
   * Perform real-time analysis on specific metrics
   */
  private performRealTimeAnalysis(type: string, metrics: any, buffer: any[]): void {
    // This method can be extended for specific real-time analysis
    // Currently handled by performContinuousAnalysis
  }

  /**
   * Get comprehensive current metrics summary
   */
  getCurrentMetrics(): any {
    const summary: any = {
      connection: {
        status: this.isConnected ? 'connected' : 'disconnected',
        reconnectAttempts: this.reconnectAttempts,
        lastUpdate: Date.now()
      },
      metrics: {},
      alerts: {
        total: this.alertHistory.length,
        recent: this.alertHistory.filter(a => (Date.now() - a.timestamp) < 3600000).length, // Last hour
        unacknowledged: this.alertHistory.filter(a => !a.acknowledged).length
      }
    };

    for (const [type, buffer] of this.metricsBuffer.entries()) {
      if (buffer.length === 0) continue;

      const latest = buffer[buffer.length - 1];
      const metrics = Object.keys(latest).filter(key => 
        key !== 'timestamp' && key !== 'id' && typeof latest[key] === 'number'
      );

      summary.metrics[type] = {
        latest: latest,
        count: buffer.length,
        timeRange: {
          start: buffer[0].timestamp,
          end: latest.timestamp,
          duration: latest.timestamp - buffer[0].timestamp
        }
      };

      // Add statistical summary for each metric
      for (const metric of metrics) {
        const values = buffer.map(d => d[metric]).filter(v => typeof v === 'number');
        if (values.length > 0) {
          summary.metrics[type][`${metric}_stats`] = {
            current: latest[metric],
            min: Math.min(...values),
            max: Math.max(...values),
            avg: values.reduce((a, b) => a + b, 0) / values.length,
            stdDev: this.calculateStandardDeviation(values),
            trend: this.calculateSimpleTrend(values.slice(-10))
          };
        }
      }
    }

    return summary;
  }

  /**
   * Set custom alert thresholds with validation
   */
  setAlertThresholds(type: string, thresholds: any): boolean {
    try {
      // Validate thresholds
      if (thresholds.warning >= thresholds.critical) {
        throw new Error('Warning threshold must be less than critical threshold');
      }
      
      this.alertThresholds.set(type, {
        ...thresholds,
        lastUpdated: Date.now()
      });
      
      console.log(`✅ Updated alert thresholds for ${type}:`, thresholds);
      this.emit('thresholds_updated', { type, thresholds });
      return true;
    } catch (error) {
      console.error(`❌ Failed to set thresholds for ${type}:`, error);
      return false;
    }
  }

  /**
   * Acknowledge alert
   */
  acknowledgeAlert(alertId: string): boolean {
    const alert = this.alertHistory.find(a => a.id === alertId);
    if (alert) {
      alert.acknowledged = true;
      alert.acknowledgedAt = Date.now();
      this.emit('alert_acknowledged', alert);
      return true;
    }
    return false;
  }

  /**
   * Get alert history with filtering
   */
  getAlertHistory(filters?: any): any[] {
    let alerts = [...this.alertHistory];
    
    if (filters) {
      if (filters.level) {
        alerts = alerts.filter(a => a.level === filters.level);
      }
      if (filters.type) {
        alerts = alerts.filter(a => a.type === filters.type);
      }
      if (filters.acknowledged !== undefined) {
        alerts = alerts.filter(a => a.acknowledged === filters.acknowledged);
      }
      if (filters.since) {
        alerts = alerts.filter(a => a.timestamp >= filters.since);
      }
    }
    
    return alerts.sort((a, b) => b.timestamp - a.timestamp);
  }
}

export const realTimeAnalytics = new RealTimeAnalyticsEngine();