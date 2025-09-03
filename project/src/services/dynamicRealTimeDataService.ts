import { EventEmitter } from 'events';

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
}

class OptimizedRealTimeDataService extends EventEmitter {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private isConnected = false;
  private metrics: RealTimeMetrics = {
    responseTime: [],
    throughput: [],
    errorRate: [],
    activeThreads: []
  };
  private maxMetricsPerType = 50;
  private pollingInterval: NodeJS.Timeout | null = null;
  private lastUpdate = new Date();

  constructor() {
    super();
    this.connect();
    this.startPolling();
  }

  private connect() {
    try {
      this.ws = new WebSocket('ws://localhost:3002/ws');

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.emit('connected');
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.isConnected = false;
        this.emit('disconnected');
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.isConnected = false;
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.attemptReconnect();
    }
  }

  private handleMessage(data: any) {
    if (data.type === 'metric' && data.metric) {
      this.updateMetrics(data.metric);
    } else if (data.type === 'heartbeat' && data.metrics) {
      this.updateMetricsBatch(data.metrics);
    }
  }

  private updateMetrics(metric: RealTimeMetric) {
    const metricArray = this.getMetricArray(metric.name);
    if (metricArray) {
      metricArray.push(metric);
      if (metricArray.length > this.maxMetricsPerType) {
        metricArray.shift();
      }
      this.lastUpdate = new Date();
      this.emit('metrics', this.metrics);
    }
  }

  private updateMetricsBatch(metricsData: any) {
    Object.keys(metricsData).forEach(key => {
      const metricArray = this.getMetricArray(key);
      if (metricArray && Array.isArray(metricsData[key])) {
        metricsData[key].forEach((metric: RealTimeMetric) => {
          metricArray.push(metric);
        });
        if (metricArray.length > this.maxMetricsPerType) {
          metricArray.splice(0, metricArray.length - this.maxMetricsPerType);
        }
      }
    });
    this.lastUpdate = new Date();
    this.emit('metrics', this.metrics);
  }

  private getMetricArray(name: string): RealTimeMetric[] | null {
    switch (name) {
      case 'response_time':
      case 'response_time_ms':
        return this.metrics.responseTime;
      case 'throughput':
      case 'requests_per_sec':
        return this.metrics.throughput;
      case 'error_rate':
      case 'errors_per_sec':
        return this.metrics.errorRate;
      case 'active_threads':
      case 'concurrent_users':
        return this.metrics.activeThreads;
      default:
        return null;
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      setTimeout(() => this.connect(), this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  private startPolling() {
    this.pollingInterval = setInterval(async () => {
      if (!this.isConnected) {
        try {
          await this.fetchMetricsFromBackend();
        } catch (error) {
          console.error('Failed to fetch metrics from backend:', error);
        }
      }
    }, 5000);
  }

  private async fetchMetricsFromBackend() {
    try {
      const response = await fetch('http://localhost:3003/api/realtime-metrics');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data.metrics) {
          this.updateMetricsBatch(data.data.metrics);
        }
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
    }
  }

  public getMetrics(): RealTimeMetrics {
    return this.metrics;
  }

  public isWebSocketConnected(): boolean {
    return this.isConnected;
  }

  public getLastUpdate(): Date {
    return this.lastUpdate;
  }

  public async sendCustomMetric(name: string, value: number) {
    try {
      const response = await fetch('http://localhost:3003/api/metrics/send-metric', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, value }),
      });
      return response.ok;
    } catch (error) {
      console.error('Error sending custom metric:', error);
      return false;
    }
  }

  public async sendJMeterMetrics(metrics: any) {
    try {
      const response = await fetch('http://localhost:3003/api/metrics/jmeter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(metrics),
      });
      return response.ok;
    } catch (error) {
      console.error('Error sending JMeter metrics:', error);
      return false;
    }
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    this.isConnected = false;
  }
}

export const dynamicRealTimeDataService = new OptimizedRealTimeDataService();
