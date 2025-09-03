/**
 * API Routes for JMeter AI Analysis Engine
 * 
 * This module defines the API endpoints for interacting with the AI models
 * for JMeter test results analysis.
 */

const express = require('express');
const router = express.Router();
const { DataProcessor } = require('./data-processor');
const { PredictionEngine } = require('./prediction-engine');
const { PerformanceModel } = require('./models/performance-model');
const { AnomalyDetector } = require('./models/anomaly-detector');

// Initialize data processor
const dataProcessor = new DataProcessor();

// Initialize models
let predictionEngine = null;
let redisClient = null;

/**
 * Initialize the API routes and models
 * @param {Object} app - Express app
 * @param {Object} redis - Redis client
 */
const initializeRoutes = async (app, redis) => {
  console.log('Initializing AI engine API routes...');
  
  // Store Redis client
  redisClient = redis;
  
  // Initialize models
  const performanceModel = new PerformanceModel();
  const anomalyDetector = new AnomalyDetector();
  
  // Initialize prediction engine
  predictionEngine = new PredictionEngine(performanceModel, anomalyDetector, redisClient);
  await predictionEngine.initialize();
  
  // Register routes
  app.use('/api/ai', router);
  
  console.log('AI engine API routes initialized successfully');
};

/**
 * @route POST /api/ai/analyze
 * @description Analyze JMeter test results
 */
router.post('/analyze', async (req, res) => {
  try {
    const { testResults } = req.body;
    
    if (!testResults) {
      return res.status(400).json({ success: false, message: 'Test results are required' });
    }
    
    // Preprocess the data
    const processedData = dataProcessor.processJMeterData(testResults);
    
    // Analyze the data
    const analysisResults = await predictionEngine.analyze(processedData);
    
    return res.json(analysisResults);
  } catch (error) {
    console.error('Error analyzing test results:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route POST /api/ai/train
 * @description Train the AI models with new data
 */
router.post('/train', async (req, res) => {
  try {
    const { testResults, feedback } = req.body;
    
    if (!testResults) {
      return res.status(400).json({ success: false, message: 'Test results are required' });
    }
    
    // Preprocess the data
    const processedData = dataProcessor.processJMeterData(testResults);
    
    // Train the models
    const trainingResults = await predictionEngine.train(processedData, feedback);
    
    return res.json(trainingResults);
  } catch (error) {
    console.error('Error training models:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route POST /api/ai/predict
 * @description Make predictions based on current data
 */
router.post('/predict', async (req, res) => {
  try {
    const { testResults, steps } = req.body;
    
    if (!testResults) {
      return res.status(400).json({ success: false, message: 'Test results are required' });
    }
    
    // Preprocess the data
    const processedData = dataProcessor.processJMeterData(testResults);
    
    // Make predictions
    const predictionResults = await predictionEngine.predict(processedData, steps || 5);
    
    return res.json(predictionResults);
  } catch (error) {
    console.error('Error making predictions:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route POST /api/ai/feedback
 * @description Process feedback to improve the models
 */
router.post('/feedback', async (req, res) => {
  try {
    const { predictionId, actualResults, rating } = req.body;
    
    if (!predictionId || !actualResults) {
      return res.status(400).json({ 
        success: false, 
        message: 'Prediction ID and actual results are required' 
      });
    }
    
    // Process feedback
    const feedbackResults = await predictionEngine.processFeedback(
      predictionId,
      actualResults,
      rating || 3
    );
    
    return res.json(feedbackResults);
  } catch (error) {
    console.error('Error processing feedback:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route GET /api/ai/status
 * @description Get the current status of the AI models
 */
router.get('/status', async (req, res) => {
  try {
    // Get model status
    const performanceModelStatus = predictionEngine.performanceModel.getStatus();
    const anomalyDetectorStatus = predictionEngine.anomalyDetector.getStatus();
    
    // Get prediction history stats
    const predictionCount = predictionEngine.predictionHistory.length;
    const feedbackCount = predictionEngine.feedbackHistory.length;
    
    // Calculate average rating if feedback exists
    let averageRating = 0;
    if (feedbackCount > 0) {
      const totalRating = predictionEngine.feedbackHistory.reduce(
        (sum, feedback) => sum + feedback.rating, 0
      );
      averageRating = totalRating / feedbackCount;
    }
    
    return res.json({
      success: true,
      status: {
        performanceModel: performanceModelStatus,
        anomalyDetector: anomalyDetectorStatus,
        predictionCount,
        feedbackCount,
        averageRating: parseFloat(averageRating.toFixed(2)),
        adaptiveThreshold: predictionEngine.adaptiveThreshold,
        learningRate: predictionEngine.learningRate
      }
    });
  } catch (error) {
    console.error('Error getting model status:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

/**
 * @route POST /api/ai/reset
 * @description Reset the AI models to their initial state
 */
router.post('/reset', async (req, res) => {
  try {
    // Re-initialize models
    const performanceModel = new PerformanceModel();
    const anomalyDetector = new AnomalyDetector();
    
    // Re-initialize prediction engine
    predictionEngine = new PredictionEngine(performanceModel, anomalyDetector, redisClient);
    await predictionEngine.initialize();
    
    return res.json({
      success: true,
      message: 'AI models have been reset to their initial state'
    });
  } catch (error) {
    console.error('Error resetting models:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = { initializeRoutes };