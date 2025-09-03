/**
 * Simplified AI Log Engine
 * A lightweight alternative to the TensorFlow.js-based engine
 * Uses statistical methods instead of deep learning
 */

const express = require('express');
const cors = require('cors');
const http = require('http');
const ss = require('simple-statistics');
const natural = require('natural');
const { DataProcessor } = require('./data-processor');
const { StatisticalModel } = require('./models/statistical-model');
const { StatisticalAnomalyDetector } = require('./models/statistical-anomaly-detector');
const { PredictionEngine } = require('./prediction-engine');
const { RealTimeFeedbackLoop } = require('./real-time-feedback');

// Initialize Express app
const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Initialize components
const dataProcessor = new DataProcessor();
const performanceModel = new StatisticalModel();
const anomalyDetector = new StatisticalAnomalyDetector();
const predictionEngine = new PredictionEngine(performanceModel, anomalyDetector, dataProcessor);
const realTimeFeedback = new RealTimeFeedbackLoop(predictionEngine);

// API Routes

// Analyze JMeter results
app.post('/api/analyze', async (req, res) => {
  try {
    const { jmeterResults } = req.body;
    if (!jmeterResults) {
      return res.status(400).json({ error: 'JMeter results are required' });
    }
    
    const analysis = await predictionEngine.analyze(jmeterResults);
    res.json(analysis);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Train model with JMeter results
app.post('/api/train', async (req, res) => {
  try {
    const { jmeterResults, options } = req.body;
    if (!jmeterResults) {
      return res.status(400).json({ error: 'JMeter results are required' });
    }
    
    const trainingResult = await predictionEngine.train(jmeterResults, options);
    res.json(trainingResult);
  } catch (error) {
    console.error('Training error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Make predictions based on JMeter results
app.post('/api/predict', async (req, res) => {
  try {
    const { jmeterResults, options } = req.body;
    if (!jmeterResults) {
      return res.status(400).json({ error: 'JMeter results are required' });
    }
    
    const prediction = await predictionEngine.predict(jmeterResults, options);
    res.json(prediction);
  } catch (error) {
    console.error('Prediction error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Process feedback for model improvement
app.post('/api/feedback', async (req, res) => {
  try {
    const { predictionId, actualResults, feedback } = req.body;
    if (!predictionId || !actualResults) {
      return res.status(400).json({ error: 'Prediction ID and actual results are required' });
    }
    
    const result = await predictionEngine.processFeedback(predictionId, actualResults, feedback);
    res.json(result);
  } catch (error) {
    console.error('Feedback processing error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Real-time session management
app.post('/api/sessions/start', (req, res) => {
  try {
    const { initialData, options } = req.body;
    const sessionId = realTimeFeedback.startSession(initialData, options);
    res.json({ sessionId });
  } catch (error) {
    console.error('Session start error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/sessions/:sessionId/update', (req, res) => {
  try {
    const { sessionId } = req.params;
    const { data } = req.body;
    realTimeFeedback.updateSession(sessionId, data);
    res.json({ success: true });
  } catch (error) {
    console.error('Session update error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/sessions/:sessionId/end', (req, res) => {
  try {
    const { sessionId } = req.params;
    realTimeFeedback.endSession(sessionId);
    res.json({ success: true });
  } catch (error) {
    console.error('Session end error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/sessions', (req, res) => {
  try {
    const sessions = realTimeFeedback.listSessions();
    res.json(sessions);
  } catch (error) {
    console.error('List sessions error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Check model status
app.get('/api/status', (req, res) => {
  try {
    const status = {
      performanceModel: performanceModel.getStatus(),
      anomalyDetector: anomalyDetector.getStatus(),
      version: '1.0.0-simplified'
    };
    res.json(status);
  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create HTTP server
const server = http.createServer(app);

// Setup WebSocket for real-time updates
realTimeFeedback.setupWebSocket(server);

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Simplified AI Log Engine running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});