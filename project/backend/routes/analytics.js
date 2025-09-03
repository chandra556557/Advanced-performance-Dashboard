const express = require('express');
const router = express.Router();
const winston = require('winston');
const AdvancedAnalyticsService = require('../services/AdvancedAnalyticsService');
const MLAnalyticsService = require('../services/MLAnalyticsService');

// Configure logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console()
  ]
});

/**
 * POST /api/analytics/anomalies/detect
 * Perform real-time anomaly detection on log entries
 */
router.post('/anomalies/detect', async (req, res) => {
  try {
    const { entries, logType, options = {} } = req.body;

    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entries data'
      });
    }

    const mlAnalytics = new MLAnalyticsService();
    const anomalies = await mlAnalytics.detectAnomalies(entries, options);

    res.json({
      success: true,
      anomalies,
      metadata: {
        totalEntries: entries.length,
        detectionMethods: Object.keys(anomalies.algorithms),
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Anomaly detection failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Anomaly detection failed',
      error: error.message
    });
  }
});

/**
 * POST /api/analytics/correlations/analyze
 * Perform correlation analysis on log entries
 */
router.post('/correlations/analyze', async (req, res) => {
  try {
    const { entries, logType, options = {} } = req.body;

    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entries data'
      });
    }

    const mlAnalytics = new MLAnalyticsService();
    const correlations = await mlAnalytics.analyzeCorrelations(entries, options);

    res.json({
      success: true,
      correlations,
      metadata: {
        totalEntries: entries.length,
        analysisMethods: Object.keys(correlations.methods),
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Correlation analysis failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Correlation analysis failed',
      error: error.message
    });
  }
});

/**
 * POST /api/analytics/patterns/identify
 * Identify patterns in log entries
 */
router.post('/patterns/identify', async (req, res) => {
  try {
    const { entries, logType, options = {} } = req.body;

    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entries data'
      });
    }

    const advancedAnalytics = new AdvancedAnalyticsService();
    const patterns = await advancedAnalytics.performPatternAnalysis(entries, logType);

    res.json({
      success: true,
      patterns,
      metadata: {
        totalEntries: entries.length,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Pattern analysis failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Pattern analysis failed',
      error: error.message
    });
  }
});

/**
 * POST /api/analytics/predictions/generate
 * Generate predictive insights
 */
router.post('/predictions/generate', async (req, res) => {
  try {
    const { entries, logType, options = {} } = req.body;

    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entries data'
      });
    }

    const advancedAnalytics = new AdvancedAnalyticsService();
    const predictions = await advancedAnalytics.generatePredictiveInsights(entries, logType);

    res.json({
      success: true,
      predictions,
      metadata: {
        totalEntries: entries.length,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Prediction generation failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Prediction generation failed',
      error: error.message
    });
  }
});

/**
 * POST /api/analytics/security/analyze
 * Perform security analysis on log entries
 */
router.post('/security/analyze', async (req, res) => {
  try {
    const { entries, logType, options = {} } = req.body;

    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entries data'
      });
    }

    const advancedAnalytics = new AdvancedAnalyticsService();
    const security = await advancedAnalytics.performSecurityAnalysis(entries, logType);

    res.json({
      success: true,
      security,
      metadata: {
        totalEntries: entries.length,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Security analysis failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Security analysis failed',
      error: error.message
    });
  }
});

/**
 * GET /api/analytics/health
 * Health check for analytics services
 */
router.get('/health', async (req, res) => {
  try {
    const advancedAnalytics = new AdvancedAnalyticsService();
    const mlAnalytics = new MLAnalyticsService();

    res.json({
      success: true,
      message: 'Analytics services are healthy',
      services: {
        advancedAnalytics: 'operational',
        mlAnalytics: 'operational'
      },
      capabilities: {
        anomalyDetection: ['isolation_forest', 'statistical', 'density_based', 'time_series', 'behavioral'],
        correlationAnalysis: ['pearson', 'spearman', 'kendall', 'mutual_information', 'causal_inference'],
        patternAnalysis: ['recurring', 'seasonal', 'cyclical', 'emerging'],
        predictions: ['error_prediction', 'load_prediction', 'failure_prediction', 'capacity_prediction'],
        security: ['threat_detection', 'vulnerability_assessment', 'access_patterns', 'suspicious_activity']
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Analytics health check failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Analytics services health check failed',
      error: error.message
    });
  }
});

/**
 * POST /api/analytics/comprehensive
 * Perform comprehensive analytics (all methods)
 */
router.post('/comprehensive', async (req, res) => {
  try {
    const { entries, logType, options = {} } = req.body;

    if (!entries || !Array.isArray(entries)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entries data'
      });
    }

    const startTime = Date.now();
    const advancedAnalytics = new AdvancedAnalyticsService();
    const mlAnalytics = new MLAnalyticsService();

    // Run all analytics in parallel for better performance
    const [
      advancedResults,
      anomalies,
      correlations
    ] = await Promise.all([
      advancedAnalytics.performAdvancedAnalytics(entries, logType, options),
      mlAnalytics.detectAnomalies(entries, options),
      mlAnalytics.analyzeCorrelations(entries, options)
    ]);

    const processingTime = Date.now() - startTime;

    res.json({
      success: true,
      results: {
        advanced: advancedResults,
        anomalies,
        correlations
      },
      metadata: {
        totalEntries: entries.length,
        processingTime,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Comprehensive analytics failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Comprehensive analytics failed',
      error: error.message
    });
  }
});

module.exports = router;