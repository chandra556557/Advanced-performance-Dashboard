const express = require('express');
const { healthCheck, isConnected } = require('../config/database');
const router = express.Router();

// Health check endpoint
router.get('/', async (req, res) => {
  try {
    const dbHealth = await healthCheck();
    
    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'JMeter Dashboard API',
      version: '1.0.0',
      uptime: process.uptime(),
      database: dbHealth,
      memory: {
        used: Math.round(process.memoryUsage().rss / 1024 / 1024),
        heap: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
      },
      environment: process.env.NODE_ENV || 'development'
    };
    
    // If database is unhealthy, mark overall status as degraded
    if (dbHealth.status === 'error') {
      health.status = 'degraded';
    }
    
    const statusCode = health.status === 'healthy' ? 200 : 503;
    res.status(statusCode).json(health);
  } catch (error) {
    res.status(503).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      service: 'JMeter Dashboard API',
      error: error.message
    });
  }
});

// Database specific health check
router.get('/database', async (req, res) => {
  try {
    const dbHealth = await healthCheck();
    res.json(dbHealth);
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;