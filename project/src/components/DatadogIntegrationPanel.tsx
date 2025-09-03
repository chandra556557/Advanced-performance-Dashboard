import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import EnhancedRealTimeAnalytics, { DatadogAlert, RealTimeMetrics } from '../utils/enhancedRealTimeAnalytics';
import { DatadogConfig } from '../utils/datadogIntegration';

interface DatadogIntegrationPanelProps {
  theme?: 'light' | 'dark';
  onConnectionChange?: (connected: boolean) => void;
}

interface ConnectionStatus {
  websocket: boolean;
  datadog: boolean;
  lastUpdate: number;
}

interface MetricsDisplay {
  responseTime: number;
  throughput: number;
  errorRate: number;
  activeUsers: number;
  cpuUsage?: number;
  memoryUsage?: number;
}

export const DatadogIntegrationPanel: React.FC<DatadogIntegrationPanelProps> = ({
  theme = 'light',
  onConnectionChange
}) => {
  const [isConfigured, setIsConfigured] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    websocket: false,
    datadog: false,
    lastUpdate: 0
  });
  const [config, setConfig] = useState<DatadogConfig>({
    apiKey: '',
    appKey: '',
    site: 'datadoghq.com',
    service: 'jmeter-dashboard',
    environment: 'production',
    tags: ['team:performance', 'tool:jmeter']
  });
  const [metrics, setMetrics] = useState<MetricsDisplay>({
    responseTime: 0,
    throughput: 0,
    errorRate: 0,
    activeUsers: 0
  });
  const [alerts, setAlerts] = useState<DatadogAlert[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [dashboardUrl, setDashboardUrl] = useState<string | null>(null);
  
  const analyticsRef = useRef<EnhancedRealTimeAnalytics | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll logs to bottom
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev.slice(-49), `[${timestamp}] ${message}`]);
  };

  const handleConnect = async () => {
    if (!config.apiKey || !config.appKey) {
      addLog('❌ API Key and App Key are required');
      return;
    }

    setIsConnecting(true);
    addLog('🔗 Initializing Datadog integration...');

    try {
      // Initialize enhanced analytics with Datadog
      analyticsRef.current = new EnhancedRealTimeAnalytics(
        'ws://localhost:8080/analytics',
        config
      );

      const analytics = analyticsRef.current;

      // Set up event listeners
      analytics.on('connected', () => {
        setConnectionStatus(prev => ({ ...prev, websocket: true, lastUpdate: Date.now() }));
        addLog('✅ WebSocket connected');
        onConnectionChange?.(true);
      });

      analytics.on('datadog:connected', () => {
        setConnectionStatus(prev => ({ ...prev, datadog: true, lastUpdate: Date.now() }));
        addLog('✅ Datadog connected successfully');
      });

      analytics.on('datadog:error', (error) => {
        addLog(`❌ Datadog error: ${error.message}`);
      });

      analytics.on('datadog:disconnected', () => {
        setConnectionStatus(prev => ({ ...prev, datadog: false, lastUpdate: Date.now() }));
        addLog('🔌 Datadog disconnected');
      });

      analytics.on('metrics', (data: RealTimeMetrics) => {
        setMetrics({
          responseTime: data.responseTime,
          throughput: data.throughput,
          errorRate: data.errorRate,
          activeUsers: data.activeUsers,
          cpuUsage: data.cpuUsage,
          memoryUsage: data.memoryUsage
        });
      });

      analytics.on('alert', (alert: DatadogAlert) => {
        setAlerts(prev => [alert, ...prev.slice(0, 9)]); // Keep last 10 alerts
        addLog(`🚨 Alert: ${alert.description}`);
      });

      analytics.on('streaming_metrics', (streamingMetrics) => {
        // Update metrics display with streaming data
        setMetrics(prev => ({
          ...prev,
          ...streamingMetrics
        }));
      });

      analytics.on('error', (error) => {
        addLog(`❌ Connection error: ${error.message}`);
      });

      analytics.on('disconnected', () => {
        setConnectionStatus(prev => ({ 
          ...prev, 
          websocket: false, 
          datadog: false, 
          lastUpdate: Date.now() 
        }));
        addLog('🔌 Disconnected from analytics');
        onConnectionChange?.(false);
      });

      // Connect to analytics
      await analytics.connect();
      setIsConfigured(true);

    } catch (error) {
      addLog(`❌ Failed to initialize: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    if (analyticsRef.current) {
      analyticsRef.current.disconnect();
      analyticsRef.current = null;
    }
    
    setIsConfigured(false);
    setConnectionStatus({ websocket: false, datadog: false, lastUpdate: Date.now() });
    addLog('🔌 Disconnected from all services');
    onConnectionChange?.(false);
  };

  const createDashboard = async () => {
    if (!analyticsRef.current) return;
    
    addLog('📊 Creating Datadog dashboard...');
    
    try {
      const url = await analyticsRef.current.createDatadogDashboard();
      if (url) {
        setDashboardUrl(url);
        addLog(`✅ Dashboard created: ${url}`);
      } else {
        addLog('❌ Failed to create dashboard');
      }
    } catch (error) {
      addLog(`❌ Dashboard creation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const createMonitors = async () => {
    if (!analyticsRef.current) return;
    
    addLog('🔔 Creating Datadog monitors...');
    
    try {
      await analyticsRef.current.createDatadogMonitors();
      addLog('✅ Monitors created successfully');
    } catch (error) {
      addLog(`❌ Monitor creation error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const simulateTestData = () => {
    if (!analyticsRef.current) return;
    
    addLog('🧪 Simulating test data...');
    
    // Simulate test start
    analyticsRef.current.setCurrentTest('Load Test Simulation');
    
    // Simulate metrics over time
    let counter = 0;
    const interval = setInterval(() => {
      if (!analyticsRef.current || counter >= 20) {
        clearInterval(interval);
        addLog('🏁 Test simulation completed');
        return;
      }

      const mockMetrics: RealTimeMetrics = {
        timestamp: Date.now(),
        responseTime: 400 + Math.sin(counter / 3) * 200 + Math.random() * 100,
        throughput: 50 + Math.cos(counter / 4) * 20 + Math.random() * 10,
        errorRate: Math.random() * 3,
        activeUsers: 100 + counter * 5,
        cpuUsage: 30 + Math.random() * 40,
        memoryUsage: 60 + Math.random() * 20,
        networkLatency: 10 + Math.random() * 20,
        testName: 'Load Test Simulation',
        endpoint: counter % 3 === 0 ? '/api/users' : counter % 3 === 1 ? '/api/orders' : '/api/products'
      };

      // Emit metrics event to trigger processing
      analyticsRef.current.emit('metrics', mockMetrics);
      counter++;
    }, 2000);
  };

  const renderConnectionStatus = () => (
    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h3 className="text-lg font-semibold mb-3">Connection Status</h3>
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${connectionStatus.websocket ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm">WebSocket</span>
          <span className="text-xs text-gray-500">
            {connectionStatus.websocket ? '✅' : '❌'}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${connectionStatus.datadog ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm">Datadog</span>
          <span className="text-xs text-gray-500">
            {connectionStatus.datadog ? '✅' : '❌'}
          </span>
        </div>
      </div>
      {connectionStatus.lastUpdate > 0 && (
        <div className="mt-2 text-xs text-gray-500">
          Last update: {new Date(connectionStatus.lastUpdate).toLocaleTimeString()}
        </div>
      )}
    </div>
  );

  const renderMetrics = () => (
    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h3 className="text-lg font-semibold mb-3">Real-Time Metrics</h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{metrics.responseTime.toFixed(0)}</div>
          <div className="text-xs text-gray-500">Response Time (ms)</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{metrics.throughput.toFixed(1)}</div>
          <div className="text-xs text-gray-500">Throughput (req/s)</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{metrics.errorRate.toFixed(1)}%</div>
          <div className="text-xs text-gray-500">Error Rate</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-600">{metrics.activeUsers}</div>
          <div className="text-xs text-gray-500">Active Users</div>
        </div>
        {metrics.cpuUsage !== undefined && (
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{metrics.cpuUsage.toFixed(1)}%</div>
            <div className="text-xs text-gray-500">CPU Usage</div>
          </div>
        )}
        {metrics.memoryUsage !== undefined && (
          <div className="text-center">
            <div className="text-2xl font-bold text-indigo-600">{metrics.memoryUsage.toFixed(1)}%</div>
            <div className="text-xs text-gray-500">Memory Usage</div>
          </div>
        )}
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h3 className="text-lg font-semibold mb-3">Recent Alerts</h3>
      <div className="space-y-2 max-h-40 overflow-y-auto">
        <AnimatePresence>
          {alerts.map((alert, index) => (
            <motion.div
              key={`${alert.timestamp}-${index}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className={`p-2 rounded text-sm ${
                alert.severity === 'critical' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                alert.severity === 'high' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300' :
                alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
              }`}
            >
              <div className="font-medium">{alert.metric.toUpperCase()}</div>
              <div className="text-xs">{alert.description}</div>
              <div className="text-xs opacity-75">
                {new Date(alert.timestamp).toLocaleTimeString()}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {alerts.length === 0 && (
          <div className="text-sm text-gray-500 text-center py-4">
            No alerts yet
          </div>
        )}
      </div>
    </div>
  );

  const renderLogs = () => (
    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}`}>
      <h3 className="text-lg font-semibold mb-3">Activity Logs</h3>
      <div className="bg-black text-green-400 p-3 rounded font-mono text-xs h-40 overflow-y-auto">
        {logs.map((log, index) => (
          <div key={index} className="mb-1">{log}</div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );

  if (!isConfigured) {
    return (
      <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">Datadog Integration</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Connect your JMeter Dashboard to Datadog for advanced monitoring and alerting
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Datadog API Key</label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
              className={`w-full p-2 border rounded-lg ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Enter your Datadog API key"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Datadog Application Key</label>
            <input
              type="password"
              value={config.appKey}
              onChange={(e) => setConfig(prev => ({ ...prev, appKey: e.target.value }))}
              className={`w-full p-2 border rounded-lg ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="Enter your Datadog application key"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Site</label>
              <select
                value={config.site}
                onChange={(e) => setConfig(prev => ({ ...prev, site: e.target.value }))}
                className={`w-full p-2 border rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="datadoghq.com">US1 (datadoghq.com)</option>
                <option value="datadoghq.eu">EU (datadoghq.eu)</option>
                <option value="us3.datadoghq.com">US3 (us3.datadoghq.com)</option>
                <option value="us5.datadoghq.com">US5 (us5.datadoghq.com)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Environment</label>
              <select
                value={config.environment}
                onChange={(e) => setConfig(prev => ({ ...prev, environment: e.target.value }))}
                className={`w-full p-2 border rounded-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-800 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Service Name</label>
            <input
              type="text"
              value={config.service}
              onChange={(e) => setConfig(prev => ({ ...prev, service: e.target.value }))}
              className={`w-full p-2 border rounded-lg ${
                theme === 'dark' 
                  ? 'bg-gray-800 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              placeholder="jmeter-dashboard"
            />
          </div>

          <button
            onClick={handleConnect}
            disabled={isConnecting || !config.apiKey || !config.appKey}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isConnecting ? 'Connecting...' : 'Connect to Datadog'}
          </button>
        </div>

        {logs.length > 0 && renderLogs()}
      </div>
    );
  }

  return (
    <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Datadog Integration</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Real-time monitoring with Datadog integration
          </p>
        </div>
        
        <div className="flex space-x-2">
          <button
            onClick={simulateTestData}
            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            Simulate Test
          </button>
          <button
            onClick={createDashboard}
            className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm"
          >
            Create Dashboard
          </button>
          <button
            onClick={createMonitors}
            className="px-3 py-1 bg-orange-600 text-white rounded hover:bg-orange-700 text-sm"
          >
            Create Monitors
          </button>
          <button
            onClick={handleDisconnect}
            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
          >
            Disconnect
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderConnectionStatus()}
        {renderMetrics()}
        {renderAlerts()}
        {renderLogs()}
      </div>

      {dashboardUrl && (
        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h3 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">
            Datadog Dashboard Created
          </h3>
          <a
            href={dashboardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            {dashboardUrl}
          </a>
        </div>
      )}
    </div>
  );
};

export default DatadogIntegrationPanel;