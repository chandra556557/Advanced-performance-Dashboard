/**
 * Web Worker for AI Processing
 * Moves heavy AI computations off the main thread
 */

import { JMeterAnalysis } from '../types';

// Lightweight AI processing for web worker
class WorkerAIEngine {
  // Fast statistical calculations
  static calculateBasicStats(values: number[]) {
    if (values.length === 0) return { mean: 0, std: 0, min: 0, max: 0, p95: 0, p99: 0 };
    
    let sum = 0, sumSquares = 0, min = Infinity, max = -Infinity;
    
    for (const val of values) {
      sum += val;
      sumSquares += val * val;
      min = Math.min(min, val);
      max = Math.max(max, val);
    }
    
    const mean = sum / values.length;
    const variance = (sumSquares - sum * sum / values.length) / values.length;
    const std = Math.sqrt(variance);
    
    // Fast percentile approximation
    const p95 = mean + 1.645 * std;
    const p99 = mean + 2.326 * std;
    
    return { mean, std, min, max, p95, p99 };
  }

  // Simple anomaly detection using z-score
  static detectAnomalies(values: number[], threshold = 2.5) {
    const stats = this.calculateBasicStats(values);
    const anomalies = [];
    
    for (let i = 0; i < values.length; i++) {
      const zScore = Math.abs((values[i] - stats.mean) / stats.std);
      if (zScore > threshold) {
        anomalies.push({
          timestamp: Date.now() + i * 1000,
          value: values[i],
          severity: zScore > 3 ? 'high' : 'medium',
          description: `Response time ${values[i]}ms is ${zScore.toFixed(1)} standard deviations from mean`
        });
      }
    }
    
    return anomalies;
  }

  // Fast trend detection
  static detectTrends(values: number[]) {
    if (values.length < 10) return [];
    
    const trends = [];
    const windowSize = Math.min(20, Math.floor(values.length / 5));
    
    for (let i = windowSize; i < values.length - windowSize; i += windowSize) {
      const before = values.slice(i - windowSize, i);
      const after = values.slice(i, i + windowSize);
      
      const beforeAvg = before.reduce((sum, val) => sum + val, 0) / before.length;
      const afterAvg = after.reduce((sum, val) => sum + val, 0) / after.length;
      
      const change = ((afterAvg - beforeAvg) / beforeAvg) * 100;
      
      if (Math.abs(change) > 10) {
        trends.push({
          type: change > 0 ? 'increasing' : 'decreasing',
          confidence: Math.min(Math.abs(change) / 50, 1),
          description: `Response time ${change > 0 ? 'increased' : 'decreased'} by ${Math.abs(change).toFixed(1)}%`
        });
      }
    }
    
    return trends;
  }

  // Generate predictions using simple linear regression
  static generatePredictions(values: number[], count = 6) {
    if (values.length < 5) return [];
    
    const recent = values.slice(-20); // Use last 20 points
    const n = recent.length;
    
    // Simple linear regression
    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    
    for (let i = 0; i < n; i++) {
      sumX += i;
      sumY += recent[i];
      sumXY += i * recent[i];
      sumXX += i * i;
    }
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    
    const predictions = [];
    for (let i = 1; i <= count; i++) {
      const predictedValue = intercept + slope * (n + i);
      predictions.push({
        value: Math.max(0, predictedValue),
        confidence: Math.max(0.3, 1 - (i * 0.1)), // Decreasing confidence
        timestamp: Date.now() + i * 3600000 // 1 hour intervals
      });
    }
    
    return predictions;
  }
}

// Worker message handler
self.onmessage = function(e) {
  const { type, data, id } = e.data;
  
  try {
    let result;
    
    switch (type) {
      case 'ANALYZE_PERFORMANCE':
        const responseTimes = data.results.map((r: any) => r.elapsed);
        const stats = WorkerAIEngine.calculateBasicStats(responseTimes);
        const anomalies = WorkerAIEngine.detectAnomalies(responseTimes);
        const trends = WorkerAIEngine.detectTrends(responseTimes);
        const predictions = WorkerAIEngine.generatePredictions(responseTimes);
        
        // Calculate performance grade
        const avgResponseTime = stats.mean;
        const errorRate = ((data.results.length - data.results.filter((r: any) => r.success).length) / data.results.length) * 100;
        
        let grade = 'A';
        if (avgResponseTime > 2000 || errorRate > 5) grade = 'F';
        else if (avgResponseTime > 1500 || errorRate > 3) grade = 'D';
        else if (avgResponseTime > 1000 || errorRate > 1) grade = 'C';
        else if (avgResponseTime > 500 || errorRate > 0.5) grade = 'B';
        
        let riskLevel = 'Low';
        if (avgResponseTime > 1500 || errorRate > 3) riskLevel = 'High';
        else if (avgResponseTime > 1000 || errorRate > 1) riskLevel = 'Medium';
        
        result = {
          id: `ai-analysis-${Date.now()}`,
          timestamp: Date.now(),
          dataSource: 'real',
          confidence: 0.85,
          processingTime: Date.now() - data.startTime,
          patterns: {
            trends,
            seasonality: [],
            anomalies
          },
          rootCauses: [],
          predictions,
          insights: {
            summary: `Analysis of ${data.results.length} requests shows ${grade} grade performance with ${riskLevel.toLowerCase()} risk level.`,
            keyMetrics: {
              averageResponseTime: stats.mean,
              medianResponseTime: stats.mean, // Approximation
              p95ResponseTime: stats.p95,
              p99ResponseTime: stats.p99,
              errorRate,
              totalAnomalies: anomalies.length,
              trendsDetected: trends.length,
              seasonalityDetected: 0
            },
            performanceGrade: grade,
            riskLevel,
            nextSteps: [
              'Monitor response time trends',
              'Investigate anomalies if present',
              'Consider load balancing improvements'
            ]
          },
          recommendations: [
            {
              category: 'Performance',
              priority: 'Medium' as const,
              title: 'Response Time Optimization',
              description: 'Consider optimizing slow endpoints',
              actions: ['Profile slow queries', 'Add caching', 'Optimize database queries'],
              expectedImpact: 'Reduce average response time by 20-30%'
            }
          ]
        };
        break;
        
      default:
        throw new Error(`Unknown worker task: ${type}`);
    }
    
    self.postMessage({ type: 'SUCCESS', id, result });
  } catch (error) {
    self.postMessage({ 
      type: 'ERROR', 
      id, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
};

export {}; // Make this a module