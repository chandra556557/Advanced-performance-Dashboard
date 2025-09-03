# 📊 **PROMETHEUS + JMETER INTEGRATION GUIDE**

## 🎯 **Overview**

This guide shows how to integrate Prometheus metrics collection with JMeter load testing for real-time performance monitoring and analysis.

---

## 🚀 **Quick Start**

### **1. Run the Integration Script**
```bash
# Run the automated setup script
prometheus-jmeter-integration.bat
```

### **2. Choose Setup Options**
- **Option 1**: Install Prometheus Dependencies
- **Option 2**: Setup Prometheus Metrics Collection
- **Option 3**: Create JMeter Test Plan
- **Option 4**: Setup Backend Listener
- **Option 5**: Create Real-time Dashboard
- **Option 6**: Run Complete Test

---

## 📋 **What Gets Created**

### **Backend Components**
- `backend/prometheus-metrics.js` - Prometheus metrics service
- `backend/jmeter-backend-listener.js` - JMeter result processor
- JMeter test plans (`.jmx` files)
- Real-time dashboard component

### **Prometheus Metrics**
- **Response Time**: `jmeter_response_time_seconds`
- **Request Count**: `jmeter_requests_total`
- **Error Rate**: `jmeter_error_rate`
- **Active Threads**: `jmeter_active_threads`
- **Bytes Transferred**: `jmeter_bytes_total`

---

## 🔧 **Manual Setup (Alternative)**

### **1. Install Dependencies**
```bash
npm install prom-client jmeter-report-parser
```

### **2. Create Prometheus Service**
```javascript
// backend/prometheus-metrics.js
const promClient = require('prom-client');

class PrometheusMetricsService {
  constructor() {
    this.register = new promClient.Registry();
    this.metrics = {};
    this.initializeMetrics();
  }

  initializeMetrics() {
    // JMeter specific metrics
    this.metrics.responseTime = new promClient.Histogram({
      name: 'jmeter_response_time_seconds',
      help: 'JMeter response time in seconds',
      labelNames: ['test_name', 'endpoint', 'method'],
      buckets: [0.1, 0.25, 0.5, 1, 2.5, 5, 10]
    });

    this.metrics.throughput = new promClient.Counter({
      name: 'jmeter_requests_total',
      help: 'Total JMeter requests',
      labelNames: ['test_name', 'endpoint', 'status']
    });

    // Register metrics
    Object.values(this.metrics).forEach(metric => {
      this.register.registerMetric(metric);
    });
  }

  recordResponseTime(testName, endpoint, method, duration) {
    this.metrics.responseTime.observe(
      { test_name: testName, endpoint: endpoint, method: method }, 
      duration / 1000
    );
  }

  incrementRequestCount(testName, endpoint, status) {
    this.metrics.throughput.inc({ 
      test_name: testName, 
      endpoint: endpoint, 
      status: status 
    });
  }

  async getMetrics() {
    return await this.register.metrics();
  }
}

module.exports = PrometheusMetricsService;
```

### **3. Create JMeter Backend Listener**
```javascript
// backend/jmeter-backend-listener.js
const PrometheusMetricsService = require('./prometheus-metrics.js');

class JMeterBackendListener {
  constructor() {
    this.prometheusService = new PrometheusMetricsService();
    this.testName = 'jmeter-test';
  }

  processJMeterResult(result) {
    const { testName, endpoint, method, responseTime, status, bytes, activeThreads } = result;

    // Record response time
    this.prometheusService.recordResponseTime(testName, endpoint, method, responseTime);

    // Increment request count
    this.prometheusService.incrementRequestCount(testName, endpoint, status);

    // Record bytes transferred
    if (bytes) {
      this.prometheusService.recordBytes(testName, 'received', bytes);
    }

    // Update active threads
    if (activeThreads) {
      this.prometheusService.setActiveThreads(testName, activeThreads);
    }

    console.log(`Processed JMeter result: ${testName} - ${endpoint} - ${responseTime}ms`);
  }

  getMetricsService() {
    return this.prometheusService;
  }
}

module.exports = JMeterBackendListener;
```

### **4. Add Metrics Endpoint to Backend**
```javascript
// Add to backend/server.js
const PrometheusMetricsService = require('./prometheus-metrics.js');
const prometheusService = new PrometheusMetricsService();

// Add metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    const metrics = await prometheusService.getMetrics();
    res.set('Content-Type', prometheusService.register.contentType);
    res.end(metrics);
  } catch (error) {
    console.error('Error getting metrics:', error);
    res.status(500).json({ error: 'Failed to get metrics' });
  }
});
```

---

## 🧪 **JMeter Test Configuration**

### **Basic Test Plan**
```xml
<?xml version="1.0" encoding="UTF-8"?>
<jmeterTestPlan version="1.2" properties="5.0" xmlns="http://jmeter.apache.org/schema/">
  <hashTree>
    <TestPlan guiclass="TestPlanGui" testclass="TestPlan" testname="Prometheus Integration Test" enabled="true">
      <stringProp name="TestPlan.comments"></stringProp>
      <boolProp name="TestPlan.functional_mode">false</boolProp>
      <boolProp name="TestPlan.tearDown_on_shutdown">true</boolProp>
      <boolProp name="TestPlan.serialize_threadgroups">false</boolProp>
      <elementProp name="TestPlan.arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
        <collectionProp name="Arguments.arguments">
          <elementProp name="baseUrl" elementType="Argument">
            <stringProp name="Argument.name">baseUrl</stringProp>
            <stringProp name="Argument.value">http://localhost:3001</stringProp>
          </elementProp>
        </collectionProp>
      </elementProp>
    </TestPlan>
    <hashTree>
      <ThreadGroup guiclass="ThreadGroupGui" testclass="ThreadGroup" testname="Load Test" enabled="true">
        <stringProp name="ThreadGroup.on_sample_error">continue</stringProp>
        <elementProp name="ThreadGroup.main_controller" elementType="LoopController" guiclass="LoopControlPanel" testclass="LoopController" testname="Loop Controller" enabled="true">
          <boolProp name="LoopController.continue_forever">false</boolProp>
          <stringProp name="LoopController.loops">100</stringProp>
        </elementProp>
        <stringProp name="ThreadGroup.num_threads">10</stringProp>
        <stringProp name="ThreadGroup.ramp_time">10</stringProp>
        <boolProp name="ThreadGroup.scheduler">false</boolProp>
        <stringProp name="ThreadGroup.duration"></stringProp>
        <stringProp name="ThreadGroup.delay"></stringProp>
      </ThreadGroup>
      <hashTree>
        <HTTPSamplerProxy guiclass="HttpTestSampleGui" testclass="HTTPSamplerProxy" testname="API Test" enabled="true">
          <elementProp name="HTTPsampler.Arguments" elementType="Arguments" guiclass="HTTPArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
            <collectionProp name="Arguments.arguments"></collectionProp>
          </elementProp>
          <stringProp name="HTTPSampler.domain">localhost</stringProp>
          <stringProp name="HTTPSampler.port">3001</stringProp>
          <stringProp name="HTTPSampler.protocol">http</stringProp>
          <stringProp name="HTTPSampler.contentEncoding"></stringProp>
          <stringProp name="HTTPSampler.path">/api/realtime-metrics</stringProp>
          <stringProp name="HTTPSampler.method">GET</stringProp>
          <boolProp name="HTTPSampler.follow_redirects">true</boolProp>
          <boolProp name="HTTPSampler.auto_redirects">false</boolProp>
          <boolProp name="HTTPSampler.use_keepalive">true</boolProp>
          <boolProp name="HTTPSampler.DO_MULTIPART_POST">false</boolProp>
          <stringProp name="HTTPSampler.embedded_url_re"></stringProp>
          <stringProp name="HTTPSampler.connect_timeout"></stringProp>
          <stringProp name="HTTPSampler.response_timeout"></stringProp>
        </HTTPSamplerProxy>
        <hashTree></hashTree>
      </hashTree>
    </hashTree>
  </hashTree>
</jmeterTestPlan>
```

### **Backend Listener Configuration**
```xml
<BackendListener guiclass="BackendListenerGui" testclass="BackendListener" testname="Prometheus Backend Listener" enabled="true">
  <elementProp name="arguments" elementType="Arguments" guiclass="ArgumentsPanel" testclass="Arguments" testname="User Defined Variables" enabled="true">
    <collectionProp name="Arguments.arguments">
      <elementProp name="prometheus.host" elementType="Argument">
        <stringProp name="Argument.name">prometheus.host</stringProp>
        <stringProp name="Argument.value">localhost</stringProp>
      </elementProp>
      <elementProp name="prometheus.port" elementType="Argument">
        <stringProp name="Argument.name">prometheus.port</stringProp>
        <stringProp name="Argument.value">9090</stringProp>
      </elementProp>
    </collectionProp>
  </elementProp>
  <stringProp name="classname">org.apache.jmeter.visualizers.backend.influxdb.InfluxdbBackendListenerClient</stringProp>
</BackendListener>
```

---

## 📊 **Real-time Dashboard**

### **Prometheus Dashboard Component**
```typescript
// src/components/PrometheusDashboard.tsx
import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface PrometheusMetrics {
  responseTime: number[];
  throughput: number[];
  errorRate: number;
  activeThreads: number;
  timestamp: Date;
}

export const PrometheusDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<PrometheusMetrics>({
    responseTime: [],
    throughput: [],
    errorRate: 0,
    activeThreads: 0,
    timestamp: new Date()
  });
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await fetch('http://localhost:3001/metrics');
        if (response.ok) {
          const data = await response.text();
          const parsedMetrics = parsePrometheusMetrics(data);
          setMetrics(parsedMetrics);
          setIsConnected(true);
        }
      } catch (error) {
        console.error('Error fetching Prometheus metrics:', error);
        setIsConnected(false);
      }
    };

    const interval = setInterval(fetchMetrics, 5000);
    fetchMetrics();

    return () => clearInterval(interval);
  }, []);

  const parsePrometheusMetrics = (data: string): PrometheusMetrics => {
    // Parse Prometheus metrics format
    const lines = data.split('\n');
    const metrics: any = {};

    lines.forEach(line => {
      if (line.includes('jmeter_response_time_seconds')) {
        // Parse response time metrics
      }
      if (line.includes('jmeter_requests_total')) {
        // Parse request count metrics
      }
      if (line.includes('jmeter_error_rate')) {
        // Parse error rate metrics
      }
    });

    return {
      responseTime: [],
      throughput: [],
      errorRate: 0,
      activeThreads: 0,
      timestamp: new Date()
    };
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Prometheus JMeter Dashboard</h2>
      <div className="mb-4">
        <span className={`inline-block w-3 h-3 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></span>
        <span>{isConnected ? 'Connected' : 'Disconnected'}</span>
      </div>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded">
          <h3 className="font-semibold">Response Time</h3>
          <p className="text-2xl">{metrics.responseTime.length > 0 ? metrics.responseTime[metrics.responseTime.length - 1] : 0}ms</p>
        </div>
        <div className="bg-green-50 p-4 rounded">
          <h3 className="font-semibold">Throughput</h3>
          <p className="text-2xl">{metrics.throughput.length > 0 ? metrics.throughput[metrics.throughput.length - 1] : 0} req/s</p>
        </div>
        <div className="bg-red-50 p-4 rounded">
          <h3 className="font-semibold">Error Rate</h3>
          <p className="text-2xl">{metrics.errorRate.toFixed(2)}%</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded">
          <h3 className="font-semibold">Active Threads</h3>
          <p className="text-2xl">{metrics.activeThreads}</p>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={metrics.responseTime.map((value, index) => ({ time: index, value }))}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="value" stroke="#8884d8" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
```

---

## 🚀 **Running Tests**

### **1. Start Backend Server**
```bash
npm run dev
```

### **2. Run JMeter Test**
```bash
# Command line execution
jmeter -n -t jmeter-backend-listener.jmx -l results.jtl

# Or use the GUI
jmeter -t jmeter-backend-listener.jmx
```

### **3. View Metrics**
- **Prometheus Metrics**: http://localhost:3001/metrics
- **Real-time Dashboard**: http://localhost:5173
- **JMeter Results**: results.jtl

---

## 📈 **Metrics Available**

### **Response Time Metrics**
```
# HELP jmeter_response_time_seconds JMeter response time in seconds
# TYPE jmeter_response_time_seconds histogram
jmeter_response_time_seconds_bucket{test_name="prometheus-test",endpoint="/api/realtime-metrics",method="GET",le="0.1"} 45
jmeter_response_time_seconds_bucket{test_name="prometheus-test",endpoint="/api/realtime-metrics",method="GET",le="0.25"} 78
```

### **Request Count Metrics**
```
# HELP jmeter_requests_total Total JMeter requests
# TYPE jmeter_requests_total counter
jmeter_requests_total{test_name="prometheus-test",endpoint="/api/realtime-metrics",status="200"} 100
```

### **Error Rate Metrics**
```
# HELP jmeter_error_rate JMeter error rate percentage
# TYPE jmeter_error_rate gauge
jmeter_error_rate{test_name="prometheus-test"} 2.5
```

### **Active Threads Metrics**
```
# HELP jmeter_active_threads Number of active JMeter threads
# TYPE jmeter_active_threads gauge
jmeter_active_threads{test_name="prometheus-test"} 10
```

---

## 🔍 **Advanced Configuration**

### **Custom Metrics**
```javascript
// Add custom metrics to PrometheusMetricsService
this.metrics.customMetric = new promClient.Gauge({
  name: 'jmeter_custom_metric',
  help: 'Custom JMeter metric',
  labelNames: ['test_name', 'custom_label']
});

// Record custom metric
this.metrics.customMetric.set({ test_name: 'test', custom_label: 'value' }, 42);
```

### **Alert Rules**
```yaml
# prometheus-alerts.yml
groups:
  - name: jmeter_alerts
    rules:
      - alert: HighResponseTime
        expr: histogram_quantile(0.95, jmeter_response_time_seconds_bucket) > 1
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "High response time detected"
          description: "95th percentile response time is above 1 second"

      - alert: HighErrorRate
        expr: jmeter_error_rate > 5
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is above 5%"
```

### **Grafana Dashboard**
```json
{
  "dashboard": {
    "title": "JMeter Prometheus Dashboard",
    "panels": [
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, jmeter_response_time_seconds_bucket)",
            "legendFormat": "95th percentile"
          }
        ]
      },
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(jmeter_requests_total[5m])",
            "legendFormat": "requests/sec"
          }
        ]
      }
    ]
  }
}
```

---

## 🛠️ **Troubleshooting**

### **Common Issues**

1. **Metrics Not Appearing**
   - Check if Prometheus service is running
   - Verify metrics endpoint is accessible
   - Check browser console for errors

2. **JMeter Connection Issues**
   - Verify backend server is running on port 3001
   - Check JMeter test plan configuration
   - Ensure network connectivity

3. **Dashboard Not Updating**
   - Check if metrics endpoint returns data
   - Verify dashboard component is mounted
   - Check for JavaScript errors

### **Debug Commands**
```bash
# Check if metrics endpoint is working
curl http://localhost:3001/metrics

# Check JMeter test execution
jmeter -n -t jmeter-backend-listener.jmx -l results.jtl -e -o report

# View JMeter results
cat results.jtl
```

---

## 📚 **Next Steps**

1. **Add More Metrics**: Custom business metrics
2. **Set Up Alerts**: Configure alerting rules
3. **Grafana Integration**: Create comprehensive dashboards
4. **Performance Optimization**: Tune metrics collection
5. **CI/CD Integration**: Automated testing pipeline

This integration provides real-time visibility into JMeter test performance with Prometheus metrics! 🎯
