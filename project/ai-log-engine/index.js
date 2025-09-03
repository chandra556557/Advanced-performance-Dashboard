/**
 * JMeter AI Analysis Engine
 * 
 * This is the main entry point for the self-learning AI model
 * that analyzes JMeter test results.
 */

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const tf = require('@tensorflow/tfjs-node');
const natural = require('natural');
const redis = require('redis');
const http = require('http');
const { mean, standardDeviation, linearRegression } = require('simple-statistics');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Create HTTP server
const server = http.createServer(app);

// Import modules
const { JMeterDataProcessor } = require('./data-processor');
const { PerformanceModel } = require('./models/performance-model');
const { AnomalyDetector } = require('./models/anomaly-detector');
const { PredictionEngine } = require('./prediction-engine');
const { RealTimeFeedbackLoop } = require('./real-time-feedback');

// Initialize Redis client for model storage
const redisClient = redis.createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// Connect to Redis
(async () => {
  try {
    await redisClient.connect();
    console.log('Connected to Redis successfully');
  } catch (err) {
    console.error('Redis connection error:', err);
    console.warn('Continuing without persistent storage');
  }
})();

// Initialize the AI engine components
const dataProcessor = new JMeterDataProcessor();
const performanceModel = new PerformanceModel();
const anomalyDetector = new AnomalyDetector();
const predictionEngine = new PredictionEngine(performanceModel, anomalyDetector, redisClient);

// Initialize real-time feedback loop
const realTimeFeedback = new RealTimeFeedbackLoop(predictionEngine);
realTimeFeedback.initialize(server);

// API Routes
app.post('/api/analyze', async (req, res) => {
  try {
    const { testResults } = req.body;
    if (!testResults) {
      return res.status(400).json({ error: 'Test results are required' });
    }
    
    // Process the data
    const processedData = dataProcessor.process(testResults);
    
    // Analyze the data
    const analysis = await predictionEngine.analyze(processedData);
    
    res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze test results' });
  }
});

app.post('/api/train', async (req, res) => {
  try {
    const { testResults, feedback } = req.body;
    if (!testResults) {
      return res.status(400).json({ error: 'Test results are required' });
    }
    
    // Process the data
    const processedData = dataProcessor.process(testResults);
    
    // Train the model with feedback if provided
    const trainingResult = await predictionEngine.train(processedData, feedback);
    
    res.json(trainingResult);
  } catch (error) {
    console.error('Training error:', error);
    res.status(500).json({ error: 'Failed to train model' });
  }
});

app.post('/api/predict', async (req, res) => {
  try {
    const { currentData, steps } = req.body;
    if (!currentData) {
      return res.status(400).json({ error: 'Current data is required' });
    }
    
    // Process the data
    const processedData = dataProcessor.process(currentData);
    
    // Make predictions
    const predictions = await predictionEngine.predict(processedData, steps || 5);
    
    res.json(predictions);
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ error: 'Failed to make predictions' });
  }
});

app.post('/api/feedback', async (req, res) => {
  try {
    const { predictionId, actualResults, rating } = req.body;
    if (!predictionId || !actualResults) {
      return res.status(400).json({ error: 'Prediction ID and actual results are required' });
    }
    
    // Process feedback
    const feedbackResult = await predictionEngine.processFeedback(predictionId, actualResults, rating);
    
    res.json(feedbackResult);
  } catch (error) {
    console.error('Feedback error:', error);
    res.status(500).json({ error: 'Failed to process feedback' });
  }
});

// Real-time endpoints
app.post('/api/realtime/start', (req, res) => {
  try {
    const { sessionId, initialData } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID is required' });
    }
    
    const result = realTimeFeedback.startSession(sessionId, initialData || {});
    return res.json(result);
  } catch (error) {
    console.error('Error starting real-time session:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/realtime/update', (req, res) => {
  try {
    const { sessionId, data } = req.body;
    
    if (!sessionId || !data) {
      return res.status(400).json({ 
        success: false, 
        message: 'Session ID and data are required' 
      });
    }
    
    const result = realTimeFeedback.updateSession(sessionId, data);
    return res.json(result);
  } catch (error) {
    console.error('Error updating real-time session:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/realtime/end', (req, res) => {
  try {
    const { sessionId } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'Session ID is required' });
    }
    
    const result = realTimeFeedback.endSession(sessionId);
    return res.json(result);
  } catch (error) {
    console.error('Error ending real-time session:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/realtime/sessions', (req, res) => {
  try {
    const sessions = realTimeFeedback.getActiveSessions();
    return res.json({ success: true, sessions });
  } catch (error) {
    console.error('Error getting active sessions:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

// Start the server
const PORT = process.env.AI_ENGINE_PORT || 3005;
server.listen(PORT, () => {
  console.log(`JMeter AI Analysis Engine running on port ${PORT}`);
  console.log('AI engine ready to process JMeter test results');
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = {
  app,
  server,
  dataProcessor,
  performanceModel,
  anomalyDetector,
  predictionEngine,
  realTimeFeedback
};