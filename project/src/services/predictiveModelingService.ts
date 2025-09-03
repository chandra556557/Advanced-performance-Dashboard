import { JMeterAnalysis, JMeterResult, ThroughputData, DetailedTimeSeriesData } from '../types';

export interface PerformanceKnee {
  threadCount: number;
  throughput: number;
  responseTime: number;
  kneeType: 'soft' | 'hard';
  severity: 'low' | 'medium' | 'high';
  description: string;
}

export interface CapacityPrediction {
  targetLoad: number;
  predictedThroughput: number;
  predictedResponseTime: number;
  confidence: number;
  recommendedThreads: number;
  infrastructureNeeds: InfrastructureRecommendation;
}

export interface InfrastructureRecommendation {
  cpuCores: number;
  memoryGB: number;
  instanceType: string;
  estimatedMonthlyCost: number;
  scalingStrategy: 'vertical' | 'horizontal';
  databaseRecommendation: DatabaseRecommendation;
}

export interface DatabaseRecommendation {
  type: 'postgres' | 'mysql' | 'mongodb' | 'redis';
  instanceSize: string;
  connectionPool: number;
  estimatedMonthlyCost: number;
  performanceOptimizations: string[];
}

export interface PredictiveModel {
  coefficients: number[];
  rSquared: number;
  modelType: 'linear' | 'polynomial' | 'exponential';
  validityRange: { min: number; max: number };
}

export interface ThroughputConcurrencyAnalysis {
  dataPoints: Array<{
    concurrency: number;
    throughput: number;
    responseTime: number;
    errorRate: number;
  }>;
  performanceKnees: PerformanceKnee[];
  optimalThreadCount: number;
  maxSustainableThroughput: number;
  model: PredictiveModel;
  recommendations: string[];
}

export interface LoadScenario {
  name: string;
  expectedUsers: number;
  peakMultiplier: number;
  duration: string;
  prediction: CapacityPrediction;
}

export class PredictiveModelingService {
  private cloudPricing = {
    aws: {
      't3.micro': { cpu: 2, memory: 1, cost: 8.5 },
      't3.small': { cpu: 2, memory: 2, cost: 16.8 },
      't3.medium': { cpu: 2, memory: 4, cost: 33.6 },
      't3.large': { cpu: 2, memory: 8, cost: 67.2 },
      't3.xlarge': { cpu: 4, memory: 16, cost: 134.4 },
      't3.2xlarge': { cpu: 8, memory: 32, cost: 268.8 },
      'c5.large': { cpu: 2, memory: 4, cost: 85.5 },
      'c5.xlarge': { cpu: 4, memory: 8, cost: 171 },
      'c5.2xlarge': { cpu: 8, memory: 16, cost: 342 },
      'c5.4xlarge': { cpu: 16, memory: 32, cost: 684 },
      'm5.large': { cpu: 2, memory: 8, cost: 96 },
      'm5.xlarge': { cpu: 4, memory: 16, cost: 192 },
      'm5.2xlarge': { cpu: 8, memory: 32, cost: 384 },
    },
    database: {
      'db.t3.micro': { cpu: 2, memory: 1, cost: 15.3 },
      'db.t3.small': { cpu: 2, memory: 2, cost: 30.6 },
      'db.t3.medium': { cpu: 2, memory: 4, cost: 61.2 },
      'db.t3.large': { cpu: 2, memory: 8, cost: 122.4 },
      'db.m5.large': { cpu: 2, memory: 8, cost: 144 },
      'db.m5.xlarge': { cpu: 4, memory: 16, cost: 288 },
      'db.m5.2xlarge': { cpu: 8, memory: 32, cost: 576 },
    }
  };

  /**
   * Analyze throughput vs concurrency curve and detect performance knees
   */
  analyzeThroughputConcurrency(analysis: JMeterAnalysis): ThroughputConcurrencyAnalysis {
    const dataPoints = this.extractConcurrencyDataPoints(analysis);
    const sortedPoints = dataPoints.sort((a, b) => a.concurrency - b.concurrency);
    
    const performanceKnees = this.detectPerformanceKnees(sortedPoints);
    const model = this.buildPredictiveModel(sortedPoints);
    const optimalThreadCount = this.findOptimalThreadCount(sortedPoints, performanceKnees);
    const maxSustainableThroughput = this.calculateMaxSustainableThroughput(sortedPoints);
    
    const recommendations = this.generateThroughputRecommendations(
      sortedPoints, 
      performanceKnees, 
      optimalThreadCount
    );

    return {
      dataPoints: sortedPoints,
      performanceKnees,
      optimalThreadCount,
      maxSustainableThroughput,
      model,
      recommendations
    };
  }

  /**
   * Predict capacity requirements for different load scenarios
   */
  predictCapacityRequirements(
    analysis: JMeterAnalysis, 
    scenarios: Array<{ name: string; expectedUsers: number; peakMultiplier: number; duration: string }>
  ): LoadScenario[] {
    const throughputAnalysis = this.analyzeThroughputConcurrency(analysis);
    
    return scenarios.map(scenario => {
      const targetLoad = scenario.expectedUsers * scenario.peakMultiplier;
      const prediction = this.predictPerformanceAtLoad(throughputAnalysis, targetLoad);
      
      return {
        ...scenario,
        prediction
      };
    });
  }

  /**
   * Extract concurrency vs performance data points from analysis
   */
  private extractConcurrencyDataPoints(analysis: JMeterAnalysis) {
    const timeWindows = this.createTimeWindows(analysis.timeSeriesData, 30); // 30-second windows
    
    return timeWindows.map(window => {
      const windowResults = analysis.results.filter(result => 
        result.timeStamp >= window.startTime && result.timeStamp <= window.endTime
      );

      const avgConcurrency = window.data.reduce((sum, d) => sum + d.activeThreads, 0) / window.data.length;
      const throughput = windowResults.length / (window.duration / 1000); // requests per second
      const avgResponseTime = windowResults.reduce((sum, r) => sum + r.elapsed, 0) / windowResults.length;
      const errorRate = (windowResults.filter(r => !r.success).length / windowResults.length) * 100;

      return {
        concurrency: Math.round(avgConcurrency),
        throughput: throughput || 0,
        responseTime: avgResponseTime || 0,
        errorRate: errorRate || 0
      };
    }).filter(point => point.concurrency > 0 && point.throughput > 0);
  }

  /**
   * Create time windows for analysis
   */
  private createTimeWindows(timeSeriesData: DetailedTimeSeriesData[], windowSizeSeconds: number) {
    if (timeSeriesData.length === 0) return [];

    const windows = [];
    const windowSizeMs = windowSizeSeconds * 1000;
    const startTime = timeSeriesData[0].timestamp;
    const endTime = timeSeriesData[timeSeriesData.length - 1].timestamp;

    for (let time = startTime; time < endTime; time += windowSizeMs) {
      const windowEnd = Math.min(time + windowSizeMs, endTime);
      const windowData = timeSeriesData.filter(d => 
        d.timestamp >= time && d.timestamp < windowEnd
      );

      if (windowData.length > 0) {
        windows.push({
          startTime: time,
          endTime: windowEnd,
          duration: windowEnd - time,
          data: windowData
        });
      }
    }

    return windows;
  }

  /**
   * Detect performance knees where latency begins to accelerate rapidly
   */
  private detectPerformanceKnees(dataPoints: Array<{
    concurrency: number;
    throughput: number;
    responseTime: number;
    errorRate: number;
  }>): PerformanceKnee[] {
    if (dataPoints.length < 5) return [];

    const knees: PerformanceKnee[] = [];
    
    // Calculate rate of change for throughput and response time
    for (let i = 2; i < dataPoints.length - 2; i++) {
      const current = dataPoints[i];
      const prev = dataPoints[i - 1];
      const next = dataPoints[i + 1];
      
      // Calculate throughput efficiency (throughput per thread)
      const currentEfficiency = current.throughput / current.concurrency;
      const prevEfficiency = prev.throughput / prev.concurrency;
      
      // Calculate response time acceleration
      const responseTimeAcceleration = (next.responseTime - current.responseTime) / 
                                     (current.responseTime - prev.responseTime);
      
      // Detect throughput plateau (knee point)
      const throughputGrowthRate = (current.throughput - prev.throughput) / prev.throughput;
      const efficiencyDrop = (prevEfficiency - currentEfficiency) / prevEfficiency;
      
      // Soft knee: efficiency starts dropping
      if (efficiencyDrop > 0.1 && throughputGrowthRate < 0.05) {
        knees.push({
          threadCount: current.concurrency,
          throughput: current.throughput,
          responseTime: current.responseTime,
          kneeType: 'soft',
          severity: efficiencyDrop > 0.3 ? 'high' : efficiencyDrop > 0.2 ? 'medium' : 'low',
          description: `Throughput efficiency drops by ${(efficiencyDrop * 100).toFixed(1)}% at ${current.concurrency} threads`
        });
      }
      
      // Hard knee: response time accelerates rapidly
      if (responseTimeAcceleration > 1.5 && current.responseTime > prev.responseTime * 1.2) {
        knees.push({
          threadCount: current.concurrency,
          throughput: current.throughput,
          responseTime: current.responseTime,
          kneeType: 'hard',
          severity: responseTimeAcceleration > 3 ? 'high' : responseTimeAcceleration > 2 ? 'medium' : 'low',
          description: `Response time accelerates rapidly (${responseTimeAcceleration.toFixed(1)}x) at ${current.concurrency} threads`
        });
      }
    }

    // Remove duplicate knees that are too close to each other
    return this.consolidateKnees(knees);
  }

  /**
   * Consolidate nearby knees to avoid noise
   */
  private consolidateKnees(knees: PerformanceKnee[]): PerformanceKnee[] {
    if (knees.length <= 1) return knees;

    const consolidated: PerformanceKnee[] = [];
    const sorted = knees.sort((a, b) => a.threadCount - b.threadCount);
    
    let current = sorted[0];
    
    for (let i = 1; i < sorted.length; i++) {
      const next = sorted[i];
      
      // If knees are within 20% of thread count, keep the more severe one
      if (Math.abs(next.threadCount - current.threadCount) / current.threadCount < 0.2) {
        if (this.getSeverityScore(next.severity) > this.getSeverityScore(current.severity)) {
          current = next;
        }
      } else {
        consolidated.push(current);
        current = next;
      }
    }
    
    consolidated.push(current);
    return consolidated;
  }

  /**
   * Get numeric severity score for comparison
   */
  private getSeverityScore(severity: string): number {
    switch (severity) {
      case 'high': return 3;
      case 'medium': return 2;
      case 'low': return 1;
      default: return 0;
    }
  }

  /**
   * Build predictive model for throughput vs concurrency
   */
  private buildPredictiveModel(dataPoints: Array<{
    concurrency: number;
    throughput: number;
    responseTime: number;
    errorRate: number;
  }>): PredictiveModel {
    if (dataPoints.length < 3) {
      return {
        coefficients: [0, 0],
        rSquared: 0,
        modelType: 'linear',
        validityRange: { min: 0, max: 0 }
      };
    }

    const x = dataPoints.map(p => p.concurrency);
    const y = dataPoints.map(p => p.throughput);
    
    // Try different model types and pick the best fit
    const linearModel = this.fitLinearModel(x, y);
    const polynomialModel = this.fitPolynomialModel(x, y, 2);
    
    // Choose best model based on R-squared
    const bestModel = linearModel.rSquared > polynomialModel.rSquared ? linearModel : polynomialModel;
    
    return {
      ...bestModel,
      validityRange: {
        min: Math.min(...x),
        max: Math.max(...x) * 1.5 // Allow extrapolation up to 50% beyond observed data
      }
    };
  }

  /**
   * Fit linear regression model
   */
  private fitLinearModel(x: number[], y: number[]): Omit<PredictiveModel, 'validityRange'> {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumXX = x.reduce((sum, xi) => sum + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    // Calculate R-squared
    const yMean = sumY / n;
    const totalSumSquares = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
    const residualSumSquares = y.reduce((sum, yi, i) => {
      const predicted = intercept + slope * x[i];
      return sum + Math.pow(yi - predicted, 2);
    }, 0);
    
    const rSquared = 1 - (residualSumSquares / totalSumSquares);
    
    return {
      coefficients: [intercept, slope],
      rSquared: Math.max(0, rSquared),
      modelType: 'linear'
    };
  }

  /**
   * Fit polynomial regression model
   */
  private fitPolynomialModel(x: number[], y: number[], degree: number): Omit<PredictiveModel, 'validityRange'> {
    // Simplified polynomial fitting (quadratic)
    if (degree !== 2) {
      return this.fitLinearModel(x, y);
    }

    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumX3 = x.reduce((sum, xi) => sum + xi * xi * xi, 0);
    const sumX4 = x.reduce((sum, xi) => sum + xi * xi * xi * xi, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2Y = x.reduce((sum, xi, i) => sum + xi * xi * y[i], 0);

    // Solve system of equations using matrix operations (simplified)
    try {
      const a = ((sumX2Y * sumX2 - sumXY * sumX3) * n - (sumY * sumX2 - sumX * sumXY) * sumX2) /
                ((sumX4 * sumX2 - sumX3 * sumX3) * n - (sumX2 * sumX2 - sumX * sumX3) * sumX2);
      
      const b = (sumXY - a * sumX3 - sumY * sumX / n) / (sumX2 - sumX * sumX / n);
      const c = (sumY - a * sumX2 - b * sumX) / n;

      // Calculate R-squared
      const yMean = sumY / n;
      const totalSumSquares = y.reduce((sum, yi) => sum + Math.pow(yi - yMean, 2), 0);
      const residualSumSquares = y.reduce((sum, yi, i) => {
        const predicted = a * x[i] * x[i] + b * x[i] + c;
        return sum + Math.pow(yi - predicted, 2);
      }, 0);
      
      const rSquared = 1 - (residualSumSquares / totalSumSquares);
      
      return {
        coefficients: [c, b, a],
        rSquared: Math.max(0, rSquared),
        modelType: 'polynomial'
      };
    } catch {
      // Fall back to linear if polynomial fitting fails
      return this.fitLinearModel(x, y);
    }
  }

  /**
   * Find optimal thread count based on efficiency and knees
   */
  private findOptimalThreadCount(
    dataPoints: Array<{ concurrency: number; throughput: number; responseTime: number; errorRate: number }>,
    knees: PerformanceKnee[]
  ): number {
    if (dataPoints.length === 0) return 1;

    // If we have soft knees, recommend just before the first significant one
    const significantSoftKnee = knees.find(k => k.kneeType === 'soft' && k.severity !== 'low');
    if (significantSoftKnee) {
      return Math.max(1, significantSoftKnee.threadCount - 1);
    }

    // Otherwise, find the point with maximum throughput efficiency
    let maxEfficiency = 0;
    let optimalThreads = 1;

    dataPoints.forEach(point => {
      const efficiency = point.throughput / point.concurrency;
      if (efficiency > maxEfficiency && point.errorRate < 5) { // Less than 5% error rate
        maxEfficiency = efficiency;
        optimalThreads = point.concurrency;
      }
    });

    return optimalThreads;
  }

  /**
   * Calculate maximum sustainable throughput
   */
  private calculateMaxSustainableThroughput(
    dataPoints: Array<{ concurrency: number; throughput: number; responseTime: number; errorRate: number }>
  ): number {
    // Find maximum throughput with acceptable error rate (< 5%)
    const sustainablePoints = dataPoints.filter(p => p.errorRate < 5);
    
    if (sustainablePoints.length === 0) {
      return dataPoints.length > 0 ? Math.max(...dataPoints.map(p => p.throughput)) : 0;
    }

    return Math.max(...sustainablePoints.map(p => p.throughput));
  }

  /**
   * Predict performance at a specific load
   */
  private predictPerformanceAtLoad(analysis: ThroughputConcurrencyAnalysis, targetLoad: number): CapacityPrediction {
    const { model, dataPoints } = analysis;
    
    // Use model to predict throughput
    let predictedThroughput: number;
    if (model.modelType === 'linear') {
      predictedThroughput = model.coefficients[0] + model.coefficients[1] * targetLoad;
    } else if (model.modelType === 'polynomial') {
      predictedThroughput = model.coefficients[0] + 
                           model.coefficients[1] * targetLoad + 
                           model.coefficients[2] * targetLoad * targetLoad;
    } else {
      predictedThroughput = analysis.maxSustainableThroughput;
    }

    // Ensure prediction is within reasonable bounds
    predictedThroughput = Math.max(0, Math.min(predictedThroughput, analysis.maxSustainableThroughput * 1.2));

    // Estimate response time based on historical correlation
    const predictedResponseTime = this.estimateResponseTime(dataPoints, targetLoad, predictedThroughput);
    
    // Calculate confidence based on model fit and extrapolation distance
    const confidence = this.calculatePredictionConfidence(model, targetLoad, dataPoints);
    
    // Recommend thread count
    const recommendedThreads = Math.max(targetLoad, analysis.optimalThreadCount);
    
    // Generate infrastructure recommendations
    const infrastructureNeeds = this.recommendInfrastructure(
      targetLoad, 
      predictedThroughput, 
      predictedResponseTime
    );

    return {
      targetLoad,
      predictedThroughput,
      predictedResponseTime,
      confidence,
      recommendedThreads,
      infrastructureNeeds
    };
  }

  /**
   * Estimate response time based on load and throughput
   */
  private estimateResponseTime(
    dataPoints: Array<{ concurrency: number; throughput: number; responseTime: number; errorRate: number }>,
    targetLoad: number,
    predictedThroughput: number
  ): number {
    if (dataPoints.length === 0) return 1000; // Default 1 second

    // Find closest data points to target load
    const sortedByLoad = dataPoints.sort((a, b) => Math.abs(a.concurrency - targetLoad) - Math.abs(b.concurrency - targetLoad));
    const nearestPoints = sortedByLoad.slice(0, 3);

    // Calculate average response time from nearest points
    const avgResponseTime = nearestPoints.reduce((sum, p) => sum + p.responseTime, 0) / nearestPoints.length;
    
    // Adjust based on throughput ratio (higher throughput usually means higher response time under load)
    const avgThroughput = nearestPoints.reduce((sum, p) => sum + p.throughput, 0) / nearestPoints.length;
    const throughputRatio = predictedThroughput / avgThroughput;
    
    // Apply scaling factor (response time tends to increase non-linearly with throughput)
    return avgResponseTime * Math.pow(throughputRatio, 0.7);
  }

  /**
   * Calculate prediction confidence
   */
  private calculatePredictionConfidence(
    model: PredictiveModel, 
    targetLoad: number, 
    dataPoints: Array<{ concurrency: number; throughput: number; responseTime: number; errorRate: number }>
  ): number {
    if (dataPoints.length === 0) return 0.1;

    // Base confidence on model R-squared
    let confidence = model.rSquared;
    
    // Reduce confidence for extrapolation beyond observed data
    const maxObservedLoad = Math.max(...dataPoints.map(p => p.concurrency));
    if (targetLoad > maxObservedLoad) {
      const extrapolationRatio = targetLoad / maxObservedLoad;
      confidence *= Math.exp(-0.5 * (extrapolationRatio - 1)); // Exponential decay for extrapolation
    }
    
    // Reduce confidence if we have limited data points
    if (dataPoints.length < 5) {
      confidence *= 0.7;
    } else if (dataPoints.length < 10) {
      confidence *= 0.85;
    }
    
    return Math.max(0.1, Math.min(0.95, confidence));
  }

  /**
   * Recommend infrastructure based on predicted load
   */
  private recommendInfrastructure(
    targetLoad: number, 
    predictedThroughput: number, 
    predictedResponseTime: number
  ): InfrastructureRecommendation {
    // Estimate CPU requirements (rough heuristic)
    const estimatedCPULoad = (targetLoad * predictedResponseTime) / 1000; // CPU-seconds per second
    const cpuCores = Math.max(2, Math.ceil(estimatedCPULoad * 1.5)); // 50% buffer
    
    // Estimate memory requirements
    const memoryGB = Math.max(4, Math.ceil(targetLoad * 0.1)); // 100MB per concurrent user
    
    // Find best matching instance type
    const instanceType = this.findBestInstanceType(cpuCores, memoryGB);
    const instanceCost = this.cloudPricing.aws[instanceType as keyof typeof this.cloudPricing.aws]?.cost || 100;
    
    // Database recommendations
    const databaseRecommendation = this.recommendDatabase(targetLoad, predictedThroughput);
    
    return {
      cpuCores,
      memoryGB,
      instanceType,
      estimatedMonthlyCost: instanceCost,
      scalingStrategy: cpuCores > 8 ? 'horizontal' : 'vertical',
      databaseRecommendation
    };
  }

  /**
   * Find best matching AWS instance type
   */
  private findBestInstanceType(requiredCPU: number, requiredMemoryGB: number): string {
    const instances = Object.entries(this.cloudPricing.aws);
    
    // Find instances that meet requirements
    const suitable = instances.filter(([_, spec]) => 
      spec.cpu >= requiredCPU && spec.memory >= requiredMemoryGB
    );
    
    if (suitable.length === 0) {
      // If no single instance is sufficient, recommend the largest
      return 'c5.4xlarge';
    }
    
    // Find most cost-effective option
    const bestMatch = suitable.reduce((best, current) => {
      const [currentName, currentSpec] = current;
      const [bestName, bestSpec] = best;
      
      // Calculate efficiency score (performance per dollar)
      const currentEfficiency = (currentSpec.cpu + currentSpec.memory) / currentSpec.cost;
      const bestEfficiency = (bestSpec.cpu + bestSpec.memory) / bestSpec.cost;
      
      return currentEfficiency > bestEfficiency ? current : best;
    });
    
    return bestMatch[0];
  }

  /**
   * Recommend database configuration
   */
  private recommendDatabase(targetLoad: number, predictedThroughput: number): DatabaseRecommendation {
    const connectionPool = Math.min(100, Math.max(10, Math.ceil(targetLoad * 0.8)));
    
    // Estimate database load
    const dbLoad = predictedThroughput * 2; // Assume 2 DB operations per request
    
    let instanceSize = 'db.t3.small';
    let estimatedCost = 30.6;
    
    if (dbLoad > 1000) {
      instanceSize = 'db.m5.2xlarge';
      estimatedCost = 576;
    } else if (dbLoad > 500) {
      instanceSize = 'db.m5.xlarge';
      estimatedCost = 288;
    } else if (dbLoad > 200) {
      instanceSize = 'db.m5.large';
      estimatedCost = 144;
    } else if (dbLoad > 50) {
      instanceSize = 'db.t3.large';
      estimatedCost = 122.4;
    }

    const performanceOptimizations = [
      'Enable connection pooling',
      'Configure read replicas for high read workloads',
      'Implement query result caching',
      'Optimize database indexes',
      'Use prepared statements'
    ];

    if (dbLoad > 500) {
      performanceOptimizations.push('Consider database sharding');
      performanceOptimizations.push('Implement database clustering');
    }

    return {
      type: 'postgres',
      instanceSize,
      connectionPool,
      estimatedMonthlyCost: estimatedCost,
      performanceOptimizations
    };
  }

  /**
   * Generate throughput analysis recommendations
   */
  private generateThroughputRecommendations(
    dataPoints: Array<{ concurrency: number; throughput: number; responseTime: number; errorRate: number }>,
    knees: PerformanceKnee[],
    optimalThreadCount: number
  ): string[] {
    const recommendations: string[] = [];

    // Thread count recommendations
    recommendations.push(`Optimal thread count: ${optimalThreadCount} for maximum efficiency`);

    // Performance knee warnings
    knees.forEach(knee => {
      if (knee.severity === 'high') {
        recommendations.push(`⚠️ Critical performance degradation at ${knee.threadCount} threads - avoid exceeding this limit`);
      } else if (knee.severity === 'medium') {
        recommendations.push(`⚠️ Performance knee detected at ${knee.threadCount} threads - monitor closely beyond this point`);
      }
    });

    // General recommendations
    if (dataPoints.length > 0) {
      const maxErrorRate = Math.max(...dataPoints.map(p => p.errorRate));
      if (maxErrorRate > 10) {
        recommendations.push('High error rates detected - investigate application bottlenecks and error handling');
      }

      const responseTimeRange = Math.max(...dataPoints.map(p => p.responseTime)) - 
                               Math.min(...dataPoints.map(p => p.responseTime));
      if (responseTimeRange > 5000) {
        recommendations.push('Large response time variance indicates potential performance instability');
      }
    }

    // Scaling recommendations
    if (knees.length > 0) {
      recommendations.push('Consider horizontal scaling (load balancing) rather than increasing thread count beyond performance knees');
    } else {
      recommendations.push('System shows linear scaling - may benefit from increased concurrency with proper monitoring');
    }

    return recommendations;
  }
} 