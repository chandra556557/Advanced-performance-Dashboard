/**
 * Statistical Anomaly Detector
 * A lightweight alternative to TensorFlow.js autoencoder models
 */

const ss = require('simple-statistics');

class StatisticalAnomalyDetector {
  constructor() {
    this.initialized = false;
    this.trained = false;
    this.baselineStats = {};
    this.sensitivityThreshold = 2.5; // Z-score threshold for anomaly detection
    this.modelVersion = '1.0.0';
    this.trainingHistory = [];
    this.detectionCount = 0;
    this.feedbackCount = 0;
  }

  /**
   * Initialize the anomaly detector
   */
  async initialize() {
    this.initialized = true;
    return { success: true, message: 'Statistical anomaly detector initialized' };
  }

  /**
   * Get the current status of the anomaly detector
   * @returns {Object} Detector status
   */
  getStatus() {
    return {
      initialized: this.initialized,
      trained: this.trained,
      modelVersion: this.modelVersion,
      trainingCount: this.trainingHistory.length,
      detectionCount: this.detectionCount,
      feedbackCount: this.feedbackCount,
      sensitivityThreshold: this.sensitivityThreshold,
      metrics: Object.keys(this.baselineStats)
    };
  }

  /**
   * Train the anomaly detector with JMeter test results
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

    // Update baseline statistics for time series features
    this.baselineStats.timeSeries = this.baselineStats.timeSeries || {};
    for (const [metric, data] of Object.entries(timeSeriesFeatures)) {
      if (data && data.values && Array.isArray(data.values)) {
        this.baselineStats.timeSeries[metric] = this.baselineStats.timeSeries[metric] || [];
        
        // Store summary statistics
        this.baselineStats.timeSeries[metric].push({
          mean: data.mean,
          median: data.median,
          stdDev: data.stdDev,
          min: data.min,
          max: data.max,
          iqr: this.calculateIQR(data.values)
        });
      }
    }

    // Update sensitivity threshold if provided
    if (options.sensitivityThreshold) {
      this.sensitivityThreshold = options.sensitivityThreshold;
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
   * Detect anomalies in JMeter test results
   * @param {Object} features - Extracted features from JMeter results
   * @param {Object} options - Detection options
   * @returns {Object} Detected anomalies
   */
  async detect(features, options = {}) {
    if (!this.trained) {
      throw new Error('Anomaly detector must be trained before detection');
    }

    if (!features) {
      throw new Error('Features are required for anomaly detection');
    }

    const { globalFeatures, timeSeriesFeatures } = features;
    const startTime = Date.now();
    const anomalies = {
      global: {},
      timeSeries: {}
    };

    // Detect anomalies in global features
    for (const [key, value] of Object.entries(globalFeatures)) {
      if (typeof value === 'number' && this.baselineStats.global && this.baselineStats.global[key]) {
        const stats = this.calculateStats(this.baselineStats.global[key]);
        const zScore = Math.abs((value - stats.mean) / (stats.stdDev || 0.001));
        
        if (zScore > this.sensitivityThreshold) {
          anomalies.global[key] = {
            value,
            zScore,
            baseline: stats,
            severity: this.calculateSeverity(zScore),
            explanation: this.explainAnomaly(key, value, stats)
          };
        }
      }
    }

    // Detect anomalies in time series features
    for (const [metric, data] of Object.entries(timeSeriesFeatures)) {
      if (data && data.values && Array.isArray(data.values) && 
          this.baselineStats.timeSeries && this.baselineStats.timeSeries[metric]) {
        
        // Get baseline stats for this metric
        const baselineEntries = this.baselineStats.timeSeries[metric];
        const baselineMeans = baselineEntries.map(entry => entry.mean);
        const baselineStdDevs = baselineEntries.map(entry => entry.stdDev);
        
        const stats = {
          mean: ss.mean(baselineMeans),
          stdDev: ss.mean(baselineStdDevs),
          min: Math.min(...baselineEntries.map(entry => entry.min)),
          max: Math.max(...baselineEntries.map(entry => entry.max))
        };
        
        // Check for anomalies in the current data
        const currentMean = data.mean;
        const currentStdDev = data.stdDev;
        const zScoreMean = Math.abs((currentMean - stats.mean) / (stats.stdDev || 0.001));
        
        // Check for anomalies in variability
        const variabilityRatio = currentStdDev / (stats.stdDev || 0.001);
        const isVariabilityAnomaly = variabilityRatio > 2 || variabilityRatio < 0.5;
        
        // Check for anomalies in individual points
        const pointAnomalies = this.detectPointAnomalies(data.values, stats);
        
        if (zScoreMean > this.sensitivityThreshold || isVariabilityAnomaly || pointAnomalies.length > 0) {
          anomalies.timeSeries[metric] = {
            meanAnomaly: zScoreMean > this.sensitivityThreshold ? {
              value: currentMean,
              zScore: zScoreMean,
              severity: this.calculateSeverity(zScoreMean)
            } : null,
            variabilityAnomaly: isVariabilityAnomaly ? {
              value: currentStdDev,
              ratio: variabilityRatio,
              severity: this.calculateSeverity(Math.abs(Math.log2(variabilityRatio)))
            } : null,
            pointAnomalies: pointAnomalies,
            baseline: stats,
            explanation: this.explainTimeSeriesAnomaly(metric, data, stats)
          };
        }
      }
    }

    // Increment detection count
    this.detectionCount++;

    return {
      anomalies,
      metadata: {
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
        detectionId: `anom_${Date.now()}_${this.detectionCount}`,
        modelVersion: this.modelVersion,
        sensitivityThreshold: this.sensitivityThreshold
      }
    };
  }

  /**
   * Process feedback to improve the anomaly detector
   * @param {String} detectionId - ID of the detection
   * @param {Object} feedback - Feedback on detected anomalies
   * @returns {Object} Feedback processing results
   */
  async processFeedback(detectionId, feedback) {
    if (!detectionId || !feedback) {
      throw new Error('Detection ID and feedback are required');
    }

    // Process sensitivity adjustment
    if (feedback.adjustSensitivity) {
      // If false positives reported, increase threshold (less sensitive)
      if (feedback.falsePositives && feedback.falsePositives.length > 0) {
        this.sensitivityThreshold += 0.2;
      }
      
      // If false negatives reported, decrease threshold (more sensitive)
      if (feedback.falseNegatives && feedback.falseNegatives.length > 0) {
        this.sensitivityThreshold = Math.max(1.0, this.sensitivityThreshold - 0.2);
      }
    }

    // Increment feedback count
    this.feedbackCount++;

    return {
      success: true,
      detectionId,
      newSensitivityThreshold: this.sensitivityThreshold,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Calculate statistics for an array of values
   * @param {Array} values - Array of values
   * @returns {Object} Statistics
   */
  calculateStats(values) {
    if (!values || values.length === 0) {
      return { mean: 0, median: 0, stdDev: 0, min: 0, max: 0, iqr: 0 };
    }

    return {
      mean: ss.mean(values),
      median: ss.median(values),
      stdDev: values.length > 1 ? ss.standardDeviation(values) : 0,
      min: Math.min(...values),
      max: Math.max(...values),
      iqr: this.calculateIQR(values)
    };
  }

  /**
   * Calculate Interquartile Range (IQR) for an array of values
   * @param {Array} values - Array of values
   * @returns {Number} IQR value
   */
  calculateIQR(values) {
    if (!values || values.length < 4) {
      return 0;
    }

    try {
      return ss.interquartileRange(values);
    } catch (error) {
      console.error('Error calculating IQR:', error);
      return 0;
    }
  }

  /**
   * Detect anomalies in individual points of a time series
   * @param {Array} values - Array of values
   * @param {Object} stats - Baseline statistics
   * @returns {Array} Detected point anomalies
   */
  detectPointAnomalies(values, stats) {
    if (!values || values.length === 0 || !stats) {
      return [];
    }

    const anomalies = [];
    const threshold = this.sensitivityThreshold;

    for (let i = 0; i < values.length; i++) {
      const value = values[i];
      const zScore = Math.abs((value - stats.mean) / (stats.stdDev || 0.001));
      
      if (zScore > threshold) {
        anomalies.push({
          index: i,
          value,
          zScore,
          severity: this.calculateSeverity(zScore)
        });
      }
    }

    return anomalies;
  }

  /**
   * Calculate severity level based on z-score
   * @param {Number} zScore - Z-score value
   * @returns {String} Severity level
   */
  calculateSeverity(zScore) {
    if (zScore > 5) return 'critical';
    if (zScore > 4) return 'high';
    if (zScore > 3) return 'medium';
    return 'low';
  }

  /**
   * Explain an anomaly in a global metric
   * @param {String} metric - Metric name
   * @param {Number} value - Current value
   * @param {Object} stats - Baseline statistics
   * @returns {String} Explanation
   */
  explainAnomaly(metric, value, stats) {
    const percentDiff = ((value - stats.mean) / stats.mean) * 100;
    const direction = value > stats.mean ? 'higher' : 'lower';
    
    return `${metric} is ${Math.abs(percentDiff).toFixed(2)}% ${direction} than normal. ` +
           `Typical range is ${stats.mean.toFixed(2)} ± ${(stats.stdDev * 2).toFixed(2)}.`;
  }

  /**
   * Explain anomalies in time series data
   * @param {String} metric - Metric name
   * @param {Object} data - Current data
   * @param {Object} stats - Baseline statistics
   * @returns {String} Explanation
   */
  explainTimeSeriesAnomaly(metric, data, stats) {
    const explanations = [];
    
    // Explain mean anomaly
    const meanDiff = ((data.mean - stats.mean) / stats.mean) * 100;
    if (Math.abs(meanDiff) > (this.sensitivityThreshold * 10)) {
      const direction = data.mean > stats.mean ? 'higher' : 'lower';
      explanations.push(
        `Average ${metric} is ${Math.abs(meanDiff).toFixed(2)}% ${direction} than normal.`
      );
    }
    
    // Explain variability anomaly
    if (data.stdDev > stats.stdDev * 2) {
      explanations.push(
        `${metric} shows unusual variability (${(data.stdDev / stats.stdDev).toFixed(2)}x normal).`
      );
    } else if (data.stdDev < stats.stdDev * 0.5) {
      explanations.push(
        `${metric} shows unusually stable values (${(stats.stdDev / data.stdDev).toFixed(2)}x less variable).`
      );
    }
    
    // Explain extreme values
    if (data.max > stats.max * 1.5) {
      explanations.push(
        `${metric} reached unusually high peak value of ${data.max.toFixed(2)}.`
      );
    }
    if (data.min < stats.min * 0.5 && stats.min > 0) {
      explanations.push(
        `${metric} dropped to unusually low value of ${data.min.toFixed(2)}.`
      );
    }
    
    return explanations.join(' ');
  }

  /**
   * Save the anomaly detector state
   * @returns {Object} Detector state
   */
  async save() {
    const detectorState = {
      baselineStats: this.baselineStats,
      sensitivityThreshold: this.sensitivityThreshold,
      modelVersion: this.modelVersion,
      trainingHistory: this.trainingHistory,
      detectionCount: this.detectionCount,
      feedbackCount: this.feedbackCount,
      timestamp: new Date().toISOString()
    };

    return detectorState;
  }

  /**
   * Load the anomaly detector state
   * @param {Object} detectorState - Previously saved detector state
   * @returns {Boolean} Success indicator
   */
  async load(detectorState) {
    if (!detectorState) {
      throw new Error('Detector state is required for loading');
    }

    this.baselineStats = detectorState.baselineStats || {};
    this.sensitivityThreshold = detectorState.sensitivityThreshold || 2.5;
    this.modelVersion = detectorState.modelVersion || '1.0.0';
    this.trainingHistory = detectorState.trainingHistory || [];
    this.detectionCount = detectorState.detectionCount || 0;
    this.feedbackCount = detectorState.feedbackCount || 0;

    this.initialized = true;
    this.trained = this.trainingHistory.length > 0;

    return true;
  }
}

module.exports = { StatisticalAnomalyDetector };