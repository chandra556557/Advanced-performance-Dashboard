const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');
const path = require('path');
const fs = require('fs');
const { processFileUpload, MAX_FILE_SIZE, removeUploadedFile } = require('../utils/fileUpload');

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(process.cwd(), 'uploads/temp');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    // Add file type validation if needed
    cb(null, true);
  }
}).single('testFile');

// In-memory storage for development (replace with database in production)
let testResults = [];
let testResultId = 1;

/**
 * POST /api/test-results
 * Save a test result with file upload
 */
router.post('/', (req, res) => {
  upload(req, res, async (err) => {
    try {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            message: `File too large. Maximum size allowed is ${MAX_FILE_SIZE / (1024 * 1024)}MB`
          });
        }
        throw err;
      }

      const { testName, fileName, analysis, metadata = {}, tags = [] } = req.body;
      
      if (!testName || !fileName || !analysis) {
        return res.status(400).json({
          success: false,
          message: 'testName, fileName, and analysis are required'
        });
      }

      let fileInfo = null;
      if (req.file) {
        // Process the uploaded file with streaming
        fileInfo = await processFileUpload({
          ...req.file,
          stream: fs.createReadStream(req.file.path)
        });

        // Clean up the temp file
        fs.unlinkSync(req.file.path);
      }

      const testResult = {
        id: (testResultId++).toString(),
        testName,
        fileName,
        analysis,
        metadata,
        tags,
        fileInfo,
        timestamp: new Date().toISOString(),
        userId: req.user?.id || 'anonymous'
      };

      testResults.push(testResult);
      logger.info(`Test result saved`, { id: testResult.id, testName });

      res.json({
        success: true,
        data: { id: testResult.id, fileInfo: fileInfo ? {
          id: fileInfo.fileId,
          name: fileInfo.fileName,
          size: fileInfo.size
        } : null }
      });

    } catch (error) {
      logger.error('Error saving test result:', error);
      
      // Clean up any uploaded files if there was an error
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to save test result',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  });
});

/**
 * GET /api/test-results
 * Get test results with filtering
 */
router.get('/', async (req, res) => {
  try {
    const {
      testName,
      testEnvironment,
      testType,
      tags,
      limit = 50,
      skip = 0,
      sortBy = 'timestamp',
      sortOrder = 'desc',
      startDate,
      endDate
    } = req.query;

    let filteredResults = [...testResults];

    // Apply filters
    if (testName) {
      filteredResults = filteredResults.filter(r => 
        r.testName.toLowerCase().includes(testName.toLowerCase())
      );
    }

    if (testEnvironment) {
      filteredResults = filteredResults.filter(r => 
        r.metadata.testEnvironment === testEnvironment
      );
    }

    if (testType) {
      filteredResults = filteredResults.filter(r => 
        r.metadata.testType === testType
      );
    }

    if (tags) {
      const tagArray = tags.split(',');
      filteredResults = filteredResults.filter(r => 
        tagArray.some(tag => r.tags.includes(tag))
      );
    }

    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      filteredResults = filteredResults.filter(r => {
        const timestamp = new Date(r.timestamp);
        return timestamp >= start && timestamp <= end;
      });
    }

    // Sort results
    filteredResults.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'timestamp') {
        aValue = new Date(aValue);
        bValue = new Date(bValue);
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    // Apply pagination
    const paginatedResults = filteredResults.slice(skip, skip + parseInt(limit));

    res.json({
      success: true,
      data: {
        results: paginatedResults,
        total: filteredResults.length,
        page: Math.floor(skip / limit) + 1,
        totalPages: Math.ceil(filteredResults.length / limit)
      }
    });

  } catch (error) {
    logger.error('Failed to get test results:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get test results',
      error: error.message
    });
  }
});

/**
 * GET /api/test-results/:id
 * Get a specific test result
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const testResult = testResults.find(r => r.id === id);

    if (!testResult) {
      return res.status(404).json({
        success: false,
        message: 'Test result not found'
      });
    }

    res.json({
      success: true,
      data: testResult
    });

  } catch (error) {
    logger.error('Failed to get test result:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get test result',
      error: error.message
    });
  }
});

/**
 * GET /api/test-results/historical
 * Get historical analyses for comparison
 */
router.get('/historical', async (req, res) => {
  try {
    const { exclude, limit = 20 } = req.query;

    let excludeIds = [];
    if (exclude) {
      excludeIds = exclude.split(',');
    }

    let filteredResults = testResults.filter(r => !excludeIds.includes(r.id));

    // Sort by timestamp descending and limit
    filteredResults.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    filteredResults = filteredResults.slice(0, parseInt(limit));

    // Extract only the analysis data
    const historicalAnalyses = filteredResults.map(r => r.analysis);

    res.json({
      success: true,
      data: historicalAnalyses
    });

  } catch (error) {
    logger.error('Failed to get historical analyses:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get historical analyses',
      error: error.message
    });
  }
});

/**
 * GET /api/test-results/stats
 * Get test result statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const { days = 30 } = req.query;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(days));

    const recentResults = testResults.filter(r => 
      new Date(r.timestamp) >= cutoffDate
    );

    const stats = {
      totalTests: recentResults.length,
      uniqueTestNames: [...new Set(recentResults.map(r => r.testName))].length,
      averageResponseTime: 0,
      averageThroughput: 0,
      averageErrorRate: 0,
      testEnvironments: {},
      testTypes: {},
      tags: {}
    };

    if (recentResults.length > 0) {
      // Calculate averages
      const totalResponseTime = recentResults.reduce((sum, r) => {
        const avgResponseTime = r.analysis.results.reduce((s, result) => s + result.elapsed, 0) / r.analysis.results.length;
        return sum + avgResponseTime;
      }, 0);
      stats.averageResponseTime = totalResponseTime / recentResults.length;

      const totalThroughput = recentResults.reduce((sum, r) => sum + (r.analysis.throughput || 0), 0);
      stats.averageThroughput = totalThroughput / recentResults.length;

      const totalErrorRate = recentResults.reduce((sum, r) => sum + (r.analysis.errorRate || 0), 0);
      stats.averageErrorRate = totalErrorRate / recentResults.length;

      // Count environments, types, and tags
      recentResults.forEach(r => {
        if (r.metadata.testEnvironment) {
          stats.testEnvironments[r.metadata.testEnvironment] = (stats.testEnvironments[r.metadata.testEnvironment] || 0) + 1;
        }
        if (r.metadata.testType) {
          stats.testTypes[r.metadata.testType] = (stats.testTypes[r.metadata.testType] || 0) + 1;
        }
        r.tags.forEach(tag => {
          stats.tags[tag] = (stats.tags[tag] || 0) + 1;
        });
      });
    }

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Failed to get test result stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get test result stats',
      error: error.message
    });
  }
});

/**
 * PUT /api/test-results/:id
 * Update a test result
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { testName, metadata, tags, isPublic } = req.body;

    const testResultIndex = testResults.findIndex(r => r.id === id);

    if (testResultIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Test result not found'
      });
    }

    // Update allowed fields
    if (testName !== undefined) testResults[testResultIndex].testName = testName;
    if (metadata !== undefined) testResults[testResultIndex].metadata = metadata;
    if (tags !== undefined) testResults[testResultIndex].tags = tags;
    if (isPublic !== undefined) testResults[testResultIndex].isPublic = isPublic;

    testResults[testResultIndex].updatedAt = new Date().toISOString();

    logger.info(`Test result updated`, { id });

    res.json({
      success: true,
      data: { success: true }
    });

  } catch (error) {
    logger.error('Failed to update test result:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update test result',
      error: error.message
    });
  }
});

/**
 * DELETE /api/test-results/:id
 * Delete a test result
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const testResultIndex = testResults.findIndex(r => r.id === id);

    if (testResultIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Test result not found'
      });
    }

    testResults.splice(testResultIndex, 1);

    logger.info(`Test result deleted`, { id });

    res.json({
      success: true,
      data: { success: true }
    });

  } catch (error) {
    logger.error('Failed to delete test result:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete test result',
      error: error.message
    });
  }
});

/**
 * GET /api/test-results/similar
 * Get similar tests based on metadata
 */
router.get('/similar', async (req, res) => {
  try {
    const { testEnvironment, testType, limit = 10 } = req.query;

    let filteredResults = [...testResults];

    // Filter by environment and type
    if (testEnvironment) {
      filteredResults = filteredResults.filter(r => 
        r.metadata.testEnvironment === testEnvironment
      );
    }

    if (testType) {
      filteredResults = filteredResults.filter(r => 
        r.metadata.testType === testType
      );
    }

    // Sort by timestamp and limit
    filteredResults.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    filteredResults = filteredResults.slice(0, parseInt(limit));

    res.json({
      success: true,
      data: filteredResults
    });

  } catch (error) {
    logger.error('Failed to get similar tests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get similar tests',
      error: error.message
    });
  }
});

module.exports = router;
