/**
 * Anomaly Detector
 * 
 * This module implements anomaly detection for JMeter test results
 * using statistical methods and machine learning.
 */

const tf = require('@tensorflow/tfjs-node');
const { mean, standardDeviation, quantile } = require('simple-statistics');

class AnomalyDetector {
  constructor() {
    this.threshold = 0.7;
    this.sensitivityFactor = 1.0;
    this.model = null;
    this.isTraining = false;
    this.baselineStats = null;
  }

  /**
   * Initialize the anomaly detection model
   */
  async initialize() {
    if (this.model) {
      return this.model;
    }

    console.log('Initializing anomaly detection model...');
    
    // Create an autoencoder model for anomaly detection
    const inputDim = 4; // responseTime, throughput, errorRate, activeThreads
    
    // Input layer
    const input = tf.input({shape: [inputDim]});
    
    // Encoder
    const encoded = tf.layers.dense({
      units: 2,
      activation: 'relu',
      kernelRegularizer: tf.regularizers.l1({l1: 1e-4})
    }).apply(input);
    
    // Decoder
    const decoded = tf.layers.dense({
      units: inputDim,
      activation: 'sigmoid'
    }).apply(encoded);
    
    // Create the model
    this.model = tf.model({inputs: input, outputs: decoded});
    
    // Compile the model
    this.model.compile({
      optimizer: 'adam',
      loss: 'meanSquaredError'
    });
    
    console.log('Anomaly detection model initialized successfully');
    return this.model;
  }

  /**
   * Train the anomaly detection model
   * @param {Array} data - Training data
   * @param {Object} options - Training options
   * @returns {Object} Training results
   */
  async train(data, options = {}) {
    if (this.isTraining) {
      return { success: false, message: 'Model is already training' };
    }
    
    if (!this.model) {
      await this.initialize();
    }
    
    if (!data || data.length === 0) {
      return { success: false, message: 'No training data provided' };
    }
    
    try {
      this.isTraining = true;
      console.log(`Training anomaly detection model with ${data.length} samples...`);
      
      // Prepare training data
      const normalizedData = this._normalizeData(data);
      const tensorData = tf.tensor2d(normalizedData);
      
      // Set training parameters
      const epochs = options.epochs || 20;
      const batchSize = options.batchSize || 32;
      
      // Train the model
      const history = await this.model.fit(tensorData, tensorData, {
        epochs,
        batchSize,
        shuffle: true,
        validationSplit: 0.2,
        callbacks: {
          onEpochEnd: (epoch, logs) => {
            console.log(`Epoch ${epoch + 1}/${epochs} - loss: ${logs.loss.toFixed(4)}`);
          }
        }
      });
      
      // Calculate baseline statistics for anomaly detection
      this.baselineStats = await this._calculateBaseline(normalizedData, tensorData);
      
      // Clean up tensors
      tensorData.dispose();
      
      console.log('Anomaly detection model training completed successfully');
      
      return {
        success: true,
        loss: history.history.loss[history.history.loss.length - 1],
        threshold: this.threshold,
        baselineStats: this.baselineStats
      };
    } catch (error) {
      console.error('Error training anomaly detection model:', error);
      return { success: false, message: error.message };
    } finally {
      this.isTraining = false;
    }
  }

  /**
   * Detect anomalies in the provided data
   * @param {Array} data - Data to analyze for anomalies
   * @param {Object} options - Detection options
   * @returns {Object} Anomaly detection results
   */
  async detectAnomalies(data, options = {}) {
    if (!this.model) {
      await this.initialize();
    }
    
    if (!data || data.length === 0) {
      return { success: false, message: 'No data provided for anomaly detection' };
    }
    
    try {
      console.log(`Detecting anomalies in ${data.length} samples...`);
      
      // Update threshold if provided
      if (options.threshold) {
        this.threshold = options.threshold;
      }
      
      // Update sensitivity if provided
      if (options.sensitivityFactor) {
        this.sensitivityFactor = options.sensitivityFactor;
      }
      
      // Prepare data
      const normalizedData = this._normalizeData(data);
      const tensorData = tf.tensor2d(normalizedData);
      
      // Get predictions (reconstructions)
      const predictions = this.model.predict(tensorData);
      const reconstructions = await predictions.array();
      
      // Calculate reconstruction errors
      const errors = normalizedData.map((actual, i) => {
        const predicted = reconstructions[i];
        return this._calculateReconstructionError(actual, predicted);
      });
      
      // Detect anomalies based on errors
      const anomalies = [];
      const anomalyThreshold = this.baselineStats ? 
        this.baselineStats.meanError + (this.baselineStats.stdDevError * 2 * this.sensitivityFactor) : 
        this.threshold;
      
      errors.forEach((error, index) => {
        if (error > anomalyThreshold) {
          const severity = this._calculateSeverity(error, anomalyThreshold);
          const originalDataPoint = data[index];
          
          anomalies.push({
            index,
            timestamp: originalDataPoint.timestamp,
            error,
            threshold: anomalyThreshold,
            severity,
            metrics: {
              responseTime: originalDataPoint.responseTime,
              throughput: originalDataPoint.throughput,
              errorRate: originalDataPoint.errorRate,
              activeThreads: originalDataPoint.activeThreads
            },
            explanation: this._generateExplanation(originalDataPoint, reconstructions[index], severity)
          });
        }
      });
      
      // Clean up tensors
      tensorData.dispose();
      predictions.dispose();
      
      return {
        success: true,
        anomalies,
        anomalyCount: anomalies.length,
        anomalyRate: (anomalies.length / data.length) * 100,
        threshold: anomalyThreshold,
        baselineStats: this.baselineStats
      };
    } catch (error) {
      console.error('Error detecting anomalies:', error);
      return { success: false, message: error.message };
    }
  }

  /**
   * Update model sensitivity
   * @param {number} factor - Sensitivity factor (0.5-2.0)
   */
  updateSensitivity(factor) {
    this.sensitivityFactor = Math.max(0.5, Math.min(2.0, factor));
    console.log(`Anomaly detection sensitivity updated to ${this.sensitivityFactor}`);
    return { success: true, sensitivityFactor: this.sensitivityFactor };
  }

  /**
   * Calculate baseline statistics for the model
   * @private
   */
  async _calculateBaseline(normalizedData, tensorData) {
    // Get predictions
    const predictions = this.model.predict(tensorData);
    const reconstructions = await predictions.array();
    
    // Calculate reconstruction errors
    const errors = normalizedData.map((actual, i) => {
      const predicted = reconstructions[i];
      return this._calculateReconstructionError(actual, predicted);
    });
    
    // Calculate statistics
    const meanError = mean(errors);
    const stdDevError = standardDeviation(errors);
    const percentile95 = quantile(errors, 0.95);
    const percentile99 = quantile(errors, 0.99);
    
    // Clean up tensors
    predictions.dispose();
    
    return {
      meanError,
      stdDevError,
      percentile95,
      percentile99,
      maxError: Math.max(...errors),
      minError: Math.min(...errors)
    };
  }

  /**
   * Normalize data for the model
   * @private
   */
  _normalizeData(data) {
    return data.map(item => [
      this._normalizeValue(item.responseTime, 0, 5000),
      this._normalizeValue(item.throughput, 0, 1000),
      this._normalizeValue(item.errorRate, 0, 100),
      this._normalizeValue(item.activeThreads, 0, 1000)
    ]);
  }

  /**
   * Normalize a single value
   * @private
   */
  _normalizeValue(value, min, max) {
    if (value === undefined || value === null) {
      return 0;
    }
    return Math.max(0, Math.min(1, (value - min) / (max - min)));
  }

  /**
   * Calculate reconstruction error
   * @private
   */
  _calculateReconstructionError(actual, predicted) {
    let sumSquaredError = 0;
    for (let i = 0; i < actual.length; i++) {
      sumSquaredError += Math.pow(actual[i] - predicted[i], 2);
    }
    return Math.sqrt(sumSquaredError / actual.length); // RMSE
  }

  /**
   * Calculate anomaly severity
   * @private
   */
  _calculateSeverity(error, threshold) {
    const ratio = error / threshold;
    if (ratio >= 2.0) return 'critical';
    if (ratio >= 1.5) return 'high';
    if (ratio >= 1.2) return 'medium';
    return 'low';
  }

  /**
   * Generate explanation for an anomaly
   * @private
   */
  _generateExplanation(actual, predicted, severity) {
    const explanations = [];
    
    // Check each metric for significant deviation
    const metrics = [
      { name: 'responseTime', index: 0, label: 'Response Time' },
      { name: 'throughput', index: 1, label: 'Throughput' },
      { name: 'errorRate', index: 2, label: 'Error Rate' },
      { name: 'activeThreads', index: 3, label: 'Active Threads' }
    ];
    
    metrics.forEach(metric => {
      const actualValue = actual[metric.index];
      const predictedValue = predicted[metric.index];
      const deviation = Math.abs(actualValue - predictedValue) / Math.max(0.001, predictedValue);
      
      if (deviation > 0.3) { // 30% deviation
        const direction = actualValue > predictedValue ? 'higher' : 'lower';
        explanations.push(`${metric.label} is ${direction} than expected (${Math.round(deviation * 100)}% deviation)`);
      }
    });
    
    if (explanations.length === 0) {
      explanations.push(`Unusual pattern detected with ${severity} severity`);
    }
    
    return explanations.join('. ');
  }
}

module.exports = { AnomalyDetector };