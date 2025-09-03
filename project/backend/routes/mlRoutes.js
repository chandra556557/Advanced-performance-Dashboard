const express = require('express');
const router = express.Router();
const mlService = require('../services/mlService');
// Simplified validation without express-validator

/**
 * @route   POST /api/ml/train
 * @desc    Train a new ML model
 * @access  Private
 */
router.post('/train', async (req, res) => {
  try {
    const { features, labels, options = {} } = req.body;
    
    // Simple validation
    if (!features || !Array.isArray(features)) {
      return res.status(400).json({ error: 'Features are required and must be an array' });
    }
    if (!labels || !Array.isArray(labels)) {
      return res.status(400).json({ error: 'Labels are required and must be an array' });
    }
    
    const result = await mlService.trainClassificationModel(
      features,
      labels,
      options
    );

    res.json(result);
  } catch (error) {
    console.error('Error training model:', error);
    res.status(500).json({ 
      error: 'Failed to train model',
      details: error.message 
    });
    }
  }
);

/**
 * @route   POST /api/ml/cluster
 * @desc    Perform clustering on data
 * @access  Private
 */
router.post('/cluster', async (req, res) => {
  try {
    const { data, options = {} } = req.body;
    
    // Simple validation
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Data is required and must be an array' });
    }
    
    const result = await mlService.performClustering(data, options);
    
    res.json(result);
    
  } catch (error) {
    console.error('Error performing clustering:', error);
    res.status(500).json({ 
      error: 'Failed to perform clustering',
      details: error.message 
    });
  }
});

/**
 * @route   GET /api/ml/models
 * @desc    List all available models
 * @access  Private
 */
router.get('/models', async (req, res) => {
  try {
    const models = [];
    for (const [id, model] of mlService.models.entries()) {
      models.push({
        id,
        type: model.constructor.name,
        trainedAt: model.trainedAt || 'Unknown'
      });
    }
    res.json({ models });
  } catch (error) {
    console.error('Error listing models:', error);
    res.status(500).json({ error: 'Failed to list models' });
  }
});

/**
 * @route   POST /api/ml/predict
 * @desc    Make predictions using a trained model
 * @access  Private
 */
router.post('/predict', async (req, res) => {
  try {
    const { modelId, features, predictionType = 'performance' } = req.body;
    
    // Simple validation
    if (!features || !Array.isArray(features)) {
      return res.status(400).json({ error: 'Features are required and must be an array' });
    }
    
    const result = await mlService.predict(modelId || 'default', features, predictionType);
    
    res.json(result);
  } catch (error) {
    console.error('Error making prediction:', error);
    res.status(500).json({ 
      error: 'Failed to make prediction',
      details: error.message 
    });
  }
});

/**
 * @route   POST /api/ml/forecast
 * @desc    Generate performance forecasts
 * @access  Private
 */
router.post('/forecast', async (req, res) => {
  try {
    const { data, horizon = 24, forecastType = 'performance' } = req.body;
    
    // Simple validation
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Historical data is required and must be an array' });
    }
    
    const result = await mlService.generateForecast(data, horizon, forecastType);
    
    res.json(result);
  } catch (error) {
    console.error('Error generating forecast:', error);
    res.status(500).json({ 
      error: 'Failed to generate forecast',
      details: error.message 
    });
  }
});

/**
 * @route   POST /api/ml/anomaly-detection
 * @desc    Detect anomalies in performance data
 * @access  Private
 */
router.post('/anomaly-detection', async (req, res) => {
  try {
    const { data, sensitivity = 'medium' } = req.body;
    
    // Simple validation
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Data is required and must be an array' });
    }
    
    const result = await mlService.detectAnomalies(data, sensitivity);
    
    res.json(result);
  } catch (error) {
    console.error('Error detecting anomalies:', error);
    res.status(500).json({ 
      error: 'Failed to detect anomalies',
      details: error.message 
    });
  }
});

/**
 * @route   GET /api/ml/predictions/performance
 * @desc    Get performance predictions and insights
 * @access  Private
 */
router.get('/predictions/performance', async (req, res) => {
  try {
    const { horizon = 24 } = req.query;
    
    const result = await mlService.getPerformancePredictions(parseInt(horizon));
    
    res.json(result);
  } catch (error) {
    console.error('Error getting performance predictions:', error);
    res.status(500).json({ 
      error: 'Failed to get performance predictions',
      details: error.message 
    });
  }
});

module.exports = router;
