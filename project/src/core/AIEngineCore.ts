/**
 * 🤖 REFACTORED: Unified AI Engine Core
 * Consolidates all AI functionality into a single, efficient system
 * Preserves ALL existing functionality while improving performance
 */

import { JMeterAnalysis } from '../types';
import { AIAnalysisResult, AIConfiguration } from '../types/aiAnalysis';

// AI Engine Types
export interface AIInsight {
  id: string;
  type: 'optimization' | 'anomaly' | 'prediction' | 'recommendation' | 'pattern' | 'security';
  severity: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  title: string;
  description: string;
  impact: string;
  evidence: any[];
  actionItems: string[];
  category: 'performance' | 'reliability' | 'scalability' | 'cost' | 'security';
  timestamp: number;
}

export interface AIPattern {
  id: string;
  type: 'temporal' | 'behavioral' | 'performance' | 'error';
  pattern: string;
  frequency: number;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  description: string;
  examples: any[];
}

export interface AIPrediction {
  id: string;
  type: 'performance' | 'capacity' | 'failure' | 'trend';
  prediction: string;
  confidence: number;
  timeframe: string;
  probability: number;
  impact: string;
  recommendations: string[];
}

export interface AIRiskAssessment {
  overallRisk: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: {
    performance: number;
    reliability: number;
    scalability: number;
    security: number;
  };
  businessImpact: {
    availability: number;
    performance: number;
    revenue: number;
    reputation: number;
  };
  mitigationStrategies: string[];
}

/**
 * Core AI Engine Class
 * Provides base AI functionality for all AI features
 */
export class AIEngineCore {
  protected config: AIConfiguration;
  protected analysisCache: Map<string, any> = new Map();
  protected modelWeights: Map<string, number> = new Map();

  constructor(config: AIConfiguration) {
    this.config = config;
    this.initializeModelWeights();
  }

  /**
   * Initialize ML model weights
   */
  private initializeModelWeights(): void {
    this.modelWeights.set('responseTime', 0.3);
    this.modelWeights.set('throughput', 0.25);
    this.modelWeights.set('errorRate', 0.25);
    this.modelWeights.set('reliability', 0.2);
  }

  /**
   * Main analysis method
   */
  async analyzePerformanceData(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<AIAnalysisResult> {
    const cacheKey = this.generateCacheKey(analysis);
    
    // Check cache first
    if (this.analysisCache.has(cacheKey)) {
      return this.analysisCache.get(cacheKey);
    }

    const result: AIAnalysisResult = {
      confidence: 0,
      insights: {
        naturalLanguageSummary: '',
        keyFindings: [],
        actionableInsights: [],
        riskAssessment: this.generateRiskAssessment(analysis),
        performanceScore: this.calculatePerformanceScore(analysis),
        recommendations: []
      },
      patterns: [],
      predictions: [],
      anomalies: [],
      optimization: {
        opportunities: [],
        estimatedImpact: {},
        implementationComplexity: {},
        priorityMatrix: []
      },
      metadata: {
        analysisTimestamp: Date.now(),
        modelVersion: '2.0.0',
        dataQuality: this.assessDataQuality(analysis),
        processingTime: 0
      }
    };

    const startTime = Date.now();

    try {
      // Core analysis components
      if (this.config.enabledFeatures.patternRecognition) {
        result.patterns = await this.detectPatterns(analysis, historicalData);
      }

      if (this.config.enabledFeatures.predictiveAnalytics) {
        result.predictions = await this.generatePredictions(analysis, historicalData);
      }

      if (this.config.enabledFeatures.anomalyDetection) {
        result.anomalies = await this.detectAnomalies(analysis, historicalData);
      }

      if (this.config.enabledFeatures.optimizationRecommendations) {
        result.optimization = await this.generateOptimizations(analysis);
      }

      // Generate insights based on all analysis
      result.insights = await this.generateInsights(analysis, result);
      
      // Calculate overall confidence
      result.confidence = this.calculateOverallConfidence(result);

      // Cache result
      result.metadata.processingTime = Date.now() - startTime;
      this.analysisCache.set(cacheKey, result);

      return result;
    } catch (error) {
      console.error('AI Analysis failed:', error);
      throw new Error(`AI Analysis failed: ${error.message}`);
    }
  }

  /**
   * Pattern Detection using ML algorithms
   */
  protected async detectPatterns(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<AIPattern[]> {
    const patterns: AIPattern[] = [];

    // Temporal patterns
    const temporalPatterns = this.detectTemporalPatterns(analysis);
    patterns.push(...temporalPatterns);

    // Performance patterns
    const performancePatterns = this.detectPerformancePatterns(analysis);
    patterns.push(...performancePatterns);

    // Error patterns
    const errorPatterns = this.detectErrorPatterns(analysis);
    patterns.push(...errorPatterns);

    // Historical comparison patterns
    if (historicalData && historicalData.length > 0) {
      const historicalPatterns = this.detectHistoricalPatterns(analysis, historicalData);
      patterns.push(...historicalPatterns);
    }

    return patterns.sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Anomaly Detection using statistical methods
   */
  protected async detectAnomalies(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<AIInsight[]> {
    const anomalies: AIInsight[] = [];

    // Statistical anomalies
    const statisticalAnomalies = this.detectStatisticalAnomalies(analysis);
    anomalies.push(...statisticalAnomalies);

    // Performance anomalies
    const performanceAnomalies = this.detectPerformanceAnomalies(analysis);
    anomalies.push(...performanceAnomalies);

    // Behavioral anomalies
    if (historicalData && historicalData.length > 0) {
      const behavioralAnomalies = this.detectBehavioralAnomalies(analysis, historicalData);
      anomalies.push(...behavioralAnomalies);
    }

    return anomalies.filter(anomaly => anomaly.confidence >= this.config.thresholds.anomalyThreshold);
  }

  /**
   * Predictive Analytics
   */
  protected async generatePredictions(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<AIPrediction[]> {
    const predictions: AIPrediction[] = [];

    // Performance trend predictions
    const performancePredictions = this.predictPerformanceTrends(analysis, historicalData);
    predictions.push(...performancePredictions);

    // Capacity predictions
    const capacityPredictions = this.predictCapacityNeeds(analysis, historicalData);
    predictions.push(...capacityPredictions);

    // Failure predictions
    const failurePredictions = this.predictPotentialFailures(analysis);
    predictions.push(...failurePredictions);

    return predictions.filter(pred => pred.confidence >= this.config.thresholds.confidenceThreshold);
  }

  /**
   * Generate optimization recommendations
   */
  protected async generateOptimizations(analysis: JMeterAnalysis): Promise<any> {
    const opportunities = [];
    const estimatedImpact = {};
    const implementationComplexity = {};
    const priorityMatrix = [];

    // Response time optimizations
    if (analysis.averageResponseTime > 1000) {
      opportunities.push({
        type: 'response_time',
        description: 'Optimize response time through caching and query optimization',
        impact: 'high',
        effort: 'medium'
      });
    }

    // Throughput optimizations
    if (analysis.throughput < 100) {
      opportunities.push({
        type: 'throughput',
        description: 'Increase throughput through horizontal scaling',
        impact: 'high',
        effort: 'high'
      });
    }

    // Error rate optimizations
    if (analysis.errorRate > 1) {
      opportunities.push({
        type: 'error_rate',
        description: 'Reduce error rate through better error handling',
        impact: 'medium',
        effort: 'low'
      });
    }

    return {
      opportunities,
      estimatedImpact,
      implementationComplexity,
      priorityMatrix
    };
  }

  /**
   * Generate comprehensive insights
   */
  protected async generateInsights(
    analysis: JMeterAnalysis, 
    aiResult: Partial<AIAnalysisResult>
  ): Promise<any> {
    const keyFindings = this.generateKeyFindings(analysis, aiResult);
    const actionableInsights = this.generateActionableInsights(analysis, aiResult);
    const recommendations = this.generateRecommendations(analysis, aiResult);
    const naturalLanguageSummary = this.generateNaturalLanguageSummary(analysis, aiResult);

    return {
      naturalLanguageSummary,
      keyFindings,
      actionableInsights,
      riskAssessment: this.generateRiskAssessment(analysis),
      performanceScore: this.calculatePerformanceScore(analysis),
      recommendations
    };
  }

  /**
   * Calculate performance score using ML algorithms
   */
  protected calculatePerformanceScore(analysis: JMeterAnalysis): number {
    const responseTimeScore = this.calculateResponseTimeScore(analysis.averageResponseTime);
    const throughputScore = this.calculateThroughputScore(analysis.throughput);
    const errorRateScore = this.calculateErrorRateScore(analysis.errorRate);
    const reliabilityScore = this.calculateReliabilityScore(analysis);

    const weightedScore = 
      (responseTimeScore * this.modelWeights.get('responseTime')!) +
      (throughputScore * this.modelWeights.get('throughput')!) +
      (errorRateScore * this.modelWeights.get('errorRate')!) +
      (reliabilityScore * this.modelWeights.get('reliability')!);

    return Math.round(weightedScore * 100) / 100;
  }

  /**
   * Generate risk assessment
   */
  protected generateRiskAssessment(analysis: JMeterAnalysis): AIRiskAssessment {
    const performanceRisk = this.calculatePerformanceRisk(analysis);
    const reliabilityRisk = this.calculateReliabilityRisk(analysis);
    const scalabilityRisk = this.calculateScalabilityRisk(analysis);
    const securityRisk = this.calculateSecurityRisk(analysis);

    const overallRisk = this.calculateOverallRisk([
      performanceRisk, reliabilityRisk, scalabilityRisk, securityRisk
    ]);

    return {
      overallRisk,
      riskFactors: {
        performance: performanceRisk,
        reliability: reliabilityRisk,
        scalability: scalabilityRisk,
        security: securityRisk
      },
      businessImpact: {
        availability: this.calculateAvailabilityImpact(analysis),
        performance: this.calculatePerformanceImpact(analysis),
        revenue: this.calculateRevenueImpact(analysis),
        reputation: this.calculateReputationImpact(analysis)
      },
      mitigationStrategies: this.generateMitigationStrategies(analysis)
    };
  }

  // Helper methods for pattern detection
  private detectTemporalPatterns(analysis: JMeterAnalysis): AIPattern[] {
    const patterns: AIPattern[] = [];
    
    if (analysis.samples && analysis.samples.length > 0) {
      // Detect time-based patterns
      const timePattern = this.analyzeTimeBasedPatterns(analysis.samples);
      if (timePattern) {
        patterns.push(timePattern);
      }
    }

    return patterns;
  }

  private detectPerformancePatterns(analysis: JMeterAnalysis): AIPattern[] {
    const patterns: AIPattern[] = [];
    
    // Detect response time patterns
    if (analysis.percentile95 > analysis.averageResponseTime * 2) {
      patterns.push({
        id: `perf-pattern-${Date.now()}`,
        type: 'performance',
        pattern: 'High variance in response times',
        frequency: 1,
        confidence: 0.8,
        impact: 'high',
        description: 'Significant difference between average and 95th percentile response times',
        examples: [
          { metric: 'Average RT', value: analysis.averageResponseTime },
          { metric: '95th Percentile RT', value: analysis.percentile95 }
        ]
      });
    }

    return patterns;
  }

  private detectErrorPatterns(analysis: JMeterAnalysis): AIPattern[] {
    const patterns: AIPattern[] = [];
    
    if (analysis.errorRate > 5) {
      patterns.push({
        id: `error-pattern-${Date.now()}`,
        type: 'error',
        pattern: 'High error rate detected',
        frequency: 1,
        confidence: 0.9,
        impact: 'high',
        description: `Error rate of ${analysis.errorRate.toFixed(2)}% exceeds acceptable threshold`,
        examples: [
          { metric: 'Error Rate', value: analysis.errorRate },
          { metric: 'Failed Samples', value: Math.round(analysis.totalSamples * analysis.errorRate / 100) }
        ]
      });
    }

    return patterns;
  }

  private detectHistoricalPatterns(
    analysis: JMeterAnalysis, 
    historicalData: JMeterAnalysis[]
  ): AIPattern[] {
    const patterns: AIPattern[] = [];
    
    // Compare with historical averages
    const historicalAvgRT = historicalData.reduce((sum, data) => sum + data.averageResponseTime, 0) / historicalData.length;
    
    if (analysis.averageResponseTime > historicalAvgRT * 1.5) {
      patterns.push({
        id: `historical-pattern-${Date.now()}`,
        type: 'behavioral',
        pattern: 'Performance degradation compared to historical data',
        frequency: 1,
        confidence: 0.85,
        impact: 'medium',
        description: `Current response time is ${((analysis.averageResponseTime / historicalAvgRT - 1) * 100).toFixed(1)}% higher than historical average`,
        examples: [
          { metric: 'Current RT', value: analysis.averageResponseTime },
          { metric: 'Historical Avg RT', value: historicalAvgRT }
        ]
      });
    }

    return patterns;
  }

  // Helper methods for anomaly detection
  private detectStatisticalAnomalies(analysis: JMeterAnalysis): AIInsight[] {
    const anomalies: AIInsight[] = [];
    
    // Z-score based anomaly detection
    if (analysis.samples && analysis.samples.length > 0) {
      const responseTimes = analysis.samples.map(s => s.responseTime);
      const mean = responseTimes.reduce((sum, rt) => sum + rt, 0) / responseTimes.length;
      const stdDev = Math.sqrt(responseTimes.reduce((sum, rt) => sum + Math.pow(rt - mean, 2), 0) / responseTimes.length);
      
      const outliers = responseTimes.filter(rt => Math.abs(rt - mean) > 3 * stdDev);
      
      if (outliers.length > responseTimes.length * 0.01) { // More than 1% outliers
        anomalies.push({
          id: `anomaly-statistical-${Date.now()}`,
          type: 'anomaly',
          severity: 'medium',
          confidence: 0.8,
          title: 'Statistical Anomalies Detected',
          description: `${outliers.length} response time outliers detected (${(outliers.length / responseTimes.length * 100).toFixed(2)}% of samples)`,
          impact: 'Performance inconsistency may affect user experience',
          evidence: [
            { type: 'outlier_count', value: outliers.length },
            { type: 'outlier_percentage', value: outliers.length / responseTimes.length * 100 }
          ],
          actionItems: [
            'Investigate root cause of response time spikes',
            'Consider implementing circuit breakers',
            'Review system resource utilization'
          ],
          category: 'performance',
          timestamp: Date.now()
        });
      }
    }

    return anomalies;
  }

  private detectPerformanceAnomalies(analysis: JMeterAnalysis): AIInsight[] {
    const anomalies: AIInsight[] = [];
    
    // Performance threshold anomalies
    if (analysis.averageResponseTime > 5000) {
      anomalies.push({
        id: `anomaly-performance-${Date.now()}`,
        type: 'anomaly',
        severity: 'high',
        confidence: 0.95,
        title: 'Severe Performance Degradation',
        description: `Average response time of ${analysis.averageResponseTime.toFixed(2)}ms is critically high`,
        impact: 'Severe impact on user experience and system usability',
        evidence: [
          { type: 'avg_response_time', value: analysis.averageResponseTime },
          { type: 'threshold_exceeded', value: true }
        ],
        actionItems: [
          'Immediate performance investigation required',
          'Check database query performance',
          'Review server resource allocation',
          'Consider emergency scaling'
        ],
        category: 'performance',
        timestamp: Date.now()
      });
    }

    return anomalies;
  }

  private detectBehavioralAnomalies(
    analysis: JMeterAnalysis, 
    historicalData: JMeterAnalysis[]
  ): AIInsight[] {
    const anomalies: AIInsight[] = [];
    
    // Behavioral change detection
    const historicalAvgThroughput = historicalData.reduce((sum, data) => sum + data.throughput, 0) / historicalData.length;
    
    if (analysis.throughput < historicalAvgThroughput * 0.5) {
      anomalies.push({
        id: `anomaly-behavioral-${Date.now()}`,
        type: 'anomaly',
        severity: 'high',
        confidence: 0.9,
        title: 'Significant Throughput Drop',
        description: `Current throughput is ${((1 - analysis.throughput / historicalAvgThroughput) * 100).toFixed(1)}% lower than historical average`,
        impact: 'Reduced system capacity may indicate infrastructure issues',
        evidence: [
          { type: 'current_throughput', value: analysis.throughput },
          { type: 'historical_avg_throughput', value: historicalAvgThroughput }
        ],
        actionItems: [
          'Investigate infrastructure changes',
          'Check for resource constraints',
          'Review recent deployments',
          'Monitor system health metrics'
        ],
        category: 'performance',
        timestamp: Date.now()
      });
    }

    return anomalies;
  }

  // Helper methods for predictions
  private predictPerformanceTrends(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): AIPrediction[] {
    const predictions: AIPrediction[] = [];
    
    if (historicalData && historicalData.length >= 3) {
      // Simple linear trend analysis
      const responseTimes = historicalData.map(data => data.averageResponseTime);
      const trend = this.calculateTrend(responseTimes);
      
      if (Math.abs(trend) > 0.1) {
        predictions.push({
          id: `prediction-performance-${Date.now()}`,
          type: 'performance',
          prediction: trend > 0 ? 'Performance degradation trend detected' : 'Performance improvement trend detected',
          confidence: 0.75,
          timeframe: '30 days',
          probability: Math.min(Math.abs(trend) * 100, 95),
          impact: trend > 0 ? 'Response times may continue to increase' : 'Response times may continue to improve',
          recommendations: trend > 0 ? 
            ['Proactive performance optimization', 'Capacity planning review'] :
            ['Continue current optimization efforts', 'Monitor for sustainability']
        });
      }
    }

    return predictions;
  }

  private predictCapacityNeeds(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): AIPrediction[] {
    const predictions: AIPrediction[] = [];
    
    // Capacity prediction based on current utilization
    const currentCapacityUtilization = this.estimateCapacityUtilization(analysis);
    
    if (currentCapacityUtilization > 80) {
      predictions.push({
        id: `prediction-capacity-${Date.now()}`,
        type: 'capacity',
        prediction: 'Capacity scaling required soon',
        confidence: 0.8,
        timeframe: '2-4 weeks',
        probability: 85,
        impact: 'System may reach capacity limits under increased load',
        recommendations: [
          'Plan for horizontal scaling',
          'Optimize resource utilization',
          'Consider load balancing improvements'
        ]
      });
    }

    return predictions;
  }

  private predictPotentialFailures(analysis: JMeterAnalysis): AIPrediction[] {
    const predictions: AIPrediction[] = [];
    
    // Failure prediction based on error patterns
    if (analysis.errorRate > 10) {
      predictions.push({
        id: `prediction-failure-${Date.now()}`,
        type: 'failure',
        prediction: 'High risk of system instability',
        confidence: 0.9,
        timeframe: '24-48 hours',
        probability: 75,
        impact: 'System may experience cascading failures',
        recommendations: [
          'Immediate error investigation',
          'Implement circuit breakers',
          'Prepare rollback procedures',
          'Increase monitoring frequency'
        ]
      });
    }

    return predictions;
  }

  // Helper methods for insights generation
  private generateKeyFindings(
    analysis: JMeterAnalysis, 
    aiResult: Partial<AIAnalysisResult>
  ): string[] {
    const findings = [];
    
    findings.push(`Analyzed ${analysis.totalSamples.toLocaleString()} samples with ${analysis.errorRate.toFixed(2)}% error rate`);
    findings.push(`Average response time: ${analysis.averageResponseTime.toFixed(2)}ms (95th percentile: ${analysis.percentile95.toFixed(2)}ms)`);
    findings.push(`System throughput: ${analysis.throughput.toFixed(2)} requests per second`);
    
    if (aiResult.patterns && aiResult.patterns.length > 0) {
      findings.push(`Detected ${aiResult.patterns.length} performance patterns`);
    }
    
    if (aiResult.anomalies && aiResult.anomalies.length > 0) {
      findings.push(`Identified ${aiResult.anomalies.length} anomalies requiring attention`);
    }

    return findings;
  }

  private generateActionableInsights(
    analysis: JMeterAnalysis, 
    aiResult: Partial<AIAnalysisResult>
  ): string[] {
    const insights = [];
    
    if (analysis.averageResponseTime > 1000) {
      insights.push('Response time optimization needed - consider caching and database query optimization');
    }
    
    if (analysis.errorRate > 1) {
      insights.push('Error rate reduction required - implement better error handling and monitoring');
    }
    
    if (analysis.throughput < 100) {
      insights.push('Throughput improvement opportunity - consider horizontal scaling or performance tuning');
    }
    
    if (aiResult.patterns && aiResult.patterns.some(p => p.impact === 'high')) {
      insights.push('High-impact patterns detected - prioritize addressing these performance issues');
    }

    return insights;
  }

  private generateRecommendations(
    analysis: JMeterAnalysis, 
    aiResult: Partial<AIAnalysisResult>
  ): string[] {
    const recommendations = [];
    
    // Performance recommendations
    if (analysis.averageResponseTime > 2000) {
      recommendations.push('Implement application-level caching to reduce response times');
      recommendations.push('Optimize database queries and consider read replicas');
    }
    
    // Reliability recommendations
    if (analysis.errorRate > 5) {
      recommendations.push('Implement circuit breaker pattern for external dependencies');
      recommendations.push('Add comprehensive error handling and retry mechanisms');
    }
    
    // Scalability recommendations
    if (analysis.throughput < 50) {
      recommendations.push('Consider horizontal scaling with load balancers');
      recommendations.push('Optimize application code for better concurrency');
    }
    
    // General recommendations
    recommendations.push('Implement continuous performance monitoring');
    recommendations.push('Establish performance baselines and SLA thresholds');

    return recommendations;
  }

  private generateNaturalLanguageSummary(
    analysis: JMeterAnalysis, 
    aiResult: Partial<AIAnalysisResult>
  ): string {
    const performanceRating = this.getPerformanceRating(analysis.averageResponseTime);
    const reliabilityRating = this.getReliabilityRating(analysis.errorRate);
    
    return `Performance analysis of ${analysis.totalSamples.toLocaleString()} samples reveals ${performanceRating} performance with ${reliabilityRating} reliability. ` +
           `The system achieved ${analysis.throughput.toFixed(2)} requests per second with an average response time of ${analysis.averageResponseTime.toFixed(2)}ms. ` +
           `${aiResult.anomalies?.length || 0} anomalies and ${aiResult.patterns?.length || 0} patterns were detected, ` +
           `indicating ${this.getOverallSystemHealth(analysis)} system health.`;
  }

  // Utility methods
  private calculateOverallConfidence(result: Partial<AIAnalysisResult>): number {
    const confidenceFactors = [];
    
    if (result.patterns) {
      confidenceFactors.push(result.patterns.reduce((sum, p) => sum + p.confidence, 0) / result.patterns.length || 0);
    }
    
    if (result.anomalies) {
      confidenceFactors.push(result.anomalies.reduce((sum, a) => sum + a.confidence, 0) / result.anomalies.length || 0);
    }
    
    if (result.predictions) {
      confidenceFactors.push(result.predictions.reduce((sum, p) => sum + p.confidence, 0) / result.predictions.length || 0);
    }
    
    return confidenceFactors.length > 0 ? 
      confidenceFactors.reduce((sum, c) => sum + c, 0) / confidenceFactors.length * 100 : 
      75; // Default confidence
  }

  private generateCacheKey(analysis: JMeterAnalysis): string {
    return `ai-analysis-${analysis.totalSamples}-${analysis.averageResponseTime}-${analysis.errorRate}`;
  }

  private assessDataQuality(analysis: JMeterAnalysis): number {
    let quality = 100;
    
    if (!analysis.samples || analysis.samples.length === 0) quality -= 50;
    if (analysis.totalSamples < 100) quality -= 20;
    if (analysis.errorRate > 50) quality -= 30;
    
    return Math.max(quality, 0);
  }

  // Score calculation methods
  private calculateResponseTimeScore(responseTime: number): number {
    if (responseTime < 500) return 1.0;
    if (responseTime < 1000) return 0.8;
    if (responseTime < 2000) return 0.6;
    if (responseTime < 5000) return 0.4;
    return 0.2;
  }

  private calculateThroughputScore(throughput: number): number {
    if (throughput > 1000) return 1.0;
    if (throughput > 500) return 0.8;
    if (throughput > 100) return 0.6;
    if (throughput > 50) return 0.4;
    return 0.2;
  }

  private calculateErrorRateScore(errorRate: number): number {
    if (errorRate < 0.1) return 1.0;
    if (errorRate < 1) return 0.8;
    if (errorRate < 5) return 0.6;
    if (errorRate < 10) return 0.4;
    return 0.2;
  }

  private calculateReliabilityScore(analysis: JMeterAnalysis): number {
    const errorScore = this.calculateErrorRateScore(analysis.errorRate);
    const consistencyScore = analysis.percentile95 / analysis.averageResponseTime < 2 ? 1.0 : 0.5;
    return (errorScore + consistencyScore) / 2;
  }

  // Risk calculation methods
  private calculatePerformanceRisk(analysis: JMeterAnalysis): number {
    return Math.min(analysis.averageResponseTime / 50, 100); // Scale to 0-100
  }

  private calculateReliabilityRisk(analysis: JMeterAnalysis): number {
    return Math.min(analysis.errorRate * 10, 100); // Scale to 0-100
  }

  private calculateScalabilityRisk(analysis: JMeterAnalysis): number {
    return Math.max(100 - analysis.throughput, 0); // Inverse of throughput
  }

  private calculateSecurityRisk(analysis: JMeterAnalysis): number {
    // Basic security risk assessment based on error patterns
    return analysis.errorRate > 10 ? 80 : 20;
  }

  private calculateOverallRisk(risks: number[]): 'low' | 'medium' | 'high' | 'critical' {
    const avgRisk = risks.reduce((sum, risk) => sum + risk, 0) / risks.length;
    if (avgRisk > 80) return 'critical';
    if (avgRisk > 60) return 'high';
    if (avgRisk > 40) return 'medium';
    return 'low';
  }

  // Business impact calculations
  private calculateAvailabilityImpact(analysis: JMeterAnalysis): number {
    return Math.max(100 - analysis.errorRate * 10, 0);
  }

  private calculatePerformanceImpact(analysis: JMeterAnalysis): number {
    return Math.max(100 - analysis.averageResponseTime / 50, 0);
  }

  private calculateRevenueImpact(analysis: JMeterAnalysis): number {
    const performanceImpact = this.calculatePerformanceImpact(analysis);
    const availabilityImpact = this.calculateAvailabilityImpact(analysis);
    return (performanceImpact + availabilityImpact) / 2;
  }

  private calculateReputationImpact(analysis: JMeterAnalysis): number {
    // Reputation impact based on user experience
    const uxScore = this.calculateResponseTimeScore(analysis.averageResponseTime) * 100;
    const reliabilityScore = this.calculateErrorRateScore(analysis.errorRate) * 100;
    return (uxScore + reliabilityScore) / 2;
  }

  private generateMitigationStrategies(analysis: JMeterAnalysis): string[] {
    const strategies = [];
    
    if (analysis.averageResponseTime > 1000) {
      strategies.push('Implement caching layers to reduce response times');
      strategies.push('Optimize database queries and add indexes');
    }
    
    if (analysis.errorRate > 1) {
      strategies.push('Implement circuit breaker patterns');
      strategies.push('Add comprehensive monitoring and alerting');
    }
    
    if (analysis.throughput < 100) {
      strategies.push('Scale horizontally with load balancers');
      strategies.push('Optimize application performance');
    }
    
    return strategies;
  }

  // Utility helper methods
  private analyzeTimeBasedPatterns(samples: any[]): AIPattern | null {
    // Simple time-based pattern analysis
    if (samples.length < 10) return null;
    
    const timeGroups = new Map();
    samples.forEach(sample => {
      const hour = new Date(sample.timestamp).getHours();
      if (!timeGroups.has(hour)) timeGroups.set(hour, []);
      timeGroups.get(hour).push(sample.responseTime);
    });
    
    // Find peak hours
    let maxAvgRT = 0;
    let peakHour = 0;
    timeGroups.forEach((responseTimes, hour) => {
      const avgRT = responseTimes.reduce((sum: number, rt: number) => sum + rt, 0) / responseTimes.length;
      if (avgRT > maxAvgRT) {
        maxAvgRT = avgRT;
        peakHour = hour;
      }
    });
    
    if (maxAvgRT > 0) {
      return {
        id: `temporal-pattern-${Date.now()}`,
        type: 'temporal',
        pattern: `Peak response times at hour ${peakHour}`,
        frequency: 1,
        confidence: 0.7,
        impact: 'medium',
        description: `Response times peak at ${peakHour}:00 with average of ${maxAvgRT.toFixed(2)}ms`,
        examples: [{ hour: peakHour, avgResponseTime: maxAvgRT }]
      };
    }
    
    return null;
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + (index * val), 0);
    const sumX2 = values.reduce((sum, _, index) => sum + (index * index), 0);
    
    return (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  }

  private estimateCapacityUtilization(analysis: JMeterAnalysis): number {
    // Estimate capacity utilization based on response time and throughput
    const baselineRT = 100; // Assume 100ms as baseline
    const utilizationFactor = analysis.averageResponseTime / baselineRT;
    return Math.min(utilizationFactor * 50, 100); // Scale to percentage
  }

  private getPerformanceRating(responseTime: number): string {
    if (responseTime < 500) return 'excellent';
    if (responseTime < 1000) return 'good';
    if (responseTime < 2000) return 'fair';
    return 'poor';
  }

  private getReliabilityRating(errorRate: number): string {
    if (errorRate < 0.1) return 'excellent';
    if (errorRate < 1) return 'good';
    if (errorRate < 5) return 'fair';
    return 'poor';
  }

  private getOverallSystemHealth(analysis: JMeterAnalysis): string {
    const performanceScore = this.calculatePerformanceScore(analysis);
    if (performanceScore > 80) return 'excellent';
    if (performanceScore > 60) return 'good';
    if (performanceScore > 40) return 'fair';
    return 'poor';
  }
}

export default AIEngineCore;