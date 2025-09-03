import { AppDynamicsConfig, AppDMetric } from './appDynamicsService';

export interface AppDRealTimeMetric {
  name: string;
  value: number;
  timestamp: Date;
  type: string;
  metricPath: string;
  applicationId: string;
  tierName?: string;
  nodeName?: string;
}

export interface AppDRealTimeMetrics {
  responseTime: AppDRealTimeMetric[];
  throughput: AppDRealTimeMetric[];
  errorRate: AppDRealTimeMetric[];
  cpuUsage: AppDRealTimeMetric[];
  memoryUsage: AppDRealTimeMetric[];
  jvmMetrics: AppDRealTimeMetric[];
  lastUpdate: Date;
}

export interface AppDRealTimeEvent {
  id: string;
  eventType: string;
  severity: 'WARN' | 'CRITICAL' | 'INFO';
  summary: string;
  timestamp: Date;
  affectedEntity: string;
  deepLinkUrl: string;
}

class AppDynamicsRealTimeService {
  private config: AppDynamicsConfig;
  private metrics: AppDRealTimeMetrics = {
    responseTime: [],
    throughput: [],
    errorRate: [],
    cpuUsage: [],
    memoryUsage: [],
    jvmMetrics: [],
    lastUpdate: new Date()
  };
  
  private isStreaming = false;
  private streamingInterval: NodeJS.Timeout | null = null;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private wsConnection: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 5000; // 5 seconds

  constructor(config: AppDynamicsConfig) {
    this.config = config;
  }

  // Start real-time streaming from AppDynamics
  public async startRealTimeStreaming(): Promise<void> {
    if (this.isStreaming) return;
    
    this.isStreaming = true;
    
    // Try WebSocket first, fallback to polling
    if (await this.initializeWebSocket()) {
      console.log('AppDynamics real-time streaming via WebSocket started');
    } else {
      console.log('AppDynamics real-time streaming via polling started');
      this.startPolling();
    }
  }

  // Stop real-time streaming
  public stopRealTimeStreaming(): void {
    this.isStreaming = false;
    
    if (this.streamingInterval) {
      clearInterval(this.streamingInterval);
      this.streamingInterval = null;
    }
    
    if (this.wsConnection) {
      this.wsConnection.close();
      this.wsConnection = null;
    }
  }

  // Initialize WebSocket connection to AppDynamics
  private async initializeWebSocket(): Promise<boolean> {
    try {
      // AppDynamics doesn't provide WebSocket APIs directly, so we'll simulate
      // real-time streaming by creating a WebSocket connection to our backend
      const wsUrl = `ws://localhost:3002/appdynamics-realtime?applicationId=${this.config.applicationId}`;
      
      this.wsConnection = new WebSocket(wsUrl);
      
      this.wsConnection.onopen = () => {
        console.log('AppDynamics real-time WebSocket connected');
        this.reconnectAttempts = 0;
        this.emit('connected', { timestamp: new Date() });
      };
      
      this.wsConnection.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleRealTimeData(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
      
      this.wsConnection.onclose = () => {
        console.log('AppDynamics real-time WebSocket disconnected');
        this.emit('disconnected', { timestamp: new Date() });
        this.handleReconnection();
      };
      
      this.wsConnection.onerror = (error) => {
        console.error('AppDynamics WebSocket error:', error);
        this.emit('error', error);
      };
      
      return true;
    } catch (error) {
      console.error('Failed to initialize WebSocket:', error);
      return false;
    }
  }

  // Handle reconnection logic
  private handleReconnection(): void {
    if (!this.isStreaming || this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnection attempts reached, falling back to polling');
      this.startPolling();
      return;
    }
    
    this.reconnectAttempts++;
    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
    
    setTimeout(() => {
      if (this.isStreaming) {
        this.initializeWebSocket();
      }
    }, this.reconnectDelay * this.reconnectAttempts);
  }

  // Start polling as fallback
  private startPolling(): void {
    this.streamingInterval = setInterval(async () => {
      await this.fetchRealTimeMetrics();
    }, 10000); // Poll every 10 seconds
  }

  // Fetch real-time metrics from AppDynamics
  private async fetchRealTimeMetrics(): Promise<void> {
    try {
      const response = await fetch('/api/appdynamics/realtime-metrics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          config: this.config,
          durationInMins: 5 // Get last 5 minutes of data
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          this.handleRealTimeData(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
      this.emit('error', error);
    }
  }

  // Handle incoming real-time data
  private handleRealTimeData(data: any): void {
    const now = new Date();
    
    // Process response time metrics
    if (data.responseTimes) {
      const responseTimeMetric: AppDRealTimeMetric = {
        name: 'response_time',
        value: this.extractLatestValue(data.responseTimes),
        timestamp: now,
        type: 'gauge',
        metricPath: 'Overall Application Performance|Average Response Time (ms)',
        applicationId: this.config.applicationId
      };
      
      this.metrics.responseTime.push(responseTimeMetric);
      if (this.metrics.responseTime.length > 100) {
        this.metrics.responseTime.shift();
      }
      
      this.emit('metric', responseTimeMetric);
    }

    // Process throughput metrics
    if (data.throughput) {
      const throughputMetric: AppDRealTimeMetric = {
        name: 'throughput',
        value: this.extractLatestValue(data.throughput),
        timestamp: now,
        type: 'gauge',
        metricPath: 'Overall Application Performance|Calls per Minute',
        applicationId: this.config.applicationId
      };
      
      this.metrics.throughput.push(throughputMetric);
      if (this.metrics.throughput.length > 100) {
        this.metrics.throughput.shift();
      }
      
      this.emit('metric', throughputMetric);
    }

    // Process error rate metrics
    if (data.errorRates) {
      const errorRateMetric: AppDRealTimeMetric = {
        name: 'error_rate',
        value: this.extractLatestValue(data.errorRates),
        timestamp: now,
        type: 'gauge',
        metricPath: 'Overall Application Performance|Errors per Minute',
        applicationId: this.config.applicationId
      };
      
      this.metrics.errorRate.push(errorRateMetric);
      if (this.metrics.errorRate.length > 100) {
        this.metrics.errorRate.shift();
      }
      
      this.emit('metric', errorRateMetric);
    }

    // Process CPU usage metrics
    if (data.cpuUsage) {
      const cpuMetric: AppDRealTimeMetric = {
        name: 'cpu_usage',
        value: this.extractLatestValue(data.cpuUsage),
        timestamp: now,
        type: 'gauge',
        metricPath: 'Application Infrastructure Performance|*|*|Hardware Resources|CPU|%Busy',
        applicationId: this.config.applicationId
      };
      
      this.metrics.cpuUsage.push(cpuMetric);
      if (this.metrics.cpuUsage.length > 100) {
        this.metrics.cpuUsage.shift();
      }
      
      this.emit('metric', cpuMetric);
    }

    // Process memory usage metrics
    if (data.memoryUsage) {
      const memoryMetric: AppDRealTimeMetric = {
        name: 'memory_usage',
        value: this.extractLatestValue(data.memoryUsage),
        timestamp: now,
        type: 'gauge',
        metricPath: 'Application Infrastructure Performance|*|*|Hardware Resources|Memory|Used %',
        applicationId: this.config.applicationId
      };
      
      this.metrics.memoryUsage.push(memoryMetric);
      if (this.metrics.memoryUsage.length > 100) {
        this.metrics.memoryUsage.shift();
      }
      
      this.emit('metric', memoryMetric);
    }

    // Process JVM metrics
    if (data.jvmMetrics) {
      const jvmMetric: AppDRealTimeMetric = {
        name: 'jvm_heap_used',
        value: this.extractLatestValue(data.jvmMetrics),
        timestamp: now,
        type: 'gauge',
        metricPath: 'Application Infrastructure Performance|*|*|JVM|Memory|Heap Used %',
        applicationId: this.config.applicationId
      };
      
      this.metrics.jvmMetrics.push(jvmMetric);
      if (this.metrics.jvmMetrics.length > 100) {
        this.metrics.jvmMetrics.shift();
      }
      
      this.emit('metric', jvmMetric);
    }

    // Process real-time events
    if (data.events && Array.isArray(data.events)) {
      data.events.forEach((event: any) => {
        const realTimeEvent: AppDRealTimeEvent = {
          id: event.id?.toString() || Date.now().toString(),
          eventType: event.eventType || 'UNKNOWN',
          severity: event.severity || 'INFO',
          summary: event.summary || 'No summary available',
          timestamp: new Date(event.timestamp || Date.now()),
          affectedEntity: event.affectedEntity || 'Unknown',
          deepLinkUrl: event.deepLinkUrl || '#'
        };
        
        this.emit('event', realTimeEvent);
      });
    }

    this.metrics.lastUpdate = now;
    this.emit('metrics', this.metrics);
  }

  // Extract the latest value from AppDynamics metric data
  private extractLatestValue(metrics: any[]): number {
    if (!metrics || metrics.length === 0) return 0;
    
    const latestMetric = metrics[0];
    if (!latestMetric.metricValues || latestMetric.metricValues.length === 0) return 0;
    
    return latestMetric.metricValues[0].value || 0;
  }

  // Get current metrics
  public getCurrentMetrics(): AppDRealTimeMetrics {
    return { ...this.metrics };
  }

  // Event handling
  public on(event: string, callback: (data: any) => void): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  public off(event: string, callback: (data: any) => void): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
    }
  }

  private emit(event: string, data: any): void {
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

  // Get connection status
  public getConnectionStatus(): boolean {
    return this.isStreaming && (this.wsConnection?.readyState === WebSocket.OPEN || this.streamingInterval !== null);
  }

  // Send custom metric to AppDynamics
  public async sendCustomMetric(name: string, value: number, type: string = 'gauge'): Promise<void> {
    try {
      const response = await fetch('/api/appdynamics/custom-metric', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          config: this.config,
          metric: {
            name,
            value,
            type,
            timestamp: Date.now()
          }
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          console.log(`Custom metric ${name} sent successfully`);
        }
      }
    } catch (error) {
      console.error('Error sending custom metric:', error);
    }
  }
}

export default AppDynamicsRealTimeService;
