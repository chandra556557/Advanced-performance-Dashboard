# Enhanced Log Analysis with Drain3 and DeepLog

This document provides comprehensive documentation for the enhanced log analysis features that combine Drain3 template mining with DeepLog anomaly detection and performance correlation.

## Overview

The enhanced log analysis system provides:
- **Automated Log Template Mining** using Drain3 algorithm
- **AI-Powered Anomaly Detection** using DeepLog neural networks
- **Performance Correlation** linking log anomalies to performance metrics
- **Real-time Alerting** for critical issues
- **Advanced Visualization** of patterns and anomalies

## Architecture

### Core Components

1. **Drain3 Algorithm** (`src/utils/drain3.ts`)
   - Extracts log templates automatically
   - Groups similar log messages into clusters
   - Identifies recurring patterns

2. **DeepLog Model** (`src/utils/deeplog.ts`)
   - LSTM-based sequence modeling
   - Anomaly scoring for log sequences
   - Adaptive learning from log patterns

3. **Anomaly Correlation Engine** (`src/utils/anomalyCorrelation.ts`)
   - Correlates log anomalies with performance metrics
   - Identifies root causes and impact assessment
   - Generates actionable recommendations

4. **Alerting System** (`src/utils/alertingSystem.ts`)
   - Rule-based alert generation
   - Multiple notification channels
   - Alert lifecycle management

## Usage Examples

### Basic Log Analysis

```typescript
import { LogAnomalyService } from './utils/logAnomalyService';
import { LogAnalysis } from './types';

// Initialize the service
const anomalyService = new LogAnomalyService();

// Prepare your log analysis data
const logAnalysis: LogAnalysis = {
  entries: [
    {
      timestamp: new Date('2024-01-15T10:30:00Z'),
      level: 'ERROR',
      message: 'Database connection failed: timeout after 30s',
      source: 'app.log'
    },
    // ... more log entries
  ],
  errorCount: 5,
  warningCount: 12,
  infoCount: 1000
};

// Performance data from JMeter or monitoring systems
const performanceData = [
  {
    timestamp: new Date('2024-01-15T10:30:00Z'),
    responseTime: 5000,
    throughput: 10,
    errorRate: 0.05,
    cpuUsage: 85,
    memoryUsage: 78,
    source: 'jmeter'
  }
];

// Analyze logs with performance correlation
const enhancedAnalysis = anomalyService.analyzeLogs(logAnalysis, performanceData);

console.log('Anomaly Score:', enhancedAnalysis.anomalyScore);
console.log('Template Clusters:', enhancedAnalysis.templateClusters.length);
console.log('Active Alerts:', enhancedAnalysis.alerts.filter(a => a.status === 'active').length);
```

### Advanced Configuration

```typescript
// Custom Drain3 configuration
const drain3Config = {
  maxDepth: 4,
  similarityThreshold: 0.4,
  maxClusters: 100,
  delimiters: [' ', '=', ':', ',', ';']
};

// Custom DeepLog configuration
const deepLogConfig = {
  sequenceLength: 10,
  hiddenSize: 64,
  numLayers: 2,
  learningRate: 0.001,
  anomalyThreshold: 0.5
};

// Initialize with custom configurations
const customService = new LogAnomalyService({
  drain3Config,
  deepLogConfig,
  correlationTimeWindow: 300000, // 5 minutes
  alertingEnabled: true
});
```

### Setting Up Custom Alert Rules

```typescript
import { AlertingSystem } from './utils/alertingSystem';

const alertingSystem = new AlertingSystem();

// Add custom alert rules
alertingSystem.addRule({
  id: 'high-error-rate',
  name: 'High Error Rate Alert',
  description: 'Triggers when error rate exceeds 5%',
  conditions: [
    {
      type: 'error_rate',
      operator: 'greater_than',
      value: 0.05,
      timeWindow: 300000 // 5 minutes
    }
  ],
  actions: [
    {
      type: 'webhook',
      config: {
        url: 'https://your-webhook-url.com/alerts',
        method: 'POST'
      }
    },
    {
      type: 'email',
      config: {
        to: ['admin@company.com'],
        subject: 'High Error Rate Detected'
      }
    }
  ],
  severity: 'high',
  enabled: true
});
```

## Configuration Options

### Drain3 Configuration

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `maxDepth` | number | 4 | Maximum depth of the parse tree |
| `similarityThreshold` | number | 0.4 | Threshold for grouping similar logs |
| `maxClusters` | number | 100 | Maximum number of clusters to maintain |
| `delimiters` | string[] | [' ', '=', ':'] | Characters used to split log messages |

### DeepLog Configuration

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `sequenceLength` | number | 10 | Length of log sequences for training |
| `hiddenSize` | number | 64 | Size of LSTM hidden layers |
| `numLayers` | number | 2 | Number of LSTM layers |
| `learningRate` | number | 0.001 | Learning rate for training |
| `anomalyThreshold` | number | 0.5 | Threshold for anomaly detection |

### Alerting Configuration

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `enabled` | boolean | true | Enable/disable alerting system |
| `maxActiveAlerts` | number | 100 | Maximum number of active alerts |
| `alertCooldown` | number | 300000 | Cooldown period between similar alerts |
| `notificationChannels` | string[] | ['dashboard'] | Available notification channels |

## Integration with React Components

### Using EnhancedDashboardWrapper

```tsx
import React from 'react';
import { EnhancedDashboardWrapper } from './components/EnhancedDashboardWrapper';

function App() {
  return (
    <EnhancedDashboardWrapper
      results={jmeterResults}
      logAnalysis={logAnalysis}
      onExport={handleExport}
    />
  );
}
```

### Custom Visualization Components

```tsx
import React from 'react';
import { EnhancedLogDashboard } from './components/EnhancedLogDashboard';

function CustomDashboard({ enhancedAnalysis }) {
  return (
    <div>
      <h1>Custom Log Analysis Dashboard</h1>
      <EnhancedLogDashboard 
        enhancedAnalysis={enhancedAnalysis}
        realtimeAlerts={[]}
      />
    </div>
  );
}
```

## Performance Considerations

### Memory Usage
- Drain3 maintains clusters in memory; configure `maxClusters` appropriately
- DeepLog model size depends on `hiddenSize` and `numLayers`
- Consider batch processing for large log files

### Processing Speed
- Template extraction is O(log n) per message
- Anomaly detection is O(1) per sequence
- Correlation analysis is O(n*m) where n=log entries, m=performance metrics

### Optimization Tips
1. **Batch Processing**: Process logs in batches of 1000-5000 entries
2. **Sampling**: Use sampling for very high-volume logs
3. **Caching**: Cache template clusters and model predictions
4. **Async Processing**: Use web workers for heavy computations

## Troubleshooting

### Common Issues

**Issue**: High memory usage with large log files
**Solution**: Increase batch size or implement streaming processing

**Issue**: Poor template clustering results
**Solution**: Adjust `similarityThreshold` and `delimiters` configuration

**Issue**: False positive anomaly alerts
**Solution**: Increase `anomalyThreshold` or add more training data

**Issue**: Missing performance correlations
**Solution**: Ensure timestamp alignment and adjust `correlationTimeWindow`

### Debug Mode

```typescript
// Enable debug logging
const service = new LogAnomalyService({
  debug: true,
  logLevel: 'verbose'
});

// Access internal metrics
const metrics = service.getMetrics();
console.log('Processing time:', metrics.processingTime);
console.log('Memory usage:', metrics.memoryUsage);
```

## API Reference

### LogAnomalyService

#### Methods

- `analyzeLogs(logAnalysis, performanceData?)`: Performs enhanced log analysis
- `getTemplateStats()`: Returns template clustering statistics
- `generateAlert(analysis)`: Creates alerts based on analysis results
- `exportReport(analysis, format)`: Exports analysis report

#### Events

- `anomaly-detected`: Fired when new anomaly is detected
- `template-updated`: Fired when new template is created
- `alert-generated`: Fired when new alert is created

### EnhancedLogAnalysis Interface

```typescript
interface EnhancedLogAnalysis extends LogAnalysis {
  templateClusters: LogCluster[];
  anomalyResults: AnomalyResult[];
  correlatedAnomalies: CorrelatedAnomaly[];
  anomalyScore: number;
  alerts: LogAlert[];
  processingTime: number;
}
```

## Best Practices

1. **Log Format Standardization**: Use consistent log formats for better template extraction
2. **Regular Model Retraining**: Retrain DeepLog model periodically with new data
3. **Alert Tuning**: Regularly review and adjust alert thresholds
4. **Performance Monitoring**: Monitor the analysis system's own performance
5. **Data Retention**: Implement appropriate data retention policies

## Examples and Use Cases

### E-commerce Application Monitoring

```typescript
// Monitor checkout process anomalies
const checkoutLogs = logAnalysis.entries.filter(
  entry => entry.message.includes('checkout') || entry.message.includes('payment')
);

const checkoutAnalysis = anomalyService.analyzeLogs({
  ...logAnalysis,
  entries: checkoutLogs
}, performanceData);

// Set up specific alerts for checkout issues
alertingSystem.addRule({
  id: 'checkout-anomaly',
  name: 'Checkout Process Anomaly',
  conditions: [{
    type: 'anomaly_score',
    operator: 'greater_than',
    value: 0.7
  }],
  actions: [{
    type: 'slack',
    config: {
      channel: '#ecommerce-alerts',
      message: 'Checkout anomaly detected: {{anomaly_score}}'
    }
  }]
});
```

### Database Performance Correlation

```typescript
// Correlate database errors with performance metrics
const dbLogs = logAnalysis.entries.filter(
  entry => entry.message.toLowerCase().includes('database') ||
           entry.message.toLowerCase().includes('sql')
);

const dbPerformanceData = performanceData.filter(
  metric => metric.source === 'database'
);

const dbAnalysis = anomalyService.analyzeLogs({
  ...logAnalysis,
  entries: dbLogs
}, dbPerformanceData);

// Analyze correlation results
dbAnalysis.correlatedAnomalies.forEach(anomaly => {
  console.log(`Database issue: ${anomaly.logAnomaly.message}`);
  console.log(`Performance impact: ${anomaly.performanceAnomaly.metric}`);
  console.log(`Correlation score: ${anomaly.correlationScore}`);
});
```

This enhanced log analysis system provides powerful capabilities for identifying and correlating application issues with performance problems, enabling rapid diagnosis and resolution of complex system issues.