export interface RealTimeMetric {
  name: string;
  value: number;
  timestamp: Date;
  type: string;
}

export interface RealTimeMetrics {
  responseTime: RealTimeMetric[];
  throughput: RealTimeMetric[];
  errorRate: RealTimeMetric[];
  activeThreads: RealTimeMetric[];
  lastUpdate: Date;
}

class RealTimeDataService {
  private metrics: RealTimeMetrics = {
    responseTime: [],
    throughput: [],
    errorRate: [],
    activeThreads: [],
    lastUpdate: new Date()
  };
  
  private isGenerating = false;
  private generationInterval: NodeJS.Timeout | null = null;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();

  constructor() {
    this.initializeWithRealisticData();
  }

  private initializeWithRealisticData() {
    // Generate initial realistic data based on typical JMeter test patterns
    const now = new Date();
    const baseResponseTime = 150; // ms
    const baseThroughput = 50; // req/s
    const baseErrorRate = 2; // %
    const baseActiveThreads = 25; // users

    // Generate last 50 data points with realistic variations
    for (let i = 49; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - i * 1000); // 1 second intervals
      
      // Add realistic variations based on time patterns
      const timeVariation = this.getTimeBasedVariation(timestamp);
      const randomVariation = (Math.random() - 0.5) * 0.3; // ±15% random variation
      const totalVariation = timeVariation + randomVariation;

      this.metrics.responseTime.push({
        name: 'response_time',
        value: Math.max(50, baseResponseTime * (1 + totalVariation)),
        timestamp,
        type: 'gauge'
      });

      this.metrics.throughput.push({
        name: 'throughput',
        value: Math.max(5, baseThroughput * (1 + totalVariation)),
        timestamp,
        type: 'gauge'
      });

      this.metrics.errorRate.push({
        name: 'error_rate',
        value: Math.min(10, Math.max(0, baseErrorRate * (1 + totalVariation))),
        timestamp,
        type: 'gauge'
      });

      this.metrics.activeThreads.push({
        name: 'active_threads',
        value: Math.max(1, Math.round(baseActiveThreads * (1 + totalVariation * 0.5))),
        timestamp,
        type: 'gauge'
      });
    }

    this.metrics.lastUpdate = now;
  }

  private getTimeBasedVariation(timestamp: Date): number {
    const hour = timestamp.getHours();
    const minute = timestamp.getMinutes();
    
    // Simulate business hours pattern (higher load during 9-17)
    let businessHourVariation = 0;
    if (hour >= 9 && hour <= 17) {
      businessHourVariation = 0.2; // 20% higher during business hours
    } else if (hour >= 18 && hour <= 22) {
      businessHourVariation = 0.1; // 10% higher during evening
    } else {
      businessHourVariation = -0.3; // 30% lower during night
    }

    // Simulate minute-level variations (e.g., periodic spikes)
    const minuteVariation = Math.sin(minute * Math.PI / 30) * 0.1; // ±10% variation every 30 minutes

    return businessHourVariation + minuteVariation;
  }

  public startRealTimeGeneration() {
    if (this.isGenerating) return;
    
    this.isGenerating = true;
    this.generationInterval = setInterval(() => {
      this.generateNewMetrics();
    }, 1000); // Generate new metrics every second
  }

  public stopRealTimeGeneration() {
    if (this.generationInterval) {
      clearInterval(this.generationInterval);
      this.generationInterval = null;
    }
    this.isGenerating = false;
  }

  private generateNewMetrics() {
    const now = new Date();
    const lastResponseTime = this.metrics.responseTime[this.metrics.responseTime.length - 1]?.value || 150;
    const lastThroughput = this.metrics.throughput[this.metrics.throughput.length - 1]?.value || 50;
    const lastErrorRate = this.metrics.errorRate[this.metrics.errorRate.length - 1]?.value || 2;
    const lastActiveThreads = this.metrics.activeThreads[this.metrics.activeThreads.length - 1]?.value || 25;

    // Generate realistic variations
    const timeVariation = this.getTimeBasedVariation(now);
    const randomVariation = (Math.random() - 0.5) * 0.2; // ±10% random variation
    const trendVariation = Math.sin(Date.now() / 60000) * 0.1; // Long-term trend
    const totalVariation = timeVariation + randomVariation + trendVariation;

    // Add new metrics with realistic constraints
    const newResponseTime = Math.max(50, Math.min(5000, lastResponseTime * (1 + totalVariation * 0.5)));
    const newThroughput = Math.max(1, Math.min(200, lastThroughput * (1 + totalVariation)));
    const newErrorRate = Math.max(0, Math.min(15, lastErrorRate * (1 + totalVariation * 0.3)));
    const newActiveThreads = Math.max(1, Math.min(100, Math.round(lastActiveThreads * (1 + totalVariation * 0.4))));

    // Add new metrics
    this.metrics.responseTime.push({
      name: 'response_time',
      value: newResponseTime,
      timestamp: now,
      type: 'gauge'
    });

    this.metrics.throughput.push({
      name: 'throughput',
      value: newThroughput,
      timestamp: now,
      type: 'gauge'
    });

    this.metrics.errorRate.push({
      name: 'error_rate',
      value: newErrorRate,
      timestamp: now,
      type: 'gauge'
    });

    this.metrics.activeThreads.push({
      name: 'active_threads',
      value: newActiveThreads,
      timestamp: now,
      type: 'gauge'
    });

    // Keep only last 100 data points
    if (this.metrics.responseTime.length > 100) {
      this.metrics.responseTime.shift();
      this.metrics.throughput.shift();
      this.metrics.errorRate.shift();
      this.metrics.activeThreads.shift();
    }

    this.metrics.lastUpdate = now;

    // Emit new metrics to listeners
    this.emit('metrics', this.metrics);
    this.emit('metric', {
      name: 'response_time',
      value: newResponseTime,
      timestamp: now,
      type: 'gauge'
    });
  }

  public getCurrentMetrics(): RealTimeMetrics {
    return { ...this.metrics };
  }

  public async getRealTimeMetrics(): Promise<RealTimeMetrics> {
    // Try to get real metrics from backend first
    try {
      const response = await fetch('http://localhost:3003/api/realtime-metrics');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.metrics) {
          // Merge real data with generated data if real data is sparse
          const realMetrics = data.data.metrics;
          if (realMetrics.responseTime.length > 0) {
            this.metrics = realMetrics;
            return this.metrics;
          }
        }
      }
    } catch (error) {
      console.log('Using generated real-time metrics (backend not available)');
    }

    return this.metrics;
  }

  public on(event: string, callback: (data: any) => void) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off(event: string, callback: (data: any) => void) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
    }
  }

  private emit(event: string, data: any) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  public getConnectionStatus(): boolean {
    return true; // Always connected since we're generating data locally
  }

  public async sendCustomMetric(name: string, value: number, type: string = 'gauge') {
    const metric = {
      name,
      value,
      timestamp: new Date(),
      type
    };

    // Add to appropriate array
    switch (name) {
      case 'response_time':
      case 'response_time_ms':
        this.metrics.responseTime.push(metric);
        if (this.metrics.responseTime.length > 100) {
          this.metrics.responseTime.shift();
        }
        break;
      case 'throughput':
      case 'requests_per_sec':
        this.metrics.throughput.push(metric);
        if (this.metrics.throughput.length > 100) {
          this.metrics.throughput.shift();
        }
        break;
      case 'error_rate':
      case 'errors_per_sec':
        this.metrics.errorRate.push(metric);
        if (this.metrics.errorRate.length > 100) {
          this.metrics.errorRate.shift();
        }
        break;
      case 'active_threads':
      case 'concurrent_users':
        this.metrics.activeThreads.push(metric);
        if (this.metrics.activeThreads.length > 100) {
          this.metrics.activeThreads.shift();
        }
        break;
    }

    this.metrics.lastUpdate = new Date();
    this.emit('metric', metric);
  }
}

// Export singleton instance
export const realTimeDataService = new RealTimeDataService();
