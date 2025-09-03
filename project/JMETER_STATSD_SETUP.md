# JMeter StatsD Integration Setup Guide

This guide explains how to integrate JMeter with the dashboard's real-time monitoring system using StatsD.

## Overview

The dashboard now supports real-time monitoring through:
- **UDP StatsD Listener** on port 8126
- **WebSocket Server** on port 3002
- **REST API** endpoints for metric management

## Quick Setup

### 1. Backend Server Setup

The backend server automatically starts:
- **HTTP API Server**: Port 3001
- **WebSocket Server**: Port 3002  
- **StatsD UDP Listener**: Port 8126

```bash
cd project/backend
npm install
npm start
```

### 2. JMeter Configuration

#### Option A: StatsD Backend Listener (Recommended)

1. **Add Backend Listener** to your JMeter test plan:
   - Right-click on your Test Plan
   - Add → Listener → Backend Listener

2. **Configure Backend Listener**:
   ```
   Classname: org.apache.jmeter.visualizers.backend.influxdb.StatsdBackendListenerClient
   
   Arguments:
   - statsdHost: localhost
   - statsdPort: 8126
   - prefix: jmeter
   - sendInterval: 1
   ```

#### Option B: Custom HTTP Backend Listener

1. **Add Backend Listener** to your JMeter test plan
2. **Configure Backend Listener**:
   ```
   Classname: org.apache.jmeter.visualizers.backend.influxdb.InfluxdbBackendListenerClient
   
   Arguments:
   - influxdbUrl: http://localhost:3001/api/metrics/jmeter
   - application: jmeter-test
   - measurement: jmeter
   - summaryOnly: false
   - samplersRegex: .*
   - percentiles: 90;95;99
   - testTitle: JMeter Test
   - eventTags: test=jmeter
   ```

### 3. Supported Metrics

The dashboard automatically processes these JMeter metrics:

| Metric Name | Description | Unit |
|-------------|-------------|------|
| `jmeter.response_time` | Response time | milliseconds |
| `jmeter.throughput` | Requests per second | req/s |
| `jmeter.error_rate` | Error percentage | % |
| `jmeter.active_threads` | Concurrent users | users |

## Advanced Configuration

### Custom Metric Sending

You can send custom metrics via REST API:

```bash
# Send single metric
curl -X POST http://localhost:3001/api/metrics/send-metric \
  -H "Content-Type: application/json" \
  -d '{
    "name": "custom_response_time",
    "value": 150.5,
    "type": "gauge"
  }'

# Send batch metrics
curl -X POST http://localhost:3001/api/metrics/batch \
  -H "Content-Type: application/json" \
  -d '{
    "metrics": [
      {"name": "response_time", "value": 150.5, "type": "gauge"},
      {"name": "throughput", "value": 25.3, "type": "gauge"},
      {"name": "error_rate", "value": 2.1, "type": "gauge"}
    ]
  }'
```

### JMeter Test Plan XML Configuration

Add this to your JMeter test plan:

```xml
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
      <elementProp name="sendInterval" elementType="Argument">
        <stringProp name="Argument.name">sendInterval</stringProp>
        <stringProp name="Argument.value">1</stringProp>
        <stringProp name="Argument.metadata">=</stringProp>
      </elementProp>
    </collectionProp>
  </elementProp>
  <stringProp name="classname">org.apache.jmeter.visualizers.backend.influxdb.StatsdBackendListenerClient</stringProp>
</BackendListener>
```

## Real-Time Dashboard Features

### Live Metrics Display
- **Response Time**: Real-time response time monitoring with trend analysis
- **Throughput**: Requests per second with performance indicators
- **Error Rate**: Error percentage with alert thresholds
- **Active Threads**: Concurrent user count

### Alert System
- **High Response Time**: Alerts when response time > 2000ms
- **High Error Rate**: Alerts when error rate > 5%
- **Low Throughput**: Alerts when throughput < 10 req/s

### WebSocket Integration
- **Real-time Updates**: Metrics update instantly via WebSocket
- **Connection Status**: Visual indicator of WebSocket connection
- **Auto-reconnection**: Automatic reconnection on connection loss

## Testing the Integration

### 1. Start the Backend Server
```bash
cd project/backend
npm start
```

### 2. Open the Dashboard
Navigate to the "Real-time Monitor" tab in the dashboard.

### 3. Run JMeter Test
Start your JMeter test with the StatsD Backend Listener configured.

### 4. Monitor Real-time Data
Watch the dashboard update with live metrics from your JMeter test.

## Troubleshooting

### Connection Issues
- **WebSocket not connecting**: Ensure backend server is running on port 3002
- **StatsD not receiving data**: Check if port 8126 is available and not blocked by firewall
- **No metrics appearing**: Verify JMeter Backend Listener configuration

### Performance Issues
- **High latency**: Reduce `sendInterval` in JMeter configuration
- **Missing metrics**: Check JMeter log files for Backend Listener errors
- **Dashboard lag**: Consider reducing metric frequency or increasing WebSocket buffer

### Common Errors
- **Port already in use**: Change ports in server configuration
- **Permission denied**: Run with appropriate permissions for UDP binding
- **Firewall blocking**: Configure firewall to allow UDP traffic on port 8126

## Environment Variables

Configure the backend server with these environment variables:

```bash
# Server ports
PORT=3001                    # HTTP API server port
WS_PORT=3002                 # WebSocket server port
STATSD_PORT=8126             # StatsD UDP listener port

# Datadog integration
DD_AGENT_HOST=localhost      # Datadog agent host
DD_AGENT_PORT=8125           # Datadog agent port

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

## Next Steps

1. **Configure JMeter Test Plan** with StatsD Backend Listener
2. **Start Backend Server** and verify all services are running
3. **Run JMeter Tests** and monitor real-time data in the dashboard
4. **Set up Alerts** for critical performance thresholds
5. **Integrate with Datadog** for additional monitoring capabilities

For more information, see the main dashboard documentation and API reference. 