const express = require('express');
const router = express.Router();
const dgram = require('dgram');

// Create UDP client for sending metrics
const udpClient = dgram.createSocket('udp4');

// Send metric to StatsD
function sendStatsDMetric(metric) {
  const message = `${metric.name}:${metric.value}|${metric.type}`;
  const buffer = Buffer.from(message);
  
  udpClient.send(buffer, 8126, 'localhost', (err) => {
    if (err) {
      console.error('Error sending StatsD metric:', err);
    } else {
      console.log(`📊 Sent StatsD metric: ${message}`);
    }
  });
}

// POST /api/send-metric - Send custom metric
router.post('/send-metric', (req, res) => {
  try {
    const { name, value, type = 'gauge', timestamp } = req.body;
    
    if (!name || typeof value !== 'number') {
      return res.status(400).json({
        success: false,
        message: 'Invalid metric data. Name and value are required.'
      });
    }

    const metric = {
      name: `jmeter.${name}`,
      value: value,
      type: type,
      timestamp: timestamp || new Date().toISOString()
    };

    // Send to StatsD
    sendStatsDMetric(metric);

    // Also process it locally for real-time dashboard
    const localMetric = {
      name: name,
      value: value,
      type: type,
      timestamp: new Date(timestamp || Date.now())
    };

    // Emit to WebSocket clients
    if (global.broadcastToClients) {
      global.broadcastToClients({
        type: 'metric',
        metric: localMetric,
        timestamp: new Date().toISOString()
      });
    }

    res.json({
      success: true,
      message: 'Metric sent successfully',
      metric: metric
    });
  } catch (error) {
    console.error('Error sending metric:', error);
    res.status(500).json({
      success: false,
      message: 'Error sending metric',
      error: error.message
    });
  }
});

// GET /api/metrics - Get current metrics
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Metrics endpoint is working',
    timestamp: new Date().toISOString()
  });
});

// POST /api/metrics/batch - Send multiple metrics
router.post('/batch', (req, res) => {
  try {
    const { metrics } = req.body;
    
    if (!Array.isArray(metrics)) {
      return res.status(400).json({
        success: false,
        message: 'Metrics array is required'
      });
    }

    const results = [];
    
    metrics.forEach(metric => {
      if (metric.name && typeof metric.value === 'number') {
        const statsDMetric = {
          name: `jmeter.${metric.name}`,
          value: metric.value,
          type: metric.type || 'gauge'
        };
        
        sendStatsDMetric(statsDMetric);
        results.push({
          name: metric.name,
          status: 'sent'
        });
      } else {
        results.push({
          name: metric.name,
          status: 'invalid'
        });
      }
    });

    res.json({
      success: true,
      message: 'Batch metrics processed',
      results: results
    });
  } catch (error) {
    console.error('Error processing batch metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing batch metrics',
      error: error.message
    });
  }
});

// JMeter Backend Listener endpoint
router.post('/jmeter', (req, res) => {
  try {
    const jmeterData = req.body;
    
    // Extract metrics from JMeter data
    const metrics = [];
    
    if (jmeterData.responseTime) {
      metrics.push({
        name: 'response_time',
        value: jmeterData.responseTime,
        type: 'gauge'
      });
    }
    
    if (jmeterData.throughput) {
      metrics.push({
        name: 'throughput',
        value: jmeterData.throughput,
        type: 'gauge'
      });
    }
    
    if (jmeterData.errorRate) {
      metrics.push({
        name: 'error_rate',
        value: jmeterData.errorRate,
        type: 'gauge'
      });
    }
    
    if (jmeterData.activeThreads) {
      metrics.push({
        name: 'active_threads',
        value: jmeterData.activeThreads,
        type: 'gauge'
      });
    }

    // Send all metrics
    metrics.forEach(metric => {
      sendStatsDMetric({
        name: `jmeter.${metric.name}`,
        value: metric.value,
        type: metric.type
      });
    });

    res.json({
      success: true,
      message: 'JMeter metrics processed',
      metrics: metrics
    });
  } catch (error) {
    console.error('Error processing JMeter metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing JMeter metrics',
      error: error.message
    });
  }
});

module.exports = router; 