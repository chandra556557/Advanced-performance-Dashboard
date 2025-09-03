/**
 * Data Processor for Simplified AI Log Engine
 * Handles preprocessing of JMeter test results using statistical methods
 */

const ss = require('simple-statistics');
const natural = require('natural');

class DataProcessor {
  constructor() {
    this.tokenizer = new natural.WordTokenizer();
    this.tfidf = new natural.TfIdf();
  }

  /**
   * Extract time series data from JMeter results
   * @param {Object} jmeterResults - The JMeter test results
   * @returns {Object} Extracted time series data
   */
  extractTimeSeriesData(jmeterResults) {
    const timeSeriesData = {};
    
    if (jmeterResults.timeSeriesData) {
      return jmeterResults.timeSeriesData;
    }
    
    // If no time series data is provided, create a simple one from overall metrics
    if (jmeterResults.samples && jmeterResults.timestamps) {
      timeSeriesData.timestamps = jmeterResults.timestamps;
      timeSeriesData.responseTime = jmeterResults.samples.map(sample => sample.responseTime || 0);
      timeSeriesData.throughput = jmeterResults.samples.map(sample => sample.throughput || 0);
      timeSeriesData.errorCount = jmeterResults.samples.map(sample => sample.errors || 0);
      timeSeriesData.activeThreads = jmeterResults.samples.map(sample => sample.activeThreads || 0);
    } else {
      // Create synthetic time series if no detailed data is available
      const dataPoints = 20;
      timeSeriesData.timestamps = Array.from({ length: dataPoints }, (_, i) => Date.now() - (dataPoints - i) * 1000);
      timeSeriesData.responseTime = Array.from({ length: dataPoints }, () => jmeterResults.avgResponseTime || 0);
      timeSeriesData.throughput = Array.from({ length: dataPoints }, () => jmeterResults.throughput || 0);
      timeSeriesData.errorCount = Array.from({ length: dataPoints }, () => 0);
      timeSeriesData.activeThreads = Array.from({ length: dataPoints }, () => jmeterResults.activeThreads || 0);
    }
    
    return timeSeriesData;
  }

  /**
   * Normalize data to a standard scale
   * @param {Array} data - Array of numeric values
   * @returns {Array} Normalized data
   */
  normalizeData(data) {
    if (!data || data.length === 0) {
      return [];
    }
    
    const min = Math.min(...data);
    const max = Math.max(...data);
    
    if (max === min) {
      return data.map(() => 0.5);
    }
    
    return data.map(value => (value - min) / (max - min));
  }

  /**
   * Extract features from JMeter results
   * @param {Object} jmeterResults - The JMeter test results
   * @returns {Object} Extracted features
   */
  extractFeatures(jmeterResults) {
    // Global features
    const globalFeatures = {
      totalSamples: jmeterResults.totalSamples || 0,
      errorRate: jmeterResults.errorRate || 0,
      avgResponseTime: jmeterResults.avgResponseTime || 0,
      medianResponseTime: jmeterResults.medianResponseTime || 0,
      minResponseTime: jmeterResults.minResponseTime || 0,
      maxResponseTime: jmeterResults.maxResponseTime || 0,
      throughput: jmeterResults.throughput || 0,
      receivedKBytesPerSec: jmeterResults.receivedKBytesPerSec || 0,
      sentKBytesPerSec: jmeterResults.sentKBytesPerSec || 0
    };
    
    // Time series features
    const timeSeriesData = this.extractTimeSeriesData(jmeterResults);
    const timeSeriesFeatures = {};
    
    for (const [key, values] of Object.entries(timeSeriesData)) {
      if (key !== 'timestamps' && Array.isArray(values)) {
        timeSeriesFeatures[key] = {
          values: this.normalizeData(values),
          mean: ss.mean(values),
          median: ss.median(values),
          stdDev: values.length > 1 ? ss.standardDeviation(values) : 0,
          min: Math.min(...values),
          max: Math.max(...values),
          trend: this.calculateTrend(values)
        };
      }
    }
    
    return {
      globalFeatures,
      timeSeriesFeatures,
      timestamps: timeSeriesData.timestamps
    };
  }

  /**
   * Create sequences for time series analysis
   * @param {Array} data - Array of numeric values
   * @param {Number} sequenceLength - Length of each sequence
   * @returns {Array} Array of sequences
   */
  createSequences(data, sequenceLength = 10) {
    const sequences = [];
    
    if (!data || data.length < sequenceLength) {
      return sequences;
    }
    
    for (let i = 0; i <= data.length - sequenceLength; i++) {
      sequences.push(data.slice(i, i + sequenceLength));
    }
    
    return sequences;
  }

  /**
   * Calculate trend in time series data
   * @param {Array} data - Array of numeric values
   * @returns {Number} Trend coefficient
   */
  calculateTrend(data) {
    if (!data || data.length < 2) {
      return 0;
    }
    
    const xValues = Array.from({ length: data.length }, (_, i) => i);
    const yValues = data;
    
    try {
      const linearRegression = ss.linearRegression(xValues.map((x, i) => [x, yValues[i]]));
      return linearRegression.m; // Slope indicates trend
    } catch (error) {
      console.error('Error calculating trend:', error);
      return 0;
    }
  }

  /**
   * Calculate additional statistics for analysis
   * @param {Object} jmeterResults - The JMeter test results
   * @returns {Object} Additional statistics
   */
  calculateStatistics(jmeterResults) {
    const timeSeriesData = this.extractTimeSeriesData(jmeterResults);
    const stats = {};
    
    // Calculate statistics for each metric
    for (const [key, values] of Object.entries(timeSeriesData)) {
      if (key !== 'timestamps' && Array.isArray(values)) {
        stats[key] = {
          mean: ss.mean(values),
          median: ss.median(values),
          stdDev: values.length > 1 ? ss.standardDeviation(values) : 0,
          percentile95: values.length > 0 ? ss.quantile(values.slice().sort((a, b) => a - b), 0.95) : 0,
          percentile99: values.length > 0 ? ss.quantile(values.slice().sort((a, b) => a - b), 0.99) : 0,
          iqr: values.length > 0 ? ss.interquartileRange(values) : 0,
          skewness: values.length > 2 ? ss.sampleSkewness(values) : 0,
          kurtosis: values.length > 3 ? ss.sampleKurtosis(values) : 0
        };
      }
    }
    
    return stats;
  }

  /**
   * Extract text features from error messages or logs
   * @param {Array} errorMessages - Array of error messages
   * @returns {Object} Text features
   */
  extractTextFeatures(errorMessages) {
    if (!errorMessages || !Array.isArray(errorMessages) || errorMessages.length === 0) {
      return { keywords: [], errorTypes: {} };
    }
    
    // Reset TF-IDF
    this.tfidf = new natural.TfIdf();
    
    // Add documents to TF-IDF
    errorMessages.forEach(message => {
      this.tfidf.addDocument(message);
    });
    
    // Extract keywords
    const keywords = [];
    this.tfidf.listTerms(0).slice(0, 10).forEach(item => {
      keywords.push({
        term: item.term,
        tfidf: item.tfidf
      });
    });
    
    // Categorize error types
    const errorTypes = {};
    const patterns = {
      connection: /connection|timeout|refused|unreachable/i,
      authentication: /auth|login|credential|permission|denied/i,
      validation: /invalid|validation|format|required/i,
      server: /server|500|503|502|504|internal/i,
      client: /client|400|401|403|404|not found/i,
      database: /database|db|sql|query|postgres|mysql|mongodb/i
    };
    
    for (const message of errorMessages) {
      for (const [type, pattern] of Object.entries(patterns)) {
        if (pattern.test(message)) {
          errorTypes[type] = (errorTypes[type] || 0) + 1;
        }
      }
    }
    
    return { keywords, errorTypes };
  }
}

module.exports = { DataProcessor };