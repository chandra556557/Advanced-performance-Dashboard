import { EventEmitter } from 'events';

export interface DatadogConfig {
  apiKey: string;
  appKey: string;
  site?: string; // e.g., 'datadoghq.com', 'datadoghq.eu', 'us3.datadoghq.com'
  tags?: string[];
  service?: string;
  environment?: string;
}

export interface DatadogMetric {
  metric: string;
  points: Array<[number, number]>; // [timestamp, value]
  tags?: string[];
  host?: string;
  type?: 'gauge' | 'count' | 'rate' | 'histogram' | 'distribution';
  interval?: number;
  unit?: string;
}

export interface DatadogEvent {
  title: string;
  text: string;
  date_happened?: number;
  priority?: 'normal' | 'low';
  host?: string;
  tags?: string[];
  alert_type?: 'error' | 'warning' | 'info' | 'success';
  aggregation_key?: string;
  source_type_name?: string;
}

export interface DatadogLog {
  message: string;
  level?: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
  timestamp?: number;
  hostname?: string;
  service?: string;
  source?: string;
  tags?: string[];
  attributes?: Record<string, any>;
}

export class DatadogIntegration extends EventEmitter {
  private config: DatadogConfig;
  private baseUrl: string;
  private isConnected: boolean = false;
  private metricsBuffer: DatadogMetric[] = [];
  private eventsBuffer: DatadogEvent[] = [];
  private logsBuffer: DatadogLog[] = [];
  private flushInterval: NodeJS.Timeout | null = null;
  private connectionRetries: number = 0;
  private maxRetries: number = 5;

  constructor(config: DatadogConfig) {
    super();
    this.config = {
      site: 'datadoghq.com',
      tags: [],
      service: 'jmeter-dashboard',
      environment: 'production',
      ...config
    };
    this.baseUrl = `https://api.${this.config.site}`;
    this.initializeConnection();
  }

  /**
   * Initialize connection to Datadog
   */
  private async initializeConnection(): Promise<void> {
    try {
      console.log('🔗 Initializing Datadog connection...');
      
      // Validate API connection
      const isValid = await this.validateConnection();
      
      if (isValid) {
        this.isConnected = true;
        this.connectionRetries = 0;
        this.startPeriodicFlush();
        this.emit('connected');
        console.log('✅ Datadog connection established successfully');
      } else {
        throw new Error('Invalid API credentials or connection failed');
      }
    } catch (error) {
      console.error('❌ Failed to connect to Datadog:', error);
      this.handleConnectionError(error);
    }
  }

  /**
   * Validate Datadog API connection
   */
  private async validateConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/v1/validate`, {
        method: 'GET',
        headers: {
          'DD-API-KEY': this.config.apiKey,
          'DD-APPLICATION-KEY': this.config.appKey,
          'Content-Type': 'application/json'
        }
      });

      return response.ok;
    } catch (error) {
      console.error('Connection validation failed:', error);
      return false;
    }
  }

  /**
   * Handle connection errors with retry logic
   */
  private handleConnectionError(error: any): void {
    this.isConnected = false;
    this.emit('error', error);

    if (this.connectionRetries < this.maxRetries) {
      this.connectionRetries++;
      const retryDelay = Math.pow(2, this.connectionRetries) * 1000; // Exponential backoff
      
      console.log(`🔄 Retrying Datadog connection in ${retryDelay}ms (attempt ${this.connectionRetries}/${this.maxRetries})`);
      
      setTimeout(() => {
        this.initializeConnection();
      }, retryDelay);
    } else {
      console.error('❌ Max connection retries exceeded. Datadog integration disabled.');
      this.emit('disconnected');
    }
  }

  /**
   * Start periodic flush of buffered data
   */
  private startPeriodicFlush(): void {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }

    this.flushInterval = setInterval(() => {
      this.flushBuffers();
    }, 10000); // Flush every 10 seconds
  }

  /**
   * Send JMeter performance metrics to Datadog
   */
  async sendPerformanceMetrics(data: {
    responseTime: number;
    throughput: number;
    errorRate: number;
    activeUsers: number;
    timestamp?: number;
    testName?: string;
    endpoint?: string;
  }): Promise<void> {
    const timestamp = data.timestamp || Date.now();
    const tags = [
      ...this.config.tags || [],
      `service:${this.config.service}`,
      `environment:${this.config.environment}`,
      ...(data.testName ? [`test:${data.testName}`] : []),
      ...(data.endpoint ? [`endpoint:${data.endpoint}`] : [])
    ];

    const metrics: DatadogMetric[] = [
      {
        metric: 'jmeter.response_time',
        points: [[Math.floor(timestamp / 1000), data.responseTime]],
        tags,
        type: 'gauge',
        unit: 'millisecond'
      },
      {
        metric: 'jmeter.throughput',
        points: [[Math.floor(timestamp / 1000), data.throughput]],
        tags,
        type: 'gauge',
        unit: 'request_per_second'
      },
      {
        metric: 'jmeter.error_rate',
        points: [[Math.floor(timestamp / 1000), data.errorRate]],
        tags,
        type: 'gauge',
        unit: 'percent'
      },
      {
        metric: 'jmeter.active_users',
        points: [[Math.floor(timestamp / 1000), data.activeUsers]],
        tags,
        type: 'gauge',
        unit: 'user'
      }
    ];

    this.bufferMetrics(metrics);
  }

  /**
   * Send anomaly detection events to Datadog
   */
  async sendAnomalyEvent(anomaly: {
    type: string;
    severity: 'low' | 'medium' | 'high' | 'critical';
    description: string;
    value: number;
    threshold: number;
    timestamp?: number;
    testName?: string;
    endpoint?: string;
  }): Promise<void> {
    const event: DatadogEvent = {
      title: `JMeter Anomaly Detected: ${anomaly.type}`,
      text: `${anomaly.description}\n\nValue: ${anomaly.value}\nThreshold: ${anomaly.threshold}`,
      date_happened: Math.floor((anomaly.timestamp || Date.now()) / 1000),
      priority: anomaly.severity === 'critical' || anomaly.severity === 'high' ? 'normal' : 'low',
      alert_type: anomaly.severity === 'critical' ? 'error' : 
                  anomaly.severity === 'high' ? 'warning' : 'info',
      tags: [
        ...this.config.tags || [],
        `service:${this.config.service}`,
        `environment:${this.config.environment}`,
        `anomaly_type:${anomaly.type}`,
        `severity:${anomaly.severity}`,
        ...(anomaly.testName ? [`test:${anomaly.testName}`] : []),
        ...(anomaly.endpoint ? [`endpoint:${anomaly.endpoint}`] : [])
      ],
      source_type_name: 'jmeter'
    };

    this.bufferEvent(event);
  }

  /**
   * Send performance test logs to Datadog
   */
  async sendTestLogs(log: {
    message: string;
    level: 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';
    testName?: string;
    endpoint?: string;
    duration?: number;
    status?: string;
    timestamp?: number;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const logEntry: DatadogLog = {
      message: log.message,
      level: log.level,
      timestamp: log.timestamp || Date.now(),
      service: this.config.service,
      source: 'jmeter',
      tags: [
        ...this.config.tags || [],
        `environment:${this.config.environment}`,
        ...(log.testName ? [`test:${log.testName}`] : []),
        ...(log.endpoint ? [`endpoint:${log.endpoint}`] : []),
        ...(log.status ? [`status:${log.status}`] : [])
      ],
      attributes: {
        ...log.metadata,
        ...(log.duration ? { duration: log.duration } : {})
      }
    };

    this.bufferLog(logEntry);
  }

  /**
   * Send custom metrics to Datadog
   */
  async sendCustomMetric(
    metricName: string, 
    value: number, 
    tags: string[] = [], 
    type: 'gauge' | 'count' | 'rate' = 'gauge'
  ): Promise<void> {
    const metric: DatadogMetric = {
      metric: `jmeter.${metricName}`,
      points: [[Math.floor(Date.now() / 1000), value]],
      tags: [
        ...this.config.tags || [],
        `service:${this.config.service}`,
        `environment:${this.config.environment}`,
        ...tags
      ],
      type
    };

    this.bufferMetrics([metric]);
  }

  /**
   * Create Datadog dashboard for JMeter metrics
   */
  async createJMeterDashboard(): Promise<string | null> {
    try {
      const dashboardConfig = {
        title: 'JMeter Performance Dashboard',
        description: 'Real-time JMeter performance monitoring',
        widgets: [
          {
            definition: {
              type: 'timeseries',
              requests: [
                {
                  q: `avg:jmeter.response_time{service:${this.config.service}}`,
                  display_type: 'line',
                  style: { palette: 'dog_classic', line_type: 'solid', line_width: 'normal' }
                }
              ],
              title: 'Response Time',
              yaxis: { label: '', scale: 'linear', min: 'auto', max: 'auto' }
            },
            layout: { x: 0, y: 0, width: 4, height: 3 }
          },
          {
            definition: {
              type: 'timeseries',
              requests: [
                {
                  q: `avg:jmeter.throughput{service:${this.config.service}}`,
                  display_type: 'line',
                  style: { palette: 'dog_classic', line_type: 'solid', line_width: 'normal' }
                }
              ],
              title: 'Throughput',
              yaxis: { label: '', scale: 'linear', min: 'auto', max: 'auto' }
            },
            layout: { x: 4, y: 0, width: 4, height: 3 }
          },
          {
            definition: {
              type: 'timeseries',
              requests: [
                {
                  q: `avg:jmeter.error_rate{service:${this.config.service}}`,
                  display_type: 'line',
                  style: { palette: 'warm', line_type: 'solid', line_width: 'normal' }
                }
              ],
              title: 'Error Rate',
              yaxis: { label: '', scale: 'linear', min: 'auto', max: 'auto' }
            },
            layout: { x: 8, y: 0, width: 4, height: 3 }
          },
          {
            definition: {
              type: 'query_value',
              requests: [
                {
                  q: `avg:jmeter.active_users{service:${this.config.service}}`,
                  aggregator: 'last'
                }
              ],
              title: 'Active Users',
              precision: 0
            },
            layout: { x: 0, y: 3, width: 3, height: 2 }
          }
        ],
        layout_type: 'ordered',
        is_read_only: false,
        notify_list: [],
        template_variables: []
      };

      const response = await fetch(`${this.baseUrl}/api/v1/dashboard`, {
        method: 'POST',
        headers: {
          'DD-API-KEY': this.config.apiKey,
          'DD-APPLICATION-KEY': this.config.appKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dashboardConfig)
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Datadog dashboard created successfully:', result.url);
        return result.url;
      } else {
        throw new Error(`Failed to create dashboard: ${response.statusText}`);
      }
    } catch (error) {
      console.error('❌ Failed to create Datadog dashboard:', error);
      return null;
    }
  }

  /**
   * Set up Datadog monitors for JMeter metrics
   */
  async createPerformanceMonitors(): Promise<void> {
    const monitors = [
      {
        name: 'JMeter High Response Time',
        type: 'metric alert',
        query: `avg(last_5m):avg:jmeter.response_time{service:${this.config.service}} > 2000`,
        message: 'JMeter response time is above 2000ms @slack-alerts',
        tags: [`service:${this.config.service}`, 'team:performance'],
        options: {
          thresholds: { critical: 2000, warning: 1500 },
          notify_audit: false,
          require_full_window: false,
          notify_no_data: false,
          renotify_interval: 0,
          evaluation_delay: 60,
          escalation_message: 'Response time is critically high!'
        }
      },
      {
        name: 'JMeter High Error Rate',
        type: 'metric alert',
        query: `avg(last_5m):avg:jmeter.error_rate{service:${this.config.service}} > 5`,
        message: 'JMeter error rate is above 5% @slack-alerts',
        tags: [`service:${this.config.service}`, 'team:performance'],
        options: {
          thresholds: { critical: 5, warning: 2 },
          notify_audit: false,
          require_full_window: false,
          notify_no_data: false,
          renotify_interval: 0,
          evaluation_delay: 60
        }
      },
      {
        name: 'JMeter Low Throughput',
        type: 'metric alert',
        query: `avg(last_5m):avg:jmeter.throughput{service:${this.config.service}} < 10`,
        message: 'JMeter throughput is below 10 req/s @slack-alerts',
        tags: [`service:${this.config.service}`, 'team:performance'],
        options: {
          thresholds: { critical: 10, warning: 20 },
          notify_audit: false,
          require_full_window: false,
          notify_no_data: false,
          renotify_interval: 0,
          evaluation_delay: 60
        }
      }
    ];

    for (const monitor of monitors) {
      try {
        const response = await fetch(`${this.baseUrl}/api/v1/monitor`, {
          method: 'POST',
          headers: {
            'DD-API-KEY': this.config.apiKey,
            'DD-APPLICATION-KEY': this.config.appKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(monitor)
        });

        if (response.ok) {
          const result = await response.json();
          console.log(`✅ Monitor created: ${monitor.name} (ID: ${result.id})`);
        } else {
          console.error(`❌ Failed to create monitor: ${monitor.name}`);
        }
      } catch (error) {
        console.error(`❌ Error creating monitor ${monitor.name}:`, error);
      }
    }
  }

  /**
   * Buffer metrics for batch sending
   */
  private bufferMetrics(metrics: DatadogMetric[]): void {
    this.metricsBuffer.push(...metrics);
    
    // Prevent buffer overflow
    if (this.metricsBuffer.length > 1000) {
      this.metricsBuffer = this.metricsBuffer.slice(-1000);
    }
  }

  /**
   * Buffer events for batch sending
   */
  private bufferEvent(event: DatadogEvent): void {
    this.eventsBuffer.push(event);
    
    // Prevent buffer overflow
    if (this.eventsBuffer.length > 100) {
      this.eventsBuffer = this.eventsBuffer.slice(-100);
    }
  }

  /**
   * Buffer logs for batch sending
   */
  private bufferLog(log: DatadogLog): void {
    this.logsBuffer.push(log);
    
    // Prevent buffer overflow
    if (this.logsBuffer.length > 500) {
      this.logsBuffer = this.logsBuffer.slice(-500);
    }
  }

  /**
   * Flush all buffered data to Datadog
   */
  private async flushBuffers(): Promise<void> {
    if (!this.isConnected) return;

    try {
      // Flush metrics
      if (this.metricsBuffer.length > 0) {
        await this.flushMetrics();
      }

      // Flush events
      if (this.eventsBuffer.length > 0) {
        await this.flushEvents();
      }

      // Flush logs
      if (this.logsBuffer.length > 0) {
        await this.flushLogs();
      }
    } catch (error) {
      console.error('❌ Error flushing buffers to Datadog:', error);
      this.handleConnectionError(error);
    }
  }

  /**
   * Flush metrics buffer
   */
  private async flushMetrics(): Promise<void> {
    const metrics = [...this.metricsBuffer];
    this.metricsBuffer = [];

    const response = await fetch(`${this.baseUrl}/api/v1/series`, {
      method: 'POST',
      headers: {
        'DD-API-KEY': this.config.apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ series: metrics })
    });

    if (!response.ok) {
      throw new Error(`Failed to send metrics: ${response.statusText}`);
    }

    console.log(`📊 Sent ${metrics.length} metrics to Datadog`);
  }

  /**
   * Flush events buffer
   */
  private async flushEvents(): Promise<void> {
    const events = [...this.eventsBuffer];
    this.eventsBuffer = [];

    for (const event of events) {
      const response = await fetch(`${this.baseUrl}/api/v1/events`, {
        method: 'POST',
        headers: {
          'DD-API-KEY': this.config.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      });

      if (!response.ok) {
        console.error(`Failed to send event: ${event.title}`);
      }
    }

    console.log(`📅 Sent ${events.length} events to Datadog`);
  }

  /**
   * Flush logs buffer
   */
  private async flushLogs(): Promise<void> {
    const logs = [...this.logsBuffer];
    this.logsBuffer = [];

    const response = await fetch(`https://http-intake.logs.${this.config.site}/v1/input/${this.config.apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(logs)
    });

    if (!response.ok) {
      throw new Error(`Failed to send logs: ${response.statusText}`);
    }

    console.log(`📝 Sent ${logs.length} logs to Datadog`);
  }

  /**
   * Get connection status
   */
  isConnectedToDatadog(): boolean {
    return this.isConnected;
  }

  /**
   * Get buffer status
   */
  getBufferStatus(): {
    metrics: number;
    events: number;
    logs: number;
  } {
    return {
      metrics: this.metricsBuffer.length,
      events: this.eventsBuffer.length,
      logs: this.logsBuffer.length
    };
  }

  /**
   * Disconnect from Datadog
   */
  disconnect(): void {
    this.isConnected = false;
    
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
      this.flushInterval = null;
    }

    // Final flush
    this.flushBuffers();
    
    this.emit('disconnected');
    console.log('🔌 Disconnected from Datadog');
  }
}

export default DatadogIntegration;