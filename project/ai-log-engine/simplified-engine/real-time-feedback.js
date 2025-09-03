/**
 * Real-Time Feedback Loop for Simplified AI Log Engine
 * Handles WebSocket connections and real-time analysis sessions
 */

const { WebSocketServer } = require('ws');

class RealTimeFeedbackLoop {
  /**
   * Create a new RealTimeFeedbackLoop instance
   * @param {Object} predictionEngine - The prediction engine
   */
  constructor(predictionEngine) {
    this.predictionEngine = predictionEngine;
    this.sessions = new Map();
    this.wss = null;
    this.clients = new Map();
    this.sessionIntervals = new Map();
  }

  /**
   * Setup WebSocket server for real-time communication
   * @param {Object} server - HTTP server instance
   */
  setupWebSocket(server) {
    this.wss = new WebSocketServer({ server });

    this.wss.on('connection', (ws) => {
      const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      this.clients.set(clientId, ws);

      ws.on('message', async (message) => {
        try {
          const data = JSON.parse(message);
          const { action, sessionId, payload } = data;

          switch (action) {
            case 'subscribe':
              this.subscribeClient(clientId, sessionId);
              break;
            case 'unsubscribe':
              this.unsubscribeClient(clientId, sessionId);
              break;
            case 'feedback':
              if (sessionId && payload) {
                await this.submitFeedback(sessionId, payload);
              }
              break;
            default:
              console.warn(`Unknown WebSocket action: ${action}`);
          }
        } catch (error) {
          console.error('WebSocket message error:', error);
          ws.send(JSON.stringify({ error: error.message }));
        }
      });

      ws.on('close', () => {
        // Remove client subscriptions
        this.sessions.forEach((session, sessionId) => {
          if (session.subscribers.has(clientId)) {
            session.subscribers.delete(clientId);
          }
        });
        this.clients.delete(clientId);
      });

      // Send initial connection confirmation
      ws.send(JSON.stringify({
        type: 'connection',
        clientId,
        timestamp: new Date().toISOString()
      }));
    });
  }

  /**
   * Subscribe a client to a session
   * @param {String} clientId - Client identifier
   * @param {String} sessionId - Session identifier
   */
  subscribeClient(clientId, sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      const client = this.clients.get(clientId);
      if (client) {
        client.send(JSON.stringify({
          type: 'error',
          message: `Session ${sessionId} not found`,
          timestamp: new Date().toISOString()
        }));
      }
      return;
    }

    // Add client to session subscribers
    session.subscribers.add(clientId);

    // Send session info to client
    const client = this.clients.get(clientId);
    if (client) {
      client.send(JSON.stringify({
        type: 'session_info',
        sessionId,
        startTime: session.startTime,
        lastUpdateTime: session.lastUpdateTime,
        options: session.options,
        timestamp: new Date().toISOString()
      }));

      // Send latest analysis if available
      if (session.latestAnalysis) {
        client.send(JSON.stringify({
          type: 'analysis_update',
          sessionId,
          analysis: session.latestAnalysis,
          timestamp: new Date().toISOString()
        }));
      }
    }
  }

  /**
   * Unsubscribe a client from a session
   * @param {String} clientId - Client identifier
   * @param {String} sessionId - Session identifier
   */
  unsubscribeClient(clientId, sessionId) {
    const session = this.sessions.get(sessionId);
    if (session && session.subscribers.has(clientId)) {
      session.subscribers.delete(clientId);
    }
  }

  /**
   * Start a new real-time analysis session
   * @param {Object} initialData - Initial JMeter data
   * @param {Object} options - Session options
   * @returns {String} Session identifier
   */
  startSession(initialData, options = {}) {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const sessionOptions = {
      predictionInterval: options.predictionInterval || 30000, // 30 seconds
      autoTrain: options.autoTrain !== false, // Default to true
      trainingThreshold: options.trainingThreshold || 5, // Train after 5 data points
      ...options
    };

    // Create session
    this.sessions.set(sessionId, {
      id: sessionId,
      startTime: new Date().toISOString(),
      lastUpdateTime: new Date().toISOString(),
      options: sessionOptions,
      data: initialData ? [initialData] : [],
      subscribers: new Set(),
      predictionCount: 0,
      trainingCount: 0,
      latestAnalysis: null
    });

    // Set up interval for periodic predictions
    if (sessionOptions.predictionInterval > 0) {
      const intervalId = setInterval(
        () => this.makePrediction(sessionId),
        sessionOptions.predictionInterval
      );
      this.sessionIntervals.set(sessionId, intervalId);
    }

    // Make initial analysis if data is provided
    if (initialData) {
      this.analyzeSessionData(sessionId);
    }

    return sessionId;
  }

  /**
   * Update an existing session with new data
   * @param {String} sessionId - Session identifier
   * @param {Object} newData - New JMeter data
   */
  updateSession(sessionId, newData) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (!newData) {
      throw new Error('New data is required for session update');
    }

    // Add new data
    session.data.push(newData);
    session.lastUpdateTime = new Date().toISOString();

    // Auto-train if enabled and threshold reached
    if (
      session.options.autoTrain &&
      session.data.length >= session.options.trainingThreshold &&
      session.data.length % session.options.trainingThreshold === 0
    ) {
      this.trainOnSessionData(sessionId);
    }

    // Analyze new data
    this.analyzeSessionData(sessionId);
  }

  /**
   * End an active session
   * @param {String} sessionId - Session identifier
   */
  endSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    // Clear prediction interval
    const intervalId = this.sessionIntervals.get(sessionId);
    if (intervalId) {
      clearInterval(intervalId);
      this.sessionIntervals.delete(sessionId);
    }

    // Notify subscribers
    this.notifySubscribers(sessionId, {
      type: 'session_ended',
      sessionId,
      endTime: new Date().toISOString(),
      summary: {
        dataPoints: session.data.length,
        predictions: session.predictionCount,
        trainings: session.trainingCount,
        duration: new Date() - new Date(session.startTime)
      }
    });

    // Keep session data for reference but mark as ended
    session.ended = true;
    session.endTime = new Date().toISOString();
  }

  /**
   * List all active sessions
   * @returns {Array} List of session information
   */
  listSessions() {
    const sessionList = [];
    
    this.sessions.forEach((session, sessionId) => {
      sessionList.push({
        id: sessionId,
        startTime: session.startTime,
        lastUpdateTime: session.lastUpdateTime,
        endTime: session.endTime,
        ended: session.ended || false,
        dataPoints: session.data.length,
        subscribers: session.subscribers.size,
        predictionCount: session.predictionCount,
        trainingCount: session.trainingCount
      });
    });

    return sessionList;
  }

  /**
   * Submit feedback for a session
   * @param {String} sessionId - Session identifier
   * @param {Object} feedback - Feedback data
   */
  async submitFeedback(sessionId, feedback) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Session ${sessionId} not found`);
    }

    if (!session.latestAnalysis || !session.latestAnalysis.predictions.available) {
      throw new Error('No predictions available for feedback');
    }

    const { predictionId } = session.latestAnalysis.predictions.metadata;
    const result = await this.predictionEngine.processFeedback(
      predictionId,
      feedback.actualResults,
      feedback.options
    );

    // Notify subscribers about feedback
    this.notifySubscribers(sessionId, {
      type: 'feedback_processed',
      sessionId,
      predictionId,
      result,
      timestamp: new Date().toISOString()
    });

    return result;
  }

  /**
   * Analyze session data and notify subscribers
   * @param {String} sessionId - Session identifier
   */
  async analyzeSessionData(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session || session.ended) {
      return;
    }

    try {
      // Get latest data point
      const latestData = session.data[session.data.length - 1];
      
      // Analyze data
      const analysis = await this.predictionEngine.analyze(latestData, session.options);
      
      // Store latest analysis
      session.latestAnalysis = analysis;
      
      // Notify subscribers
      this.notifySubscribers(sessionId, {
        type: 'analysis_update',
        sessionId,
        analysis,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error(`Error analyzing session ${sessionId}:`, error);
      
      // Notify subscribers about error
      this.notifySubscribers(sessionId, {
        type: 'analysis_error',
        sessionId,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Make a prediction for session data
   * @param {String} sessionId - Session identifier
   */
  async makePrediction(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session || session.ended || session.data.length === 0) {
      return;
    }

    try {
      // Combine all session data for prediction
      const combinedData = this.combineSessionData(session.data);
      
      // Make prediction
      const prediction = await this.predictionEngine.predict(combinedData, session.options);
      
      // Update session
      session.predictionCount++;
      
      // Notify subscribers
      this.notifySubscribers(sessionId, {
        type: 'prediction_update',
        sessionId,
        prediction,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error(`Error making prediction for session ${sessionId}:`, error);
      
      // Notify subscribers about error
      this.notifySubscribers(sessionId, {
        type: 'prediction_error',
        sessionId,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Train models on session data
   * @param {String} sessionId - Session identifier
   */
  async trainOnSessionData(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session || session.ended || session.data.length === 0) {
      return;
    }

    try {
      // Combine all session data for training
      const combinedData = this.combineSessionData(session.data);
      
      // Train models
      const trainingResult = await this.predictionEngine.train(combinedData, session.options);
      
      // Update session
      session.trainingCount++;
      
      // Notify subscribers
      this.notifySubscribers(sessionId, {
        type: 'training_update',
        sessionId,
        trainingResult,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error(`Error training on session ${sessionId}:`, error);
      
      // Notify subscribers about error
      this.notifySubscribers(sessionId, {
        type: 'training_error',
        sessionId,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Combine multiple data points into a single dataset
   * @param {Array} dataPoints - Array of JMeter data points
   * @returns {Object} Combined data
   */
  combineSessionData(dataPoints) {
    if (!dataPoints || dataPoints.length === 0) {
      return {};
    }

    if (dataPoints.length === 1) {
      return dataPoints[0];
    }

    // Start with a copy of the latest data point
    const combined = { ...dataPoints[dataPoints.length - 1] };
    
    // Combine time series data if available
    if (combined.timeSeriesData) {
      const allTimeSeries = {};
      
      // Collect all time series data
      dataPoints.forEach(dataPoint => {
        if (dataPoint.timeSeriesData) {
          Object.entries(dataPoint.timeSeriesData).forEach(([key, values]) => {
            if (key !== 'timestamps' && Array.isArray(values)) {
              allTimeSeries[key] = allTimeSeries[key] || [];
              allTimeSeries[key].push(...values);
            }
          });
          
          // Collect timestamps
          if (dataPoint.timeSeriesData.timestamps) {
            allTimeSeries.timestamps = allTimeSeries.timestamps || [];
            allTimeSeries.timestamps.push(...dataPoint.timeSeriesData.timestamps);
          }
        }
      });
      
      // Sort timestamps and align other metrics
      if (allTimeSeries.timestamps && allTimeSeries.timestamps.length > 0) {
        // Create sorted pairs of [timestamp, value] for each metric
        const sortedPairs = {};
        Object.entries(allTimeSeries).forEach(([key, values]) => {
          if (key !== 'timestamps' && Array.isArray(values)) {
            sortedPairs[key] = allTimeSeries.timestamps.map((timestamp, index) => {
              return [timestamp, index < values.length ? values[index] : null];
            });
          }
        });
        
        // Sort by timestamp
        Object.entries(sortedPairs).forEach(([key, pairs]) => {
          pairs.sort((a, b) => a[0] - b[0]);
        });
        
        // Extract sorted timestamps and values
        const sortedTimestamps = Object.values(sortedPairs)[0].map(pair => pair[0]);
        Object.entries(sortedPairs).forEach(([key, pairs]) => {
          allTimeSeries[key] = pairs.map(pair => pair[1]).filter(value => value !== null);
        });
        allTimeSeries.timestamps = sortedTimestamps;
      }
      
      combined.timeSeriesData = allTimeSeries;
    }
    
    // Combine error messages if available
    if (combined.errorMessages) {
      const allErrorMessages = new Set();
      dataPoints.forEach(dataPoint => {
        if (dataPoint.errorMessages && Array.isArray(dataPoint.errorMessages)) {
          dataPoint.errorMessages.forEach(msg => allErrorMessages.add(msg));
        }
      });
      combined.errorMessages = Array.from(allErrorMessages);
    }
    
    return combined;
  }

  /**
   * Notify all subscribers of a session
   * @param {String} sessionId - Session identifier
   * @param {Object} message - Message to send
   */
  notifySubscribers(sessionId, message) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return;
    }

    const messageStr = JSON.stringify(message);
    
    session.subscribers.forEach(clientId => {
      const client = this.clients.get(clientId);
      if (client && client.readyState === 1) { // WebSocket.OPEN
        client.send(messageStr);
      }
    });
  }
}

module.exports = { RealTimeFeedbackLoop };