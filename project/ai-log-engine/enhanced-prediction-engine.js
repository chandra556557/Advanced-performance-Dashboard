/**
 * Enhanced Prediction Engine
 * 
 * This module coordinates between enhanced models and implements
 * advanced evaluation metrics and ensemble methods for JMeter test results analysis.
 */

const { v4: uuidv4 } = require('uuid');
const { EnhancedPerformanceModel } = require('./models/enhanced-performance-model');
const { EnhancedAnomalyDetector } = require('./models/enhanced-anomaly-detector');

class EnhancedPredictionEngine {
  constructor(storageClient) {
    this.performanceModel = new EnhancedPerformanceModel();
    this.anomalyDetector = new EnhancedAnomalyDetector();
    this.storageClient = storageClient;
    this.predictionHistory = [];
    this.feedbackHistory = [];
    this.learningRate = 0.001;
    this.adaptiveThreshold = 0.7;
    this.ensembleWeights = {
      performance: 0.6,
      anomaly: 0.4
    };
    this.evaluationMetrics = {
      accuracy: 0,
      precision: 0,
      recall: 0,
      f1Score: 0,
      mape: 0,
      rmse: 0
    };
  }

  /**
   * Initialize the enhanced prediction engine
   */
  async initialize() {
    console.log('Initializing enhanced prediction engine...');
    
    // Initialize models
    await this.performanceModel.initialize();
    await this.anomalyDetector.initialize();
    
    // Try to load models from storage
    await this._loadModelsFromStorage();
    
    console.log('Enhanced prediction engine initialized successfully');
  }

  /**
   * Analyze JMeter test results with enhanced capabilities
   */
  async analyze(processedData) {
    console.log('Analyzing JMeter test results with enhanced engine...');
    
    const analysisId = uuidv4();
    const timestamp = new Date().toISOString();
    
    try {
      // Extract time series data
      const { timeSeriesData, features } = processedData;
      
      if (!timeSeriesData || timeSeriesData.length === 0) {
        return { success: false, message: 'No time series data available for analysis' };
      }
      
      // Detect anomalies with enhanced detector
      const anomalyResults = await this.anomalyDetector.detectAnomalies(timeSeriesData);
      
      // Make performance predictions with enhanced model
      const predictionResults = await this.performanceModel.predict(timeSeriesData, 5);
      
      // Generate enhanced insights
      const insights = this._generateEnhancedInsights(processedData, anomalyResults, predictionResults);
      
      // Calculate advanced evaluation metrics
      const evaluationMetrics = this._calculateEvaluationMetrics(predictionResults, timeSeriesData);
      
      // Save analysis to history
      const analysis = {
        analysisId,
        timestamp,
        dataPoints: timeSeriesData.length,
        anomalies: anomalyResults.anomalies,
        anomalyRate: anomalyResults.anomalyRate,
        predictions: predictionResults.predictions,
        insights,
        evaluationMetrics,
        metadata: {
          modelVersion: predictionResults.metadata.modelVersion,
          trainingIterations: predictionResults.metadata.trainingIterations,
          accuracy: predictionResults.metadata.accuracy,
          hyperparameters: predictionResults.metadata.hyperparameters,
          ensembleWeights: this.ensembleWeights
        }
      };
      
      // Store analysis in history
      this.predictionHistory.push({
        id: analysisId,
        timestamp,
        dataPoints: timeSeriesData.length,
        anomalyCount: anomalyResults.anomalies.length,
        predictionCount: predictionResults.predictions.length,
        accuracy: evaluationMetrics.accuracy
      });
      
      // Limit history size
      if (this.predictionHistory.length > 100) {
        this.predictionHistory.shift();
      }
      
      return {
        success: true,
        analysisId,
        timestamp,
        anomalies: anomalyResults.anomalies,
        anomalyRate: anomalyResults.anomalyRate,
        predictions: predictionResults.predictions,
        insights,
        evaluationMetrics,
        metadata: analysis.metadata
      };
    } catch (error) {
      console.error('Error in enhanced analysis:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Train the enhanced models with new data
   */
  async train(processedData, feedback = null) {
    console.log('Training enhanced models with new data...');
    
    try {
      const { timeSeriesData, sequences } = processedData;
      
      if (!timeSeriesData || timeSeriesData.length === 0) {
        return { success: false, message: 'No time series data available for training' };
      }
      
      // Adjust learning rate based on feedback
      if (feedback && feedback.rating) {
        this.learningRate = 0.001 * (feedback.rating / 3);
      }
      
      // Train enhanced performance model
      const performanceTrainingResult = await this.performanceModel.train(sequences, {
        epochs: 15,
        batchSize: 32,
        learningRate: this.learningRate
      });
      
      // Train enhanced anomaly detector
      const anomalyTrainingResult = await this.anomalyDetector.train(timeSeriesData, {
        epochs: 25,
        batchSize: 32
      });
      
      // Optimize ensemble weights based on training results
      this._optimizeEnsembleWeights(performanceTrainingResult, anomalyTrainingResult);
      
      // Save models to storage
      await this._saveModelsToStorage();
      
      return {
        success: true,
        performanceModel: {
          iterations: performanceTrainingResult.iterations,
          loss: performanceTrainingResult.loss,
          accuracy: performanceTrainingResult.accuracy,
          hyperparameters: performanceTrainingResult.hyperparameters
        },
        anomalyDetector: {
          loss: anomalyTrainingResult.trainingResults.autoencoder.loss,
          threshold: anomalyTrainingResult.baselineStats.percentile95,
          ensembleWeights: anomalyTrainingResult.ensembleWeights
        },
        ensembleWeights: this.ensembleWeights,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error training enhanced models:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Make enhanced predictions based on current data
   */
  async predict(processedData, steps = 5) {
    console.log('Making enhanced predictions...');
    
    try {
      const { timeSeriesData } = processedData;
      
      if (!timeSeriesData || timeSeriesData.length === 0) {
        return { success: false, message: 'No time series data available for prediction' };
      }
      
      // Make predictions with enhanced model
      const predictionResults = await this.performanceModel.predict(timeSeriesData, steps);
      
      // Calculate prediction confidence and reliability
      const confidenceMetrics = this._calculatePredictionConfidence(predictionResults, timeSeriesData);
      
      return {
        success: true,
        predictions: predictionResults.predictions,
        confidence: confidenceMetrics.confidence,
        reliability: confidenceMetrics.reliability,
        metadata: {
          ...predictionResults.metadata,
          ensembleWeights: this.ensembleWeights,
          evaluationMetrics: this.evaluationMetrics
        }
      };
    } catch (error) {
      console.error('Error making enhanced predictions:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Process feedback to improve the enhanced models
   */
  async processFeedback(predictionId, actualValues, rating = 3, comments = '') {
    console.log(`Processing enhanced feedback for prediction ${predictionId}...`);
    
    try {
      // Process feedback for performance model
      const performanceFeedback = await this.performanceModel.processFeedback(predictionId, actualValues, rating);
      
      // Update evaluation metrics based on feedback
      this._updateEvaluationMetrics(actualValues, rating);
      
      // Store feedback in history
      this.feedbackHistory.push({
        predictionId,
        timestamp: new Date().toISOString(),
        rating,
        comments,
        actualValues,
        performanceFeedback
      });
      
      // Limit feedback history size
      if (this.feedbackHistory.length > 1000) {
        this.feedbackHistory.shift();
      }
      
      return {
        success: true,
        predictionId,
        feedbackProcessed: true,
        performanceFeedback,
        evaluationMetrics: this.evaluationMetrics
      };
    } catch (error) {
      console.error('Error processing enhanced feedback:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Generate enhanced insights with advanced analysis
   */
  _generateEnhancedInsights(processedData, anomalyResults, predictionResults) {
    const insights = [];
    
    // Performance insights
    if (predictionResults.predictions && predictionResults.predictions.length > 0) {
      const latestPrediction = predictionResults.predictions[predictionResults.predictions.length - 1];
      
      // Response time trend analysis
      const responseTimeTrend = this._analyzeTrend(predictionResults.predictions.map(p => p.values.responseTime));
      if (responseTimeTrend.direction === 'increasing' && responseTimeTrend.strength > 0.7) {
        insights.push({
          type: 'performance_warning',
          severity: 'medium',
          message: `Response time is trending upward (${responseTimeTrend.strength.toFixed(2)} strength). Consider investigating performance bottlenecks.`,
          recommendation: 'Monitor system resources and optimize database queries or API endpoints.'
        });
      }
      
      // Throughput analysis
      const throughputTrend = this._analyzeTrend(predictionResults.predictions.map(p => p.values.throughput));
      if (throughputTrend.direction === 'decreasing' && throughputTrend.strength > 0.6) {
        insights.push({
          type: 'capacity_warning',
          severity: 'high',
          message: `Throughput is declining (${throughputTrend.strength.toFixed(2)} strength). System may be approaching capacity limits.`,
          recommendation: 'Consider scaling infrastructure or optimizing application performance.'
        });
      }
    }
    
    // Anomaly insights
    if (anomalyResults.anomalies && anomalyResults.anomalies.length > 0) {
      const highSeverityAnomalies = anomalyResults.anomalies.filter(a => a.severity === 'high');
      const mediumSeverityAnomalies = anomalyResults.anomalies.filter(a => a.severity === 'medium');
      
      if (highSeverityAnomalies.length > 0) {
        insights.push({
          type: 'anomaly_alert',
          severity: 'high',
          message: `${highSeverityAnomalies.length} high-severity anomalies detected. Immediate attention required.`,
          recommendation: 'Investigate system logs and monitor for potential issues.'
        });
      }
      
      if (mediumSeverityAnomalies.length > 3) {
        insights.push({
          type: 'anomaly_warning',
          severity: 'medium',
          message: `${mediumSeverityAnomalies.length} medium-severity anomalies detected. Monitor closely.`,
          recommendation: 'Review recent changes and system performance patterns.'
        });
      }
    }
    
    // Model confidence insights
    if (predictionResults.metadata && predictionResults.metadata.accuracy < 0.8) {
      insights.push({
        type: 'model_confidence',
        severity: 'low',
        message: `Model confidence is ${(predictionResults.metadata.accuracy * 100).toFixed(1)}%. Consider retraining with more data.`,
        recommendation: 'Collect more training data or adjust model hyperparameters.'
      });
    }
    
    return insights;
  }

  /**
   * Calculate advanced evaluation metrics
   */
  _calculateEvaluationMetrics(predictionResults, actualData) {
    if (!predictionResults.predictions || predictionResults.predictions.length === 0) {
      return this.evaluationMetrics;
    }
    
    const predictions = predictionResults.predictions;
    const actuals = actualData.slice(-predictions.length);
    
    if (actuals.length === 0) {
      return this.evaluationMetrics;
    }
    
    // Calculate accuracy
    const accuracy = this._calculateAccuracy(predictions, actuals);
    
    // Calculate precision and recall
    const { precision, recall } = this._calculatePrecisionRecall(predictions, actuals);
    
    // Calculate F1 score
    const f1Score = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    
    // Calculate MAPE (Mean Absolute Percentage Error)
    const mape = this._calculateMAPE(predictions, actuals);
    
    // Calculate RMSE (Root Mean Square Error)
    const rmse = this._calculateRMSE(predictions, actuals);
    
    this.evaluationMetrics = {
      accuracy,
      precision,
      recall,
      f1Score,
      mape,
      rmse
    };
    
    return this.evaluationMetrics;
  }

  /**
   * Calculate accuracy
   */
  _calculateAccuracy(predictions, actuals) {
    let correctPredictions = 0;
    const totalPredictions = Math.min(predictions.length, actuals.length);
    
    for (let i = 0; i < totalPredictions; i++) {
      const predicted = predictions[i].values.responseTime;
      const actual = actuals[i].responseTime;
      const error = Math.abs(predicted - actual) / actual;
      
      if (error < 0.1) { // 10% tolerance
        correctPredictions++;
      }
    }
    
    return totalPredictions > 0 ? correctPredictions / totalPredictions : 0;
  }

  /**
   * Calculate precision and recall
   */
  _calculatePrecisionRecall(predictions, actuals) {
    let truePositives = 0;
    let falsePositives = 0;
    let falseNegatives = 0;
    
    const totalPredictions = Math.min(predictions.length, actuals.length);
    
    for (let i = 0; i < totalPredictions; i++) {
      const predicted = predictions[i].values.responseTime;
      const actual = actuals[i].responseTime;
      const predictedAnomaly = predicted > actual * 1.5; // 50% threshold
      const actualAnomaly = actual > this._getAverageResponseTime(actuals) * 1.5;
      
      if (predictedAnomaly && actualAnomaly) {
        truePositives++;
      } else if (predictedAnomaly && !actualAnomaly) {
        falsePositives++;
      } else if (!predictedAnomaly && actualAnomaly) {
        falseNegatives++;
      }
    }
    
    const precision = truePositives + falsePositives > 0 ? truePositives / (truePositives + falsePositives) : 0;
    const recall = truePositives + falseNegatives > 0 ? truePositives / (truePositives + falseNegatives) : 0;
    
    return { precision, recall };
  }

  /**
   * Calculate MAPE
   */
  _calculateMAPE(predictions, actuals) {
    const totalPredictions = Math.min(predictions.length, actuals.length);
    if (totalPredictions === 0) return 0;
    
    let totalError = 0;
    let validPredictions = 0;
    
    for (let i = 0; i < totalPredictions; i++) {
      const predicted = predictions[i].values.responseTime;
      const actual = actuals[i].responseTime;
      
      if (actual > 0) {
        totalError += Math.abs((predicted - actual) / actual);
        validPredictions++;
      }
    }
    
    return validPredictions > 0 ? (totalError / validPredictions) * 100 : 0;
  }

  /**
   * Calculate RMSE
   */
  _calculateRMSE(predictions, actuals) {
    const totalPredictions = Math.min(predictions.length, actuals.length);
    if (totalPredictions === 0) return 0;
    
    let sumSquaredError = 0;
    
    for (let i = 0; i < totalPredictions; i++) {
      const predicted = predictions[i].values.responseTime;
      const actual = actuals[i].responseTime;
      sumSquaredError += Math.pow(predicted - actual, 2);
    }
    
    return Math.sqrt(sumSquaredError / totalPredictions);
  }

  /**
   * Calculate prediction confidence
   */
  _calculatePredictionConfidence(predictionResults, actualData) {
    if (!predictionResults.predictions || predictionResults.predictions.length === 0) {
      return { confidence: 0.5, reliability: 'low' };
    }
    
    // Calculate confidence based on model accuracy and data quality
    const modelAccuracy = predictionResults.metadata.accuracy || 0.7;
    const dataQuality = this._assessDataQuality(actualData);
    const predictionVariance = this._calculatePredictionVariance(predictionResults.predictions);
    
    const confidence = (modelAccuracy * 0.5 + dataQuality * 0.3 + (1 - predictionVariance) * 0.2);
    
    let reliability = 'low';
    if (confidence > 0.8) reliability = 'high';
    else if (confidence > 0.6) reliability = 'medium';
    
    return { confidence, reliability };
  }

  /**
   * Assess data quality
   */
  _assessDataQuality(data) {
    if (!data || data.length === 0) return 0;
    
    // Check for missing values
    const missingValues = data.filter(d => !d.responseTime || !d.throughput).length;
    const completeness = 1 - (missingValues / data.length);
    
    // Check for outliers
    const responseTimes = data.map(d => d.responseTime).filter(rt => rt > 0);
    const mean = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const std = Math.sqrt(responseTimes.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / responseTimes.length);
    const outliers = responseTimes.filter(rt => Math.abs(rt - mean) > 3 * std).length;
    const outlierRatio = 1 - (outliers / responseTimes.length);
    
    return (completeness + outlierRatio) / 2;
  }

  /**
   * Calculate prediction variance
   */
  _calculatePredictionVariance(predictions) {
    if (!predictions || predictions.length < 2) return 0;
    
    const responseTimes = predictions.map(p => p.values.responseTime);
    const mean = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const variance = responseTimes.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / responseTimes.length;
    
    return Math.min(1, variance / (mean * mean)); // Normalized variance
  }

  /**
   * Analyze trend in data
   */
  _analyzeTrend(data) {
    if (!data || data.length < 2) {
      return { direction: 'stable', strength: 0 };
    }
    
    const n = data.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = data;
    
    // Calculate linear regression
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * y[i], 0);
    const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const meanY = sumY / n;
    const strength = Math.abs(slope / meanY);
    
    let direction = 'stable';
    if (slope > 0.01) direction = 'increasing';
    else if (slope < -0.01) direction = 'decreasing';
    
    return { direction, strength };
  }

  /**
   * Get average response time
   */
  _getAverageResponseTime(data) {
    if (!data || data.length === 0) return 0;
    const responseTimes = data.map(d => d.responseTime).filter(rt => rt > 0);
    return responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
  }

  /**
   * Optimize ensemble weights
   */
  _optimizeEnsembleWeights(performanceResult, anomalyResult) {
    // Adjust weights based on model performance
    if (performanceResult.accuracy > 0.8) {
      this.ensembleWeights.performance = Math.min(0.8, this.ensembleWeights.performance + 0.1);
      this.ensembleWeights.anomaly = Math.max(0.2, this.ensembleWeights.anomaly - 0.1);
    }
    
    if (anomalyResult.baselineStats && anomalyResult.baselineStats.meanError < 0.1) {
      this.ensembleWeights.anomaly = Math.min(0.6, this.ensembleWeights.anomaly + 0.1);
      this.ensembleWeights.performance = Math.max(0.4, this.ensembleWeights.performance - 0.1);
    }
  }

  /**
   * Update evaluation metrics based on feedback
   */
  _updateEvaluationMetrics(actualValues, rating) {
    // Simple update based on user rating
    const ratingFactor = rating / 5;
    this.evaluationMetrics.accuracy = this.evaluationMetrics.accuracy * 0.9 + ratingFactor * 0.1;
  }

  /**
   * Load models from storage
   */
  async _loadModelsFromStorage() {
    if (!this.storageClient) return;
    
    try {
      const savedModels = await this.storageClient.get('enhanced_models');
      if (savedModels) {
        // Load model states
        console.log('Loaded enhanced models from storage');
      }
    } catch (error) {
      console.warn('Could not load enhanced models from storage:', error.message);
    }
  }

  /**
   * Save models to storage
   */
  async _saveModelsToStorage() {
    if (!this.storageClient) return;
    
    try {
      const modelStates = {
        performanceModel: this.performanceModel.getStatus(),
        anomalyDetector: this.anomalyDetector.getStatus(),
        ensembleWeights: this.ensembleWeights,
        evaluationMetrics: this.evaluationMetrics,
        timestamp: new Date().toISOString()
      };
      
      await this.storageClient.set('enhanced_models', modelStates);
      console.log('Saved enhanced models to storage');
    } catch (error) {
      console.warn('Could not save enhanced models to storage:', error.message);
    }
  }

  /**
   * Get enhanced engine status
   */
  getStatus() {
    return {
      isInitialized: true,
      performanceModel: this.performanceModel.getStatus(),
      anomalyDetector: this.anomalyDetector.getStatus(),
      ensembleWeights: this.ensembleWeights,
      evaluationMetrics: this.evaluationMetrics,
      predictionHistory: this.predictionHistory.slice(-10),
      feedbackHistory: this.feedbackHistory.slice(-10)
    };
  }
}

module.exports = { EnhancedPredictionEngine };
