const winston = require('winston');
const fs = require('fs-extra');
const path = require('path');

class AdvancedAnalyticsService {
  constructor() {
    this.logger = winston.createLogger({
      level: 'info',
      format: winston.format.json(),
      transports: [new winston.transports.Console()]
    });
  }

  /**
   * Perform comprehensive advanced analytics on log data
   */
  async performAdvancedAnalytics(entries, logType, options = {}) {
    const startTime = Date.now();
    
    try {
      this.logger.info('Starting advanced analytics', {
        totalEntries: entries.length,
        logType
      });

      const analytics = {
        correlationAnalysis: await this.performCorrelationAnalysis(entries, logType),
        anomalyDetection: await this.performAnomalyDetection(entries, logType),
        patternAnalysis: await this.performPatternAnalysis(entries, logType),
        timeSeriesAnalysis: await this.performTimeSeriesAnalysis(entries, logType),
        predictiveInsights: await this.generatePredictiveInsights(entries, logType),
        securityAnalysis: await this.performSecurityAnalysis(entries, logType),
        performanceAnalysis: await this.performPerformanceAnalysis(entries, logType),
        behavioralAnalysis: await this.performBehavioralAnalysis(entries, logType)
      };

      analytics.processingTime = Date.now() - startTime;
      analytics.confidence = this.calculateOverallConfidence(analytics);
      analytics.recommendations = this.generateRecommendations(analytics, logType);

      this.logger.info('Advanced analytics completed', {
        processingTime: analytics.processingTime,
        confidence: analytics.confidence
      });

      return analytics;

    } catch (error) {
      this.logger.error('Advanced analytics failed', { error: error.message });
      throw error;
    }
  }

  /**
   * Correlation Analysis - Find relationships between different log attributes
   */
  async performCorrelationAnalysis(entries, logType) {
    const correlations = {
      temporal: await this.analyzeTemporalCorrelations(entries),
      categorical: await this.analyzeCategoricalCorrelations(entries),
      sequential: await this.analyzeSequentialPatterns(entries),
      causal: await this.analyzeCausalRelationships(entries)
    };

    return {
      ...correlations,
      summary: this.summarizeCorrelations(correlations),
      strength: this.calculateCorrelationStrength(correlations)
    };
  }

  /**
   * Anomaly Detection - Identify unusual patterns and outliers
   */
  async performAnomalyDetection(entries, logType) {
    const anomalies = {
      statistical: await this.detectStatisticalAnomalies(entries),
      temporal: await this.detectTemporalAnomalies(entries),
      frequency: await this.detectFrequencyAnomalies(entries),
      pattern: await this.detectPatternAnomalies(entries),
      behavioral: await this.detectBehavioralAnomalies(entries)
    };

    return {
      ...anomalies,
      summary: this.summarizeAnomalies(anomalies),
      riskScore: this.calculateRiskScore(anomalies),
      alerts: this.generateAnomalyAlerts(anomalies)
    };
  }

  /**
   * Pattern Analysis - Identify recurring patterns and trends
   */
  async performPatternAnalysis(entries, logType) {
    return {
      recurringPatterns: await this.identifyRecurringPatterns(entries),
      seasonalPatterns: await this.identifySeasonalPatterns(entries),
      cyclicalPatterns: await this.identifyCyclicalPatterns(entries),
      emergingPatterns: await this.identifyEmergingPatterns(entries),
      patternEvolution: await this.analyzePatternEvolution(entries)
    };
  }

  /**
   * Time Series Analysis - Analyze temporal trends and forecasting
   */
  async performTimeSeriesAnalysis(entries, logType) {
    const timeSeries = this.createTimeSeries(entries);
    
    return {
      trends: await this.analyzeTrends(timeSeries),
      seasonality: await this.analyzeSeasonality(timeSeries),
      volatility: await this.analyzeVolatility(timeSeries),
      forecast: await this.generateForecast(timeSeries),
      changePoints: await this.detectChangePoints(timeSeries)
    };
  }

  /**
   * Predictive Insights - Generate predictions and forecasts
   */
  async generatePredictiveInsights(entries, logType) {
    return {
      errorPrediction: await this.predictErrors(entries),
      loadPrediction: await this.predictLoad(entries),
      failurePrediction: await this.predictFailures(entries),
      capacityPrediction: await this.predictCapacity(entries),
      maintenanceWindows: await this.predictMaintenanceWindows(entries)
    };
  }

  /**
   * Security Analysis - Identify security threats and vulnerabilities
   */
  async performSecurityAnalysis(entries, logType) {
    return {
      threatDetection: await this.detectThreats(entries),
      vulnerabilityAssessment: await this.assessVulnerabilities(entries),
      accessPatterns: await this.analyzeAccessPatterns(entries),
      suspiciousActivity: await this.detectSuspiciousActivity(entries),
      complianceCheck: await this.checkCompliance(entries)
    };
  }

  /**
   * Performance Analysis - Analyze system performance metrics
   */
  async performPerformanceAnalysis(entries, logType) {
    return {
      responseTimeAnalysis: await this.analyzeResponseTimes(entries),
      throughputAnalysis: await this.analyzeThroughput(entries),
      resourceUtilization: await this.analyzeResourceUtilization(entries),
      bottleneckDetection: await this.detectBottlenecks(entries),
      performanceTrends: await this.analyzePerformanceTrends(entries)
    };
  }

  /**
   * Behavioral Analysis - Analyze user and system behavior patterns
   */
  async performBehavioralAnalysis(entries, logType) {
    return {
      userBehavior: await this.analyzeUserBehavior(entries),
      systemBehavior: await this.analyzeSystemBehavior(entries),
      interactionPatterns: await this.analyzeInteractionPatterns(entries),
      usagePatterns: await this.analyzeUsagePatterns(entries),
      behavioralAnomalies: await this.detectBehavioralAnomalies(entries)
    };
  }

  // ==================== CORRELATION ANALYSIS METHODS ====================

  async analyzeTemporalCorrelations(entries) {
    const timeWindows = [60, 300, 900, 3600]; // 1min, 5min, 15min, 1hour
    const correlations = [];

    for (const window of timeWindows) {
      const buckets = this.createTimeBuckets(entries, window);
      const correlation = this.calculateTemporalCorrelation(buckets);
      
      correlations.push({
        window: `${window}s`,
        correlation: correlation,
        strength: this.classifyCorrelationStrength(correlation),
        significance: correlation > 0.7 ? 'high' : correlation > 0.4 ? 'medium' : 'low'
      });
    }

    return {
      correlations,
      strongestCorrelation: correlations.reduce((max, curr) => 
        curr.correlation > max.correlation ? curr : max
      ),
      insights: this.generateTemporalInsights(correlations)
    };
  }

  async analyzeCategoricalCorrelations(entries) {
    const categories = this.extractCategories(entries);
    const correlationMatrix = {};

    for (const cat1 of categories) {
      correlationMatrix[cat1] = {};
      for (const cat2 of categories) {
        if (cat1 !== cat2) {
          correlationMatrix[cat1][cat2] = this.calculateCategoricalCorrelation(
            entries, cat1, cat2
          );
        }
      }
    }

    return {
      matrix: correlationMatrix,
      strongCorrelations: this.findStrongCorrelations(correlationMatrix),
      insights: this.generateCategoricalInsights(correlationMatrix)
    };
  }

  async analyzeSequentialPatterns(entries) {
    const sequences = this.extractSequences(entries);
    const patterns = [];

    // Find common sequences
    const sequenceMap = new Map();
    sequences.forEach(seq => {
      const key = seq.join('->');
      sequenceMap.set(key, (sequenceMap.get(key) || 0) + 1);
    });

    // Identify significant patterns
    const totalSequences = sequences.length;
    sequenceMap.forEach((count, pattern) => {
      const frequency = count / totalSequences;
      if (frequency > 0.05) { // 5% threshold
        patterns.push({
          pattern,
          frequency,
          count,
          significance: frequency > 0.2 ? 'high' : frequency > 0.1 ? 'medium' : 'low'
        });
      }
    });

    return {
      patterns: patterns.sort((a, b) => b.frequency - a.frequency),
      totalSequences,
      uniquePatterns: sequenceMap.size,
      insights: this.generateSequentialInsights(patterns)
    };
  }

  async analyzeCausalRelationships(entries) {
    const events = this.extractEvents(entries);
    const causalChains = [];

    // Look for cause-effect relationships within time windows
    for (let i = 0; i < events.length - 1; i++) {
      const currentEvent = events[i];
      const nextEvents = events.slice(i + 1, i + 10); // Look ahead 10 events

      for (const nextEvent of nextEvents) {
        const timeDiff = new Date(nextEvent.timestamp) - new Date(currentEvent.timestamp);
        if (timeDiff > 0 && timeDiff < 300000) { // Within 5 minutes
          const causalStrength = this.calculateCausalStrength(currentEvent, nextEvent, timeDiff);
          
          if (causalStrength > 0.6) {
            causalChains.push({
              cause: currentEvent,
              effect: nextEvent,
              timeDiff,
              strength: causalStrength,
              confidence: this.calculateCausalConfidence(currentEvent, nextEvent)
            });
          }
        }
      }
    }

    return {
      chains: causalChains.sort((a, b) => b.strength - a.strength),
      insights: this.generateCausalInsights(causalChains)
    };
  }

  // ==================== ANOMALY DETECTION METHODS ====================

  async detectStatisticalAnomalies(entries) {
    const metrics = this.extractNumericalMetrics(entries);
    const anomalies = [];

    for (const [metric, values] of Object.entries(metrics)) {
      const stats = this.calculateStatistics(values);
      const outliers = this.detectOutliers(values, stats);
      
      if (outliers.length > 0) {
        anomalies.push({
          metric,
          type: 'statistical',
          outliers: outliers.map(outlier => ({
            value: outlier.value,
            zScore: outlier.zScore,
            severity: Math.abs(outlier.zScore) > 3 ? 'high' : 'medium',
            timestamp: outlier.timestamp
          })),
          statistics: stats
        });
      }
    }

    return {
      anomalies,
      summary: {
        totalAnomalies: anomalies.reduce((sum, a) => sum + a.outliers.length, 0),
        highSeverity: anomalies.reduce((sum, a) => 
          sum + a.outliers.filter(o => o.severity === 'high').length, 0
        )
      }
    };
  }

  async detectTemporalAnomalies(entries) {
    const timeSeries = this.createTimeSeries(entries);
    const anomalies = [];

    // Detect sudden spikes or drops
    for (let i = 1; i < timeSeries.length; i++) {
      const current = timeSeries[i];
      const previous = timeSeries[i - 1];
      const change = (current.value - previous.value) / previous.value;

      if (Math.abs(change) > 2.0) { // 200% change threshold
        anomalies.push({
          type: 'temporal_spike',
          timestamp: current.timestamp,
          change: change,
          severity: Math.abs(change) > 5.0 ? 'critical' : 'high',
          description: change > 0 ? 'Sudden spike detected' : 'Sudden drop detected'
        });
      }
    }

    // Detect unusual quiet periods
    const quietPeriods = this.detectQuietPeriods(timeSeries);
    anomalies.push(...quietPeriods);

    return {
      anomalies: anomalies.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
      insights: this.generateTemporalAnomalyInsights(anomalies)
    };
  }

  async detectFrequencyAnomalies(entries) {
    const frequencies = this.calculateFrequencies(entries);
    const anomalies = [];

    // Detect unusual frequency patterns
    for (const [pattern, freq] of Object.entries(frequencies)) {
      const expectedFreq = this.calculateExpectedFrequency(pattern, entries);
      const deviation = Math.abs(freq - expectedFreq) / expectedFreq;

      if (deviation > 0.5) { // 50% deviation threshold
        anomalies.push({
          pattern,
          actualFrequency: freq,
          expectedFrequency: expectedFreq,
          deviation,
          severity: deviation > 2.0 ? 'high' : 'medium',
          type: freq > expectedFreq ? 'over_frequent' : 'under_frequent'
        });
      }
    }

    return {
      anomalies: anomalies.sort((a, b) => b.deviation - a.deviation),
      insights: this.generateFrequencyAnomalyInsights(anomalies)
    };
  }

  async detectPatternAnomalies(entries) {
    const knownPatterns = this.learnPatterns(entries.slice(0, Math.floor(entries.length * 0.7)));
    const testEntries = entries.slice(Math.floor(entries.length * 0.7));
    const anomalies = [];

    for (const entry of testEntries) {
      const patternMatch = this.matchPattern(entry, knownPatterns);
      
      if (!patternMatch || patternMatch.confidence < 0.3) {
        anomalies.push({
          entry,
          type: 'pattern_anomaly',
          confidence: patternMatch ? patternMatch.confidence : 0,
          severity: patternMatch ? 'medium' : 'high',
          description: 'Entry does not match known patterns'
        });
      }
    }

    return {
      anomalies,
      knownPatterns: knownPatterns.length,
      insights: this.generatePatternAnomalyInsights(anomalies)
    };
  }

  // ==================== HELPER METHODS ====================

  createTimeBuckets(entries, windowSize) {
    const buckets = new Map();
    
    entries.forEach(entry => {
      const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
      const bucketKey = Math.floor(timestamp.getTime() / (windowSize * 1000)) * windowSize;
      
      if (!buckets.has(bucketKey)) {
        buckets.set(bucketKey, []);
      }
      buckets.get(bucketKey).push(entry);
    });

    return Array.from(buckets.entries()).map(([timestamp, entries]) => ({
      timestamp: new Date(timestamp * 1000),
      count: entries.length,
      entries
    }));
  }

  calculateTemporalCorrelation(buckets) {
    if (buckets.length < 2) return 0;

    const values = buckets.map(b => b.count);
    const n = values.length;
    const mean = values.reduce((sum, val) => sum + val, 0) / n;
    
    let numerator = 0;
    let denominator = 0;

    for (let i = 1; i < n; i++) {
      const x = values[i - 1] - mean;
      const y = values[i] - mean;
      numerator += x * y;
      denominator += x * x;
    }

    return denominator === 0 ? 0 : numerator / denominator;
  }

  extractCategories(entries) {
    const categories = new Set();
    
    entries.forEach(entry => {
      if (entry.parsed_level) categories.add('level');
      if (entry.parsed_logger) categories.add('logger');
      if (entry.parsed_status) categories.add('status');
      if (entry.parsed_ip) categories.add('ip');
      if (entry.parsed_user_agent) categories.add('user_agent');
    });

    return Array.from(categories);
  }

  calculateCategoricalCorrelation(entries, cat1, cat2) {
    const pairs = entries.map(entry => [
      this.getCategoryValue(entry, cat1),
      this.getCategoryValue(entry, cat2)
    ]).filter(([v1, v2]) => v1 && v2);

    if (pairs.length === 0) return 0;

    // Calculate Cramér's V for categorical correlation
    const contingencyTable = this.createContingencyTable(pairs);
    const chiSquare = this.calculateChiSquare(contingencyTable);
    const n = pairs.length;
    const minDim = Math.min(contingencyTable.rows, contingencyTable.cols) - 1;
    
    return minDim === 0 ? 0 : Math.sqrt(chiSquare / (n * minDim));
  }

  getCategoryValue(entry, category) {
    switch (category) {
      case 'level': return entry.parsed_level;
      case 'logger': return entry.parsed_logger;
      case 'status': return entry.parsed_status;
      case 'ip': return entry.parsed_ip;
      case 'user_agent': return entry.parsed_user_agent;
      default: return null;
    }
  }

  extractNumericalMetrics(entries) {
    const metrics = {
      response_time: [],
      size: [],
      status_code: []
    };

    entries.forEach(entry => {
      if (entry.parsed_response_time) {
        metrics.response_time.push({
          value: parseFloat(entry.parsed_response_time),
          timestamp: entry.timestamp
        });
      }
      if (entry.parsed_size) {
        metrics.size.push({
          value: parseFloat(entry.parsed_size),
          timestamp: entry.timestamp
        });
      }
      if (entry.parsed_status) {
        metrics.status_code.push({
          value: parseInt(entry.parsed_status),
          timestamp: entry.timestamp
        });
      }
    });

    return metrics;
  }

  calculateStatistics(values) {
    const nums = values.map(v => v.value).sort((a, b) => a - b);
    const n = nums.length;
    
    if (n === 0) return null;

    const mean = nums.reduce((sum, val) => sum + val, 0) / n;
    const variance = nums.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / n;
    const stdDev = Math.sqrt(variance);
    
    return {
      count: n,
      mean,
      median: n % 2 === 0 ? (nums[n/2 - 1] + nums[n/2]) / 2 : nums[Math.floor(n/2)],
      stdDev,
      min: nums[0],
      max: nums[n - 1],
      q1: nums[Math.floor(n * 0.25)],
      q3: nums[Math.floor(n * 0.75)]
    };
  }

  detectOutliers(values, stats) {
    const outliers = [];
    const threshold = 2.5; // Z-score threshold

    values.forEach(item => {
      const zScore = Math.abs(item.value - stats.mean) / stats.stdDev;
      if (zScore > threshold) {
        outliers.push({
          ...item,
          zScore
        });
      }
    });

    return outliers;
  }

  createTimeSeries(entries) {
    const buckets = new Map();
    const bucketSize = 60000; // 1 minute buckets

    entries.forEach(entry => {
      const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
      const bucketKey = Math.floor(timestamp.getTime() / bucketSize) * bucketSize;
      
      buckets.set(bucketKey, (buckets.get(bucketKey) || 0) + 1);
    });

    return Array.from(buckets.entries())
      .map(([timestamp, count]) => ({
        timestamp: new Date(timestamp),
        value: count
      }))
      .sort((a, b) => a.timestamp - b.timestamp);
  }

  generateRecommendations(analytics, logType) {
    const recommendations = [];

    // Anomaly-based recommendations
    if (analytics.anomalyDetection.riskScore > 0.7) {
      recommendations.push({
        type: 'security',
        priority: 'high',
        title: 'High Risk Anomalies Detected',
        description: 'Multiple anomalies detected that may indicate security threats or system issues.',
        actions: [
          'Review anomaly details immediately',
          'Check system security logs',
          'Verify system integrity',
          'Consider implementing additional monitoring'
        ]
      });
    }

    // Performance-based recommendations
    if (analytics.performanceAnalysis.bottleneckDetection?.detected) {
      recommendations.push({
        type: 'performance',
        priority: 'medium',
        title: 'Performance Bottlenecks Identified',
        description: 'System bottlenecks detected that may impact performance.',
        actions: [
          'Optimize identified bottleneck components',
          'Scale resources if needed',
          'Review system architecture',
          'Implement performance monitoring'
        ]
      });
    }

    // Correlation-based recommendations
    if (analytics.correlationAnalysis.strength > 0.8) {
      recommendations.push({
        type: 'optimization',
        priority: 'low',
        title: 'Strong Correlations Found',
        description: 'Strong correlations between log attributes can be leveraged for optimization.',
        actions: [
          'Analyze correlation patterns',
          'Optimize based on correlations',
          'Implement predictive measures',
          'Create correlation-based alerts'
        ]
      });
    }

    return recommendations;
  }

  calculateOverallConfidence(analytics) {
    const weights = {
      correlationAnalysis: 0.2,
      anomalyDetection: 0.3,
      patternAnalysis: 0.2,
      timeSeriesAnalysis: 0.15,
      securityAnalysis: 0.15
    };

    let totalConfidence = 0;
    let totalWeight = 0;

    Object.entries(weights).forEach(([key, weight]) => {
      if (analytics[key] && analytics[key].confidence !== undefined) {
        totalConfidence += analytics[key].confidence * weight;
        totalWeight += weight;
      }
    });

    return totalWeight > 0 ? totalConfidence / totalWeight : 0.5;
  }

  // Real data processing methods (using actual log entries)
  async detectThreats(entries) {
    const threats = [];
    const suspiciousPatterns = [
      /failed.*login/i,
      /unauthorized.*access/i,
      /sql.*injection/i,
      /xss.*attack/i,
      /brute.*force/i,
      /malware/i,
      /virus/i,
      /hack/i,
      /exploit/i,
      /breach/i
    ];

    entries.forEach((entry, index) => {
      const message = entry.raw_message || entry.parsed_message || '';
      suspiciousPatterns.forEach(pattern => {
        if (pattern.test(message)) {
          threats.push({
            index,
            type: 'suspicious_pattern',
            pattern: pattern.source,
            message: message.substring(0, 100),
            timestamp: entry.timestamp,
            severity: entry.parsed_level === 'ERROR' ? 'high' : 'medium'
          });
        }
      });
    });

    const riskLevel = threats.length > 10 ? 'high' : threats.length > 3 ? 'medium' : 'low';
    return { threats, riskLevel, totalThreats: threats.length };
  }

  async assessVulnerabilities(entries) {
    const vulnerabilities = [];
    const errorEntries = entries.filter(e => e.parsed_level === 'ERROR' || e.parsed_level === 'CRITICAL');
    const warningEntries = entries.filter(e => e.parsed_level === 'WARN' || e.parsed_level === 'WARNING');
    
    // Analyze error patterns for vulnerabilities
    const errorPatterns = new Map();
    errorEntries.forEach(entry => {
      const message = entry.parsed_message || entry.raw_message || '';
      const pattern = message.split(' ').slice(0, 3).join(' '); // First 3 words
      errorPatterns.set(pattern, (errorPatterns.get(pattern) || 0) + 1);
    });

    errorPatterns.forEach((count, pattern) => {
      if (count > 2) { // Recurring error patterns
        vulnerabilities.push({
          type: 'recurring_error',
          pattern,
          frequency: count,
          severity: count > 10 ? 'high' : 'medium',
          description: `Recurring error pattern: ${pattern}`
        });
      }
    });

    const score = Math.min(vulnerabilities.length / 10, 1.0); // Normalize to 0-1
    return { vulnerabilities, score, totalVulnerabilities: vulnerabilities.length };
  }

  async analyzeAccessPatterns(entries) {
    const patterns = [];
    const anomalies = [];
    
    // Analyze IP patterns (if available)
    const ipCounts = new Map();
    const userAgentCounts = new Map();
    
    entries.forEach(entry => {
      if (entry.parsed_ip) {
        ipCounts.set(entry.parsed_ip, (ipCounts.get(entry.parsed_ip) || 0) + 1);
      }
      if (entry.parsed_user_agent) {
        userAgentCounts.set(entry.parsed_user_agent, (userAgentCounts.get(entry.parsed_user_agent) || 0) + 1);
      }
    });

    // Detect unusual access patterns
    const avgIpCount = Array.from(ipCounts.values()).reduce((sum, count) => sum + count, 0) / ipCounts.size || 0;
    ipCounts.forEach((count, ip) => {
      if (count > avgIpCount * 3) { // 3x above average
        anomalies.push({
          type: 'high_frequency_ip',
          ip,
          count,
          severity: count > avgIpCount * 10 ? 'high' : 'medium'
        });
      }
    });

    return { patterns: Array.from(ipCounts.entries()).slice(0, 10), anomalies };
  }

  async detectSuspiciousActivity(entries) {
    const activities = [];
    const alerts = [];
    
    // Time-based analysis
    const hourCounts = new Array(24).fill(0);
    entries.forEach(entry => {
      const hour = new Date(entry.timestamp || entry.parsed_timestamp).getHours();
      hourCounts[hour]++;
    });

    // Detect unusual activity times (e.g., high activity at night)
    hourCounts.forEach((count, hour) => {
      if ((hour >= 0 && hour <= 5) && count > entries.length * 0.1) { // >10% activity at night
        activities.push({
          type: 'unusual_time_activity',
          hour,
          count,
          percentage: (count / entries.length * 100).toFixed(1)
        });
      }
    });

    // Generate alerts for high-risk activities
    activities.forEach(activity => {
      if (activity.count > entries.length * 0.15) {
        alerts.push({
          type: 'high_risk_activity',
          description: `Unusual activity detected at ${activity.hour}:00`,
          severity: 'medium',
          timestamp: new Date().toISOString()
        });
      }
    });

    return { activities, alerts };
  }

  async checkCompliance(entries) {
    const issues = [];
    let compliant = true;
    
    // Check for proper logging levels
    const levelCounts = {};
    entries.forEach(entry => {
      const level = entry.parsed_level || 'UNKNOWN';
      levelCounts[level] = (levelCounts[level] || 0) + 1;
    });

    // Compliance checks
    if (!levelCounts.INFO && !levelCounts.DEBUG) {
      issues.push({
        type: 'missing_info_logs',
        description: 'No INFO or DEBUG level logs found',
        severity: 'medium'
      });
      compliant = false;
    }

    if (levelCounts.ERROR > entries.length * 0.1) {
      issues.push({
        type: 'high_error_rate',
        description: `High error rate: ${(levelCounts.ERROR / entries.length * 100).toFixed(1)}%`,
        severity: 'high'
      });
      compliant = false;
    }

    return { compliant, issues, levelDistribution: levelCounts };
  }

  async analyzeResponseTimes(entries) {
    const responseTimes = entries
      .filter(e => e.parsed_response_time)
      .map(e => parseFloat(e.parsed_response_time));

    if (responseTimes.length === 0) {
      return { average: 0, percentiles: {}, message: 'No response time data available' };
    }

    responseTimes.sort((a, b) => a - b);
    const average = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    
    return {
      average: average.toFixed(2),
      percentiles: {
        p50: responseTimes[Math.floor(responseTimes.length * 0.5)],
        p90: responseTimes[Math.floor(responseTimes.length * 0.9)],
        p95: responseTimes[Math.floor(responseTimes.length * 0.95)],
        p99: responseTimes[Math.floor(responseTimes.length * 0.99)]
      },
      min: responseTimes[0],
      max: responseTimes[responseTimes.length - 1],
      count: responseTimes.length
    };
  }

  async analyzeThroughput(entries) {
    const timeWindows = new Map();
    const windowSize = 60000; // 1 minute windows

    entries.forEach(entry => {
      const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
      const windowKey = Math.floor(timestamp.getTime() / windowSize) * windowSize;
      timeWindows.set(windowKey, (timeWindows.get(windowKey) || 0) + 1);
    });

    const throughputData = Array.from(timeWindows.entries())
      .map(([timestamp, count]) => ({
        timestamp: new Date(timestamp),
        rps: count / 60 // requests per second
      }))
      .sort((a, b) => a.timestamp - b.timestamp);

    const avgRps = throughputData.reduce((sum, data) => sum + data.rps, 0) / throughputData.length || 0;
    
    return {
      rps: avgRps.toFixed(2),
      trends: throughputData.slice(-10), // Last 10 data points
      peak: Math.max(...throughputData.map(d => d.rps)),
      dataPoints: throughputData.length
    };
  }

  async analyzeResourceUtilization(entries) {
    // Extract resource usage from log messages
    const cpuPattern = /cpu[:\s]+(\d+(?:\.\d+)?)/i;
    const memoryPattern = /memory[:\s]+(\d+(?:\.\d+)?)/i;
    
    const cpuValues = [];
    const memoryValues = [];

    entries.forEach(entry => {
      const message = entry.raw_message || entry.parsed_message || '';
      
      const cpuMatch = message.match(cpuPattern);
      if (cpuMatch) {
        cpuValues.push(parseFloat(cpuMatch[1]));
      }
      
      const memoryMatch = message.match(memoryPattern);
      if (memoryMatch) {
        memoryValues.push(parseFloat(memoryMatch[1]));
      }
    });

    return {
      cpu: cpuValues.length > 0 ? (cpuValues.reduce((sum, val) => sum + val, 0) / cpuValues.length).toFixed(1) : 'N/A',
      memory: memoryValues.length > 0 ? (memoryValues.reduce((sum, val) => sum + val, 0) / memoryValues.length).toFixed(1) : 'N/A',
      cpuSamples: cpuValues.length,
      memorySamples: memoryValues.length
    };
  }

  async detectBottlenecks(entries) {
    const components = [];
    let detected = false;

    // Analyze error patterns to identify bottlenecks
    const errorsByComponent = new Map();
    const slowOperations = [];

    entries.forEach(entry => {
      const message = entry.raw_message || entry.parsed_message || '';
      
      // Extract component names (common patterns)
      const componentMatch = message.match(/(\w+)\.(\w+)/);
      if (componentMatch && entry.parsed_level === 'ERROR') {
        const component = componentMatch[1];
        errorsByComponent.set(component, (errorsByComponent.get(component) || 0) + 1);
      }

      // Detect slow operations
      if (message.includes('slow') || message.includes('timeout') || message.includes('delay')) {
        slowOperations.push({
          message: message.substring(0, 100),
          timestamp: entry.timestamp,
          level: entry.parsed_level
        });
      }
    });

    // Identify bottleneck components
    errorsByComponent.forEach((errorCount, component) => {
      if (errorCount > 3) { // More than 3 errors
        components.push({
          name: component,
          errorCount,
          severity: errorCount > 10 ? 'high' : 'medium',
          type: 'error_prone'
        });
        detected = true;
      }
    });

    if (slowOperations.length > 0) {
      components.push({
        name: 'performance',
        issues: slowOperations.length,
        severity: slowOperations.length > 5 ? 'high' : 'medium',
        type: 'performance_bottleneck'
      });
      detected = true;
    }

    return { detected, components, slowOperations: slowOperations.slice(0, 5) };
  }

  async analyzePerformanceTrends(entries) {
    const trends = [];
    const predictions = [];

    // Analyze error rate trends over time
    const timeWindows = new Map();
    const windowSize = 300000; // 5 minute windows

    entries.forEach(entry => {
      const timestamp = new Date(entry.timestamp || entry.parsed_timestamp);
      const windowKey = Math.floor(timestamp.getTime() / windowSize) * windowSize;
      
      if (!timeWindows.has(windowKey)) {
        timeWindows.set(windowKey, { total: 0, errors: 0 });
      }
      
      const window = timeWindows.get(windowKey);
      window.total++;
      if (entry.parsed_level === 'ERROR' || entry.parsed_level === 'CRITICAL') {
        window.errors++;
      }
    });

    // Calculate error rate trends
    const trendData = Array.from(timeWindows.entries())
      .map(([timestamp, data]) => ({
        timestamp: new Date(timestamp),
        errorRate: (data.errors / data.total * 100).toFixed(2),
        totalLogs: data.total
      }))
      .sort((a, b) => a.timestamp - b.timestamp);

    trends.push({
      metric: 'error_rate',
      data: trendData.slice(-10), // Last 10 windows
      trend: this.calculateTrend(trendData.map(d => parseFloat(d.errorRate)))
    });

    // Simple prediction based on trend
    if (trendData.length > 2) {
      const recentErrorRates = trendData.slice(-3).map(d => parseFloat(d.errorRate));
      const avgRecentRate = recentErrorRates.reduce((sum, rate) => sum + rate, 0) / recentErrorRates.length;
      
      predictions.push({
        metric: 'error_rate',
        prediction: avgRecentRate.toFixed(2),
        confidence: 0.7,
        timeframe: '5 minutes'
      });
    }

    return { trends, predictions };
  }

  calculateTrend(values) {
    if (values.length < 2) return 'stable';
    
    const first = values[0];
    const last = values[values.length - 1];
    const change = ((last - first) / first) * 100;
    
    if (change > 10) return 'increasing';
    if (change < -10) return 'decreasing';
    return 'stable';
  }

  // Additional real data methods
  async analyzeUserBehavior(entries) {
    const patterns = [];
    const anomalies = [];
    
    // Analyze user activity patterns (if user info available)
    const userActivity = new Map();
    entries.forEach(entry => {
      const message = entry.raw_message || entry.parsed_message || '';
      const userMatch = message.match(/user[:\s]+(\w+)/i);
      if (userMatch) {
        const user = userMatch[1];
        userActivity.set(user, (userActivity.get(user) || 0) + 1);
      }
    });

    userActivity.forEach((count, user) => {
      patterns.push({ user, activityCount: count });
      
      // Detect unusual user activity
      if (count > entries.length * 0.1) { // User responsible for >10% of logs
        anomalies.push({
          type: 'high_activity_user',
          user,
          count,
          percentage: (count / entries.length * 100).toFixed(1)
        });
      }
    });

    return { patterns: patterns.slice(0, 10), anomalies };
  }

  async analyzeSystemBehavior(entries) {
    const patterns = [];
    let health = 'good';
    
    // System health indicators
    const errorRate = entries.filter(e => e.parsed_level === 'ERROR').length / entries.length;
    const warningRate = entries.filter(e => e.parsed_level === 'WARN').length / entries.length;
    
    if (errorRate > 0.1) health = 'poor';
    else if (errorRate > 0.05 || warningRate > 0.2) health = 'fair';
    
    patterns.push({
      metric: 'error_rate',
      value: (errorRate * 100).toFixed(2) + '%',
      status: errorRate > 0.1 ? 'critical' : errorRate > 0.05 ? 'warning' : 'good'
    });

    patterns.push({
      metric: 'warning_rate',
      value: (warningRate * 100).toFixed(2) + '%',
      status: warningRate > 0.2 ? 'warning' : 'good'
    });

    return { patterns, health, overallScore: this.calculateHealthScore(errorRate, warningRate) };
  }

  calculateHealthScore(errorRate, warningRate) {
    let score = 100;
    score -= errorRate * 500; // Errors heavily penalized
    score -= warningRate * 100; // Warnings moderately penalized
    return Math.max(0, Math.min(100, score)).toFixed(0);
  }

  async predictErrors(entries) {
    const errorEntries = entries.filter(e => e.parsed_level === 'ERROR');
    const recentErrors = errorEntries.slice(-10); // Last 10 errors
    
    if (recentErrors.length === 0) {
      return { probability: 0.05, timeframe: '1h', confidence: 0.8 };
    }

    // Calculate error frequency
    const timeSpan = new Date(entries[entries.length - 1].timestamp) - new Date(entries[0].timestamp);
    const errorRate = errorEntries.length / (timeSpan / 3600000); // errors per hour
    
    const probability = Math.min(errorRate / 10, 0.9); // Cap at 90%
    
    return {
      probability: probability.toFixed(2),
      timeframe: '1h',
      confidence: 0.75,
      recentErrorCount: recentErrors.length,
      errorRate: errorRate.toFixed(2)
    };
  }

  async predictLoad(entries) {
    const forecast = [];
    const confidence = 0.8;
    
    // Analyze load patterns over time
    const hourlyLoad = new Array(24).fill(0);
    entries.forEach(entry => {
      const hour = new Date(entry.timestamp || entry.parsed_timestamp).getHours();
      hourlyLoad[hour]++;
    });

    // Generate forecast for next few hours
    const currentHour = new Date().getHours();
    for (let i = 1; i <= 6; i++) {
      const futureHour = (currentHour + i) % 24;
      const predictedLoad = hourlyLoad[futureHour] * 1.1; // 10% increase assumption
      
      forecast.push({
        hour: futureHour,
        predictedLoad: Math.round(predictedLoad),
        confidence: confidence - (i * 0.05) // Decreasing confidence over time
      });
    }

    return { forecast, confidence, currentLoad: hourlyLoad[currentHour] };
  }

  async predictFailures(entries) {
    const components = [];
    let risk = 'low';
    
    // Analyze failure indicators
    const failureKeywords = ['fail', 'crash', 'exception', 'timeout', 'error', 'critical'];
    const componentFailures = new Map();

    entries.forEach(entry => {
      const message = (entry.raw_message || entry.parsed_message || '').toLowerCase();
      const hasFailureKeyword = failureKeywords.some(keyword => message.includes(keyword));
      
      if (hasFailureKeyword) {
        // Extract component name
        const componentMatch = message.match(/(\w+)\.(\w+)/);
        if (componentMatch) {
          const component = componentMatch[1];
          componentFailures.set(component, (componentFailures.get(component) || 0) + 1);
        }
      }
    });

    componentFailures.forEach((failureCount, component) => {
      const riskLevel = failureCount > 5 ? 'high' : failureCount > 2 ? 'medium' : 'low';
      components.push({
        name: component,
        failureCount,
        riskLevel,
        probability: Math.min(failureCount / 10, 0.9)
      });
      
      if (riskLevel === 'high') risk = 'high';
      else if (riskLevel === 'medium' && risk === 'low') risk = 'medium';
    });

    return { risk, components: components.slice(0, 5) };
  }

  async predictCapacity(entries) {
    const recommendations = [];
    
    // Analyze current utilization patterns
    const logVolume = entries.length;
    const timeSpan = new Date(entries[entries.length - 1].timestamp) - new Date(entries[0].timestamp);
    const logsPerHour = logVolume / (timeSpan / 3600000);
    
    const utilization = Math.min(logsPerHour / 1000, 1.0); // Assume 1000 logs/hour = 100% capacity
    
    if (utilization > 0.8) {
      recommendations.push({
        type: 'scale_up',
        description: 'High log volume detected, consider scaling up',
        priority: 'high'
      });
    } else if (utilization < 0.2) {
      recommendations.push({
        type: 'optimize',
        description: 'Low utilization, consider resource optimization',
        priority: 'low'
      });
    }

    return {
      utilization: utilization.toFixed(2),
      logsPerHour: logsPerHour.toFixed(0),
      recommendations,
      projectedGrowth: (utilization * 1.2).toFixed(2) // 20% growth assumption
    };
  }

  async predictMaintenanceWindows(entries) {
    const windows = [];
    const recommendations = [];
    
    // Analyze activity patterns to suggest maintenance windows
    const hourlyActivity = new Array(24).fill(0);
    entries.forEach(entry => {
      const hour = new Date(entry.timestamp || entry.parsed_timestamp).getHours();
      hourlyActivity[hour]++;
    });

    // Find low-activity periods
    const avgActivity = hourlyActivity.reduce((sum, count) => sum + count, 0) / 24;
    hourlyActivity.forEach((activity, hour) => {
      if (activity < avgActivity * 0.3) { // Less than 30% of average activity
        windows.push({
          hour,
          activity,
          suitability: 'high',
          description: `Low activity period: ${hour}:00-${hour + 1}:00`
        });
      }
    });

    // Generate recommendations
    if (windows.length > 0) {
      recommendations.push({
        type: 'maintenance_window',
        description: `Optimal maintenance window: ${windows[0].hour}:00-${windows[0].hour + 1}:00`,
        priority: 'medium'
      });
    }

    return { windows: windows.slice(0, 3), recommendations };
  }

  /**
   * Health check for analytics service
   */
  async healthCheck() {
    try {
      // Check if service is operational
      const checks = {
        logger: this.logger && typeof this.logger.info === 'function',
        fs: typeof require('fs-extra').ensureDir === 'function',
        path: typeof require('path').join === 'function'
      };

      const allHealthy = Object.values(checks).every(check => check === true);

      return {
        status: allHealthy ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        checks,
        message: allHealthy ? 'Analytics service is operational' : 'Some analytics service components are degraded'
      };
    } catch (error) {
      this.logger.error('Analytics service health check failed:', error);
      return {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error.message,
        message: 'Analytics service health check failed'
      };
    }
  }
}

module.exports = AdvancedAnalyticsService;