/**
 * Real-time Feedback Loop
 * 
 * This module implements the real-time prediction and feedback loop
 * for continuous learning from JMeter test results.
 */

const WebSocket = require('ws');
const { DataProcessor } = require('./data-processor');

class RealTimeFeedbackLoop {
  constructor(predictionEngine, options = {}) {
    this.predictionEngine = predictionEngine;
    this.dataProcessor = new DataProcessor();
    this.options = {
      predictionInterval: options.predictionInterval || 30000, // 30 seconds
      feedbackWindow: options.feedbackWindow || 300000, // 5 minutes
      minDataPoints: options.minDataPoints || 10,
      maxPredictionSteps: options.maxPredictionSteps || 5,
      autoTrainInterval: options.autoTrainInterval || 3600000, // 1 hour
      ...options
    };
    
    this.activeSessions = new Map();
    this.predictionIntervals = new Map();
    this.autoTrainIntervals = new Map();
    this.wss = null;
    this.isInitialized = false;
  }

  /**
   * Initialize the real-time feedback loop
   * @param {Object} server - HTTP server instance
   */
  initialize(server) {
    if (this.isInitialized) {
      console.log('Real-time feedback loop already initialized');
      return;
    }
    
    console.log('Initializing real-time feedback loop...');
    
    // Initialize WebSocket server
    this.wss = new WebSocket.Server({ server });
    
    // Set up WebSocket connection handling
    this.wss.on('connection', this._handleConnection.bind(this));
    
    this.isInitialized = true;
    console.log('Real-time feedback loop initialized successfully');
  }

  /**
   * Start a new real-time analysis session
   * @param {string} sessionId - Session identifier
   * @param {Object} initialData - Initial JMeter data
   * @returns {Object} Session information
   */
  startSession(sessionId, initialData) {
    console.log(`Starting real-time analysis session: ${sessionId}`);
    
    if (this.activeSessions.has(sessionId)) {
      // Session already exists, update it
      const session = this.activeSessions.get(sessionId);
      session.lastUpdated = Date.now();
      session.dataPoints.push({
        timestamp: Date.now(),
        data: initialData
      });
      
      // Limit data points to prevent memory issues
      if (session.dataPoints.length > 1000) {
        session.dataPoints.shift();
      }
      
      return { 
        success: true, 
        sessionId, 
        message: 'Session updated', 
        dataPoints: session.dataPoints.length 
      };
    }
    
    // Create new session
    const newSession = {
      id: sessionId,
      created: Date.now(),
      lastUpdated: Date.now(),
      dataPoints: [{
        timestamp: Date.now(),
        data: initialData
      }],
      predictions: [],
      feedback: [],
      clients: new Set(),
      status: 'active'
    };
    
    this.activeSessions.set(sessionId, newSession);
    
    // Start prediction interval for this session
    this._startPredictionInterval(sessionId);
    
    // Start auto-train interval for this session
    this._startAutoTrainInterval(sessionId);
    
    return { 
      success: true, 
      sessionId, 
      message: 'Session started', 
      dataPoints: 1 
    };
  }

  /**
   * Update a real-time analysis session with new data
   * @param {string} sessionId - Session identifier
   * @param {Object} newData - New JMeter data
   * @returns {Object} Update status
   */
  updateSession(sessionId, newData) {
    if (!this.activeSessions.has(sessionId)) {
      return { success: false, message: 'Session not found' };
    }
    
    const session = this.activeSessions.get(sessionId);
    session.lastUpdated = Date.now();
    
    // Add new data point
    session.dataPoints.push({
      timestamp: Date.now(),
      data: newData
    });
    
    // Limit data points to prevent memory issues
    if (session.dataPoints.length > 1000) {
      session.dataPoints.shift();
    }
    
    // Check if we should make an immediate prediction
    if (session.dataPoints.length % 5 === 0) {
      this._makePrediction(sessionId);
    }
    
    return { 
      success: true, 
      sessionId, 
      dataPoints: session.dataPoints.length 
    };
  }

  /**
   * End a real-time analysis session
   * @param {string} sessionId - Session identifier
   * @returns {Object} Session summary
   */
  endSession(sessionId) {
    if (!this.activeSessions.has(sessionId)) {
      return { success: false, message: 'Session not found' };
    }
    
    const session = this.activeSessions.get(sessionId);
    session.status = 'completed';
    session.endTime = Date.now();
    
    // Stop intervals
    this._stopPredictionInterval(sessionId);
    this._stopAutoTrainInterval(sessionId);
    
    // Notify connected clients
    this._broadcastToSession(sessionId, {
      type: 'session_ended',
      sessionId,
      timestamp: Date.now()
    });
    
    // Generate session summary
    const summary = this._generateSessionSummary(sessionId);
    
    // Remove session after a delay to allow clients to get final data
    setTimeout(() => {
      this.activeSessions.delete(sessionId);
      console.log(`Session ${sessionId} removed from memory`);
    }, 300000); // 5 minutes
    
    return summary;
  }

  /**
   * Submit feedback for a prediction
   * @param {string} sessionId - Session identifier
   * @param {string} predictionId - Prediction identifier
   * @param {Object} actualResults - Actual results that occurred
   * @param {number} rating - User rating (1-5)
   * @returns {Object} Feedback processing results
   */
  async submitFeedback(sessionId, predictionId, actualResults, rating) {
    if (!this.activeSessions.has(sessionId)) {
      return { success: false, message: 'Session not found' };
    }
    
    const session = this.activeSessions.get(sessionId);
    
    // Find the prediction
    const predictionIndex = session.predictions.findIndex(p => p.id === predictionId);
    if (predictionIndex === -1) {
      return { success: false, message: 'Prediction not found' };
    }
    
    // Process feedback through prediction engine
    const feedbackResult = await this.predictionEngine.processFeedback(
      predictionId,
      actualResults,
      rating
    );
    
    // Store feedback in session
    session.feedback.push({
      predictionId,
      timestamp: Date.now(),
      actualResults,
      rating,
      improvementMetrics: feedbackResult.improvementMetrics
    });
    
    // Update prediction with feedback
    session.predictions[predictionIndex].hasFeedback = true;
    session.predictions[predictionIndex].feedbackRating = rating;
    
    // Broadcast feedback to connected clients
    this._broadcastToSession(sessionId, {
      type: 'feedback_processed',
      sessionId,
      predictionId,
      timestamp: Date.now(),
      rating,
      improvementMetrics: feedbackResult.improvementMetrics
    });
    
    return {
      success: true,
      sessionId,
      predictionId,
      feedbackProcessed: true,
      improvementMetrics: feedbackResult.improvementMetrics
    };
  }

  /**
   * Get active sessions information
   * @returns {Array} Active sessions
   */
  getActiveSessions() {
    const sessions = [];
    
    for (const [sessionId, session] of this.activeSessions.entries()) {
      sessions.push({
        id: sessionId,
        created: session.created,
        lastUpdated: session.lastUpdated,
        dataPoints: session.dataPoints.length,
        predictions: session.predictions.length,
        feedback: session.feedback.length,
        clients: session.clients.size,
        status: session.status
      });
    }
    
    return sessions;
  }

  /**
   * Handle new WebSocket connection
   * @private
   */
  _handleConnection(ws, req) {
    console.log('New WebSocket connection established');
    
    // Extract session ID from URL query parameters
    const url = new URL(req.url, 'http://localhost');
    const sessionId = url.searchParams.get('sessionId');
    
    if (!sessionId) {
      console.log('WebSocket connection without sessionId, closing');
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Session ID is required'
      }));
      ws.close();
      return;
    }
    
    // Check if session exists
    if (!this.activeSessions.has(sessionId)) {
      console.log(`WebSocket connection for unknown session ${sessionId}, closing`);
      ws.send(JSON.stringify({
        type: 'error',
        message: 'Session not found'
      }));
      ws.close();
      return;
    }
    
    // Add client to session
    const session = this.activeSessions.get(sessionId);
    session.clients.add(ws);
    
    console.log(`Client connected to session ${sessionId}, total clients: ${session.clients.size}`);
    
    // Send session info to client
    ws.send(JSON.stringify({
      type: 'session_info',
      sessionId,
      dataPoints: session.dataPoints.length,
      predictions: session.predictions.length,
      status: session.status
    }));
    
    // Send last 5 predictions if available
    const recentPredictions = session.predictions.slice(-5);
    if (recentPredictions.length > 0) {
      ws.send(JSON.stringify({
        type: 'recent_predictions',
        predictions: recentPredictions
      }));
    }
    
    // Handle client messages
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        
        if (data.type === 'request_prediction') {
          // Client is requesting a new prediction
          this._makePrediction(sessionId);
        } else if (data.type === 'feedback') {
          // Client is submitting feedback
          this.submitFeedback(
            sessionId,
            data.predictionId,
            data.actualResults,
            data.rating
          );
        }
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid message format'
        }));
      }
    });
    
    // Handle client disconnect
    ws.on('close', () => {
      if (this.activeSessions.has(sessionId)) {
        const session = this.activeSessions.get(sessionId);
        session.clients.delete(ws);
        console.log(`Client disconnected from session ${sessionId}, remaining clients: ${session.clients.size}`);
      }
    });
  }

  /**
   * Start prediction interval for a session
   * @private
   */
  _startPredictionInterval(sessionId) {
    // Clear any existing interval
    this._stopPredictionInterval(sessionId);
    
    // Create new interval
    const intervalId = setInterval(() => {
      this._makePrediction(sessionId);
    }, this.options.predictionInterval);
    
    this.predictionIntervals.set(sessionId, intervalId);
    console.log(`Started prediction interval for session ${sessionId}`);
  }

  /**
   * Stop prediction interval for a session
   * @private
   */
  _stopPredictionInterval(sessionId) {
    if (this.predictionIntervals.has(sessionId)) {
      clearInterval(this.predictionIntervals.get(sessionId));
      this.predictionIntervals.delete(sessionId);
      console.log(`Stopped prediction interval for session ${sessionId}`);
    }
  }

  /**
   * Start auto-train interval for a session
   * @private
   */
  _startAutoTrainInterval(sessionId) {
    // Clear any existing interval
    this._stopAutoTrainInterval(sessionId);
    
    // Create new interval
    const intervalId = setInterval(() => {
      this._autoTrainModel(sessionId);
    }, this.options.autoTrainInterval);
    
    this.autoTrainIntervals.set(sessionId, intervalId);
    console.log(`Started auto-train interval for session ${sessionId}`);
  }

  /**
   * Stop auto-train interval for a session
   * @private
   */
  _stopAutoTrainInterval(sessionId) {
    if (this.autoTrainIntervals.has(sessionId)) {
      clearInterval(this.autoTrainIntervals.get(sessionId));
      this.autoTrainIntervals.delete(sessionId);
      console.log(`Stopped auto-train interval for session ${sessionId}`);
    }
  }

  /**
   * Make a prediction for a session
   * @private
   */
  async _makePrediction(sessionId) {
    if (!this.activeSessions.has(sessionId)) {
      console.log(`Cannot make prediction: Session ${sessionId} not found`);
      return;
    }
    
    const session = this.activeSessions.get(sessionId);
    
    // Check if we have enough data points
    if (session.dataPoints.length < this.options.minDataPoints) {
      console.log(`Not enough data points for prediction in session ${sessionId}`);
      return;
    }
    
    try {
      // Extract recent data points
      const recentDataPoints = session.dataPoints.slice(-20);
      const jmeterData = recentDataPoints.map(point => point.data);
      
      // Process data for prediction
      const processedData = this.dataProcessor.processJMeterData(jmeterData);
      
      // Make prediction
      const predictionResults = await this.predictionEngine.predict(
        processedData,
        this.options.maxPredictionSteps
      );
      
      if (!predictionResults.success) {
        console.error(`Prediction failed for session ${sessionId}:`, predictionResults.message);
        return;
      }
      
      // Add prediction to session
      const prediction = {
        id: predictionResults.predictionId,
        timestamp: Date.now(),
        predictions: predictionResults.predictions,
        confidence: predictionResults.confidence,
        metadata: predictionResults.metadata,
        hasFeedback: false
      };
      
      session.predictions.push(prediction);
      
      // Limit predictions to prevent memory issues
      if (session.predictions.length > 100) {
        session.predictions.shift();
      }
      
      // Broadcast prediction to connected clients
      this._broadcastToSession(sessionId, {
        type: 'new_prediction',
        sessionId,
        prediction
      });
      
      console.log(`Made prediction for session ${sessionId}`);
    } catch (error) {
      console.error(`Error making prediction for session ${sessionId}:`, error);
    }
  }

  /**
   * Auto-train model with session data
   * @private
   */
  async _autoTrainModel(sessionId) {
    if (!this.activeSessions.has(sessionId)) {
      console.log(`Cannot auto-train: Session ${sessionId} not found`);
      return;
    }
    
    const session = this.activeSessions.get(sessionId);
    
    // Check if we have enough data points
    if (session.dataPoints.length < this.options.minDataPoints * 2) {
      console.log(`Not enough data points for auto-training in session ${sessionId}`);
      return;
    }
    
    try {
      console.log(`Auto-training models for session ${sessionId}`);
      
      // Extract all data points
      const jmeterData = session.dataPoints.map(point => point.data);
      
      // Process data for training
      const processedData = this.dataProcessor.processJMeterData(jmeterData);
      
      // Get feedback if available
      const feedback = session.feedback.length > 0 ? 
        session.feedback[session.feedback.length - 1] : null;
      
      // Train the models
      const trainingResults = await this.predictionEngine.train(processedData, feedback);
      
      if (!trainingResults.success) {
        console.error(`Auto-training failed for session ${sessionId}:`, trainingResults.message);
        return;
      }
      
      // Broadcast training results to connected clients
      this._broadcastToSession(sessionId, {
        type: 'model_trained',
        sessionId,
        timestamp: Date.now(),
        trainingResults: {
          performanceModel: trainingResults.performanceModel,
          anomalyDetector: trainingResults.anomalyDetector
        }
      });
      
      console.log(`Auto-trained models for session ${sessionId}`);
    } catch (error) {
      console.error(`Error auto-training for session ${sessionId}:`, error);
    }
  }

  /**
   * Broadcast message to all clients in a session
   * @private
   */
  _broadcastToSession(sessionId, message) {
    if (!this.activeSessions.has(sessionId)) {
      return;
    }
    
    const session = this.activeSessions.get(sessionId);
    const messageStr = JSON.stringify(message);
    
    for (const client of session.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(messageStr);
      }
    }
  }

  /**
   * Generate session summary
   * @private
   */
  _generateSessionSummary(sessionId) {
    if (!this.activeSessions.has(sessionId)) {
      return { success: false, message: 'Session not found' };
    }
    
    const session = this.activeSessions.get(sessionId);
    const duration = session.endTime ? (session.endTime - session.created) : (Date.now() - session.created);
    
    // Calculate prediction accuracy if we have feedback
    let predictionAccuracy = null;
    if (session.feedback.length > 0) {
      const totalRating = session.feedback.reduce((sum, f) => sum + f.rating, 0);
      predictionAccuracy = totalRating / session.feedback.length / 5; // Normalize to 0-1
    }
    
    // Calculate anomaly rate if we have predictions
    let anomalyRate = null;
    if (session.predictions.length > 0) {
      const anomalyCounts = session.predictions
        .filter(p => p.anomalies)
        .reduce((sum, p) => sum + p.anomalies.length, 0);
      
      anomalyRate = anomalyCounts / session.predictions.length;
    }
    
    return {
      success: true,
      sessionId,
      summary: {
        created: session.created,
        ended: session.endTime,
        duration: duration,
        durationMinutes: Math.round(duration / 60000),
        dataPoints: session.dataPoints.length,
        predictions: session.predictions.length,
        feedback: session.feedback.length,
        predictionAccuracy,
        anomalyRate,
        status: session.status
      }
    };
  }
}

module.exports = { RealTimeFeedbackLoop };