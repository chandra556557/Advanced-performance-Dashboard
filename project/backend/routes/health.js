const express = require('express');
const FluentdService = require('../services/FluentdService');

const router = express.Router();

/**
 * GET /api/health
 * Basic health check
 */
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'JMeter Dashboard Backend API is running',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * GET /api/health/detailed
 * Detailed health check including Fluentd status
 */
router.get('/detailed', async (req, res) => {
  const healthCheck = {
    success: true,
    timestamp: new Date().toISOString(),
    services: {
      api: {
        status: 'healthy',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.env.npm_package_version || '1.0.0'
      }
    }
  };

  try {
    // Check Fluentd service
    const fluentdService = new FluentdService();
    const fluentdStatus = await fluentdService.checkHealth();
    
    healthCheck.services.fluentd = {
      status: fluentdStatus.healthy ? 'healthy' : 'unhealthy',
      version: fluentdStatus.version,
      uptime: fluentdStatus.uptime,
      error: fluentdStatus.error
    };

    if (!fluentdStatus.healthy) {
      healthCheck.success = false;
    }

  } catch (error) {
    healthCheck.success = false;
    healthCheck.services.fluentd = {
      status: 'error',
      error: error.message
    };
  }

  const statusCode = healthCheck.success ? 200 : 503;
  res.status(statusCode).json(healthCheck);
});

/**
 * GET /api/health/fluentd
 * Fluentd-specific health check
 */
router.get('/fluentd', async (req, res) => {
  try {
    const fluentdService = new FluentdService();
    const status = await fluentdService.checkHealth();
    
    res.status(status.healthy ? 200 : 503).json({
      success: status.healthy,
      fluentd: status
    });

  } catch (error) {
    res.status(503).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;