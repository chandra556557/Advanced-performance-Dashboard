const express = require('express');
const { v4: uuidv4 } = require('uuid');
const winston = require('winston');

const EnhancedLogAIEngine = require('../services/EnhancedLogAIEngine');
const AdvancedAnalyticsService = require('../services/AdvancedAnalyticsService');
const MLAnalyticsService = require('../services/MLAnalyticsService');

const router = express.Router();
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()]
});

// Initialize AI services
const aiEngine = new EnhancedLogAIEngine();
const analyticsService = new AdvancedAnalyticsService();
const mlService = new MLAnalyticsService();

/**
 * POST /api/ai/insights
 * Generate AI insights for JMeter analysis data
 */
router.post('/insights', async (req, res) => {
  const analysisId = uuidv4();
  
  try {
    const { analysisData, options = {} } = req.body;

    if (!analysisData || !analysisData.results) {
      return res.status(400).json({
        success: false,
        message: 'Analysis data is required'
      });
    }

    logger.info(`Starting AI insights generation`, { analysisId });

    // Generate AI insights
    const insights = await aiEngine.generateInsights(analysisData, options);

    logger.info(`AI insights generated successfully`, { analysisId });

    res.json({
      success: true,
      data: {
        analysisId,
        insights,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('AI insights generation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI insights',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/visualization
 * Generate AI-powered visualizations and patterns
 */
router.post('/visualization', async (req, res) => {
  const analysisId = uuidv4();
  
  try {
    const { analysisData, visualizationType = 'comprehensive' } = req.body;

    if (!analysisData || !analysisData.results) {
      return res.status(400).json({
        success: false,
        message: 'Analysis data is required'
      });
    }

    logger.info(`Starting AI visualization generation`, { analysisId, visualizationType });

    // Generate visualizations
    const visualizations = await analyticsService.generateVisualizations(analysisData, visualizationType);

    logger.info(`AI visualizations generated successfully`, { analysisId });

    res.json({
      success: true,
      data: {
        analysisId,
        visualizations,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('AI visualization generation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate AI visualizations',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/adaptive-learning/train
 * Train adaptive learning models with new data
 */
router.post('/adaptive-learning/train', async (req, res) => {
  const trainingId = uuidv4();
  
  try {
    const { trainingData, modelType = 'all' } = req.body;

    if (!trainingData || !Array.isArray(trainingData)) {
      return res.status(400).json({
        success: false,
        message: 'Training data array is required'
      });
    }

    logger.info(`Starting adaptive learning training`, { trainingId, modelType, dataPoints: trainingData.length });

    // Train models
    const trainingResults = await mlService.trainAdaptiveModels(trainingData, modelType);

    logger.info(`Adaptive learning training completed`, { trainingId });

    res.json({
      success: true,
      data: {
        trainingId,
        results: trainingResults,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Adaptive learning training failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to train adaptive learning models',
      error: error.message
    });
  }
});

/**
 * GET /api/ai/adaptive-learning/models
 * Get current adaptive learning model status and metrics
 */
router.get('/adaptive-learning/models', async (req, res) => {
  try {
    const { modelType } = req.query;

    logger.info(`Fetching adaptive learning models`, { modelType });

    // Get model status
    const modelStatus = await mlService.getModelStatus(modelType);

    res.json({
      success: true,
      data: {
        models: modelStatus,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Failed to fetch adaptive learning models:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch adaptive learning models',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/adaptive-learning/predict
 * Make predictions using trained adaptive learning models
 */
router.post('/adaptive-learning/predict', async (req, res) => {
  const predictionId = uuidv4();
  
  try {
    const { inputData, modelType = 'all' } = req.body;

    if (!inputData) {
      return res.status(400).json({
        success: false,
        message: 'Input data is required'
      });
    }

    logger.info(`Making adaptive learning predictions`, { predictionId, modelType });

    // Make predictions
    const predictions = await mlService.makePredictions(inputData, modelType);

    logger.info(`Adaptive learning predictions completed`, { predictionId });

    res.json({
      success: true,
      data: {
        predictionId,
        predictions,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Adaptive learning prediction failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to make predictions',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/adaptive-learning/reset
 * Reset adaptive learning models
 */
router.post('/adaptive-learning/reset', async (req, res) => {
  try {
    const { modelType = 'all' } = req.body;

    logger.info(`Resetting adaptive learning models`, { modelType });

    // Reset models
    await mlService.resetModels(modelType);

    res.json({
      success: true,
      message: 'Adaptive learning models reset successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    logger.error('Failed to reset adaptive learning models:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset adaptive learning models',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/patterns/detect
 * Detect patterns in analysis data
 */
router.post('/patterns/detect', async (req, res) => {
  const patternId = uuidv4();
  
  try {
    const { analysisData, patternTypes = ['performance', 'error', 'temporal'] } = req.body;

    if (!analysisData || !analysisData.results) {
      return res.status(400).json({
        success: false,
        message: 'Analysis data is required'
      });
    }

    logger.info(`Detecting patterns`, { patternId, patternTypes });

    // Detect patterns
    const patterns = await aiEngine.detectPatterns(analysisData, patternTypes);

    logger.info(`Pattern detection completed`, { patternId, patternsFound: patterns.length });

    res.json({
      success: true,
      data: {
        patternId,
        patterns,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Pattern detection failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to detect patterns',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/anomalies/detect
 * Detect anomalies in analysis data
 */
router.post('/anomalies/detect', async (req, res) => {
  const anomalyId = uuidv4();
  
  try {
    const { analysisData, anomalyTypes = ['performance', 'error', 'statistical'] } = req.body;

    if (!analysisData || !analysisData.results) {
      return res.status(400).json({
        success: false,
        message: 'Analysis data is required'
      });
    }

    logger.info(`Detecting anomalies`, { anomalyId, anomalyTypes });

    // Detect anomalies
    const anomalies = await aiEngine.detectAnomalies(analysisData, anomalyTypes);

    logger.info(`Anomaly detection completed`, { anomalyId, anomaliesFound: anomalies.length });

    res.json({
      success: true,
      data: {
        anomalyId,
        anomalies,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Anomaly detection failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to detect anomalies',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/predictions/generate
 * Generate predictions based on analysis data
 */
router.post('/predictions/generate', async (req, res) => {
  const predictionId = uuidv4();
  
  try {
    const { analysisData, predictionTypes = ['performance', 'capacity', 'failure'] } = req.body;

    if (!analysisData || !analysisData.results) {
      return res.status(400).json({
        success: false,
        message: 'Analysis data is required'
      });
    }

    logger.info(`Generating predictions`, { predictionId, predictionTypes });

    // Generate predictions
    const predictions = await aiEngine.generatePredictions(analysisData, predictionTypes);

    logger.info(`Prediction generation completed`, { predictionId, predictionsGenerated: predictions.length });

    res.json({
      success: true,
      data: {
        predictionId,
        predictions,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Prediction generation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate predictions',
      error: error.message
    });
  }
});

/**
 * POST /api/ai/recommendations/generate
 * Generate AI recommendations for optimization
 */
router.post('/recommendations/generate', async (req, res) => {
  const recommendationId = uuidv4();
  
  try {
    const { analysisData, recommendationTypes = ['performance', 'security', 'optimization'] } = req.body;

    if (!analysisData || !analysisData.results) {
      return res.status(400).json({
        success: false,
        message: 'Analysis data is required'
      });
    }

    logger.info(`Generating recommendations`, { recommendationId, recommendationTypes });

    // Generate recommendations
    const recommendations = await aiEngine.generateRecommendations(analysisData, recommendationTypes);

    logger.info(`Recommendation generation completed`, { recommendationId, recommendationsGenerated: recommendations.length });

    res.json({
      success: true,
      data: {
        recommendationId,
        recommendations,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Recommendation generation failed:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate recommendations',
      error: error.message
    });
  }
});

/**
 * GET /api/ai/health
 * Check AI services health
 */
router.get('/health', async (req, res) => {
  try {
    const healthStatus = {
      aiEngine: await aiEngine.healthCheck(),
      analyticsService: await analyticsService.healthCheck(),
      mlService: await mlService.healthCheck(),
      timestamp: new Date().toISOString()
    };

    const allHealthy = Object.values(healthStatus).every(status => 
      status && status.status === 'healthy'
    );

    res.json({
      success: true,
      data: {
        status: allHealthy ? 'healthy' : 'degraded',
        services: healthStatus
      }
    });

  } catch (error) {
    logger.error('AI health check failed:', error);
    res.status(500).json({
      success: false,
      message: 'AI health check failed',
      error: error.message
    });
  }
});

module.exports = router;
