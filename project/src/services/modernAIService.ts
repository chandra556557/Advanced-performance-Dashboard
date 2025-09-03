import { JMeterAnalysis } from '../types';
import { ModernAIEngine } from '../utils/modernAIEngine';

/**
 * Modern AI Service for Real-Time Performance Analysis
 * Integrates with the ModernAIEngine to provide comprehensive AI capabilities
 */

export interface AIAnalysisResult {
  id: string;
  timestamp: number;
  dataSource: 'real' | 'demo';
  confidence: number;
  processingTime: number;
  patterns: {
    trends: Array<{type: string, confidence: number, description: string}>;
    seasonality: Array<{period: number, strength: number, description: string}>;
    anomalies: Array<{timestamp: number, value: number, severity: string, description: string}>;
  };
  rootCauses: Array<{
    category: string;
    cause: string;
    probability: number;
    impact: string;
    recommendations: string[];
  }>;
  predictions: Array<{
    value: number;
    confidence: number;
    timestamp: number;
  }>;
  insights: {
    summary: string;
    keyMetrics: {
      averageResponseTime: number;
      medianResponseTime: number;
      p95ResponseTime: number;
      p99ResponseTime: number;
      errorRate: number;
      totalAnomalies: number;
      trendsDetected: number;
      seasonalityDetected: number;
    };
    performanceGrade: string;
    riskLevel: string;
    nextSteps: string[];
  };
  recommendations: Array<{
    category: string;
    priority: 'High' | 'Medium' | 'Low';
    title: string;
    description: string;
    actions: string[];
    expectedImpact: string;
  }>;
}

export interface RealTimeAnalysisConfig {
  enablePatternRecognition: boolean;
  enableAnomalyDetection: boolean;
  enablePredictiveAnalytics: boolean;
  enableRootCauseAnalysis: boolean;
  anomalySensitivity: 'low' | 'medium' | 'high';
  predictionHorizon: number; // hours
  updateInterval: number; // milliseconds
}

class ModernAIService {
  private aiEngine: ModernAIEngine;
  private analysisCache: Map<string, { result: AIAnalysisResult; timestamp: number }> = new Map();
  private realTimeBuffer: JMeterAnalysis[] = [];
  private config: RealTimeAnalysisConfig;
  private isProcessing: boolean = false;
  private readonly CACHE_TTL = 10 * 60 * 1000; // 10 minutes
  private lastCacheCleanup = Date.now();

  constructor(config?: Partial<RealTimeAnalysisConfig>) {
    this.aiEngine = new ModernAIEngine();
    this.config = {
      enablePatternRecognition: true,
      enableAnomalyDetection: true,
      enablePredictiveAnalytics: true,
      enableRootCauseAnalysis: true,
      anomalySensitivity: 'medium',
      predictionHorizon: 24,
      updateInterval: 5000,
      ...config
    };
  }

  private getCacheKey(data: JMeterAnalysis): string {
    // Create a hash-like key based on data characteristics
    const dataHash = `${data.results.length}_${data.startTime}_${data.endTime}_${data.results[0]?.elapsed || 0}`;
    return `analysis_${dataHash}`;
  }

  private cleanupCache(): void {
    const now = Date.now();
    if (now - this.lastCacheCleanup < 60000) return; // Cleanup max once per minute
    
    for (const [key, value] of this.analysisCache.entries()) {
      if (now - value.timestamp > this.CACHE_TTL) {
        this.analysisCache.delete(key);
      }
    }
    this.lastCacheCleanup = now;
  }

  /**
   * Analyze JMeter data with modern AI algorithms (with caching)
   */
  async analyzePerformanceData(data: JMeterAnalysis): Promise<AIAnalysisResult> {
    const startTime = Date.now();
    
    // Validate that we have real data
    if (!data || !data.results || data.results.length === 0) {
      throw new Error('No real JMeter data provided. AI analysis requires actual test results.');
    }

    // Check cache first
    const cacheKey = this.getCacheKey(data);
    const cached = this.analysisCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_TTL) {
      console.log('🚀 Returning cached AI analysis result');
      return cached.result;
    }

    // Clean up old cache entries
    this.cleanupCache();

    const analysisId = `ai-analysis-${startTime}`;
    console.log('🧠 Starting Modern AI Analysis...');
    console.log(`📊 Processing ${data.results?.length || 0} real data points`);

    this.isProcessing = true;

    try {
      // Run AI analysis
      const aiResults = await this.aiEngine.analyzePerformanceData(data);
      
      const processingTime = Date.now() - startTime;
      
      // Calculate overall confidence based on data quality and quantity
      const confidence = this.calculateConfidence(data, aiResults);

      const result: AIAnalysisResult = {
        id: analysisId,
        timestamp: startTime,
        dataSource: 'real',
        confidence,
        processingTime,
        patterns: aiResults.patterns,
        rootCauses: aiResults.rootCauses,
        predictions: aiResults.predictions,
        insights: aiResults.insights,
        recommendations: aiResults.recommendations
      };

      // Cache the result with timestamp
      this.analysisCache.set(cacheKey, { 
        result, 
        timestamp: Date.now() 
      });
      
      // Keep cache size manageable (max 20 entries)
      if (this.analysisCache.size > 20) {
        const oldestKey = this.analysisCache.keys().next().value;
        this.analysisCache.delete(oldestKey);
      }

      console.log(`✅ AI Analysis completed in ${processingTime}ms with ${(confidence * 100).toFixed(1)}% confidence`);
      
      return result;
    } catch (error) {
      console.error('❌ AI Analysis failed:', error);
      throw error;
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Real-time analysis for streaming data
   */
  async addRealTimeData(data: JMeterAnalysis): Promise<AIAnalysisResult | null> {
    // Add to real-time buffer
    this.realTimeBuffer.push(data);
    
    // Keep buffer size manageable
    if (this.realTimeBuffer.length > 100) {
      this.realTimeBuffer = this.realTimeBuffer.slice(-50);
    }

    // Only analyze if we have enough data and not currently processing
    if (this.realTimeBuffer.length >= 10 && !this.isProcessing) {
      // Combine buffer data for analysis
      const combinedData = this.combineAnalysisData(this.realTimeBuffer);
      return await this.analyzePerformanceData(combinedData);
    }

    return null;
  }

  /**
   * Get predictive insights for capacity planning
   */
  async getPredictiveInsights(data: JMeterAnalysis, scenarios: Array<{
    name: string;
    expectedLoad: number;
    duration: number;
  }>): Promise<{
    predictions: Array<{
      scenario: string;
      predictedResponseTime: number;
      predictedThroughput: number;
      predictedErrorRate: number;
      confidence: number;
      recommendations: string[];
    }>;
    capacityRecommendations: Array<{
      metric: string;
      currentValue: number;
      recommendedValue: number;
      reasoning: string;
    }>;
  }> {
    console.log('🔮 Generating predictive insights...');

    const baselineMetrics = this.calculateBaselineMetrics(data);
    const predictions = [];
    
    for (const scenario of scenarios) {
      const loadMultiplier = scenario.expectedLoad / (data.results?.length || 1);
      
      // Predict response time degradation under load
      const predictedResponseTime = baselineMetrics.avgResponseTime * Math.pow(loadMultiplier, 0.7);
      
      // Predict throughput scaling
      const predictedThroughput = baselineMetrics.avgThroughput * Math.min(loadMultiplier, 2.5);
      
      // Predict error rate increase
      const predictedErrorRate = baselineMetrics.errorRate * Math.pow(loadMultiplier, 1.2);
      
      // Calculate confidence based on data quality
      const confidence = Math.max(0.3, 1 - (loadMultiplier - 1) * 0.2);
      
      predictions.push({
        scenario: scenario.name,
        predictedResponseTime,
        predictedThroughput,
        predictedErrorRate,
        confidence,
        recommendations: this.generateScenarioRecommendations(scenario, {
          predictedResponseTime,
          predictedThroughput,
          predictedErrorRate
        })
      });
    }

    const capacityRecommendations = this.generateCapacityRecommendations(data, predictions);

    return {
      predictions,
      capacityRecommendations
    };
  }

  /**
   * Get anomaly detection results
   */
  async detectAnomalies(data: JMeterAnalysis, sensitivity: 'low' | 'medium' | 'high' = 'medium'): Promise<{
    anomalies: Array<{
      timestamp: number;
      value: number;
      type: string;
      severity: 'low' | 'medium' | 'high';
      description: string;
      recommendations: string[];
    }>;
    summary: {
      totalAnomalies: number;
      highSeverityCount: number;
      mediumSeverityCount: number;
      lowSeverityCount: number;
      anomalyRate: number;
    };
  }> {
    console.log('🔍 Detecting anomalies with modern algorithms...');

    const result = await this.aiEngine.analyzePerformanceData(data);
    const anomalies = result.patterns.anomalies.map(anomaly => ({
      timestamp: anomaly.timestamp,
      value: anomaly.value,
      type: 'Response Time Anomaly',
      severity: anomaly.severity as 'low' | 'medium' | 'high',
      description: anomaly.description,
      recommendations: this.getAnomalyRecommendations(anomaly.severity, anomaly.value)
    }));

    const summary = {
      totalAnomalies: anomalies.length,
      highSeverityCount: anomalies.filter(a => a.severity === 'high').length,
      mediumSeverityCount: anomalies.filter(a => a.severity === 'medium').length,
      lowSeverityCount: anomalies.filter(a => a.severity === 'low').length,
      anomalyRate: anomalies.length / (data.results?.length || 1)
    };

    return { anomalies, summary };
  }

  /**
   * Get cached analysis results
   */
  getCachedAnalysis(analysisId: string): AIAnalysisResult | null {
    return this.analysisCache.get(analysisId) || null;
  }

  /**
   * Get all cached analyses
   */
  getAllCachedAnalyses(): AIAnalysisResult[] {
    return Array.from(this.analysisCache.values()).sort((a, b) => b.timestamp - a.timestamp);
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<RealTimeAnalysisConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('⚙️ AI Service configuration updated:', this.config);
  }

  /**
   * Get current configuration
   */
  getConfig(): RealTimeAnalysisConfig {
    return { ...this.config };
  }

  // Private helper methods

  private calculateConfidence(data: JMeterAnalysis, aiResults: any): number {
    let confidence = 0.5; // Base confidence
    
    // Increase confidence based on data quantity
    const dataPoints = data.results?.length || 0;
    if (dataPoints > 1000) confidence += 0.3;
    else if (dataPoints > 500) confidence += 0.2;
    else if (dataPoints > 100) confidence += 0.1;
    
    // Increase confidence based on data quality
    const errorRate = data.results ? (data.results.filter(r => !r.success).length / data.results.length) : 1;
    if (errorRate < 0.05) confidence += 0.1;
    
    // Increase confidence based on analysis results
    if (aiResults.patterns.trends.length > 0) confidence += 0.05;
    if (aiResults.rootCauses.length > 0) confidence += 0.05;
    
    return Math.min(0.95, confidence);
  }

  private combineAnalysisData(analyses: JMeterAnalysis[]): JMeterAnalysis {
    const combinedResults = analyses.flatMap(a => a.results || []);
    const combinedStats = analyses.flatMap(a => a.stats || []);
    const combinedThroughputData = analyses.flatMap(a => a.throughputData || []);
    const combinedResponseTimeData = analyses.flatMap(a => a.responseTimeData || []);

    return {
      results: combinedResults,
      stats: combinedStats,
      throughputData: combinedThroughputData,
      responseTimeData: combinedResponseTimeData,
      averageResponseTime: combinedResults.reduce((sum, r) => sum + r.elapsed, 0) / combinedResults.length,
      totalSamples: combinedResults.length,
      totalErrors: combinedResults.filter(r => !r.success).length,
      startTime: Math.min(...analyses.map(a => a.startTime || Date.now())),
      endTime: Math.max(...analyses.map(a => a.endTime || Date.now()))
    };
  }

  private calculateBaselineMetrics(data: JMeterAnalysis): {
    avgResponseTime: number;
    avgThroughput: number;
    errorRate: number;
  } {
    const results = data.results || [];
    const throughputData = data.throughputData || [];
    
    return {
      avgResponseTime: results.reduce((sum, r) => sum + r.elapsed, 0) / results.length || 0,
      avgThroughput: throughputData.reduce((sum, t) => sum + t.throughput, 0) / throughputData.length || 0,
      errorRate: results.filter(r => !r.success).length / results.length || 0
    };
  }

  private generateScenarioRecommendations(scenario: any, predictions: any): string[] {
    const recommendations = [];
    
    if (predictions.predictedResponseTime > 2000) {
      recommendations.push('Consider horizontal scaling before reaching this load');
      recommendations.push('Implement caching to reduce response times');
    }
    
    if (predictions.predictedErrorRate > 0.05) {
      recommendations.push('Strengthen error handling and retry mechanisms');
      recommendations.push('Implement circuit breakers for external dependencies');
    }
    
    if (predictions.predictedThroughput < scenario.expectedLoad * 0.8) {
      recommendations.push('Optimize application performance before scaling');
      recommendations.push('Consider load balancing improvements');
    }
    
    return recommendations;
  }

  private generateCapacityRecommendations(data: JMeterAnalysis, predictions: any[]): Array<{
    metric: string;
    currentValue: number;
    recommendedValue: number;
    reasoning: string;
  }> {
    const recommendations = [];
    const currentMetrics = this.calculateBaselineMetrics(data);
    
    // CPU recommendations
    const maxPredictedLoad = Math.max(...predictions.map(p => p.predictedThroughput));
    const cpuRecommendation = Math.ceil(maxPredictedLoad / currentMetrics.avgThroughput * 2); // 2x safety factor
    
    recommendations.push({
      metric: 'CPU Cores',
      currentValue: 4, // Assumed baseline
      recommendedValue: Math.max(4, cpuRecommendation),
      reasoning: `Based on predicted throughput increase to ${maxPredictedLoad.toFixed(0)} req/s`
    });
    
    // Memory recommendations
    const memoryRecommendation = Math.ceil(maxPredictedLoad / 100) * 2; // 2GB per 100 req/s
    
    recommendations.push({
      metric: 'Memory (GB)',
      currentValue: 8, // Assumed baseline
      recommendedValue: Math.max(8, memoryRecommendation),
      reasoning: `Memory scaling for increased concurrent requests`
    });
    
    return recommendations;
  }

  private getAnomalyRecommendations(severity: string, value: number): string[] {
    const recommendations = [];
    
    if (severity === 'high') {
      recommendations.push('Immediate investigation required');
      recommendations.push('Check system resources and logs');
      recommendations.push('Consider scaling or optimization');
    } else if (severity === 'medium') {
      recommendations.push('Monitor closely for patterns');
      recommendations.push('Review recent changes');
      recommendations.push('Consider preventive measures');
    } else {
      recommendations.push('Continue monitoring');
      recommendations.push('Document for trend analysis');
    }
    
    return recommendations;
  }
}

// Singleton instance
let modernAIServiceInstance: ModernAIService | null = null;

export const getModernAIService = (config?: Partial<RealTimeAnalysisConfig>): ModernAIService => {
  if (!modernAIServiceInstance) {
    modernAIServiceInstance = new ModernAIService(config);
  }
  return modernAIServiceInstance;
};

export { ModernAIService };
export default ModernAIService;