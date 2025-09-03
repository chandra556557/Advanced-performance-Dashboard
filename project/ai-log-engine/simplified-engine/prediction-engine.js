/**
 * Prediction Engine for Simplified AI Log Engine
 * Coordinates between statistical models and handles analysis, training, and prediction
 */

class PredictionEngine {
  /**
   * Create a new PredictionEngine instance
   * @param {Object} performanceModel - The statistical performance model
   * @param {Object} anomalyDetector - The statistical anomaly detector
   * @param {Object} dataProcessor - The data processor
   */
  constructor(performanceModel, anomalyDetector, dataProcessor) {
    this.performanceModel = performanceModel;
    this.anomalyDetector = anomalyDetector;
    this.dataProcessor = dataProcessor;
    this.predictions = new Map(); // Store predictions for feedback
    this.initialized = false;
  }

  /**
   * Initialize the prediction engine and its models
   */
  async initialize() {
    if (this.initialized) {
      return { success: true, message: 'Prediction engine already initialized' };
    }

    // Initialize models
    await this.performanceModel.initialize();
    await this.anomalyDetector.initialize();

    this.initialized = true;
    return { success: true, message: 'Prediction engine initialized successfully' };
  }

  /**
   * Analyze JMeter test results
   * @param {Object} jmeterResults - The JMeter test results
   * @param {Object} options - Analysis options
   * @returns {Object} Analysis results
   */
  async analyze(jmeterResults, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    // Process the data
    const features = this.dataProcessor.extractFeatures(jmeterResults);
    const statistics = this.dataProcessor.calculateStatistics(jmeterResults);

    // Extract error messages if available
    const errorMessages = jmeterResults.errorMessages || [];
    const textFeatures = this.dataProcessor.extractTextFeatures(errorMessages);

    // Detect anomalies if model is trained
    let anomalies = { detected: false };
    if (this.anomalyDetector.trained) {
      const anomalyResults = await this.anomalyDetector.detect(features, options);
      anomalies = {
        detected: this.hasAnomalies(anomalyResults.anomalies),
        details: anomalyResults.anomalies,
        metadata: anomalyResults.metadata
      };
    }

    // Make predictions if model is trained
    let predictions = { available: false };
    if (this.performanceModel.trained) {
      const predictionResults = await this.performanceModel.predict(features, options);
      predictions = {
        available: true,
        details: predictionResults.predictions,
        metadata: predictionResults.metadata
      };

      // Store prediction for future feedback
      this.predictions.set(predictionResults.metadata.predictionId, {
        timestamp: new Date().toISOString(),
        features,
        predictions: predictionResults.predictions
      });
    }

    return {
      timestamp: new Date().toISOString(),
      features: features.globalFeatures,
      timeSeriesFeatures: features.timeSeriesFeatures,
      statistics,
      textAnalysis: textFeatures,
      anomalies,
      predictions,
      modelStatus: {
        performanceModel: this.performanceModel.getStatus(),
        anomalyDetector: this.anomalyDetector.getStatus()
      }
    };
  }

  /**
   * Train models with JMeter test results
   * @param {Object} jmeterResults - The JMeter test results
   * @param {Object} options - Training options
   * @returns {Object} Training results
   */
  async train(jmeterResults, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    // Process the data
    const features = this.dataProcessor.extractFeatures(jmeterResults);

    // Train both models
    const performanceTraining = await this.performanceModel.train(features, options);
    const anomalyTraining = await this.anomalyDetector.train(features, options);

    return {
      timestamp: new Date().toISOString(),
      performanceModel: performanceTraining,
      anomalyDetector: anomalyTraining,
      modelStatus: {
        performanceModel: this.performanceModel.getStatus(),
        anomalyDetector: this.anomalyDetector.getStatus()
      }
    };
  }

  /**
   * Make predictions based on JMeter test results
   * @param {Object} jmeterResults - The JMeter test results
   * @param {Object} options - Prediction options
   * @returns {Object} Prediction results
   */
  async predict(jmeterResults, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.performanceModel.trained) {
      throw new Error('Performance model must be trained before making predictions');
    }

    // Process the data
    const features = this.dataProcessor.extractFeatures(jmeterResults);

    // Make predictions
    const predictionResults = await this.performanceModel.predict(features, options);

    // Store prediction for future feedback
    this.predictions.set(predictionResults.metadata.predictionId, {
      timestamp: new Date().toISOString(),
      features,
      predictions: predictionResults.predictions
    });

    return {
      timestamp: new Date().toISOString(),
      predictionId: predictionResults.metadata.predictionId,
      predictions: predictionResults.predictions,
      metadata: predictionResults.metadata,
      modelStatus: this.performanceModel.getStatus()
    };
  }

  /**
   * Process feedback to improve models
   * @param {String} predictionId - ID of the prediction
   * @param {Object} actualResults - Actual results observed
   * @param {Object} feedback - Additional feedback
   * @returns {Object} Feedback processing results
   */
  async processFeedback(predictionId, actualResults, feedback = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!predictionId || !actualResults) {
      throw new Error('Prediction ID and actual results are required');
    }

    // Retrieve the original prediction
    const predictionData = this.predictions.get(predictionId);
    if (!predictionData) {
      throw new Error(`Prediction with ID ${predictionId} not found`);
    }

    // Process feedback for performance model
    const performanceFeedback = await this.performanceModel.processFeedback(
      predictionId,
      actualResults,
      feedback
    );

    // Process feedback for anomaly detector if anomaly feedback is provided
    let anomalyFeedback = { success: false };
    if (feedback.anomalies) {
      anomalyFeedback = await this.anomalyDetector.processFeedback(
        `anom_${predictionId}`,
        feedback.anomalies
      );
    }

    return {
      timestamp: new Date().toISOString(),
      predictionId,
      performanceFeedback,
      anomalyFeedback: feedback.anomalies ? anomalyFeedback : undefined,
      modelStatus: {
        performanceModel: this.performanceModel.getStatus(),
        anomalyDetector: this.anomalyDetector.getStatus()
      }
    };
  }

  /**
   * Check if anomalies were detected
   * @param {Object} anomalies - Anomaly detection results
   * @returns {Boolean} Whether anomalies were detected
   */
  hasAnomalies(anomalies) {
    if (!anomalies) {
      return false;
    }

    // Check global anomalies
    if (anomalies.global && Object.keys(anomalies.global).length > 0) {
      return true;
    }

    // Check time series anomalies
    if (anomalies.timeSeries && Object.keys(anomalies.timeSeries).length > 0) {
      return true;
    }

    return false;
  }

  /**
   * Save model states
   * @returns {Object} Saved model states
   */
  async saveModels() {
    const performanceModelState = await this.performanceModel.save();
    const anomalyDetectorState = await this.anomalyDetector.save();

    return {
      timestamp: new Date().toISOString(),
      performanceModel: performanceModelState,
      anomalyDetector: anomalyDetectorState
    };
  }

  /**
   * Load model states
   * @param {Object} modelStates - Previously saved model states
   * @returns {Object} Loading results
   */
  async loadModels(modelStates) {
    if (!modelStates) {
      throw new Error('Model states are required for loading');
    }

    const performanceLoaded = await this.performanceModel.load(modelStates.performanceModel);
    const anomalyLoaded = await this.anomalyDetector.load(modelStates.anomalyDetector);

    this.initialized = true;

    return {
      success: performanceLoaded && anomalyLoaded,
      timestamp: new Date().toISOString(),
      modelStatus: {
        performanceModel: this.performanceModel.getStatus(),
        anomalyDetector: this.anomalyDetector.getStatus()
      }
    };
  }
}

module.exports = { PredictionEngine };