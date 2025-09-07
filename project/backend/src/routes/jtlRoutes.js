import express from 'express';
import multer from 'multer';
import path from 'path';
import { promises as fs } from 'fs';
import CSVParser from '../services/csvParser.js';
import AIAnalysisEngine from '../services/aiAnalysisEngine.js';
import {  AnalysisSessionModel,  RequestRecordsModel,  AIAnalysisResultsModel,  ErrorAnalysisModel,  PerformanceMetricsModel} from '../database/models.js';
import {  JTLAnalysis,  PerformanceMetric,  AIAnomaly,  AIInsight} from '../database/database.js';
import winston from 'winston';
import {
  transformRequestRecord,
  transformPerformanceMetrics,
  transformToJTLFormat,
  transformAIAnalysis,
  transformAnalysisSession,
  batchTransform
} from '../utils/dataTransformers.js';

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.simple(),
  transports: [new winston.transports.Console()]
});

// Mock data for fallback when database is unavailable
const getMockAnalyses = () => {
  return [
    {
      id: 'a7156b6c-3e7d-4b9e-8c1f-4ecdc9bd50c7',
      filename: 'sample-load-test.jtl',
      originalFilename: 'sample-load-test.jtl',
      status: 'completed',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 3000000).toISOString(),
      totalRequests: 1000,
      avgResponseTime: 245,
      throughput: 8.5,
      errorRate: 2.1,
      insights: [
        { id: 'insight-1', category: 'performance', impact: 'medium' },
        { id: 'insight-2', category: 'errors', impact: 'low' }
      ],
      anomalies: [
        { id: 'anomaly-1', type: 'response_time', severity: 'medium' }
      ]
    },
    {
      id: 'b8267c7d-4f8e-5c0f-9d2f-5fdde0ce61d8',
      filename: 'api-performance-test.jtl',
      originalFilename: 'api-performance-test.jtl',
      status: 'completed',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      updatedAt: new Date(Date.now() - 6600000).toISOString(),
      totalRequests: 2500,
      avgResponseTime: 180,
      throughput: 12.3,
      errorRate: 0.8,
      insights: [
        { id: 'insight-3', category: 'performance', impact: 'low' }
      ],
      anomalies: []
    }
  ];
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
    files: 1
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.jtl', '.csv', '.txt'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: ${allowedExtensions.join(', ')}`));
    }
  }
});

// Initialize services
const csvParser = new CSVParser();
const aiEngine = new AIAnalysisEngine();

/**
 * POST /api/jtl/upload
 * Upload and parse JTL file
 */
router.post('/upload', upload.single('jtlFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    logger.info(`Processing uploaded file: ${req.file.originalname}`);

    // Validate file
    const validation = await csvParser.validateJTLFile(req.file.path);
    if (!validation.isValid) {
      // Clean up uploaded file
      await fs.unlink(req.file.path).catch(() => {});
      
      return res.status(400).json({
        success: false,
        error: 'Invalid JTL file format',
        details: validation.errors
      });
    }

    // Parse the file
    const parseResult = await csvParser.parseJTLFile(req.file.path);
    
    // Read file content for hash generation
    const fileContent = await fs.readFile(req.file.path);
    
    // Store analysis session in database
    const analysisSession = await AnalysisSessionModel.create({
      filename: req.file.filename,
      originalFilename: req.file.originalname,
      fileSize: req.file.size,
      fileContent: fileContent
    });

    // Update session status to processing
    await AnalysisSessionModel.updateStatus(analysisSession.id, 'processing');

    // Store individual request records
    const requestRecords = parseResult.data.map(record => ({
      timestampMs: record.timeStamp,
      elapsedTime: record.elapsed,
      label: record.label,
      responseCode: record.responseCode,
      responseMessage: record.responseMessage || '',
      threadName: record.threadName || '',
      dataType: record.dataType || '',
      success: record.success,
      failureMessage: record.failureMessage || null,
      bytesSent: record.sentBytes || 0,
      bytesReceived: record.bytes || 0,
      sentBytes: record.sentBytes || 0,
      allThreads: record.allThreads || 0,
      url: record.URL || '',
      latency: record.latency || 0,
      idleTime: record.idleTime || 0,
      connectTime: record.connectTime || 0
    }));

    // Store request records in batches
    const chunkSize = 1000;
    for (let i = 0; i < requestRecords.length; i += chunkSize) {
      const chunk = requestRecords.slice(i, i + chunkSize);
      await RequestRecordsModel.createBatch(analysisSession.id, chunk);
    }

    // Calculate and store performance metrics
    const performanceMetrics = {
      totalRequests: parseResult.metadata.validRecords,
      successfulRequests: parseResult.data.filter(r => r.success).length,
      failedRequests: parseResult.data.filter(r => !r.success).length,
      errorRate: (parseResult.data.filter(r => !r.success).length / parseResult.metadata.validRecords) * 100,
      avgResponseTime: parseResult.data.reduce((sum, r) => sum + r.elapsed, 0) / parseResult.data.length,
      minResponseTime: Math.min(...parseResult.data.map(r => r.elapsed)),
      maxResponseTime: Math.max(...parseResult.data.map(r => r.elapsed)),
      throughput: parseResult.metadata.processingTime > 0 ? Math.min(parseResult.metadata.validRecords / (parseResult.metadata.processingTime / 1000), 99999999.99) : 0,
      testDuration: Math.round((Math.max(...parseResult.data.map(r => r.timeStamp)) - Math.min(...parseResult.data.map(r => r.timeStamp))) / 1000)
    };

    // Calculate percentiles
    const sortedTimes = parseResult.data.map(r => r.elapsed).sort((a, b) => a - b);
    performanceMetrics.p50ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.5)];
    performanceMetrics.p90ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.9)];
    performanceMetrics.p95ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.95)];
    performanceMetrics.p99ResponseTime = sortedTimes[Math.floor(sortedTimes.length * 0.99)];

    // Store aggregate performance metrics
    await PerformanceMetricsModel.create(analysisSession.id, performanceMetrics);

    // Update session status to completed
    await AnalysisSessionModel.updateStatus(analysisSession.id, 'completed');

    // Clean up uploaded file
    await fs.unlink(req.file.path).catch(() => {});

    res.json({
      success: true,
      analysisId: analysisSession.id,
      metadata: parseResult.metadata,
      summary: {
        totalRecords: parseResult.metadata.validRecords,
        errorCount: parseResult.metadata.errorCount,
        processingTime: parseResult.metadata.processingTime,
        fileName: req.file.originalname,
        sessionId: analysisSession.id,
        status: 'completed'
      }
    });

  } catch (error) {
    logger.error(`JTL upload error: ${error.message}`);
    
    // Clean up uploaded file on error
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to process JTL file',
      details: error.message
    });
  }
});

/**
 * POST /api/jtl/analyze/:analysisId
 * Run AI analysis on parsed JTL data
 */
router.post('/analyze/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { analysisType = 'full' } = req.body;

    // Get analysis record
    const analysis = await JTLAnalysis.findByPk(analysisId);
    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    // Get request records for AI analysis
    const requestRecords = await RequestRecordsModel.findBySessionId(analysisId);

    if (requestRecords.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No request data found for analysis'
      });
    }

    logger.info(`Running AI analysis on ${requestRecords.length} records`);

    // Map database fields to JTL format expected by AI engine
    const jtlFormattedData = transformToJTLFormat(requestRecords);

    // Run AI analysis
    logger.info('Starting AI analysis with formatted data:', jtlFormattedData.length, 'records');
    logger.info('Sample formatted record:', JSON.stringify(jtlFormattedData[0], null, 2));
    
    let aiResults;
    try {
      aiResults = await aiEngine.analyzeJTLData(jtlFormattedData);
      logger.info('AI analysis completed successfully');
    } catch (aiError) {
      logger.error('AI analysis failed:', aiError.message);
      logger.error('AI analysis stack:', aiError.stack);
      throw aiError;
    }

    // Store AI insights from recommendations
    const insights = await AIInsight.bulkCreate(
      aiResults.recommendations.map((rec, index) => ({
        analysisId,
        category: rec.category || 'optimization',
        title: rec.title,
        description: rec.description,
        impact: rec.priority || 'medium',
        confidence: 0.8, // Default confidence
        actionItems: rec.actions || [],
        data: { expectedImpact: rec.expectedImpact || '' }
      }))
    );

    // Store anomalies
    const anomalies = await AIAnomaly.bulkCreate(
      aiResults.anomalies.map(anomaly => ({
        analysisId,
        type: anomaly.type,
        severity: anomaly.severity,
        description: anomaly.description,
        affectedSamples: anomaly.affectedSamples || 1,
        confidence: anomaly.confidence || 0.7,
        timeRange: anomaly.timeRange || { start: anomaly.timestamp, end: anomaly.timestamp },
        metrics: anomaly.metrics || {},
        recommendations: anomaly.recommendations || []
      }))
    );

    // Update analysis status
    await analysis.update({
      status: 'analyzed',
      aiAnalysisCompletedAt: new Date()
    });

    res.json({
      success: true,
      analysisId,
      results: {
        summary: aiResults.summary,
        insights: insights.length,
        anomalies: anomalies.length,
        statistics: aiResults.statistics,
        trends: aiResults.trends,
        bottlenecks: aiResults.bottlenecks,
        recommendations: aiResults.recommendations,
        riskAssessment: aiResults.riskAssessment,
        processingTime: aiResults.summary.processingTime
      }
    });

  } catch (error) {
    logger.error(`AI analysis error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to run AI analysis',
      details: error.message
    });
  }
});

/**
 * GET /api/jtl/analyses
 * Get list of all analyses
 */
router.get('/analyses', async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = status ? { status } : {};

    const { count, rows: analyses } = await JTLAnalysis.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      include: [
        {
          model: AIInsight,
          as: 'insights',
          attributes: ['id', 'category', 'impact'],
          required: false
        },
        {
          model: AIAnomaly,
          as: 'anomalies',
          attributes: ['id', 'type', 'severity'],
          required: false
        }
      ]
    });

    res.json({
      success: true,
      data: analyses,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    logger.error(`Get analyses error: ${error.message}`);
    
    // Check if it's a database connection error
    if (error.message && (error.message.includes('Connection terminated') || 
        error.message.includes('connection timeout') || 
        error.message.includes('ECONNREFUSED'))) {
      logger.warn('Database connection failed, using mock data fallback');
      
      const mockAnalyses = getMockAnalyses();
      const { page = 1, limit = 10 } = req.query;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + parseInt(limit);
      const paginatedData = mockAnalyses.slice(startIndex, endIndex);
      
      return res.json({
        success: true,
        data: paginatedData,
        pagination: {
          total: mockAnalyses.length,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(mockAnalyses.length / limit)
        },
        fallback: true,
        message: 'Using sample data - database connection unavailable'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve analyses',
      details: error.message
    });
  }
});

/**
 * GET /api/jtl/analysis/:analysisId
 * Get detailed analysis results
 */
router.get('/analysis/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;

    const analysis = await JTLAnalysis.findByPk(analysisId, {
      include: [
        {
          model: AIInsight,
          as: 'insights',
          order: [['severity', 'DESC'], ['confidence', 'DESC']]
        },
        {
          model: AIAnomaly,
          as: 'anomalies',
          order: [['timestamp', 'DESC']]
        }
      ]
    });

    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    // Get performance metrics summary using the models.js approach
    const performanceSummary = await PerformanceMetricsModel.findBySessionId(analysisId);
    const metricsCount = performanceSummary ? 1 : 0;

    res.json({
      success: true,
      data: {
        analysis: analysis.toJSON(),
        metricsCount,
        performanceSummary: performanceSummary[0] || {},
        insights: analysis.AIInsights || [],
        anomalies: analysis.AIAnomalies || []
      }
    });

  } catch (error) {
    logger.error(`Get analysis error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve analysis',
      details: error.message
    });
  }
});

/**
 * GET /api/jtl/metrics/:analysisId
 * Get performance metrics for an analysis
 */
router.get('/metrics/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;
    const { 
      page = 1, 
      limit = 1000, 
      startTime, 
      endTime, 
      label, 
      success 
    } = req.query;

    const offset = (page - 1) * limit;
    const whereClause = { analysisId };

    // Add filters
    if (startTime && endTime) {
      whereClause.timestamp = {
        [PerformanceMetric.sequelize.Op.between]: [new Date(startTime), new Date(endTime)]
      };
    }

    if (label) {
      whereClause.label = {
        [PerformanceMetric.sequelize.Op.like]: `%${label}%`
      };
    }

    if (success !== undefined) {
      whereClause.success = success === 'true';
    }

    const { count, rows: metrics } = await PerformanceMetric.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['timestamp', 'ASC']]
    });

    // Transform metrics to standardized format
    const transformedMetrics = batchTransform(metrics, transformRequestRecord);

    res.json({
      success: true,
      data: transformedMetrics,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit)
      }
    });

  } catch (error) {
    logger.error(`Get metrics error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve metrics',
      details: error.message
    });
  }
});

/**
 * DELETE /api/jtl/analysis/:analysisId
 * Delete an analysis and all related data
 */
router.delete('/analysis/:analysisId', async (req, res) => {
  try {
    const { analysisId } = req.params;

    const analysis = await JTLAnalysis.findByPk(analysisId);
    if (!analysis) {
      return res.status(404).json({
        success: false,
        error: 'Analysis not found'
      });
    }

    // Delete related data (cascading should handle this, but being explicit)
    await Promise.all([
      PerformanceMetric.destroy({ where: { analysisId } }),
      AIInsight.destroy({ where: { analysisId } }),
      AIAnomaly.destroy({ where: { analysisId } })
    ]);

    // Delete analysis
    await analysis.destroy();

    logger.info(`Deleted analysis ${analysisId}`);

    res.json({
      success: true,
      message: 'Analysis deleted successfully'
    });

  } catch (error) {
    logger.error(`Delete analysis error: ${error.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to delete analysis',
      details: error.message
    });
  }
});

/**
 * POST /api/jtl/validate
 * Validate JTL file without storing
 */
router.post('/validate', upload.single('jtlFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Validate file
    const validation = await csvParser.validateJTLFile(req.file.path);
    const stats = await csvParser.getFileStats(req.file.path);

    // Clean up uploaded file
    await fs.unlink(req.file.path).catch(() => {});

    res.json({
      success: true,
      validation,
      stats
    });

  } catch (error) {
    logger.error(`JTL validation error: ${error.message}`);
    
    // Clean up uploaded file on error
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to validate JTL file',
      details: error.message
    });
  }
});

export default router;