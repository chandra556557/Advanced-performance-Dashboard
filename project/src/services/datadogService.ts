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

export interface WebSocketMessage {
  type: 'connection' | 'metric' | 'heartbeat';
  message?: string;
  metric?: RealTimeMetric;
  metrics?: RealTimeMetrics;
  lastUpdate?: Date;
  timestamp: string;
}

class DatadogService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private isConnected = false;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      const wsUrl = `ws://localhost:3002`;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('🔗 Connected to Datadog WebSocket');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        this.emit('connected', { timestamp: new Date() });
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = () => {
        console.log('🔌 Disconnected from Datadog WebSocket');
        this.isConnected = false;
        this.emit('disconnected', { timestamp: new Date() });
        this.attemptReconnect();
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.isConnected = false;
      };
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      this.attemptReconnect();
    }
  }

  private handleMessage(message: WebSocketMessage) {
    switch (message.type) {
      case 'connection':
        console.log('📡 WebSocket connection confirmed:', message.message);
        break;
      case 'metric':
        if (message.metric) {
          this.emit('metric', message.metric);
        }
        break;
      case 'heartbeat':
        if (message.metrics) {
          this.emit('heartbeat', {
            metrics: message.metrics,
            lastUpdate: message.lastUpdate,
            timestamp: message.timestamp
          });
        }
        break;
      default:
        console.log('Unknown message type:', message.type);
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.error('❌ Max reconnection attempts reached');
      this.emit('reconnect_failed', { timestamp: new Date() });
    }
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
    return this.isConnected;
  }

  public disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
  }

  // Get current real-time metrics from REST API
  public async getRealTimeMetrics(): Promise<RealTimeMetrics | null> {
    try {
      const response = await fetch('http://localhost:3003/api/realtime-metrics');
      if (response.ok) {
        const data = await response.json();
        return data.data.metrics;
      }
    } catch (error) {
      console.error('Error fetching real-time metrics:', error);
    }
    return null;
  }

  // Send custom metric to Datadog (for testing)
  public async sendCustomMetric(name: string, value: number, type: string = 'gauge') {
    try {
      const response = await fetch('http://localhost:3003/api/send-metric', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          value,
          type,
          timestamp: new Date().toISOString()
        })
      });
      
      if (response.ok) {
        console.log(`📊 Sent custom metric: ${name} = ${value}`);
      }
    } catch (error) {
      console.error('Error sending custom metric:', error);
    }
  }
}

// Export singleton instance
export const datadogService = new DatadogService();

// JMeter StatsD Backend Listener Configuration Helper
export const jmeterStatsDConfig = {
  // JMeter Backend Listener Configuration
  backendListener: {
    class: 'org.apache.jmeter.visualizers.backend.influxdb.InfluxdbBackendListenerClient',
    arguments: [
      { name: 'influxdbMetricsSender', value: 'org.apache.jmeter.visualizers.backend.influxdb.HttpMetricsSender' },
      { name: 'influxdbUrl', value: 'http://localhost:3003/api/metrics' },
      { name: 'application', value: 'jmeter-test' },
      { name: 'measurement', value: 'jmeter' },
      { name: 'summaryOnly', value: 'false' },
      { name: 'samplersRegex', value: '.*' },
      { name: 'percentiles', value: '90;95;99' },
      { name: 'testTitle', value: 'JMeter Test' },
      { name: 'eventTags', value: 'test=jmeter' }
    ]
  },
  
  // StatsD Backend Listener Configuration
  statsDListener: {
    class: 'org.apache.jmeter.visualizers.backend.influxdb.StatsdBackendListenerClient',
    arguments: [
      { name: 'statsdHost', value: 'localhost' },
      { name: 'statsdPort', value: '8126' },
      { name: 'prefix', value: 'jmeter' },
      { name: 'sendInterval', value: '1' }
    ]
  }
};

// JMeter Test Plan Configuration Example
export const jmeterTestPlanConfig = `
<?xml version="1.0" encoding="UTF-8"?>
<jmeterTestPlan version="1.2" properties="5.0" jmeter="5.6.3">
  <hashTree>
    <TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Test Plan" enabled="true">
      <stringProp name="TestPlan.comments"></stringProp>
      <boolProp name="TestPlan.functional_mode">false</boolProp>
      <boolProp name="TestPlan.tearDown_on_shutdown">true</boolProp>
      <boolProp name="TestPlan.serialize_threadgroups">false</boolProp>
      <elementProp name="TestPlan.arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
        <collectionProp name="Arguments.arguments"/>
      </elementProp>
      <stringProp name="TestPlan.user_define_classpath"></stringProp>
    </TestPlan>
    <hashTree>
      <!-- Backend Listener for StatsD -->
      <BackendListener guiclass="BackendListenerGui" testclass="BackendListener" testname="StatsD Backend Listener" enabled="true">
        <elementProp name="BackendListener.arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="Arguments" enabled="true">
          <collectionProp name="Arguments.arguments">
            <elementProp name="statsdHost" elementType="Argument">
              <stringProp name="Argument.name">statsdHost</stringProp>
              <stringProp name="Argument.value">localhost</stringProp>
              <stringProp name="Argument.metadata">=</stringProp>
            </elementProp>
            <elementProp name="statsdPort" elementType="Argument">
              <stringProp name="Argument.name">statsdPort</stringProp>
              <stringProp name="Argument.value">8126</stringProp>
              <stringProp name="Argument.metadata">=</stringProp>
            </elementProp>
            <elementProp name="prefix" elementType="Argument">
              <stringProp name="Argument.name">prefix</stringProp>
              <stringProp name="Argument.value">jmeter</stringProp>
              <stringProp name="Argument.metadata">=</stringProp>
            </elementProp>
          </collectionProp>
        </elementProp>
        <stringProp name="classname">org.apache.jmeter.visualizers.backend.influxdb.StatsdBackendListenerClient</stringProp>
      </BackendListener>
      <hashTree/>
    </hashTree>
  </hashTree>
</jmeterTestPlan>
`;

export default datadogService;