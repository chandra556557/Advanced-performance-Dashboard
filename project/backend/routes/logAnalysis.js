const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs-extra');
const winston = require('winston');

const FluentdService = require('../services/FluentdService');
const LogAnalysisService = require('../services/LogAnalysisService');
const { validateLogUpload } = require('../utils/validation');
const AnalysisStore = require('../services/AnalysisStore');
const SemanticSearch = require('../services/SemanticSearchService');
const NLQuery = require('../services/NLQueryService');

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    await fs.ensureDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.log', '.txt', '.csv', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only .log, .txt, .csv, .json files are allowed.'));
    }
  }
});

/**
 * POST /api/logs/analyze
 * Upload and analyze log file using Fluentd
 */
router.post('/analyze', upload.single('logFile'), async (req, res) => {
  const analysisId = uuidv4();
  
  try {
    // Validate request
    const { error, value } = validateLogUpload(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(d => d.message)
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { logType, customPattern, timezone, outputFormat } = value;
    const filePath = req.file.path;

    logger.info(`Starting log analysis`, {
      analysisId,
      filename: req.file.originalname,
      size: req.file.size,
      logType,
      timezone
    });

    // Initialize services
    const logAnalysisService = new LogAnalysisService();
    
    // Detect log format if not specified
    let detectedLogType = logType;
    if (logType === 'auto') {
      detectedLogType = await logAnalysisService.detectLogType(filePath);
      logger.info(`Auto-detected log type: ${detectedLogType}`, { analysisId });
    }

    // Process logs directly (simplified approach)
    const analysisResult = await logAnalysisService.analyzeLogFile(
      filePath,
      detectedLogType,
      {
        timezone,
        customPattern,
        analysisId
      }
    );

    // Persist entries for semantic search and NL queries
    const entries = analysisResult.result?.entries || [];
    AnalysisStore.setEntries(analysisId, entries);
    // Build semantic index
    try {
      SemanticSearch.buildIndex(analysisId, entries);
    } catch (e) {
      logger.warn('Semantic index build failed', { analysisId, error: e.message });
    }

    // Clean up temporary files
    await fs.remove(filePath);
    
    logger.info(`Log analysis completed successfully`, {
      analysisId,
      totalEntries: analysisResult.result?.totalEntries,
      processingTime: analysisResult.metadata?.processingTime || 0
    });

    res.json({
      success: true,
      analysisId,
      detectedLogType: analysisResult.detectedLogType || detectedLogType,
      result: analysisResult.result,
      metadata: {
        originalFilename: req.file.originalname,
        fileSize: req.file.size,
        processingTime: analysisResult.metadata?.processingTime || 0,
        analyticsEnabled: analysisResult.metadata?.analyticsEnabled || {
          advanced: !!analysisResult.result?.advancedAnalytics,
          machineLearning: !!analysisResult.result?.mlAnalytics,
          ai: !!analysisResult.result?.aiInsights
        }
      }
    });

  } catch (error) {
    logger.error(`Log analysis failed`, {
      analysisId,
      error: error.message,
      stack: error.stack
    });

    // Clean up on error
    if (req.file && req.file.path) {
      await fs.remove(req.file.path).catch(() => {});
    }

    res.status(500).json({
      success: false,
      analysisId,
      message: 'Log analysis failed',
      error: error.message
    });
  }
});

/**
 * GET /api/logs/formats
 * Get supported log formats and their configurations
 */
router.get('/formats', async (req, res) => {
  try {
    const logAnalysisService = new LogAnalysisService();
    const formats = await logAnalysisService.getSupportedFormats();
    res.json({
      success: true,
      formats
    });
  } catch (error) {
    logger.error('Failed to get supported formats', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get supported formats',
      error: error.message
    });
  }
});

/**
 * POST /api/logs/validate
 * Validate log format without full processing
 */
router.post('/validate', upload.single('logFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const logAnalysisService = new LogAnalysisService();
    const validation = await logAnalysisService.validateLogFile(req.file.path, req.body.logType);
    
    // Clean up
    await fs.remove(req.file.path);

    res.json({
      success: true,
      validation
    });

  } catch (error) {
    logger.error('Log validation failed', { error: error.message });
    
    if (req.file && req.file.path) {
      await fs.remove(req.file.path).catch(() => {});
    }

    res.status(500).json({
      success: false,
      message: 'Log validation failed',
      error: error.message
    });
  }
});

/**
 * GET /api/logs/analysis/:analysisId
 * Get analysis results by ID
 */
router.get('/analysis/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const logAnalysisService = new LogAnalysisService();
    const result = await logAnalysisService.getAnalysisResult(analysisId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Analysis not found'
      });
    }

    res.json({
      success: true,
      result
    });

  } catch (error) {
    logger.error('Failed to get analysis result', { 
      analysisId: req.params.analysisId,
      error: error.message 
    });
    
    res.status(500).json({
      success: false,
      message: 'Failed to get analysis result',
      error: error.message
    });
  }
});

/**
 * POST /api/logs/sample
 * Generate sample log data for testing
 */
router.post('/sample', async (req, res) => {
  try {
    const { logType, lines = 100 } = req.body;
    
    if (!logType || !['apache', 'nginx', 'iis', 'python', 'java', 'json'].includes(logType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid log type. Supported: apache, nginx, iis, python, java, json'
      });
    }

    const logAnalysisService = new LogAnalysisService();
    const sampleData = await logAnalysisService.generateSampleLogs(logType, lines);
    
    res.json({
      success: true,
      logType,
      lines,
      data: sampleData
    });

  } catch (error) {
    logger.error('Failed to generate sample logs', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to generate sample logs',
      error: error.message
    });
  }
});

/**
 * POST /api/logs/ingest
 * Receive processed logs from Fluentd for real-time analytics
 */
router.post('/ingest', async (req, res) => {
  try {
    const logEntries = Array.isArray(req.body) ? req.body : [req.body];
    
    // Process each log entry for real-time analytics
    for (const entry of logEntries) {
      // Broadcast to WebSocket clients for real-time dashboard
      if (global.broadcastToClients) {
        global.broadcastToClients({
          type: 'realtime_log',
          data: entry,
          timestamp: new Date().toISOString()
        });
      }
      
      // Store in real-time metrics if it's a performance metric
      if (entry.response_time_ms) {
        const metric = {
          name: 'response_time',
          value: parseFloat(entry.response_time_ms),
          timestamp: new Date(entry.processed_at || entry.timestamp),
          type: 'gauge',
          tags: {
            service: entry.service_component,
            pattern: entry.request_pattern,
            severity: entry.severity
          }
        };
        
        // Add to real-time metrics (this would integrate with the existing metrics system)
        if (global.processStatsDMetric) {
          global.processStatsDMetric(metric);
        }
      }
      
      // Handle anomalies
      if (entry.alert_type === 'anomaly_detected') {
        logger.warn('Anomaly detected in real-time log stream', {
          logId: entry.log_id,
          severity: entry.alert_severity,
          message: entry.alert_message,
          anomalyScore: entry.anomaly_score
        });
        
        // Broadcast anomaly alert
        if (global.broadcastToClients) {
          global.broadcastToClients({
            type: 'anomaly_alert',
            data: {
              id: entry.log_id,
              severity: entry.alert_severity,
              message: entry.alert_message,
              score: entry.anomaly_score,
              timestamp: entry.processed_at
            },
            timestamp: new Date().toISOString()
          });
        }
      }
    }
    
    res.json({
      success: true,
      processed: logEntries.length,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to ingest logs from Fluentd', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to ingest logs',
      error: error.message
    });
  }
});

/**
 * GET /api/logs/realtime-analytics
 * Get real-time analytics dashboard data
 */
router.get('/realtime-analytics', async (req, res) => {
  try {
    const logAnalysisService = new LogAnalysisService();
    
    // Get real-time analytics data (this would be enhanced with actual ML processing)
    const analytics = {
      summary: {
        totalLogs: 0, // This would be tracked in real-time
        errorRate: 0,
        avgResponseTime: 0,
        anomaliesDetected: 0,
        lastUpdate: new Date().toISOString()
      },
      patterns: {
        topEndpoints: [],
        errorPatterns: [],
        performancePatterns: [],
        userBehaviorPatterns: []
      },
      predictions: {
        nextHourTraffic: 0,
        errorRateTrend: 'stable',
        performanceTrend: 'stable',
        anomalyRisk: 'low'
      },
      alerts: {
        active: [],
        recent: []
      }
    };
    
    res.json({
      success: true,
      analytics,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    logger.error('Failed to get real-time analytics', { error: error.message });
    res.status(500).json({
      success: false,
      message: 'Failed to get real-time analytics',
      error: error.message
    });
  }
});

/**
 * POST /api/logs/search
 * Semantic search over analyzed logs
 * Body: { analysisId: string, query: string, topK?: number }
 */
router.post('/search', async (req, res) => {
  try {
    const { analysisId, query, topK = 10 } = req.body || {};
    if (!analysisId || !query) {
      return res.status(400).json({ success: false, message: 'analysisId and query are required' });
    }
    if (!AnalysisStore.hasEntries(analysisId)) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }

    const results = SemanticSearch.search(analysisId, query, Math.min(Math.max(topK, 1), 50));
    res.json({ success: true, analysisId, query, results });
  } catch (error) {
    logger.error('Semantic search failed', { error: error.message });
    res.status(500).json({ success: false, message: 'Semantic search failed', error: error.message });
  }
});

/**
 * POST /api/logs/nl-query
 * Natural-language to query with summarization
 * Body: { analysisId: string, prompt: string, limit?: number }
 */
router.post('/nl-query', async (req, res) => {
  try {
    const { analysisId, prompt, limit = 100 } = req.body || {};
    if (!analysisId || !prompt) {
      return res.status(400).json({ success: false, message: 'analysisId and prompt are required' });
    }
    const entries = AnalysisStore.getEntries(analysisId);
    if (!entries) {
      return res.status(404).json({ success: false, message: 'Analysis not found' });
    }

    const filter = NLQuery.parseQuery(prompt);
    const filtered = entries.filter(filter).slice(0, Math.min(Math.max(limit, 1), 1000));
    const summary = NLQuery.summarize(filtered);

    res.json({ success: true, analysisId, prompt, count: filtered.length, summary, samples: filtered.slice(0, 10) });
  } catch (error) {
    logger.error('NL query failed', { error: error.message });
    res.status(500).json({ success: false, message: 'NL query failed', error: error.message });
  }
});

module.exports = router;