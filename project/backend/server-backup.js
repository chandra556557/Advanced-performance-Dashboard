const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const { RateLimiterMemory } = require('rate-limiter-flexible');
const winston = require('winston');
const WebSocket = require('ws');
const dgram = require('dgram');
const StatsD = require('hot-shots');
require('dotenv').config();

// Import routes
const logAnalysisRoutes = require('./routes/logAnalysis');
const healthRoutes = require('./routes/health');
const analyticsRoutes = require('./routes/analytics');
const errorAnalysisRoutes = require('./routes/errorAnalysis');
const metricsRoutes = require('./routes/metrics');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;
const WS_PORT = process.env.WS_PORT || 3002;
const STATSD_PORT = process.env.STATSD_PORT || 8126;

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'jmeter-backend' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Initialize WebSocket server
const wss = new WebSocket.Server({ port: WS_PORT });

// WebSocket connection management
const clients = new Set();

wss.on('connection', (ws, req) => {
  logger.info(`WebSocket client connected from ${req.socket.remoteAddress}`);
  clients.add(ws);

  // Send initial connection confirmation
  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Connected to JMeter Dashboard WebSocket',
    timestamp: new Date().toISOString()
  }));

  ws.on('close', () => {
    logger.info('WebSocket client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    logger.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// Broadcast function for WebSocket clients
function broadcastToClients(data) {
  const message = JSON.stringify(data);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Make broadcast function available globally
global.broadcastToClients = broadcastToClients;

// Initialize Datadog StatsD client
const datadogClient = new StatsD({
  host: process.env.DD_AGENT_HOST || 'localhost',
  port: process.env.DD_AGENT_PORT || 8125,
  prefix: 'jmeter.',
  globalTags: ['env:development', 'service:jmeter-dashboard']
});

// Initialize UDP StatsD listener
const udpServer = dgram.createSocket('udp4');

// Metric storage for real-time dashboard
const realTimeMetrics = {
  responseTime: [],
  throughput: [],
  errorRate: [],
  activeThreads: [],
  lastUpdate: new Date()
};

// Parse StatsD metric format
function parseStatsDMetric(message) {
  const parts = message.toString().split('|');
  if (parts.length < 2) return null;

  const metricPart = parts[0];
  const typePart = parts[1];

  const [name, value] = metricPart.split(':');
  const [type, sampleRate] = typePart.split('@');

  return {
    name: name.replace('jmeter.', ''),
    value: parseFloat(value),
    type: type,
    sampleRate: sampleRate ? parseFloat(sampleRate) : 1.0,
    timestamp: new Date()
  };
}

// Process incoming StatsD metrics
function processStatsDMetric(metric) {
  if (!metric) return;

  // Store metric for real-time dashboard
  const metricData = {
    name: metric.name,
    value: metric.value,
    timestamp: metric.timestamp,
    type: metric.type
  };

  // Add to appropriate metric array
  switch (metric.name) {
    case 'response_time':
    case 'response_time_ms':
      realTimeMetrics.responseTime.push(metricData);
      if (realTimeMetrics.responseTime.length > 100) {
        realTimeMetrics.responseTime.shift();
      }
      break;
    case 'throughput':
    case 'requests_per_sec':
      realTimeMetrics.throughput.push(metricData);
      if (realTimeMetrics.throughput.length > 100) {
        realTimeMetrics.throughput.shift();
      }
      break;
    case 'error_rate':
    case 'errors_per_sec':
      realTimeMetrics.errorRate.push(metricData);
      if (realTimeMetrics.errorRate.length > 100) {
        realTimeMetrics.errorRate.shift();
      }
      break;
    case 'active_threads':
    case 'concurrent_users':
      realTimeMetrics.activeThreads.push(metricData);
      if (realTimeMetrics.activeThreads.length > 100) {
        realTimeMetrics.activeThreads.shift();
      }
      break;
  }

  realTimeMetrics.lastUpdate = new Date();

  // Broadcast to WebSocket clients
  broadcastToClients({
    type: 'metric',
    metric: metricData,
    timestamp: new Date().toISOString()
  });

  // Log metric for debugging
  logger.debug(`Received StatsD metric: ${metric.name} = ${metric.value} (${metric.type})`);
}

// UDP StatsD listener
udpServer.on('message', (msg, rinfo) => {
  try {
    const message = msg.toString().trim();
    const lines = message.split('\n');
    
    lines.forEach(line => {
      if (line.trim()) {
        const metric = parseStatsDMetric(line);
        if (metric) {
          processStatsDMetric(metric);
        }
      }
    });
  } catch (error) {
    logger.error('Error processing StatsD message:', error);
  }
});

udpServer.on('error', (err) => {
  logger.error('UDP server error:', err);
});

udpServer.on('listening', () => {
  const address = udpServer.address();
  logger.info(`📡 UDP StatsD listener listening on ${address.address}:${address.port}`);
});

// Start UDP server
udpServer.bind(STATSD_PORT);

// Periodic metric broadcast (every 5 seconds)
setInterval(() => {
  if (clients.size > 0) {
    broadcastToClients({
      type: 'heartbeat',
      metrics: {
        responseTime: realTimeMetrics.responseTime.slice(-20),
        throughput: realTimeMetrics.throughput.slice(-20),
        errorRate: realTimeMetrics.errorRate.slice(-20),
        activeThreads: realTimeMetrics.activeThreads.slice(-20)
      },
      lastUpdate: realTimeMetrics.lastUpdate,
      timestamp: new Date().toISOString()
    });
  }
}, 5000);

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 100, // Number of requests
  duration: 15 * 60, // Per 15 minutes
});

const rateLimiterMiddleware = async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP, please try again later.'
    });
  }
};

app.use('/api/', rateLimiterMiddleware);

// CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/logs', logAnalysisRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/error-analysis', errorAnalysisRoutes);
app.use('/api/metrics', metricsRoutes);

// Real-time metrics endpoint
app.get('/api/realtime-metrics', (req, res) => {
  res.json({
    success: true,
    data: {
      metrics: realTimeMetrics,
      connectedClients: clients.size,
      uptime: process.uptime()
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  udpServer.close();
  wss.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  udpServer.close();
  wss.close();
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📡 WebSocket server running on port ${WS_PORT}`);
  logger.info(`📊 StatsD listener running on port ${STATSD_PORT}`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🔗 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  logger.info(`🐕 Datadog Agent: ${process.env.DD_AGENT_HOST || 'localhost'}:${process.env.DD_AGENT_PORT || 8125}`);
});

module.exports = app;

// Configure Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'jmeter-backend' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});

// Initialize WebSocket server
const wss = new WebSocket.Server({ port: WS_PORT });

// WebSocket connection management
const clients = new Set();

wss.on('connection', (ws, req) => {
  logger.info(`WebSocket client connected from ${req.socket.remoteAddress}`);
  clients.add(ws);

  // Send initial connection confirmation
  ws.send(JSON.stringify({
    type: 'connection',
    message: 'Connected to JMeter Dashboard WebSocket',
    timestamp: new Date().toISOString()
  }));

  ws.on('close', () => {
    logger.info('WebSocket client disconnected');
    clients.delete(ws);
  });

  ws.on('error', (error) => {
    logger.error('WebSocket error:', error);
    clients.delete(ws);
  });
});

// Broadcast function for WebSocket clients
function broadcastToClients(data) {
  const message = JSON.stringify(data);
  clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Make broadcast function available globally
global.broadcastToClients = broadcastToClients;

// Initialize Datadog StatsD client
const datadogClient = new StatsD({
  host: process.env.DD_AGENT_HOST || 'localhost',
  port: process.env.DD_AGENT_PORT || 8125,
  prefix: 'jmeter.',
  globalTags: ['env:development', 'service:jmeter-dashboard']
});

// Initialize UDP StatsD listener
const udpServer = dgram.createSocket('udp4');

// Metric storage for real-time dashboard
const realTimeMetrics = {
  responseTime: [],
  throughput: [],
  errorRate: [],
  activeThreads: [],
  lastUpdate: new Date()
};

// Parse StatsD metric format
function parseStatsDMetric(message) {
  const parts = message.toString().split('|');
  if (parts.length < 2) return null;

  const metricPart = parts[0];
  const typePart = parts[1];

  const [name, value] = metricPart.split(':');
  const [type, sampleRate] = typePart.split('@');

  return {
    name: name.replace('jmeter.', ''),
    value: parseFloat(value),
    type: type,
    sampleRate: sampleRate ? parseFloat(sampleRate) : 1.0,
    timestamp: new Date()
  };
}

// Process incoming StatsD metrics
function processStatsDMetric(metric) {
  if (!metric) return;

  // Store metric for real-time dashboard
  const metricData = {
    name: metric.name,
    value: metric.value,
    timestamp: metric.timestamp,
    type: metric.type
  };

  // Add to appropriate metric array
  switch (metric.name) {
    case 'response_time':
    case 'response_time_ms':
      realTimeMetrics.responseTime.push(metricData);
      if (realTimeMetrics.responseTime.length > 100) {
        realTimeMetrics.responseTime.shift();
      }
      break;
    case 'throughput':
    case 'requests_per_sec':
      realTimeMetrics.throughput.push(metricData);
      if (realTimeMetrics.throughput.length > 100) {
        realTimeMetrics.throughput.shift();
      }
      break;
    case 'error_rate':
    case 'errors_per_sec':
      realTimeMetrics.errorRate.push(metricData);
      if (realTimeMetrics.errorRate.length > 100) {
        realTimeMetrics.errorRate.shift();
      }
      break;
    case 'active_threads':
    case 'concurrent_users':
      realTimeMetrics.activeThreads.push(metricData);
      if (realTimeMetrics.activeThreads.length > 100) {
        realTimeMetrics.activeThreads.shift();
      }
      break;
  }

  realTimeMetrics.lastUpdate = new Date();

  // Broadcast to WebSocket clients
  broadcastToClients({
    type: 'metric',
    metric: metricData,
    timestamp: new Date().toISOString()
  });

  // Log metric for debugging
  logger.debug(`Received StatsD metric: ${metric.name} = ${metric.value} (${metric.type})`);
}

// UDP StatsD listener
udpServer.on('message', (msg, rinfo) => {
  try {
    const message = msg.toString().trim();
    const lines = message.split('\n');
    
    lines.forEach(line => {
      if (line.trim()) {
        const metric = parseStatsDMetric(line);
        if (metric) {
          processStatsDMetric(metric);
        }
      }
    });
  } catch (error) {
    logger.error('Error processing StatsD message:', error);
  }
});

udpServer.on('error', (err) => {
  logger.error('UDP server error:', err);
});

udpServer.on('listening', () => {
  const address = udpServer.address();
  logger.info(`📡 UDP StatsD listener listening on ${address.address}:${address.port}`);
});

// Start UDP server
udpServer.bind(STATSD_PORT);

// Periodic metric broadcast (every 5 seconds)
setInterval(() => {
  if (clients.size > 0) {
    broadcastToClients({
      type: 'heartbeat',
      metrics: {
        responseTime: realTimeMetrics.responseTime.slice(-20),
        throughput: realTimeMetrics.throughput.slice(-20),
        errorRate: realTimeMetrics.errorRate.slice(-20),
        activeThreads: realTimeMetrics.activeThreads.slice(-20)
      },
      lastUpdate: realTimeMetrics.lastUpdate,
      timestamp: new Date().toISOString()
    });
  }
}, 5000);

// Security middleware
app.use(helmet());
app.use(compression());

// Rate limiting
const rateLimiter = new RateLimiterMemory({
  keyGenerator: (req) => req.ip,
  points: 100, // Number of requests
  duration: 15 * 60, // Per 15 minutes
});

const rateLimiterMiddleware = async (req, res, next) => {
  try {
    await rateLimiter.consume(req.ip);
    next();
  } catch (rejRes) {
    res.status(429).json({
      success: false,
      message: 'Too many requests from this IP, please try again later.'
    });
  }
};

app.use('/api/', rateLimiterMiddleware);

// CORS configuration
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
    process.env.FRONTEND_URL
  ].filter(Boolean),
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: new Date().toISOString()
  });
  next();
});

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/logs', logAnalysisRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/error-analysis', errorAnalysisRoutes);
app.use('/api/metrics', metricsRoutes);

// Real-time metrics endpoint
app.get('/api/realtime-metrics', (req, res) => {
  res.json({
    success: true,
    data: {
      metrics: realTimeMetrics,
      connectedClients: clients.size,
      uptime: process.uptime()
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  logger.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  udpServer.close();
  wss.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  udpServer.close();
  wss.close();
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT}`);
  logger.info(`📡 WebSocket server running on port ${WS_PORT}`);
  logger.info(`📊 StatsD listener running on port ${STATSD_PORT}`);
  logger.info(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🔗 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  logger.info(`🐕 Datadog Agent: ${process.env.DD_AGENT_HOST || 'localhost'}:${process.env.DD_AGENT_PORT || 8125}`);
});

module.exports = app;