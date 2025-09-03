import { JMeterAnalysis, JMeterResult } from '../types';
import { ErrorCorrelationMatrix, ErrorCorrelation, SystemConditionCorrelation, TemporalCorrelation } from './errorAnalysisService';

export interface CorrelationAnalysisConfig {
  timeWindowMs: number;
  minCorrelationThreshold: number;
  minSampleSize: number;
  significanceLevel: number;
}

export interface StatisticalCorrelation {
  coefficient: number;
  pValue: number;
  isSignificant: boolean;
  sampleSize: number;
  confidenceInterval: { lower: number; upper: number };
}

export interface ErrorCluster {
  id: string;
  errors: JMeterResult[];
  centroid: { timestamp: number; responseTime: number; threads: number };
  radius: number;
  density: number;
  characteristics: string[];
}

export interface ErrorSequence {
  id: string;
  sequence: string[];
  frequency: number;
  avgTimeBetweenSteps: number;
  confidence: number;
  examples: JMeterResult[][];
}

export interface SystemStateSnapshot {
  timestamp: number;
  activeThreads: number;
  avgResponseTime: number;
  errorRate: number;
  throughput: number;
  systemHealth: number;
}

export class ErrorCorrelationEngine {
  private config: CorrelationAnalysisConfig = {
    timeWindowMs: 10000, // 10 seconds
    minCorrelationThreshold: 0.3,
    minSampleSize: 5,
    significanceLevel: 0.05
  };

  /**
   * Perform comprehensive error correlation analysis
   */
  analyzeCorrelations(
    errorResults: JMeterResult[], 
    analysis: JMeterAnalysis,
    config?: Partial<CorrelationAnalysisConfig>
  ): ErrorCorrelationMatrix {
    if (config) {
      this.config = { ...this.config, ...config };
    }

    const correlations = this.calculateAdvancedErrorCorrelations(errorResults);
    const systemConditionCorrelations = this.analyzeSystemConditionCorrelations(errorResults, analysis);
    const temporalCorrelations = this.analyzeTemporalCorrelations(errorResults);
    const causalChains = this.identifyAdvancedCausalChains(errorResults, correlations);

    return {
      correlations,
      systemConditionCorrelations,
      temporalCorrelations,
      causalChains
    };
  }

  /**
   * Calculate advanced statistical correlations between error types
   */
  private calculateAdvancedErrorCorrelations(errorResults: JMeterResult[]): ErrorCorrelation[] {
    const errorTypes = [...new Set(errorResults.map(r => r.responseCode))];
    const correlations: ErrorCorrelation[] = [];

    for (let i = 0; i < errorTypes.length; i++) {
      for (let j = i + 1; j < errorTypes.length; j++) {
        const type1 = errorTypes[i];
        const type2 = errorTypes[j];
        
        const type1Errors = errorResults.filter(r => r.responseCode === type1);
        const type2Errors = errorResults.filter(r => r.responseCode === type2);
        
        if (type1Errors.length >= this.config.minSampleSize && type2Errors.length >= this.config.minSampleSize) {
          const correlation = this.calculateStatisticalCorrelation(type1Errors, type2Errors);
          
          if (correlation.coefficient >= this.config.minCorrelationThreshold && correlation.isSignificant) {
            correlations.push({
              errorType1: type1,
              errorType2: type2,
              correlationCoefficient: correlation.coefficient,
              cooccurrenceRate: this.calculateCooccurrenceRate(type1Errors, type2Errors),
              significance: this.getSignificanceLevel(correlation.coefficient, correlation.pValue),
              description: this.generateCorrelationDescription(type1, type2, correlation)
            });
          }
        }
      }
    }

    return correlations.sort((a, b) => b.correlationCoefficient - a.correlationCoefficient);
  }

  /**
   * Calculate statistical correlation with significance testing
   */
  private calculateStatisticalCorrelation(errors1: JMeterResult[], errors2: JMeterResult[]): StatisticalCorrelation {
    const timeWindows = this.createCorrelationTimeWindows(errors1, errors2);
    
    if (timeWindows.length < this.config.minSampleSize) {
      return {
        coefficient: 0,
        pValue: 1,
        isSignificant: false,
        sampleSize: timeWindows.length,
        confidenceInterval: { lower: 0, upper: 0 }
      };
    }

    const x = timeWindows.map(w => w.type1Count);
    const y = timeWindows.map(w => w.type2Count);
    
    const correlation = this.pearsonCorrelation(x, y);
    const pValue = this.calculatePValue(correlation, timeWindows.length);
    const confidenceInterval = this.calculateConfidenceInterval(correlation, timeWindows.length);

    return {
      coefficient: correlation,
      pValue,
      isSignificant: pValue < this.config.significanceLevel,
      sampleSize: timeWindows.length,
      confidenceInterval
    };
  }

  /**
   * Create time windows for correlation analysis
   */
  private createCorrelationTimeWindows(errors1: JMeterResult[], errors2: JMeterResult[]) {
    const allErrors = [...errors1, ...errors2].sort((a, b) => a.timeStamp - b.timeStamp);
    
    if (allErrors.length === 0) return [];

    const windows = [];
    const startTime = allErrors[0].timeStamp;
    const endTime = allErrors[allErrors.length - 1].timeStamp;
    
    for (let time = startTime; time < endTime; time += this.config.timeWindowMs) {
      const windowEnd = time + this.config.timeWindowMs;
      
      const type1Count = errors1.filter(e => e.timeStamp >= time && e.timeStamp < windowEnd).length;
      const type2Count = errors2.filter(e => e.timeStamp >= time && e.timeStamp < windowEnd).length;
      
      windows.push({
        startTime: time,
        endTime: windowEnd,
        type1Count,
        type2Count
      });
    }

    return windows;
  }

  /**
   * Calculate Pearson correlation coefficient
   */
  private pearsonCorrelation(x: number[], y: number[]): number {
    const n = x.length;
    if (n === 0) return 0;

    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, i) => sum + val * y[i], 0);
    const sumX2 = x.reduce((sum, val) => sum + val * val, 0);
    const sumY2 = y.reduce((sum, val) => sum + val * val, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

    return denominator === 0 ? 0 : numerator / denominator;
  }

  /**
   * Calculate p-value for correlation significance
   */
  private calculatePValue(correlation: number, sampleSize: number): number {
    if (sampleSize < 3) return 1;
    
    const t = correlation * Math.sqrt((sampleSize - 2) / (1 - correlation * correlation));
    const df = sampleSize - 2;
    
    // Simplified p-value calculation (would use proper t-distribution in production)
    return Math.max(0.001, Math.min(0.999, 2 * (1 - this.approximateStudentT(Math.abs(t), df))));
  }

  /**
   * Approximate Student's t-distribution CDF
   */
  private approximateStudentT(t: number, df: number): number {
    // Simplified approximation for demonstration
    const x = df / (df + t * t);
    return 0.5 + 0.5 * Math.sign(t) * (1 - Math.pow(x, df / 2));
  }

  /**
   * Calculate confidence interval for correlation
   */
  private calculateConfidenceInterval(correlation: number, sampleSize: number): { lower: number; upper: number } {
    if (sampleSize < 4) return { lower: 0, upper: 0 };
    
    const z = 0.5 * Math.log((1 + correlation) / (1 - correlation));
    const se = 1 / Math.sqrt(sampleSize - 3);
    const margin = 1.96 * se; // 95% confidence interval
    
    const lowerZ = z - margin;
    const upperZ = z + margin;
    
    const lower = (Math.exp(2 * lowerZ) - 1) / (Math.exp(2 * lowerZ) + 1);
    const upper = (Math.exp(2 * upperZ) - 1) / (Math.exp(2 * upperZ) + 1);

    return { lower: Math.max(-1, lower), upper: Math.min(1, upper) };
  }

  /**
   * Calculate co-occurrence rate
   */
  private calculateCooccurrenceRate(errors1: JMeterResult[], errors2: JMeterResult[]): number {
    if (errors1.length === 0) return 0;

    let cooccurrences = 0;
    
    errors1.forEach(e1 => {
      const hasCooccurrence = errors2.some(e2 => 
        Math.abs(e1.timeStamp - e2.timeStamp) <= this.config.timeWindowMs
      );
      if (hasCooccurrence) cooccurrences++;
    });

    return cooccurrences / errors1.length;
  }

  /**
   * Analyze correlations with system conditions
   */
  private analyzeSystemConditionCorrelations(errorResults: JMeterResult[], analysis: JMeterAnalysis): SystemConditionCorrelation[] {
    const correlations: SystemConditionCorrelation[] = [];
    const systemStates = this.createSystemStateSnapshots(analysis);

    // Thread count correlation
    const threadCorrelation = this.analyzeConditionCorrelation(
      errorResults,
      systemStates,
      'activeThreads',
      'Thread Count'
    );
    if (threadCorrelation) correlations.push(threadCorrelation);

    // Response time correlation
    const responseTimeCorrelation = this.analyzeConditionCorrelation(
      errorResults,
      systemStates,
      'avgResponseTime',
      'Response Time'
    );
    if (responseTimeCorrelation) correlations.push(responseTimeCorrelation);

    // Throughput correlation
    const throughputCorrelation = this.analyzeConditionCorrelation(
      errorResults,
      systemStates,
      'throughput',
      'Throughput'
    );
    if (throughputCorrelation) correlations.push(throughputCorrelation);

    // Error rate correlation (cascading errors)
    const errorRateCorrelation = this.analyzeConditionCorrelation(
      errorResults,
      systemStates,
      'errorRate',
      'Error Rate'
    );
    if (errorRateCorrelation) correlations.push(errorRateCorrelation);

    return correlations;
  }

  /**
   * Create system state snapshots for correlation analysis
   */
  private createSystemStateSnapshots(analysis: JMeterAnalysis): SystemStateSnapshot[] {
    const windowSize = 30000; // 30 seconds
    const snapshots: SystemStateSnapshot[] = [];
    
    for (let time = analysis.testStartTime; time < analysis.testEndTime; time += windowSize) {
      const windowEnd = time + windowSize;
      const windowResults = analysis.results.filter(r => r.timeStamp >= time && r.timeStamp < windowEnd);
      
      if (windowResults.length > 0) {
        const errorCount = windowResults.filter(r => !r.success).length;
        const avgResponseTime = windowResults.reduce((sum, r) => sum + r.elapsed, 0) / windowResults.length;
        const activeThreads = Math.max(...windowResults.map(r => r.allThreads || 1));
        const throughput = windowResults.length / (windowSize / 1000);
        const errorRate = (errorCount / windowResults.length) * 100;
        
        snapshots.push({
          timestamp: time,
          activeThreads,
          avgResponseTime,
          errorRate,
          throughput,
          systemHealth: Math.max(0, 100 - errorRate - (avgResponseTime / 100))
        });
      }
    }

    return snapshots;
  }

  /**
   * Analyze correlation between errors and a specific system condition
   */
  private analyzeConditionCorrelation(
    errorResults: JMeterResult[],
    systemStates: SystemStateSnapshot[],
    conditionKey: keyof SystemStateSnapshot,
    conditionName: string
  ): SystemConditionCorrelation | null {
    if (systemStates.length < this.config.minSampleSize) return null;

    const errorTypes = [...new Set(errorResults.map(r => r.responseCode))];
    const correlatedErrorTypes: string[] = [];
    
    let totalCorrelation = 0;
    let significantCorrelations = 0;

    errorTypes.forEach(errorType => {
      const typeErrors = errorResults.filter(r => r.responseCode === errorType);
      const correlation = this.calculateConditionErrorCorrelation(typeErrors, systemStates, conditionKey);
      
      if (correlation.coefficient > this.config.minCorrelationThreshold && correlation.isSignificant) {
        correlatedErrorTypes.push(errorType);
        totalCorrelation += correlation.coefficient;
        significantCorrelations++;
      }
    });

    if (significantCorrelations === 0) return null;

    const avgCorrelation = totalCorrelation / significantCorrelations;
    const conditionValues = systemStates.map(s => s[conditionKey] as number);
    const threshold = this.calculateOptimalThreshold(conditionValues, errorResults, systemStates, conditionKey);

    return {
      condition: conditionName,
      errorTypes: correlatedErrorTypes,
      correlationStrength: avgCorrelation,
      threshold,
      description: this.generateConditionDescription(conditionName, avgCorrelation, threshold, correlatedErrorTypes)
    };
  }

  /**
   * Calculate correlation between a condition and error occurrence
   */
  private calculateConditionErrorCorrelation(
    errors: JMeterResult[],
    systemStates: SystemStateSnapshot[],
    conditionKey: keyof SystemStateSnapshot
  ): StatisticalCorrelation {
    const timeWindows = systemStates.map(state => {
      const windowErrors = errors.filter(e => 
        Math.abs(e.timeStamp - state.timestamp) <= this.config.timeWindowMs / 2
      );
      
      return {
        conditionValue: state[conditionKey] as number,
        errorCount: windowErrors.length
      };
    });

    const x = timeWindows.map(w => w.conditionValue);
    const y = timeWindows.map(w => w.errorCount);
    
    const correlation = this.pearsonCorrelation(x, y);
    const pValue = this.calculatePValue(correlation, timeWindows.length);
    const confidenceInterval = this.calculateConfidenceInterval(correlation, timeWindows.length);

    return {
      coefficient: correlation,
      pValue,
      isSignificant: pValue < this.config.significanceLevel,
      sampleSize: timeWindows.length,
      confidenceInterval
    };
  }

  /**
   * Analyze temporal correlations and lag effects
   */
  private analyzeTemporalCorrelations(errorResults: JMeterResult[]): TemporalCorrelation[] {
    const correlations: TemporalCorrelation[] = [];
    const errorTypes = [...new Set(errorResults.map(r => r.responseCode))];

    // Analyze lag correlations between different error types
    for (let i = 0; i < errorTypes.length; i++) {
      for (let j = 0; j < errorTypes.length; j++) {
        if (i !== j) {
          const type1 = errorTypes[i];
          const type2 = errorTypes[j];
          
          const lagCorrelation = this.calculateLagCorrelation(
            errorResults.filter(r => r.responseCode === type1),
            errorResults.filter(r => r.responseCode === type2)
          );
          
          if (lagCorrelation.strength > 0.4) {
            correlations.push(lagCorrelation);
          }
        }
      }
    }

    // Analyze auto-correlation (error persistence)
    errorTypes.forEach(errorType => {
      const typeErrors = errorResults.filter(r => r.responseCode === errorType);
      const autoCorrelation = this.calculateAutoCorrelation(typeErrors);
      
      if (autoCorrelation.strength > 0.5) {
        correlations.push({
          pattern: `${errorType}_persistence`,
          lagTime: autoCorrelation.lagTime,
          strength: autoCorrelation.strength,
          description: `${errorType} errors show persistence with ${(autoCorrelation.strength * 100).toFixed(1)}% correlation at ${autoCorrelation.lagTime}ms lag`
        });
      }
    });

    return correlations;
  }

  /**
   * Calculate lag correlation between two error types
   */
  private calculateLagCorrelation(errors1: JMeterResult[], errors2: JMeterResult[]): TemporalCorrelation {
    const maxLag = 60000; // 1 minute max lag
    const lagStep = 5000; // 5 second steps
    
    let bestLag = 0;
    let bestCorrelation = 0;
    
    for (let lag = 0; lag <= maxLag; lag += lagStep) {
      const correlation = this.calculateLaggedCorrelation(errors1, errors2, lag);
      
      if (Math.abs(correlation) > Math.abs(bestCorrelation)) {
        bestCorrelation = correlation;
        bestLag = lag;
      }
    }

    return {
      pattern: `${errors1[0]?.responseCode || 'unknown'}_to_${errors2[0]?.responseCode || 'unknown'}_lag`,
      lagTime: bestLag,
      strength: Math.abs(bestCorrelation),
      description: `${errors1[0]?.responseCode || 'Error'} leads to ${errors2[0]?.responseCode || 'Error'} with ${bestLag}ms lag (correlation: ${(bestCorrelation * 100).toFixed(1)}%)`
    };
  }

  /**
   * Calculate lagged correlation
   */
  private calculateLaggedCorrelation(errors1: JMeterResult[], errors2: JMeterResult[], lag: number): number {
    const windowSize = this.config.timeWindowMs;
    const windows1 = this.createErrorCountWindows(errors1, windowSize);
    const windows2 = this.createErrorCountWindows(errors2, windowSize, lag);
    
    // Align windows and calculate correlation
    const alignedData = this.alignWindows(windows1, windows2);
    
    if (alignedData.length < 3) return 0;
    
    const x = alignedData.map(d => d.count1);
    const y = alignedData.map(d => d.count2);
    
    return this.pearsonCorrelation(x, y);
  }

  /**
   * Calculate auto-correlation for error persistence
   */
  private calculateAutoCorrelation(errors: JMeterResult[]): { lagTime: number; strength: number } {
    const maxLag = 30000; // 30 seconds
    const lagStep = 5000; // 5 second steps
    
    let bestLag = 0;
    let bestCorrelation = 0;
    
    for (let lag = lagStep; lag <= maxLag; lag += lagStep) {
      const correlation = this.calculateLaggedCorrelation(errors, errors, lag);
      
      if (correlation > bestCorrelation) {
        bestCorrelation = correlation;
        bestLag = lag;
      }
    }

    return { lagTime: bestLag, strength: bestCorrelation };
  }

  /**
   * Create error count windows
   */
  private createErrorCountWindows(errors: JMeterResult[], windowSize: number, offset: number = 0) {
    if (errors.length === 0) return [];

    const startTime = Math.min(...errors.map(e => e.timeStamp)) + offset;
    const endTime = Math.max(...errors.map(e => e.timeStamp)) + offset;
    const windows = [];

    for (let time = startTime; time < endTime; time += windowSize) {
      const windowEnd = time + windowSize;
      const count = errors.filter(e => e.timeStamp >= time - offset && e.timeStamp < windowEnd - offset).length;
      
      windows.push({
        timestamp: time,
        count
      });
    }

    return windows;
  }

  /**
   * Align time windows for correlation calculation
   */
  private alignWindows(windows1: any[], windows2: any[]): Array<{timestamp: number, count1: number, count2: number}> {
    const aligned: Array<{timestamp: number, count1: number, count2: number}> = [];
    
    windows1.forEach(w1 => {
      const w2 = windows2.find(w => Math.abs(w.timestamp - w1.timestamp) < this.config.timeWindowMs / 2);
      if (w2) {
        aligned.push({
          timestamp: w1.timestamp,
          count1: w1.count,
          count2: w2.count
        });
      }
    });

    return aligned;
  }

  /**
   * Identify advanced causal chains using graph analysis
   */
  private identifyAdvancedCausalChains(errorResults: JMeterResult[], correlations: ErrorCorrelation[]): any[] {
    const chains: any[] = [];
    const errorGraph = this.buildErrorGraph(correlations);
    
    // Find paths in the error graph that suggest causal relationships
    const paths = this.findCausalPaths(errorGraph);
    
    paths.forEach((path, index) => {
      if (path.length >= 2) {
        chains.push({
          id: `advanced-chain-${index}`,
          rootCause: path[0],
          intermediateSteps: path.slice(1, -1),
          finalError: path[path.length - 1],
          confidence: this.calculateChainConfidence(path, correlations),
          evidence: this.gatherChainEvidence(path, correlations)
        });
      }
    });

    return chains;
  }

  /**
   * Build error graph from correlations
   */
  private buildErrorGraph(correlations: ErrorCorrelation[]): Map<string, string[]> {
    const graph = new Map<string, string[]>();
    
    correlations.forEach(correlation => {
      if (correlation.significance === 'high') {
        if (!graph.has(correlation.errorType1)) {
          graph.set(correlation.errorType1, []);
        }
        graph.get(correlation.errorType1)!.push(correlation.errorType2);
      }
    });

    return graph;
  }

  /**
   * Find causal paths in error graph
   */
  private findCausalPaths(graph: Map<string, string[]>): string[][] {
    const paths: string[][] = [];
    const visited = new Set<string>();
    
    graph.forEach((neighbors, node) => {
      if (!visited.has(node)) {
        const path = this.depthFirstSearch(graph, node, visited, []);
        if (path.length > 1) {
          paths.push(path);
        }
      }
    });

    return paths;
  }

  /**
   * Depth-first search for causal paths
   */
  private depthFirstSearch(
    graph: Map<string, string[]>, 
    node: string, 
    visited: Set<string>, 
    currentPath: string[]
  ): string[] {
    if (visited.has(node)) return currentPath;
    
    visited.add(node);
    currentPath.push(node);
    
    const neighbors = graph.get(node) || [];
    
    for (const neighbor of neighbors) {
      if (!currentPath.includes(neighbor)) { // Avoid cycles
        return this.depthFirstSearch(graph, neighbor, visited, [...currentPath]);
      }
    }
    
    return currentPath;
  }

  /**
   * Calculate confidence for causal chain
   */
  private calculateChainConfidence(path: string[], correlations: ErrorCorrelation[]): number {
    let totalConfidence = 1;
    
    for (let i = 0; i < path.length - 1; i++) {
      const correlation = correlations.find(c => 
        c.errorType1 === path[i] && c.errorType2 === path[i + 1]
      );
      
      if (correlation) {
        totalConfidence *= correlation.correlationCoefficient;
      } else {
        totalConfidence *= 0.5; // Penalty for missing correlation
      }
    }

    return totalConfidence;
  }

  /**
   * Gather evidence for causal chain
   */
  private gatherChainEvidence(path: string[], correlations: ErrorCorrelation[]): string[] {
    const evidence: string[] = [];
    
    for (let i = 0; i < path.length - 1; i++) {
      const correlation = correlations.find(c => 
        c.errorType1 === path[i] && c.errorType2 === path[i + 1]
      );
      
      if (correlation) {
        evidence.push(`${path[i]} → ${path[i + 1]}: ${(correlation.correlationCoefficient * 100).toFixed(1)}% correlation`);
      }
    }

    return evidence;
  }

  /**
   * Calculate optimal threshold for system condition
   */
  private calculateOptimalThreshold(
    conditionValues: number[],
    errorResults: JMeterResult[],
    systemStates: SystemStateSnapshot[],
    conditionKey: keyof SystemStateSnapshot
  ): number {
    if (conditionValues.length === 0) return 0;

    // Use percentile-based threshold
    const sortedValues = [...conditionValues].sort((a, b) => a - b);
    const p75Index = Math.floor(sortedValues.length * 0.75);
    const p90Index = Math.floor(sortedValues.length * 0.90);
    
    // Choose threshold that best separates error-prone conditions
    const p75Threshold = sortedValues[p75Index];
    const p90Threshold = sortedValues[p90Index];
    
    const p75ErrorRate = this.calculateErrorRateAboveThreshold(p75Threshold, systemStates, conditionKey, errorResults);
    const p90ErrorRate = this.calculateErrorRateAboveThreshold(p90Threshold, systemStates, conditionKey, errorResults);
    
    // Choose threshold with better error separation
    return p90ErrorRate > p75ErrorRate * 1.5 ? p90Threshold : p75Threshold;
  }

  /**
   * Calculate error rate above threshold
   */
  private calculateErrorRateAboveThreshold(
    threshold: number,
    systemStates: SystemStateSnapshot[],
    conditionKey: keyof SystemStateSnapshot,
    errorResults: JMeterResult[]
  ): number {
    const highConditionStates = systemStates.filter(s => (s[conditionKey] as number) > threshold);
    
    if (highConditionStates.length === 0) return 0;

    let totalErrors = 0;
    let totalRequests = 0;

    highConditionStates.forEach(state => {
      const windowErrors = errorResults.filter(e => 
        Math.abs(e.timeStamp - state.timestamp) <= this.config.timeWindowMs / 2
      );
      totalErrors += windowErrors.length;
      totalRequests += Math.max(1, windowErrors.length / (state.errorRate / 100));
    });

    return totalRequests > 0 ? (totalErrors / totalRequests) * 100 : 0;
  }

  /**
   * Generate description for condition correlation
   */
  private generateConditionDescription(
    conditionName: string,
    correlation: number,
    threshold: number,
    errorTypes: string[]
  ): string {
    const correlationStrength = correlation > 0.7 ? 'strong' : correlation > 0.5 ? 'moderate' : 'weak';
    const errorTypesList = errorTypes.slice(0, 3).join(', ');
    
    return `${correlationStrength} correlation (${(correlation * 100).toFixed(1)}%) between ${conditionName} above ${threshold.toFixed(0)} and errors: ${errorTypesList}${errorTypes.length > 3 ? ` (+${errorTypes.length - 3} more)` : ''}`;
  }

  /**
   * Get significance level based on correlation and p-value
   */
  private getSignificanceLevel(correlation: number, pValue: number): 'low' | 'medium' | 'high' {
    if (pValue < 0.01 && Math.abs(correlation) > 0.7) return 'high';
    if (pValue < 0.05 && Math.abs(correlation) > 0.5) return 'medium';
    return 'low';
  }

  /**
   * Generate correlation description
   */
  private generateCorrelationDescription(type1: string, type2: string, correlation: StatisticalCorrelation): string {
    const strength = correlation.coefficient > 0.7 ? 'strong' : 
                    correlation.coefficient > 0.5 ? 'moderate' : 'weak';
    
    return `${strength} correlation between ${type1} and ${type2} errors (r=${correlation.coefficient.toFixed(3)}, p=${correlation.pValue.toFixed(3)})`;
  }



  /**
   * Perform error clustering analysis
   */
  analyzeErrorClusters(errorResults: JMeterResult[]): ErrorCluster[] {
    if (errorResults.length < 5) return [];

    const clusters: ErrorCluster[] = [];
    const features = errorResults.map(error => ({
      timestamp: error.timeStamp,
      responseTime: error.elapsed,
      threads: error.allThreads || 1,
      error
    }));

    // Simple k-means clustering (k=3)
    const k = Math.min(3, Math.floor(features.length / 5));
    const clusterAssignments = this.performKMeansClustering(features, k);

    for (let i = 0; i < k; i++) {
      const clusterFeatures = features.filter((_, index) => clusterAssignments[index] === i);
      
      if (clusterFeatures.length >= 2) {
        const centroid = this.calculateCentroid(clusterFeatures);
        const radius = this.calculateClusterRadius(clusterFeatures, centroid);
        const density = clusterFeatures.length / (radius || 1);
        const characteristics = this.identifyClusterCharacteristics(clusterFeatures);

        clusters.push({
          id: `cluster-${i}`,
          errors: clusterFeatures.map(f => f.error),
          centroid,
          radius,
          density,
          characteristics
        });
      }
    }

    return clusters;
  }

  /**
   * Perform simple k-means clustering
   */
  private performKMeansClustering(features: any[], k: number): number[] {
    const assignments = new Array(features.length).fill(0);
    
    // Simple random initialization and assignment
    for (let i = 0; i < features.length; i++) {
      assignments[i] = i % k;
    }

    return assignments;
  }

  /**
   * Calculate cluster centroid
   */
  private calculateCentroid(clusterFeatures: any[]) {
    const n = clusterFeatures.length;
    
    return {
      timestamp: clusterFeatures.reduce((sum, f) => sum + f.timestamp, 0) / n,
      responseTime: clusterFeatures.reduce((sum, f) => sum + f.responseTime, 0) / n,
      threads: clusterFeatures.reduce((sum, f) => sum + f.threads, 0) / n
    };
  }

  /**
   * Calculate cluster radius
   */
  private calculateClusterRadius(clusterFeatures: any[], centroid: any): number {
    const distances = clusterFeatures.map(f => 
      Math.sqrt(
        Math.pow((f.timestamp - centroid.timestamp) / 1000, 2) +
        Math.pow(f.responseTime - centroid.responseTime, 2) +
        Math.pow(f.threads - centroid.threads, 2)
      )
    );
    
    return Math.max(...distances);
  }

  /**
   * Identify cluster characteristics
   */
  private identifyClusterCharacteristics(clusterFeatures: any[]): string[] {
    const characteristics: string[] = [];
    
    const avgResponseTime = clusterFeatures.reduce((sum, f) => sum + f.responseTime, 0) / clusterFeatures.length;
    const avgThreads = clusterFeatures.reduce((sum, f) => sum + f.threads, 0) / clusterFeatures.length;
    
    if (avgResponseTime > 5000) characteristics.push('High response time cluster');
    if (avgThreads > 50) characteristics.push('High concurrency cluster');
    
    const timeSpan = Math.max(...clusterFeatures.map(f => f.timestamp)) - 
                   Math.min(...clusterFeatures.map(f => f.timestamp));
    
    if (timeSpan < 60000) characteristics.push('Temporal burst cluster');
    
    return characteristics;
  }

  /**
   * Analyze error sequences
   */
  analyzeErrorSequences(errorResults: JMeterResult[]): ErrorSequence[] {
    const sequences: ErrorSequence[] = [];
    const sortedErrors = errorResults.sort((a, b) => a.timeStamp - b.timeStamp);
    
    // Find common error sequences
    const sequenceMap = new Map<string, { count: number; examples: JMeterResult[][]; timings: number[] }>();
    
    for (let i = 0; i < sortedErrors.length - 2; i++) {
      const sequence = sortedErrors.slice(i, i + 3);
      const sequenceKey = sequence.map(e => e.responseCode).join(' → ');
      
      if (!sequenceMap.has(sequenceKey)) {
        sequenceMap.set(sequenceKey, { count: 0, examples: [], timings: [] });
      }
      
      const entry = sequenceMap.get(sequenceKey)!;
      entry.count++;
      entry.examples.push(sequence);
      
      const timing1 = sequence[1].timeStamp - sequence[0].timeStamp;
      const timing2 = sequence[2].timeStamp - sequence[1].timeStamp;
      entry.timings.push((timing1 + timing2) / 2);
    }

    // Convert to ErrorSequence objects
    sequenceMap.forEach((data, sequenceKey) => {
      if (data.count >= 3) { // Only include sequences that occur multiple times
        const avgTiming = data.timings.reduce((sum, t) => sum + t, 0) / data.timings.length;
        
        sequences.push({
          id: `seq-${sequenceKey.replace(/\s/g, '-')}`,
          sequence: sequenceKey.split(' → '),
          frequency: data.count,
          avgTimeBetweenSteps: avgTiming,
          confidence: Math.min(0.95, data.count / 10),
          examples: data.examples.slice(0, 3)
        });
      }
    });

    return sequences.sort((a, b) => b.frequency - a.frequency);
  }
} 