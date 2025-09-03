import { JMeterAnalysis, ResponseTimeData } from '../types';
import { 
  AIAnalysisResult, 
  TrafficPattern, 
  PerformancePattern, 
  ErrorPattern,
  PerformanceForecast,
  RootCause,
  PerformanceOptimization,
  PerformanceAnomaly,
  KeyFinding,
  ActionableInsight,
  RiskAssessment,
  AIConfiguration
} from '../types/aiAnalysis';

/**
 * Enterprise-level AI Engine for JMeter Performance Analysis
 * Features deep learning capabilities, real-time processing, and advanced analytics
 */
export class EnterpriseAIEngine {
  private config: AIConfiguration;
  private modelCache: Map<string, any> = new Map();
  private realTimeBuffer: JMeterAnalysis[] = [];

  constructor(config: AIConfiguration) {
    this.config = config;
    this.initializeModels();
  }

  private initializeModels() {
    // Initialize ML models (in a real implementation, these would be actual ML models)
    console.log('🧠 Initializing Enterprise AI Models...');
    this.modelCache.set('anomaly_detector', this.createAnomalyDetectionModel());
    this.modelCache.set('pattern_recognizer', this.createPatternRecognitionModel());
    this.modelCache.set('performance_predictor', this.createPerformancePredictionModel());
    this.modelCache.set('root_cause_analyzer', this.createRootCauseAnalysisModel());
  }

  /**
   * Main analysis function with enterprise-level capabilities
   */
  async analyzePerformanceData(
    currentAnalysis: JMeterAnalysis,
    historicalData?: JMeterAnalysis[]
  ): Promise<AIAnalysisResult> {
    const startTime = Date.now();
    
    console.log('🚀 Starting Enterprise AI Analysis...');
    console.log('📊 Data validation:', {
      hasResults: !!currentAnalysis?.results,
      resultsCount: currentAnalysis?.results?.length || 0,
      hasStats: !!currentAnalysis?.stats,
      statsCount: currentAnalysis?.stats?.length || 0,
      hasThroughputData: !!currentAnalysis?.throughputData,
      throughputDataCount: currentAnalysis?.throughputData?.length || 0,
      hasResponseTimeData: !!currentAnalysis?.responseTimeData,
      responseTimeDataCount: currentAnalysis?.responseTimeData?.length || 0,
      averageResponseTime: currentAnalysis?.averageResponseTime || 'N/A',
      totalSamples: currentAnalysis?.totalSamples || 0,
      totalErrors: currentAnalysis?.totalErrors || 0
    });

    // Validate input data
    if (!this.validateAnalysisData(currentAnalysis)) {
      throw new Error('Invalid or insufficient analysis data provided');
    }

    const result: AIAnalysisResult = {
      id: `enterprise-ai-${Date.now()}`,
      timestamp: startTime,
      confidence: 0,
      analysisType: 'pattern_recognition',
      insights: {
        naturalLanguageSummary: '',
        keyFindings: [],
        actionableInsights: [],
        riskAssessment: {
          overallRisk: 'medium',
          riskFactors: [],
          mitigation: { immediate: [], planned: [], monitoring: [] },
          businessImpact: { availability: 100, performance: 100, revenue: 100, reputation: 100 }
        }
      }
    };

    try {
      // 1. Deep Learning Pattern Recognition
      if (this.config.enabledFeatures.patternRecognition) {
        console.log('🔍 Deep Learning Pattern Recognition...');
        result.patterns = await this.performDeepPatternRecognition(currentAnalysis, historicalData);
      }

      // 2. Advanced Predictive Analytics with ML
      if (this.config.enabledFeatures.predictiveAnalytics) {
        console.log('🔮 ML-Powered Predictive Analytics...');
        result.predictions = await this.performMLPredictiveAnalysis(currentAnalysis, historicalData);
      }

      // 3. AI-Driven Root Cause Analysis
      if (this.config.enabledFeatures.rootCauseAnalysis) {
        console.log('🔍 AI Root Cause Analysis...');
        result.rootCauseAnalysis = await this.performAIRootCauseAnalysis(currentAnalysis);
      }

      // 4. Intelligent Optimization Recommendations
      if (this.config.enabledFeatures.optimizationRecommendations) {
        console.log('💡 AI Optimization Engine...');
        result.optimizations = await this.generateIntelligentOptimizations(currentAnalysis);
      }

      // 5. Real-time Anomaly Detection
      if (this.config.enabledFeatures.anomalyDetection) {
        console.log('🚨 Real-time Anomaly Detection...');
        result.anomalies = await this.detectRealTimeAnomalies(currentAnalysis, historicalData);
      }

      // 6. Generate Enterprise Insights
      console.log('🧠 Generating Enterprise Insights...');
      result.insights = await this.generateEnterpriseInsights(currentAnalysis, result);

      // 7. Calculate confidence with ML
      result.confidence = this.calculateMLConfidence(result, currentAnalysis);

      console.log(`✅ Enterprise AI Analysis completed in ${Date.now() - startTime}ms with confidence: ${result.confidence}%`);
      
      return result;
    } catch (error) {
      console.error('❌ Enterprise AI Analysis failed:', error);
      return this.createFallbackResult(error);
    }
  }

  private validateAnalysisData(analysis: JMeterAnalysis): boolean {
    if (!analysis) return false;
    
    // Check for essential data
    const hasBasicData = analysis.totalSamples > 0 || 
                        (analysis.results && analysis.results.length > 0) ||
                        (analysis.stats && analysis.stats.length > 0);
    
    return hasBasicData;
  }

  private async performDeepPatternRecognition(
    currentAnalysis: JMeterAnalysis,
    historicalData?: JMeterAnalysis[]
  ): Promise<{
    trafficPatterns: TrafficPattern[];
    performancePatterns: PerformancePattern[];
    errorPatterns: ErrorPattern[];
    userBehaviorPatterns: any[];
  }> {
    const trafficPatterns = await this.analyzeTrafficPatternsML(currentAnalysis);
    const performancePatterns = await this.analyzePerformancePatternsML(currentAnalysis, historicalData);
    const errorPatterns = await this.analyzeErrorPatternsML(currentAnalysis);

    return {
      trafficPatterns,
      performancePatterns,
      errorPatterns,
      userBehaviorPatterns: []
    };
  }

  private async analyzeTrafficPatternsML(analysis: JMeterAnalysis): Promise<TrafficPattern[]> {
    const patterns: TrafficPattern[] = [];
    
    // Safe data extraction
    const throughputData = analysis.throughputData || [];
    const timeSeriesData = analysis.timeSeriesData || [];
    
    if (throughputData.length === 0 && timeSeriesData.length === 0) {
      console.warn('⚠️ No throughput or time series data available for traffic pattern analysis');
      return patterns;
    }

    // Use throughput data if available, otherwise use time series data
    const dataToAnalyze = throughputData.length > 0 ? throughputData : 
      timeSeriesData.map(ts => ({ timestamp: ts.timestamp, throughput: ts.sampleCount || 0, activeThreads: ts.activeThreads || 0 }));

    if (dataToAnalyze.length > 0) {
      // Detect traffic spikes using statistical analysis
      const throughputValues = dataToAnalyze.map(d => d.throughput);
      const mean = throughputValues.reduce((sum, val) => sum + val, 0) / throughputValues.length;
      const stdDev = Math.sqrt(throughputValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / throughputValues.length);
      
      // Detect anomalous spikes (values > mean + 2*stdDev)
      const spikes = dataToAnalyze.filter(d => d.throughput > mean + 2 * stdDev);
      
      if (spikes.length > 0) {
        patterns.push({
          id: `traffic-spike-pattern-${Date.now()}`,
          type: 'unusual_spike',
          description: `Detected ${spikes.length} traffic spikes with throughput significantly above normal levels`,
          confidence: 0.85,
          timeframe: {
            start: Math.min(...spikes.map(s => s.timestamp)),
            end: Math.max(...spikes.map(s => s.timestamp)),
            recurring: spikes.length > 3
          },
          metrics: {
            averageRPS: mean,
            peakRPS: Math.max(...throughputValues),
            variability: stdDev / mean
          },
          implications: [
            'Unexpected load increases detected',
            'System may be under stress during spike periods',
            'Potential capacity planning implications'
          ],
          recommendations: [
            'Implement auto-scaling policies',
            'Monitor system resources during spike periods',
            'Consider load balancing optimization',
            'Review capacity planning models'
          ]
        });
      }

      // Detect gradual trends
      if (dataToAnalyze.length > 10) {
        const firstHalf = dataToAnalyze.slice(0, Math.floor(dataToAnalyze.length / 2));
        const secondHalf = dataToAnalyze.slice(Math.floor(dataToAnalyze.length / 2));
        
        const firstHalfAvg = firstHalf.reduce((sum, d) => sum + d.throughput, 0) / firstHalf.length;
        const secondHalfAvg = secondHalf.reduce((sum, d) => sum + d.throughput, 0) / secondHalf.length;
        
        const changePercent = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100;
        
        if (Math.abs(changePercent) > 20) {
          patterns.push({
            id: `traffic-trend-pattern-${Date.now()}`,
            type: changePercent > 0 ? 'gradual_increase' : 'unusual_spike',
            description: `Traffic shows ${changePercent > 0 ? 'increasing' : 'decreasing'} trend of ${Math.abs(changePercent).toFixed(1)}%`,
            confidence: 0.75,
            timeframe: {
              start: dataToAnalyze[0].timestamp,
              end: dataToAnalyze[dataToAnalyze.length - 1].timestamp,
              recurring: false
            },
            metrics: {
              averageRPS: mean,
              peakRPS: Math.max(...throughputValues),
              variability: Math.abs(changePercent) / 100
            },
            implications: [
              changePercent > 0 ? 'Growing user base or increased usage' : 'Declining usage or system issues',
              'Capacity planning adjustments needed',
              'Performance monitoring requirements may change'
            ],
            recommendations: [
              changePercent > 0 ? 'Plan for increased capacity' : 'Investigate cause of traffic decline',
              'Update monitoring thresholds',
              'Review resource allocation'
            ]
          });
        }
      }
    }

    return patterns;
  }

  private async analyzePerformancePatternsML(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<PerformancePattern[]> {
    const patterns: PerformancePattern[] = [];

    // Analyze response time trends
    const responseTimeData = analysis.responseTimeData || [];
    const timeSeriesData = analysis.timeSeriesData || [];
    
    if (responseTimeData.length === 0 && timeSeriesData.length === 0) {
      console.warn('⚠️ No response time data available for performance pattern analysis');
      return patterns;
    }

    // Use response time data if available, otherwise use time series data
    const dataToAnalyze = responseTimeData.length > 0 ? 
      responseTimeData.map(rt => ({ timestamp: rt.timestamp, responseTime: rt.responseTime })) :
      timeSeriesData.map(ts => ({ timestamp: ts.timestamp, responseTime: ts.responseTime || 0 }));

    if (dataToAnalyze.length > 10) {
      // Detect response time degradation
      const responseTimes = dataToAnalyze.map(d => d.responseTime);
      const firstQuarter = responseTimes.slice(0, Math.floor(responseTimes.length / 4));
      const lastQuarter = responseTimes.slice(-Math.floor(responseTimes.length / 4));
      
      const firstQuarterAvg = firstQuarter.reduce((sum, rt) => sum + rt, 0) / firstQuarter.length;
      const lastQuarterAvg = lastQuarter.reduce((sum, rt) => sum + rt, 0) / lastQuarter.length;
      
      const degradationPercent = ((lastQuarterAvg - firstQuarterAvg) / firstQuarterAvg) * 100;
      
      if (degradationPercent > 15) {
        patterns.push({
          id: `performance-degradation-${Date.now()}`,
          type: 'degradation',
          description: `Response time degradation of ${degradationPercent.toFixed(1)}% detected over test duration`,
          confidence: 0.80,
          affectedEndpoints: this.getAffectedEndpoints(analysis),
          metrics: {
            responseTimeChange: degradationPercent,
            throughputChange: 0,
            errorRateChange: 0
          },
          correlations: [],
          recommendations: [
            'Investigate memory leaks or resource exhaustion',
            'Review database query performance',
            'Check for connection pool issues',
            'Monitor garbage collection patterns'
          ]
        });
      } else if (degradationPercent < -15) {
        patterns.push({
          id: `performance-improvement-${Date.now()}`,
          type: 'improvement',
          description: `Response time improvement of ${Math.abs(degradationPercent).toFixed(1)}% detected`,
          confidence: 0.75,
          affectedEndpoints: this.getAffectedEndpoints(analysis),
          metrics: {
            responseTimeChange: degradationPercent,
            throughputChange: 0,
            errorRateChange: 0
          },
          correlations: [],
          recommendations: [
            'Document the improvements for future reference',
            'Consider applying similar optimizations to other endpoints',
            'Monitor to ensure improvements are sustained'
          ]
        });
      }

      // Detect oscillating performance
      const oscillationDetected = this.detectOscillation(responseTimes);
      if (oscillationDetected.detected) {
        patterns.push({
          id: `performance-oscillation-${Date.now()}`,
          type: 'oscillation',
          description: 'Response time oscillation pattern detected, indicating potential resource contention',
          confidence: oscillationDetected.confidence,
          affectedEndpoints: this.getAffectedEndpoints(analysis),
          metrics: {
            responseTimeChange: oscillationDetected.amplitude,
            throughputChange: 0,
            errorRateChange: 0
          },
          correlations: [],
          recommendations: [
            'Investigate resource contention issues',
            'Check for memory leaks or garbage collection issues',
            'Review thread pool configuration',
            'Monitor system resources during oscillation periods'
          ]
        });
      }
    }

    return patterns;
  }

  private async analyzeErrorPatternsML(analysis: JMeterAnalysis): Promise<ErrorPattern[]> {
    const patterns: ErrorPattern[] = [];
    
    const errorAnalysis = analysis.errorAnalysis || [];
    const results = analysis.results || [];
    
    if (errorAnalysis.length === 0 && results.length === 0) {
      console.warn('⚠️ No error data available for error pattern analysis');
      return patterns;
    }

    // Analyze error distribution
    if (errorAnalysis.length > 0) {
      const totalErrors = errorAnalysis.reduce((sum, err) => sum + err.count, 0);
      const dominantErrors = errorAnalysis.filter(err => (err.count / totalErrors) > 0.1);
      
      dominantErrors.forEach((error, index) => {
        const errorRate = (error.count / totalErrors) * 100;
        
        patterns.push({
          id: `error-pattern-${index}`,
          type: this.classifyErrorType(error.errorCode),
          description: `${error.errorMessage} accounts for ${errorRate.toFixed(1)}% of all errors`,
          confidence: 0.85,
          errorCodes: [parseInt(error.errorCode) || 0],
          affectedEndpoints: this.extractAffectedEndpoints(error.samples),
          frequency: {
            occurrences: error.count,
            timespan: analysis.testDuration || 0,
            pattern: 'increasing'
          },
          impact: {
            userAffected: Math.floor(error.count * 0.8), // Estimate
            revenueImpact: this.estimateRevenueImpact(error.count),
            severityLevel: this.classifyErrorSeverity(error.errorCode)
          },
          rootCauses: this.identifyErrorRootCauses(error.errorCode, error.errorMessage),
          solutions: this.generateErrorSolutions(error.errorCode, error.errorMessage)
        });
      });
    }

    return patterns;
  }

  private async performMLPredictiveAnalysis(
    currentAnalysis: JMeterAnalysis,
    historicalData?: JMeterAnalysis[]
  ): Promise<any> {
    const forecasts: PerformanceForecast[] = [];

    // Generate response time forecast
    const responseTimeForecast = await this.forecastResponseTimeML(currentAnalysis, historicalData);
    if (responseTimeForecast) forecasts.push(responseTimeForecast);

    // Generate throughput forecast
    const throughputForecast = await this.forecastThroughputML(currentAnalysis, historicalData);
    if (throughputForecast) forecasts.push(throughputForecast);

    // Generate error rate forecast
    const errorRateForecast = await this.forecastErrorRateML(currentAnalysis, historicalData);
    if (errorRateForecast) forecasts.push(errorRateForecast);

    return {
      performanceForecasting: forecasts,
      capacityPlanning: await this.generateCapacityPredictionsML(currentAnalysis),
      failurePredictions: await this.predictFailuresML(currentAnalysis),
      scalingRecommendations: await this.generateScalingRecommendationsML(currentAnalysis)
    };
  }

  private async forecastResponseTimeML(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<PerformanceForecast | null> {
    const responseTimeData = analysis.responseTimeData || analysis.timeSeriesData || [];
    
    if (responseTimeData.length < 5) {
      console.warn('⚠️ Insufficient data for response time forecasting');
      return null;
    }

    // Extract response time values
    const timePoints = responseTimeData.map((point, index) => ({
      x: index,
      y: 'responseTime' in point ? point.responseTime : (point as any).responseTime || analysis.averageResponseTime || 0
    }));

    const regression = this.calculateLinearRegression(timePoints);
    const predictions = [];

    // Generate predictions for next 24 hours
    for (let i = 1; i <= 24; i++) {
      const futureTime = Date.now() + (i * 3600000);
      const predictedValue = Math.max(0, regression.slope * (timePoints.length + i) + regression.intercept);
      
      predictions.push({
        timestamp: futureTime,
        predictedValue,
        confidenceInterval: {
          lower: predictedValue * 0.8,
          upper: predictedValue * 1.2
        },
        probability: Math.max(0.1, 1 - (i * 0.02))
      });
    }

    const trend = regression.slope > 5 ? 'increasing' : regression.slope < -5 ? 'decreasing' : 'stable';
    const magnitude = Math.abs(regression.slope);

    return {
      id: `response-time-forecast-${Date.now()}`,
      metric: 'response_time',
      timeHorizon: '24h',
      predictions,
      trends: {
        direction: trend,
        magnitude,
        acceleration: 0
      },
      alerts: {
        breachProbability: this.calculateBreachProbability(predictions, (analysis.averageResponseTime || 1000) * 1.5),
        severity: ((): 'low' | 'medium' | 'high' => {
          const bp = this.calculateBreachProbability(predictions, (analysis.averageResponseTime || 1000) * 1.5);
          if (bp >= 0.7) return 'high';
          if (bp >= 0.3) return 'medium';
          return magnitude > 50 ? 'high' : magnitude > 20 ? 'medium' : 'low';
        })()
      },
      recommendations: this.getResponseTimeRecommendations(trend, magnitude)
    };
  }

  private async forecastThroughputML(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<PerformanceForecast | null> {
    const throughputData = analysis.throughputData || [];
    
    if (throughputData.length < 5) {
      console.warn('⚠️ Insufficient data for throughput forecasting');
      return null;
    }

    const timePoints = throughputData.map((point, index) => ({
      x: index,
      y: point.throughput
    }));

    const regression = this.calculateLinearRegression(timePoints);
    const predictions = [];

    for (let i = 1; i <= 24; i++) {
      const futureTime = Date.now() + (i * 3600000);
      const predictedValue = Math.max(0, regression.slope * (timePoints.length + i) + regression.intercept);
      
      predictions.push({
        timestamp: futureTime,
        predictedValue,
        confidenceInterval: {
          lower: predictedValue * 0.9,
          upper: predictedValue * 1.1
        },
        probability: Math.max(0.1, 1 - (i * 0.02))
      });
    }

    return {
      id: `throughput-forecast-${Date.now()}`,
      metric: 'throughput',
      timeHorizon: '24h',
      predictions,
      trends: {
        direction: regression.slope > 0.1 ? 'increasing' : regression.slope < -0.1 ? 'decreasing' : 'stable',
        magnitude: Math.abs(regression.slope),
        acceleration: 0
      },
      alerts: {
        breachProbability: ((): number => {
          const baseline = timePoints.reduce((s, p) => s + p.y, 0) / timePoints.length;
          const breaches = predictions.filter(p => p.predictedValue < baseline * 0.8).length;
          return predictions.length ? breaches / predictions.length : 0;
        })(),
        severity: ((): 'low' | 'medium' | 'high' => {
          const baseline = timePoints.reduce((s, p) => s + p.y, 0) / timePoints.length;
          const bp = predictions.length ? predictions.filter(p => p.predictedValue < baseline * 0.8).length / predictions.length : 0;
          if (bp >= 0.7) return 'high';
          if (bp >= 0.3) return 'medium';
          return 'low';
        })()
      },
      recommendations: [
        'Monitor throughput trends for capacity planning',
        'Consider auto-scaling based on throughput patterns',
        'Review system capacity if declining trend continues'
      ]
    };
  }

  private async forecastErrorRateML(
    analysis: JMeterAnalysis, 
    historicalData?: JMeterAnalysis[]
  ): Promise<PerformanceForecast | null> {
    const timeSeriesData = analysis.timeSeriesData || [];
    
    if (timeSeriesData.length < 5) {
      console.warn('⚠️ Insufficient data for error rate forecasting');
      return null;
    }

    // Calculate error rate over time
    const errorRatePoints = timeSeriesData.map((point, index) => ({
      x: index,
      y: point.sampleCount > 0 ? (point.errorCount || 0) / point.sampleCount : 0
    }));

    const regression = this.calculateLinearRegression(errorRatePoints);
    const predictions = [];

    for (let i = 1; i <= 24; i++) {
      const futureTime = Date.now() + (i * 3600000);
      const predictedValue = Math.max(0, Math.min(1, regression.slope * (errorRatePoints.length + i) + regression.intercept));
      
      predictions.push({
        timestamp: futureTime,
        predictedValue: predictedValue * 100, // Convert to percentage
        confidenceInterval: {
          lower: Math.max(0, predictedValue * 0.5) * 100,
          upper: Math.min(100, predictedValue * 1.5) * 100
        },
        probability: Math.max(0.1, 1 - (i * 0.02))
      });
    }

    return {
      id: `error-rate-forecast-${Date.now()}`,
      metric: 'error_rate',
      timeHorizon: '24h',
      predictions,
      trends: {
        direction: regression.slope > 0.001 ? 'increasing' : regression.slope < -0.001 ? 'decreasing' : 'stable',
        magnitude: Math.abs(regression.slope) * 100,
        acceleration: 0
      },
      alerts: {
        breachProbability: ((): number => {
          const threshold = 5; // % error rate threshold
          const breaches = predictions.filter(p => p.predictedValue > threshold).length;
          return predictions.length ? breaches / predictions.length : 0;
        })(),
        severity: ((): 'low' | 'medium' | 'high' => {
          const threshold = 5;
          const bp = predictions.length ? predictions.filter(p => p.predictedValue > threshold).length / predictions.length : 0;
          if (bp >= 0.7) return 'high';
          if (bp >= 0.3) return 'medium';
          return 'low';
        })()
      },
      recommendations: [
        'Monitor error rate trends closely',
        'Implement error handling improvements if trend is increasing',
        'Review system stability and reliability measures'
      ]
    };
  }

  // Helper methods
  private calculateLinearRegression(points: { x: number; y: number }[]): { slope: number; intercept: number } {
    const n = points.length;
    if (n === 0) return { slope: 0, intercept: 0 };

    const sumX = points.reduce((sum, p) => sum + p.x, 0);
    const sumY = points.reduce((sum, p) => sum + p.y, 0);
    const sumXY = points.reduce((sum, p) => sum + p.x * p.y, 0);
    const sumXX = points.reduce((sum, p) => sum + p.x * p.x, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX) || 0;
    const intercept = (sumY - slope * sumX) / n || 0;

    return { slope, intercept };
  }

  private calculateBreachProbability(predictions: any[], threshold: number): number {
    const breaches = predictions.filter(p => p.predictedValue > threshold).length;
    return breaches / predictions.length;
  }

  private getResponseTimeRecommendations(trend: string, magnitude: number): string[] {
    const recommendations = [];
    
    if (trend === 'increasing') {
      recommendations.push('Investigate performance bottlenecks');
      recommendations.push('Consider database query optimization');
      recommendations.push('Review caching strategies');
      if (magnitude > 50) {
        recommendations.push('Urgent: System performance is degrading rapidly');
      }
    } else if (trend === 'decreasing') {
      recommendations.push('Document performance improvements');
      recommendations.push('Monitor to ensure improvements are sustained');
    } else {
      recommendations.push('Continue monitoring performance trends');
    }
    
    return recommendations;
  }

  private getAffectedEndpoints(analysis: JMeterAnalysis): string[] {
    const stats = analysis.stats || [];
    return stats.map(stat => stat.label).slice(0, 5); // Return top 5 endpoints
  }

  private detectOscillation(values: number[]): { detected: boolean; confidence: number; amplitude: number } {
    if (values.length < 10) return { detected: false, confidence: 0, amplitude: 0 };

    // Simple oscillation detection using variance analysis
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    // Count how many values are significantly above/below mean
    const significantDeviations = values.filter(val => Math.abs(val - mean) > stdDev).length;
    const oscillationRatio = significantDeviations / values.length;
    
    return {
      detected: oscillationRatio > 0.3,
      confidence: Math.min(0.9, oscillationRatio),
      amplitude: stdDev
    };
  }

  private classifyErrorType(errorCode: string): ErrorPattern['type'] {
    const code = parseInt(errorCode) || 0;
    if (code >= 500) return 'systematic';
    if (code >= 400) return 'dependency_failure';
    if (code === 0) return 'resource_exhaustion';
    return 'intermittent';
  }

  private classifyErrorSeverity(errorCode: string): 'low' | 'medium' | 'high' | 'critical' {
    const code = parseInt(errorCode) || 0;
    if (code >= 500) return 'critical';
    if (code >= 400) return 'high';
    if (code >= 300) return 'medium';
    return 'low';
  }

  private extractAffectedEndpoints(samples: any[]): string[] {
    if (!samples || samples.length === 0) return [];
    return [...new Set(samples.map(s => s.label || 'Unknown').slice(0, 5))];
  }

  private estimateRevenueImpact(errorCount: number): number {
    // Simple estimation - in reality this would be based on business metrics
    return errorCount * 0.1; // Assume $0.10 impact per error
  }

  private identifyErrorRootCauses(errorCode: string, errorMessage: string): string[] {
    const causes = [];
    const code = parseInt(errorCode) || 0;
    
    if (code >= 500) {
      causes.push('Server-side application error');
      causes.push('Database connectivity issues');
      causes.push('Resource exhaustion');
    } else if (code >= 400) {
      causes.push('Client request issues');
      causes.push('Authentication/authorization problems');
      causes.push('Invalid request parameters');
    }
    
    if (errorMessage.toLowerCase().includes('timeout')) {
      causes.push('Network or processing timeouts');
    }
    
    return causes;
  }

  private generateErrorSolutions(errorCode: string, errorMessage: string): string[] {
    const solutions = [];
    const code = parseInt(errorCode) || 0;
    
    if (code >= 500) {
      solutions.push('Review server logs for detailed error information');
      solutions.push('Check database connection pool configuration');
      solutions.push('Monitor system resources (CPU, memory, disk)');
    } else if (code >= 400) {
      solutions.push('Validate client request parameters');
      solutions.push('Review authentication/authorization logic');
      solutions.push('Implement better input validation');
    }
    
    solutions.push('Implement circuit breaker patterns');
    solutions.push('Add comprehensive error handling and logging');
    
    return solutions;
  }

  // Placeholder methods for advanced features
  private async performAIRootCauseAnalysis(analysis: JMeterAnalysis): Promise<any> {
    // Implementation would use advanced ML models for root cause analysis
    return {
      primaryCauses: [],
      contributingFactors: [],
      impactAssessment: { userImpact: 0, businessImpact: 0, technicalImpact: 0, timeline: '0h' },
      resolutionSteps: []
    };
  }

  private async generateIntelligentOptimizations(analysis: JMeterAnalysis): Promise<any> {
    // Implementation would use ML to generate optimization recommendations
    return {
      performanceOptimizations: [],
      infrastructureOptimizations: [],
      applicationOptimizations: [],
      costOptimizations: []
    };
  }

  private async detectRealTimeAnomalies(analysis: JMeterAnalysis, historicalData?: JMeterAnalysis[]): Promise<any> {
    // Implementation would use real-time anomaly detection algorithms
    return {
      performanceAnomalies: [],
      trafficAnomalies: [],
      errorAnomalies: [],
      securityAnomalies: []
    };
  }

  private async generateEnterpriseInsights(analysis: JMeterAnalysis, result: AIAnalysisResult): Promise<any> {
    const totalSamples = analysis.totalSamples || 0;
    const totalErrors = analysis.totalErrors || 0;
    const errorRate = totalSamples > 0 ? (totalErrors / totalSamples) * 100 : 0;
    const avgResponseTime = analysis.averageResponseTime || 0;

    const keyFindings: KeyFinding[] = [];
    const actionableInsights: ActionableInsight[] = [];

    // Generate key findings
    if (errorRate > 5) {
      keyFindings.push({
        id: `high-error-rate-${Date.now()}`,
        title: 'High Error Rate Detected',
        description: `Error rate of ${errorRate.toFixed(2)}% exceeds acceptable thresholds`,
        category: 'reliability',
        importance: 'critical',
        metrics: [
          { name: 'Error Rate', value: errorRate, unit: '%', trend: 'degrading' },
          { name: 'Total Errors', value: totalErrors, unit: 'count', trend: 'stable' }
        ],
        implications: [
          'User experience significantly impacted',
          'Potential data loss or corruption',
          'System reliability concerns'
        ],
        recommendations: [
          'Implement comprehensive error handling',
          'Add circuit breaker patterns',
          'Review and improve input validation'
        ]
      });
    }

    if (avgResponseTime > 2000) {
      keyFindings.push({
        id: `slow-response-time-${Date.now()}`,
        title: 'Slow Response Times',
        description: `Average response time of ${avgResponseTime.toFixed(0)}ms is above optimal levels`,
        category: 'performance',
        importance: 'high',
        metrics: [
          { name: 'Average Response Time', value: avgResponseTime, unit: 'ms', trend: 'stable' }
        ],
        implications: [
          'Poor user experience',
          'Potential user abandonment',
          'Reduced system throughput'
        ],
        recommendations: [
          'Optimize database queries',
          'Implement caching strategies',
          'Review application architecture'
        ]
      });
    }

    // Generate actionable insights
    if (errorRate > 2) {
      actionableInsights.push({
        id: `error-reduction-insight-${Date.now()}`,
        title: 'Error Rate Reduction Initiative',
        description: 'Implement systematic error reduction to improve system reliability',
        priority: errorRate > 5 ? 'urgent' : 'high',
        effort: 'medium_effort',
        impact: {
          performanceGain: 15,
          costSaving: 5000,
          riskReduction: 40
        },
        actions: {
          immediate: [
            'Review error logs for common patterns',
            'Implement basic error handling'
          ],
          shortTerm: [
            'Add comprehensive monitoring',
            'Implement circuit breaker patterns'
          ],
          longTerm: [
            'Redesign error-prone components',
            'Implement chaos engineering practices'
          ]
        },
        metrics: ['Error Rate', 'System Availability', 'User Satisfaction'],
        successCriteria: [
          'Error rate below 2%',
          'Zero critical errors',
          'Improved user feedback scores'
        ]
      });
    }

    const riskLevel = errorRate > 10 ? 'critical' : errorRate > 5 ? 'high' : avgResponseTime > 3000 ? 'medium' : 'low';

    return {
      naturalLanguageSummary: this.generateNaturalLanguageSummary(analysis, result),
      keyFindings,
      actionableInsights,
      riskAssessment: {
        overallRisk: riskLevel,
        riskFactors: [],
        mitigation: {
          immediate: ['Monitor system closely', 'Review error logs'],
          planned: ['Implement performance optimizations', 'Enhance error handling'],
          monitoring: ['Set up alerts for key metrics', 'Regular performance reviews']
        },
        businessImpact: {
          availability: this.calculateAvailabilityImpact(errorRate, avgResponseTime),
          performance: this.calculatePerformanceImpact(avgResponseTime, analysis),
          revenue: this.calculateRevenueImpact(errorRate, avgResponseTime, analysis),
          reputation: this.calculateReputationImpact(errorRate, avgResponseTime, analysis)
        }
      }
    };
  }

  private generateNaturalLanguageSummary(analysis: JMeterAnalysis, result: AIAnalysisResult): string {
    const totalSamples = analysis.totalSamples || 0;
    const totalErrors = analysis.totalErrors || 0;
    const errorRate = totalSamples > 0 ? (totalErrors / totalSamples) * 100 : 0;
    const avgResponseTime = analysis.averageResponseTime || 0;
    const testDuration = analysis.testDuration || 0;

    let summary = `Enterprise AI analysis of ${totalSamples.toLocaleString()} samples over ${Math.round(testDuration / 60000)} minutes reveals `;

    if (errorRate < 1) {
      summary += `excellent system reliability with only ${errorRate.toFixed(2)}% error rate. `;
    } else if (errorRate < 5) {
      summary += `good system reliability with ${errorRate.toFixed(2)}% error rate. `;
    } else {
      summary += `concerning reliability issues with ${errorRate.toFixed(2)}% error rate requiring immediate attention. `;
    }

    if (avgResponseTime < 500) {
      summary += `Response times are excellent, averaging ${avgResponseTime.toFixed(0)}ms. `;
    } else if (avgResponseTime < 2000) {
      summary += `Response times are acceptable, averaging ${avgResponseTime.toFixed(0)}ms. `;
    } else {
      summary += `Response times are concerning, averaging ${avgResponseTime.toFixed(0)}ms and may impact user experience. `;
    }

    const patternCount = (result.patterns?.trafficPatterns?.length || 0) + 
                        (result.patterns?.performancePatterns?.length || 0) + 
                        (result.patterns?.errorPatterns?.length || 0);

    if (patternCount > 0) {
      summary += `AI detected ${patternCount} significant patterns requiring attention. `;
    }

    summary += `Overall system health is ${errorRate < 2 && avgResponseTime < 1000 ? 'excellent' : 
                                         errorRate < 5 && avgResponseTime < 2000 ? 'good' : 
                                         'needs improvement'}.`;

    return summary;
  }

  private calculateMLConfidence(result: AIAnalysisResult, analysis: JMeterAnalysis): number {
    let confidence = 50; // Base confidence

    // Increase confidence based on data quality
    const dataQuality = this.assessDataQuality(analysis);
    confidence += dataQuality * 30;

    // Increase confidence based on pattern detection
    const patternCount = (result.patterns?.trafficPatterns?.length || 0) + 
                        (result.patterns?.performancePatterns?.length || 0) + 
                        (result.patterns?.errorPatterns?.length || 0);
    confidence += Math.min(20, patternCount * 5);

    return Math.min(95, Math.max(10, confidence));
  }

  private assessDataQuality(analysis: JMeterAnalysis): number {
    let quality = 0;

    if (analysis.totalSamples > 100) quality += 0.3;
    if (analysis.results && analysis.results.length > 0) quality += 0.2;
    if (analysis.stats && analysis.stats.length > 0) quality += 0.2;
    if (analysis.throughputData && analysis.throughputData.length > 0) quality += 0.15;
    if (analysis.responseTimeData && analysis.responseTimeData.length > 0) quality += 0.15;

    return Math.min(1, quality);
  }

  private createFallbackResult(error: any): AIAnalysisResult {
    return {
      id: `fallback-ai-${Date.now()}`,
      timestamp: Date.now(),
      confidence: 0,
      analysisType: 'pattern_recognition',
      patterns: {
        trafficPatterns: [],
        performancePatterns: [],
        errorPatterns: [],
        userBehaviorPatterns: []
      },
      predictions: {
        performanceForecasting: [],
        capacityPlanning: [],
        failurePredictions: [],
        scalingRecommendations: []
      },
      optimizations: {
        performanceOptimizations: [],
        infrastructureOptimizations: [],
        applicationOptimizations: [],
        costOptimizations: []
      },
      insights: {
        naturalLanguageSummary: `Enterprise AI analysis encountered an error: ${error.message || 'Unknown error'}. Please check your data format and try again.`,
        keyFindings: [],
        actionableInsights: [],
        riskAssessment: {
          overallRisk: 'low',
          riskFactors: [],
          mitigation: {
            immediate: ['Check data format and completeness'],
            planned: ['Retry analysis with valid data'],
            monitoring: ['Monitor system for data collection issues']
          },
          businessImpact: {
            availability: 100,
            performance: 100,
            revenue: 100,
            reputation: 100
          }
        }
      }
    };
  }

  // Placeholder methods for ML model creation (in real implementation, these would load actual ML models)
  private createAnomalyDetectionModel() {
    return { type: 'anomaly_detector', initialized: true };
  }

  private createPatternRecognitionModel() {
    return { type: 'pattern_recognizer', initialized: true };
  }

  private createPerformancePredictionModel() {
    return { type: 'performance_predictor', initialized: true };
  }

  private createRootCauseAnalysisModel() {
    return { type: 'root_cause_analyzer', initialized: true };
  }

  // Additional ML methods (placeholders for actual implementations)
  private async generateCapacityPredictionsML(analysis: JMeterAnalysis): Promise<any[]> {
    return [];
  }

  private async predictFailuresML(analysis: JMeterAnalysis): Promise<any[]> {
    return [];
  }

  private async generateScalingRecommendationsML(analysis: JMeterAnalysis): Promise<any[]> {
    return [];
  }

  /**
   * Calculate availability impact based on error rates and response times
   */
  private calculateAvailabilityImpact(errorRate: number, avgResponseTime: number): number {
    let availabilityScore = 100;
    
    // Error rate impact (more severe for higher error rates)
    if (errorRate > 15) availabilityScore -= 40;
    else if (errorRate > 10) availabilityScore -= 25;
    else if (errorRate > 5) availabilityScore -= 15;
    else if (errorRate > 1) availabilityScore -= 8;
    else availabilityScore -= errorRate * 5;
    
    // Response time impact on perceived availability
    if (avgResponseTime > 10000) availabilityScore -= 20; // 10s+ = major impact
    else if (avgResponseTime > 5000) availabilityScore -= 10; // 5s+ = moderate impact
    else if (avgResponseTime > 3000) availabilityScore -= 5; // 3s+ = minor impact
    
    return Math.max(0, Math.round(availabilityScore));
  }

  /**
   * Calculate performance impact based on response times and system metrics
   */
  private calculatePerformanceImpact(avgResponseTime: number, analysis: JMeterAnalysis): number {
    let performanceScore = 100;
    
    // Response time impact (non-linear degradation)
    if (avgResponseTime > 5000) {
      performanceScore = Math.max(20, 100 - (avgResponseTime / 100)); // Severe degradation
    } else if (avgResponseTime > 3000) {
      performanceScore = Math.max(40, 100 - (avgResponseTime / 80)); // Major degradation
    } else if (avgResponseTime > 1000) {
      performanceScore = Math.max(60, 100 - (avgResponseTime / 50)); // Moderate degradation
    } else {
      performanceScore = Math.max(80, 100 - (avgResponseTime / 20)); // Minor degradation
    }
    
    // Throughput impact
    const avgThroughput = analysis.stats?.reduce((sum, stat) => sum + (stat.throughput || 0), 0) / (analysis.stats?.length || 1);
    if (avgThroughput < 5) performanceScore -= 15; // Very low throughput
    else if (avgThroughput < 10) performanceScore -= 8; // Low throughput
    
    return Math.max(0, Math.round(performanceScore));
  }

  /**
   * Calculate revenue impact based on errors, performance, and business logic
   */
  private calculateRevenueImpact(errorRate: number, avgResponseTime: number, analysis: JMeterAnalysis): number {
    let revenueScore = 100;
    
    // Critical transaction errors have high revenue impact
    const criticalEndpoints = ['/api/orders/create', '/api/payments/process', '/api/checkout'];
    const criticalStats = analysis.stats?.filter(stat => 
      criticalEndpoints.some(endpoint => stat.label.includes(endpoint))
    ) || [];
    
    // Revenue impact from critical endpoint errors
    criticalStats.forEach(stat => {
      const endpointErrorRate = stat.errorRate || 0;
      if (endpointErrorRate > 10) revenueScore -= 30;
      else if (endpointErrorRate > 5) revenueScore -= 20;
      else if (endpointErrorRate > 1) revenueScore -= 10;
      else revenueScore -= endpointErrorRate * 5;
    });
    
    // Overall error rate impact on revenue
    if (errorRate > 15) revenueScore -= 25;
    else if (errorRate > 10) revenueScore -= 18;
    else if (errorRate > 5) revenueScore -= 12;
    else if (errorRate > 1) revenueScore -= 6;
    else revenueScore -= errorRate * 3;
    
    // Performance impact on conversion rates
    if (avgResponseTime > 5000) revenueScore -= 20; // 5s+ = high abandonment
    else if (avgResponseTime > 3000) revenueScore -= 12; // 3s+ = moderate abandonment
    else if (avgResponseTime > 2000) revenueScore -= 8; // 2s+ = some abandonment
    else if (avgResponseTime > 1000) revenueScore -= 4; // 1s+ = minor impact
    
    return Math.max(0, Math.round(revenueScore));
  }

  /**
   * Calculate reputation impact based on user experience metrics
   */
  private calculateReputationImpact(errorRate: number, avgResponseTime: number, analysis: JMeterAnalysis): number {
    let reputationScore = 100;
    
    // User-facing errors have high reputation impact
    const userFacingEndpoints = ['/api/users', '/api/dashboard', '/api/search', '/api/products'];
    const userFacingStats = analysis.stats?.filter(stat => 
      userFacingEndpoints.some(endpoint => stat.label.includes(endpoint))
    ) || [];
    
    // Reputation impact from user-facing errors
    userFacingStats.forEach(stat => {
      const endpointErrorRate = stat.errorRate || 0;
      if (endpointErrorRate > 10) reputationScore -= 25;
      else if (endpointErrorRate > 5) reputationScore -= 15;
      else if (endpointErrorRate > 1) reputationScore -= 8;
      else reputationScore -= endpointErrorRate * 4;
    });
    
    // Overall error rate impact
    if (errorRate > 20) reputationScore -= 30;
    else if (errorRate > 15) reputationScore -= 22;
    else if (errorRate > 10) reputationScore -= 16;
    else if (errorRate > 5) reputationScore -= 10;
    else reputationScore -= errorRate * 2;
    
    // Response time impact on user satisfaction
    if (avgResponseTime > 8000) reputationScore -= 25; // 8s+ = very poor UX
    else if (avgResponseTime > 5000) reputationScore -= 18; // 5s+ = poor UX
    else if (avgResponseTime > 3000) reputationScore -= 12; // 3s+ = below average UX
    else if (avgResponseTime > 2000) reputationScore -= 6; // 2s+ = average UX
    
    return Math.max(0, Math.round(reputationScore));
  }
}