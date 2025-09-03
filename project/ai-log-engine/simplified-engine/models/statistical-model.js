/**
 * Statistical Model for Performance Prediction
 * A lightweight alternative to TensorFlow.js LSTM models
 */

const ss = require('simple-statistics');

class StatisticalModel {
  constructor() {
    this.initialized = false;
    this.trained = false;
    this.baselineStats = {};
    this.trendCoefficients = {};
    this.seasonalPatterns = {};
    this.modelVersion = '1.0.0';
    this.trainingHistory = [];
    this.predictionCount = 0;
    this.feedbackCount = 0;
  }

  /**
   * Initialize the model
   */
  async initialize() {
    this.initialized = true;
    return { success: true, message: 'Statistical model initialized' };
  }

  /**
   * Get the current status of the model
   * @returns {Object} Model status
   */
  getStatus() {
    return {
      initialized: this.initialized,
      trained: this.trained,
      modelVersion: this.modelVersion,
      trainingCount: this.trainingHistory.length,
      predictionCount: this.predictionCount,
      feedbackCount: this.feedbackCount,
      metrics: Object.keys(this.baselineStats)
    };
  }

  /**
   * Train the model with JMeter test results
   * @param {Object} features - Extracted features from JMeter results
   * @param {Object} options - Training options
   * @returns {Object} Training results
   */
  async train(features, options = {}) {
    if (!features) {
      throw new Error('Features are required for training');
    }

    const { globalFeatures, timeSeriesFeatures } = features;
    const startTime = Date.now();

    // Update baseline statistics for global features
    this.baselineStats.global = this.baselineStats.global || {};
    for (const [key, value] of Object.entries(globalFeatures)) {
      if (typeof value === 'number') {
        this.baselineStats.global[key] = this.baselineStats.global[key] || [];
        this.baselineStats.global[key].push(value);
      }
    }

    // Update baseline statistics and calculate trends for time series features
    this.baselineStats.timeSeries = this.baselineStats.timeSeries || {};
    this.trendCoefficients = this.trendCoefficients || {};

    for (const [metric, data] of Object.entries(timeSeriesFeatures)) {
      if (data && data.values && Array.isArray(data.values)) {
        // Update baseline stats
        this.baselineStats.timeSeries[metric] = this.baselineStats.timeSeries[metric] || [];
        this.baselineStats.timeSeries[metric].push({
          mean: data.mean,
          median: data.median,
          stdDev: data.stdDev,
          min: data.min,
          max: data.max
        });

        // Calculate trend
        this.trendCoefficients[metric] = this.calculateTrendCoefficient(data.values);

        // Detect seasonality
        this.seasonalPatterns[metric] = this.detectSeasonality(data.values);
      }
    }

    // Mark as trained
    this.trained = true;

    // Record training history
    this.trainingHistory.push({
      timestamp: new Date().toISOString(),
      metrics: Object.keys(timeSeriesFeatures),
      duration: Date.now() - startTime
    });

    return {
      success: true,
      trainedMetrics: Object.keys(timeSeriesFeatures),
      duration: Date.now() - startTime,
      modelVersion: this.modelVersion
    };
  }

  /**
   * Make predictions based on input features
   * @param {Object} features - Extracted features from JMeter results
   * @param {Object} options - Prediction options
   * @returns {Object} Predictions
   */
  async predict(features, options = {}) {
    if (!this.trained) {
      throw new Error('Model must be trained before making predictions');
    }

    if (!features) {
      throw new Error('Features are required for prediction');
    }

    const { globalFeatures, timeSeriesFeatures, timestamps } = features;
    const predictionHorizon = options.horizon || 10; // Number of future points to predict
    const predictions = {};
    const startTime = Date.now();

    // Make predictions for each time series metric
    for (const [metric, data] of Object.entries(timeSeriesFeatures)) {
      if (data && data.values && Array.isArray(data.values)) {
        const values = data.values;
        const trend = this.trendCoefficients[metric] || 0;
        const seasonality = this.seasonalPatterns[metric] || { detected: false, period: 0, amplitude: 0 };

        // Generate future timestamps
        const lastTimestamp = timestamps[timestamps.length - 1];
        const timeInterval = timestamps.length > 1 ? 
          (timestamps[timestamps.length - 1] - timestamps[timestamps.length - 2]) : 1000;
        
        const futureTimestamps = Array.from(
          { length: predictionHorizon }, 
          (_, i) => lastTimestamp + (i + 1) * timeInterval
        );

        // Predict future values
        const predictedValues = this.forecastTimeSeries(
          values, 
          predictionHorizon, 
          trend, 
          seasonality
        );

        predictions[metric] = {
          timestamps: futureTimestamps,
          values: predictedValues,
          confidence: this.calculateConfidenceIntervals(predictedValues, data.stdDev || 0)
        };
      }
    }

    // Increment prediction count
    this.predictionCount++;

    return {
      predictions,
      metadata: {
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        predictionId: `pred_${Date.now()}_${this.predictionCount}`,
        modelVersion: this.modelVersion
      }
    };
  }

  /**
   * Process feedback to improve the model
   * @param {String} predictionId - ID of the prediction
   * @param {Object} actualResults - Actual results observed
   * @param {Object} feedbackOptions - Additional feedback options
   * @returns {Object} Feedback processing results
   */
  async processFeedback(predictionId, actualResults, feedbackOptions = {}) {
    if (!predictionId || !actualResults) {
      throw new Error('Prediction ID and actual results are required');
    }

    // Extract metrics from actual results
    const metrics = {};
    for (const [metric, data] of Object.entries(actualResults)) {
      if (data && data.values && Array.isArray(data.values)) {
        metrics[metric] = data.values;
      }
    }

    // Update trend coefficients based on feedback
    for (const [metric, values] of Object.entries(metrics)) {
      if (values && values.length > 0) {
        const newTrend = this.calculateTrendCoefficient(values);
        
        // Weighted average of old and new trend (giving more weight to new data)
        this.trendCoefficients[metric] = this.trendCoefficients[metric] || 0;
        this.trendCoefficients[metric] = 0.7 * newTrend + 0.3 * this.trendCoefficients[metric];
        
        // Update seasonality detection
        const newSeasonality = this.detectSeasonality(values);
        if (newSeasonality.detected) {
          this.seasonalPatterns[metric] = this.seasonalPatterns[metric] || { detected: false, period: 0, amplitude: 0 };
          
          // If we already detected seasonality, average the periods and amplitudes
          if (this.seasonalPatterns[metric].detected) {
            this.seasonalPatterns[metric].period = Math.round(
              (this.seasonalPatterns[metric].period + newSeasonality.period) / 2
            );
            this.seasonalPatterns[metric].amplitude = 
              (this.seasonalPatterns[metric].amplitude + newSeasonality.amplitude) / 2;
          } else {
            // Otherwise use the new seasonality
            this.seasonalPatterns[metric] = newSeasonality;
          }
        }
      }
    }

    // Increment feedback count
    this.feedbackCount++;

    return {
      success: true,
      predictionId,
      metricsProcessed: Object.keys(metrics),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Calculate trend coefficient for time series data
   * @param {Array} values - Array of values
   * @returns {Number} Trend coefficient
   */
  calculateTrendCoefficient(values) {
    if (!values || values.length < 2) {
      return 0;
    }

    try {
      const xValues = Array.from({ length: values.length }, (_, i) => i);
      const linearRegression = ss.linearRegression(xValues.map((x, i) => [x, values[i]]));
      return linearRegression.m; // Slope indicates trend
    } catch (error) {
      console.error('Error calculating trend coefficient:', error);
      return 0;
    }
  }

  /**
   * Detect seasonality in time series data
   * @param {Array} values - Array of values
   * @returns {Object} Seasonality information
   */
  detectSeasonality(values) {
    if (!values || values.length < 4) {
      return { detected: false, period: 0, amplitude: 0 };
    }

    try {
      // Simple autocorrelation to detect seasonality
      const maxLag = Math.floor(values.length / 2);
      const autocorrelations = [];

      for (let lag = 1; lag <= maxLag; lag++) {
        let numerator = 0;
        let denominator = 0;

        for (let i = 0; i < values.length - lag; i++) {
          numerator += (values[i] - ss.mean(values)) * (values[i + lag] - ss.mean(values));
          denominator += Math.pow(values[i] - ss.mean(values), 2);
        }

        const autocorrelation = numerator / denominator;
        autocorrelations.push({ lag, autocorrelation });
      }

      // Find the lag with the highest autocorrelation (excluding lag 1)
      const significantAutocorrelations = autocorrelations
        .filter(item => item.lag > 1)
        .filter(item => item.autocorrelation > 0.3); // Threshold for significance

      if (significantAutocorrelations.length > 0) {
        const bestLag = significantAutocorrelations.reduce(
          (best, current) => current.autocorrelation > best.autocorrelation ? current : best,
          significantAutocorrelations[0]
        );

        // Calculate amplitude as half the difference between max and min
        const amplitude = (Math.max(...values) - Math.min(...values)) / 2;

        return {
          detected: true,
          period: bestLag.lag,
          amplitude: amplitude,
          confidence: bestLag.autocorrelation
        };
      }

      return { detected: false, period: 0, amplitude: 0 };
    } catch (error) {
      console.error('Error detecting seasonality:', error);
      return { detected: false, period: 0, amplitude: 0 };
    }
  }

  /**
   * Forecast future values of a time series
   * @param {Array} values - Historical values
   * @param {Number} horizon - Number of future points to predict
   * @param {Number} trend - Trend coefficient
   * @param {Object} seasonality - Seasonality information
   * @returns {Array} Predicted values
   */
  forecastTimeSeries(values, horizon, trend, seasonality) {
    if (!values || values.length === 0) {
      return Array(horizon).fill(0);
    }

    const result = [];
    const lastValue = values[values.length - 1];
    const mean = ss.mean(values);

    for (let i = 0; i < horizon; i++) {
      // Base prediction: last value + trend
      let prediction = lastValue + trend * (i + 1);

      // Add seasonality if detected
      if (seasonality && seasonality.detected && seasonality.period > 0) {
        const seasonalIndex = (values.length + i) % seasonality.period;
        const seasonalValue = seasonality.amplitude * 
          Math.sin((2 * Math.PI * seasonalIndex) / seasonality.period);
        prediction += seasonalValue;
      }

      // Ensure prediction doesn't deviate too far from the mean (dampening)
      const maxDeviation = 3 * (ss.standardDeviation(values) || 0.1);
      if (Math.abs(prediction - mean) > maxDeviation) {
        prediction = mean + Math.sign(prediction - mean) * maxDeviation;
      }

      // Ensure non-negative values for metrics that can't be negative
      prediction = Math.max(0, prediction);

      result.push(prediction);
    }

    return result;
  }

  /**
   * Calculate confidence intervals for predictions
   * @param {Array} predictions - Predicted values
   * @param {Number} stdDev - Standard deviation of historical data
   * @returns {Object} Confidence intervals
   */
  calculateConfidenceIntervals(predictions, stdDev) {
    if (!predictions || predictions.length === 0) {
      return { lower95: [], upper95: [] };
    }

    // Use standard deviation to calculate confidence intervals
    // 95% confidence interval is approximately ±1.96 standard deviations
    const z95 = 1.96;
    const lower95 = predictions.map(value => Math.max(0, value - z95 * stdDev));
    const upper95 = predictions.map(value => value + z95 * stdDev);

    return { lower95, upper95 };
  }

  /**
   * Save the model state
   * @returns {Object} Model state
   */
  async save() {
    const modelState = {
      baselineStats: this.baselineStats,
      trendCoefficients: this.trendCoefficients,
      seasonalPatterns: this.seasonalPatterns,
      modelVersion: this.modelVersion,
      trainingHistory: this.trainingHistory,
      predictionCount: this.predictionCount,
      feedbackCount: this.feedbackCount,
      timestamp: new Date().toISOString()
    };

    return modelState;
  }

  /**
   * Load the model state
   * @param {Object} modelState - Previously saved model state
   * @returns {Boolean} Success indicator
   */
  async load(modelState) {
    if (!modelState) {
      throw new Error('Model state is required for loading');
    }

    this.baselineStats = modelState.baselineStats || {};
    this.trendCoefficients = modelState.trendCoefficients || {};
    this.seasonalPatterns = modelState.seasonalPatterns || {};
    this.modelVersion = modelState.modelVersion || '1.0.0';
    this.trainingHistory = modelState.trainingHistory || [];
    this.predictionCount = modelState.predictionCount || 0;
    this.feedbackCount = modelState.feedbackCount || 0;

    this.initialized = true;
    this.trained = this.trainingHistory.length > 0;

    return true;
  }
}

module.exports = { StatisticalModel };