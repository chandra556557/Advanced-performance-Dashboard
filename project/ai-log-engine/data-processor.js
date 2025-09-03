/**
 * JMeter Data Processor
 * 
 * This module handles preprocessing of JMeter test results data for the AI model.
 */

const { mean, standardDeviation, quantile } = require('simple-statistics');

class JMeterDataProcessor {
  constructor() {
    this.featureNames = [
      'responseTime',
      'throughput',
      'errorRate',
      'activeThreads',
      'minResponseTime',
      'maxResponseTime',
      'percentile95',
      'percentile99'
    ];
  }

  /**
   * Process raw JMeter test results into a format suitable for the AI model
   * @param {Object} testResults - Raw JMeter test results
   * @returns {Object} Processed data ready for analysis
   */
  process(testResults) {
    console.log('Processing JMeter test results data...');
    
    // Extract time series data
    const timeSeriesData = this._extractTimeSeriesData(testResults);
    
    // Normalize the data
    const normalizedData = this._normalizeData(timeSeriesData);
    
    // Extract features
    const features = this._extractFeatures(testResults, timeSeriesData);
    
    // Create sequences for LSTM model
    const sequences = this._createSequences(normalizedData);
    
    return {
      originalData: testResults,
      timeSeriesData,
      normalizedData,
      features,
      sequences,
      stats: this._calculateStats(testResults, timeSeriesData)
    };
  }

  /**
   * Extract time series data from test results
   * @private
   */
  _extractTimeSeriesData(testResults) {
    // If timeSeriesData is already available, use it
    if (testResults.timeSeriesData && Array.isArray(testResults.timeSeriesData)) {
      return testResults.timeSeriesData;
    }
    
    // Otherwise, try to extract from other properties
    let timeSeriesData = [];
    
    if (testResults.responseTimeData && Array.isArray(testResults.responseTimeData)) {
      timeSeriesData = testResults.responseTimeData.map(item => ({
        timestamp: item.timestamp,
        responseTime: item.responseTime,
        minResponseTime: item.minResponseTime,
        maxResponseTime: item.maxResponseTime,
        percentile50: item.percentile50,
        percentile95: item.percentile95,
        percentile99: item.percentile99
      }));
    }
    
    // Merge throughput data if available
    if (testResults.throughputData && Array.isArray(testResults.throughputData)) {
      testResults.throughputData.forEach((throughputItem, index) => {
        if (index < timeSeriesData.length) {
          timeSeriesData[index].throughput = throughputItem.throughput;
          timeSeriesData[index].activeThreads = throughputItem.activeThreads;
        }
      });
    }
    
    // Calculate error rates if not available
    if (timeSeriesData.length > 0 && !timeSeriesData[0].errorRate) {
      timeSeriesData.forEach((item, index) => {
        // Default to 0 if not available
        item.errorCount = item.errorCount || 0;
        item.sampleCount = item.sampleCount || 100;
        item.errorRate = (item.errorCount / item.sampleCount) * 100;
      });
    }
    
    return timeSeriesData;
  }

  /**
   * Normalize the data for model training
   * @private
   */
  _normalizeData(timeSeriesData) {
    if (!timeSeriesData || timeSeriesData.length === 0) {
      return [];
    }
    
    // Calculate min/max for each feature
    const featureRanges = {};
    this.featureNames.forEach(feature => {
      const values = timeSeriesData
        .map(item => item[feature])
        .filter(val => val !== undefined && val !== null);
      
      if (values.length > 0) {
        featureRanges[feature] = {
          min: Math.min(...values),
          max: Math.max(...values)
        };
      }
    });
    
    // Normalize each data point
    return timeSeriesData.map(item => {
      const normalizedItem = { timestamp: item.timestamp };
      
      this.featureNames.forEach(feature => {
        if (item[feature] !== undefined && featureRanges[feature]) {
          const { min, max } = featureRanges[feature];
          // Avoid division by zero
          if (max !== min) {
            normalizedItem[feature] = (item[feature] - min) / (max - min);
          } else {
            normalizedItem[feature] = 0;
          }
        }
      });
      
      return normalizedItem;
    });
  }

  /**
   * Extract features from test results
   * @private
   */
  _extractFeatures(testResults, timeSeriesData) {
    const features = {};
    
    // Extract global features
    if (testResults.totalSamples) features.totalSamples = testResults.totalSamples;
    if (testResults.totalErrors) features.totalErrors = testResults.totalErrors;
    if (testResults.averageResponseTime) features.averageResponseTime = testResults.averageResponseTime;
    if (testResults.maxConcurrentUsers) features.maxConcurrentUsers = testResults.maxConcurrentUsers;
    if (testResults.testDuration) features.testDuration = testResults.testDuration;
    
    // Calculate time series features
    if (timeSeriesData && timeSeriesData.length > 0) {
      // Response time trends
      const responseTimes = timeSeriesData.map(item => item.responseTime).filter(Boolean);
      if (responseTimes.length > 0) {
        features.meanResponseTime = mean(responseTimes);
        features.stdDevResponseTime = standardDeviation(responseTimes);
        features.responseTimeVariability = features.stdDevResponseTime / features.meanResponseTime;
      }
      
      // Throughput trends
      const throughputs = timeSeriesData.map(item => item.throughput).filter(Boolean);
      if (throughputs.length > 0) {
        features.meanThroughput = mean(throughputs);
        features.stdDevThroughput = standardDeviation(throughputs);
        features.throughputVariability = features.stdDevThroughput / features.meanThroughput;
      }
      
      // Error rate trends
      const errorRates = timeSeriesData.map(item => item.errorRate).filter(val => val !== undefined);
      if (errorRates.length > 0) {
        features.meanErrorRate = mean(errorRates);
        features.maxErrorRate = Math.max(...errorRates);
      }
      
      // Calculate trends (slope of linear regression)
      if (timeSeriesData.length > 5) {
        const responseTimeTrend = this._calculateTrend(timeSeriesData, 'responseTime');
        const throughputTrend = this._calculateTrend(timeSeriesData, 'throughput');
        
        features.responseTimeTrend = responseTimeTrend;
        features.throughputTrend = throughputTrend;
      }
    }
    
    return features;
  }

  /**
   * Calculate trend using linear regression
   * @private
   */
  _calculateTrend(timeSeriesData, feature) {
    const data = timeSeriesData
      .filter(item => item[feature] !== undefined)
      .map((item, index) => [index, item[feature]]);
    
    if (data.length < 2) return 0;
    
    try {
      // Use simple-statistics linearRegression
      const regression = linearRegression(data);
      return regression.m; // Return the slope
    } catch (error) {
      console.error(`Error calculating trend for ${feature}:`, error);
      return 0;
    }
  }

  /**
   * Create sequences for LSTM model
   * @private
   */
  _createSequences(normalizedData, sequenceLength = 10) {
    const sequences = [];
    
    if (normalizedData.length < sequenceLength) {
      return sequences;
    }
    
    for (let i = 0; i <= normalizedData.length - sequenceLength; i++) {
      const sequence = normalizedData.slice(i, i + sequenceLength);
      sequences.push(sequence);
    }
    
    return sequences;
  }

  /**
   * Calculate additional statistics
   * @private
   */
  _calculateStats(testResults, timeSeriesData) {
    const stats = {
      dataPoints: timeSeriesData.length,
      startTime: timeSeriesData.length > 0 ? timeSeriesData[0].timestamp : null,
      endTime: timeSeriesData.length > 0 ? timeSeriesData[timeSeriesData.length - 1].timestamp : null,
    };
    
    // Add test-specific stats if available
    if (testResults.stats && Array.isArray(testResults.stats)) {
      stats.endpoints = testResults.stats.map(endpoint => ({
        label: endpoint.label,
        samples: endpoint.samples,
        average: endpoint.average,
        errorRate: endpoint.errorRate
      }));
    }
    
    return stats;
  }
}

module.exports = { JMeterDataProcessor };