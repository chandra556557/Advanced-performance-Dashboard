/**
 * Prediction Engine
 * 
 * This module coordinates between different models and implements
 * the self-learning feedback loop for JMeter test results analysis.
 */

const { v4: uuidv4 } = require('uuid');

class PredictionEngine {
  constructor(performanceModel, anomalyDetector, storageClient) {
    this.performanceModel = performanceModel;
    this.anomalyDetector = anomalyDetector;
    this.storageClient = storageClient;
    this.predictionHistory = [];
    this.feedbackHistory = [];
    this.learningRate = 0.001;
    this.adaptiveThreshold = 0.7;
  }

  /**
   * Initialize the prediction engine
   */
  async initialize() {
    console.log('Initializing prediction engine...');
    
    // Initialize models
    await this.performanceModel.initialize();
    await this.anomalyDetector.initialize();
    
    // Try to load models from storage
    await this._loadModelsFromStorage();
    
    console.log('Prediction engine initialized successfully');
  }

  /**
   * Analyze JMeter test results
   * @param {Object} processedData - Processed JMeter test data
   * @returns {Object} Analysis results
   */
  async analyze(processedData) {
    console.log('Analyzing JMeter test results...');
    
    const analysisId = uuidv4();
    const timestamp = new Date().toISOString();
    
    try {
      // Extract time series data
      const { timeSeriesData, features } = processedData;
      
      if (!timeSeriesData || timeSeriesData.length === 0) {
        return { success: false, message: 'No time series data available for analysis' };
      }
      
      // Detect anomalies
      const anomalyResults = await this.anomalyDetector.detectAnomalies(timeSeriesData);
      
      // Make performance predictions
      const predictionResults = await this.performanceModel.predict(timeSeriesData, 5);
      
      // Generate insights
      const insights = this._generateInsights(processedData, anomalyResults, predictionResults);
      
      // Save analysis to history
      const analysis = {
        analysisId,
        timestamp,
        dataPoints: timeSeriesData.length,
        anomalies: anomalyResults.anomalies,
        anomalyRate: anomalyResults.anomalyRate,
        predictions: predictionResults.predictions,
        insights,
        metadata: {
          modelVersion: predictionResults.metadata.modelVersion,
          trainingIterations: predictionResults.metadata.trainingIterations,
          accuracy: predictionResults.metadata.accuracy
        }
      };
      
      // Store analysis in history
      this.predictionHistory.push({
        id: analysisId,
        timestamp,
        dataPoints: timeSeriesData.length,
        anomalyCount: anomalyResults.anomalies.length,
        predictionCount: predictionResults.predictions.length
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
        metadata: analysis.metadata
      };
    } catch (error) {
      console.error('Error analyzing test results:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Train the models with new data
   * @param {Object} processedData - Processed JMeter test data
   * @param {Object} feedback - Optional feedback data
   * @returns {Object} Training results
   */
  async train(processedData, feedback = null) {
    console.log('Training models with new data...');
    
    try {
      const { timeSeriesData, sequences } = processedData;
      
      if (!timeSeriesData || timeSeriesData.length === 0) {
        return { success: false, message: 'No time series data available for training' };
      }
      
      // Adjust learning rate based on feedback
      if (feedback && feedback.rating) {
        this.learningRate = 0.001 * (feedback.rating / 3);
      }
      
      // Train performance model
      const performanceTrainingResult = await this.performanceModel.train(sequences, {
        epochs: 10,
        batchSize: 32,
        learningRate: this.learningRate
      });
      
      // Train anomaly detector
      const anomalyTrainingResult = await this.anomalyDetector.train(timeSeriesData, {
        epochs: 20,
        batchSize: 32
      });
      
      // Adjust anomaly threshold based on training results
      this._adjustAnomalyThreshold(anomalyTrainingResult);
      
      // Save models to storage
      await this._saveModelsToStorage();
      
      return {
        success: true,
        performanceModel: {
          iterations: performanceTrainingResult.iterations,
          loss: performanceTrainingResult.loss,
          accuracy: performanceTrainingResult.accuracy
        },
        anomalyDetector: {
          loss: anomalyTrainingResult.loss,
          threshold: anomalyTrainingResult.threshold
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error training models:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Make predictions based on current data
   * @param {Object} processedData - Processed JMeter test data
   * @param {number} steps - Number of steps to predict
   * @returns {Object} Prediction results
   */
  async predict(processedData, steps = 5) {
    console.log(`Making predictions for ${steps} steps ahead...`);
    
    try {
      const { timeSeriesData } = processedData;
      
      if (!timeSeriesData || timeSeriesData.length === 0) {
        return { success: false, message: 'No time series data available for prediction' };
      }
      
      // Make performance predictions
      const predictionResults = await this.performanceModel.predict(timeSeriesData, steps);
      
      return predictionResults;
    } catch (error) {
      console.error('Error making predictions:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Process feedback to improve the models
   * @param {string} predictionId - ID of the prediction
   * @param {Array} actualResults - Actual results that occurred
   * @param {number} rating - User rating of prediction quality (1-5)
   * @returns {Object} Feedback processing results
   */
  async processFeedback(predictionId, actualResults, rating = 3) {
    console.log(`Processing feedback for prediction ${predictionId}...`);
    
    try {
      // Process feedback for performance model
      const feedbackResult = await this.performanceModel.processFeedback(
        predictionId,
        actualResults,
        rating
      );
      
      // Adjust anomaly detector sensitivity based on rating
      const sensitivityFactor = 1.0 + ((rating - 3) * 0.1);
      this.anomalyDetector.updateSensitivity(sensitivityFactor);
      
      // Store feedback in history
      this.feedbackHistory.push({
        predictionId,
        timestamp: new Date().toISOString(),
        rating,
        actualDataPoints: actualResults.length,
        improvement: feedbackResult.improvementMetrics?.improvement || 0
      });
      
      // Limit history size
      if (this.feedbackHistory.length > 100) {
        this.feedbackHistory.shift();
      }
      
      return {
        success: true,
        predictionId,
        feedbackProcessed: true,
        improvementMetrics: feedbackResult.improvementMetrics,
        sensitivityFactor
      };
    } catch (error) {
      console.error('Error processing feedback:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Generate insights from analysis results
   * @private
   */
  _generateInsights(processedData, anomalyResults, predictionResults) {
    const insights = [];
    
    // Extract data
    const { features, stats } = processedData;
    const { anomalies, anomalyRate } = anomalyResults;
    const { predictions } = predictionResults;
    
    // Performance insights
    if (features) {
      if (features.responseTimeTrend > 0.05) {
        insights.push({
          type: 'warning',
          category: 'performance',
          message: 'Response time is showing an increasing trend',
          metric: 'responseTime',
          value: features.responseTimeTrend
        });
      } else if (features.responseTimeTrend < -0.05) {
        insights.push({
          type: 'positive',
          category: 'performance',
          message: 'Response time is showing a decreasing trend',
          metric: 'responseTime',
          value: features.responseTimeTrend
        });
      }
      
      if (features.throughputTrend < -0.05) {
        insights.push({
          type: 'warning',
          category: 'throughput',
          message: 'Throughput is showing a decreasing trend',
          metric: 'throughput',
          value: features.throughputTrend
        });
      } else if (features.throughputTrend > 0.05) {
        insights.push({
          type: 'positive',
          category: 'throughput',
          message: 'Throughput is showing an increasing trend',
          metric: 'throughput',
          value: features.throughputTrend
        });
      }
    }
    
    // Anomaly insights
    if (anomalies && anomalies.length > 0) {
      const criticalAnomalies = anomalies.filter(a => a.severity === 'critical');
      const highAnomalies = anomalies.filter(a => a.severity === 'high');
      
      if (criticalAnomalies.length > 0) {
        insights.push({
          type: 'critical',
          category: 'anomaly',
          message: `Detected ${criticalAnomalies.length} critical anomalies`,
          count: criticalAnomalies.length,
          examples: criticalAnomalies.slice(0, 3).map(a => a.explanation)
        });
      }
      
      if (highAnomalies.length > 0) {
        insights.push({
          type: 'warning',
          category: 'anomaly',
          message: `Detected ${highAnomalies.length} high severity anomalies`,
          count: highAnomalies.length,
          examples: highAnomalies.slice(0, 3).map(a => a.explanation)
        });
      }
      
      if (anomalyRate > 10) {
        insights.push({
          type: 'warning',
          category: 'anomaly',
          message: `High anomaly rate of ${anomalyRate.toFixed(1)}%`,
          value: anomalyRate
        });
      }
    }
    
    // Prediction insights
    if (predictions && predictions.length > 0) {
      const lastPrediction = predictions[predictions.length - 1];
      const firstPrediction = predictions[0];
      
      const responseTimeTrend = (lastPrediction.values.responseTime - firstPrediction.values.responseTime) / firstPrediction.values.responseTime;
      const throughputTrend = (lastPrediction.values.throughput - firstPrediction.values.throughput) / firstPrediction.values.throughput;
      const errorRateTrend = (lastPrediction.values.errorRate - firstPrediction.values.errorRate);
      
      if (responseTimeTrend > 0.1) {
        insights.push({
          type: 'prediction',
          category: 'performance',
          message: `Predicted response time will increase by ${(responseTimeTrend * 100).toFixed(1)}% in the next ${predictions.length} intervals`,
          trend: responseTimeTrend,
          confidence: lastPrediction.confidence
        });
      } else if (responseTimeTrend < -0.1) {
        insights.push({
          type: 'prediction',
          category: 'performance',
          message: `Predicted response time will decrease by ${Math.abs(responseTimeTrend * 100).toFixed(1)}% in the next ${predictions.length} intervals`,
          trend: responseTimeTrend,
          confidence: lastPrediction.confidence
        });
      }
      
      if (throughputTrend < -0.1) {
        insights.push({
          type: 'prediction',
          category: 'throughput',
          message: `Predicted throughput will decrease by ${Math.abs(throughputTrend * 100).toFixed(1)}% in the next ${predictions.length} intervals`,
          trend: throughputTrend,
          confidence: lastPrediction.confidence
        });
      } else if (throughputTrend > 0.1) {
        insights.push({
          type: 'prediction',
          category: 'throughput',
          message: `Predicted throughput will increase by ${(throughputTrend * 100).toFixed(1)}% in the next ${predictions.length} intervals`,
          trend: throughputTrend,
          confidence: lastPrediction.confidence
        });
      }
      
      if (errorRateTrend > 1) {
        insights.push({
          type: 'prediction',
          category: 'errors',
          message: `Predicted error rate will increase by ${errorRateTrend.toFixed(1)} percentage points in the next ${predictions.length} intervals`,
          trend: errorRateTrend,
          confidence: lastPrediction.confidence
        });
      } else if (errorRateTrend < -1) {
        insights.push({
          type: 'prediction',
          category: 'errors',
          message: `Predicted error rate will decrease by ${Math.abs(errorRateTrend).toFixed(1)} percentage points in the next ${predictions.length} intervals`,
          trend: errorRateTrend,
          confidence: lastPrediction.confidence
        });
      }
    }
    
    // Endpoint-specific insights
    if (stats && stats.endpoints) {
      const highErrorEndpoints = stats.endpoints
        .filter(e => e.errorRate > 1.0)
        .sort((a, b) => b.errorRate - a.errorRate);
      
      const slowEndpoints = stats.endpoints
        .filter(e => e.average > 1000)
        .sort((a, b) => b.average - a.average);
      
      if (highErrorEndpoints.length > 0) {
        insights.push({
          type: 'warning',
          category: 'endpoints',
          message: `${highErrorEndpoints.length} endpoints have high error rates`,
          endpoints: highErrorEndpoints.slice(0, 3).map(e => ({
            name: e.label,
            errorRate: e.errorRate
          }))
        });
      }
      
      if (slowEndpoints.length > 0) {
        insights.push({
          type: 'warning',
          category: 'endpoints',
          message: `${slowEndpoints.length} endpoints have slow response times`,
          endpoints: slowEndpoints.slice(0, 3).map(e => ({
            name: e.label,
            responseTime: e.average
          }))
        });
      }
    }
    
    return insights;
  }

  /**
   * Adjust anomaly threshold based on training results
   * @private
   */
  _adjustAnomalyThreshold(trainingResult) {
    if (trainingResult && trainingResult.baselineStats) {
      // Adjust threshold based on training data
      const { meanError, stdDevError } = trainingResult.baselineStats;
      this.adaptiveThreshold = meanError + (stdDevError * 2);
      
      // Update anomaly detector threshold
      this.anomalyDetector.threshold = this.adaptiveThreshold;
      
      console.log(`Adjusted anomaly threshold to ${this.adaptiveThreshold.toFixed(4)}`);
    }
  }

  /**
   * Save models to storage
   * @private
   */
  async _saveModelsToStorage() {
    if (!this.storageClient) {
      console.log('No storage client available, skipping model storage');
      return;
    }
    
    try {
      // Save performance model
      const performanceModelPath = 'file://./models/performance-model';
      const performanceSaveResult = await this.performanceModel.saveModel(performanceModelPath);
      
      // Save model metadata to Redis
      await this.storageClient.set('jmeter:model:performance:metadata', JSON.stringify({
        modelId: this.performanceModel.modelId,
        path: performanceModelPath,
        metadata: this.performanceModel.modelMetadata,
        timestamp: new Date().toISOString()
      }));
      
      console.log('Models saved to storage successfully');
      
      return { success: true };
    } catch (error) {
      console.error('Error saving models to storage:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Load models from storage
   * @private
   */
  async _loadModelsFromStorage() {
    if (!this.storageClient) {
      console.log('No storage client available, skipping model loading');
      return { success: false, message: 'No storage client available' };
    }
    
    try {
      // Check if model metadata exists
      const performanceMetadataStr = await this.storageClient.get('jmeter:model:performance:metadata');
      
      if (performanceMetadataStr) {
        const performanceMetadata = JSON.parse(performanceMetadataStr);
        
        // Load performance model
        if (performanceMetadata.path) {
          const performanceLoadResult = await this.performanceModel.loadModel(performanceMetadata.path);
          console.log('Performance model loaded successfully');
        }
      } else {
        console.log('No saved models found in storage');
      }
      
      return { success: true };
    } catch (error) {
      console.error('Error loading models from storage:', error);
      return { success: false, message: error.message };
    }
  }
}

module.exports = { PredictionEngine };