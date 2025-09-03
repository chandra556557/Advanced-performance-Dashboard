/**
 * Fast AI Service - Optimized for Performance
 * Uses Web Workers and aggressive caching
 */

import { JMeterAnalysis } from '../types';
import { AIAnalysisResult } from './modernAIService';

class FastAIService {
  private worker: Worker | null = null;
  private cache = new Map<string, { result: AIAnalysisResult; timestamp: number }>();
  private readonly CACHE_TTL = 15 * 60 * 1000; // 15 minutes
  private pendingAnalyses = new Map<string, Promise<AIAnalysisResult>>();

  constructor() {
    this.initializeWorker();
  }

  private initializeWorker() {
    try {
      // Create worker from inline code for better compatibility
      const workerCode = `
        class WorkerAIEngine {
          static calculateBasicStats(values) {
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
            
            const p95 = mean + 1.645 * std;
            const p99 = mean + 2.326 * std;
            
            return { mean, std, min, max, p95, p99 };
          }

          static detectAnomalies(values, threshold = 2.5) {
            const stats = this.calculateBasicStats(values);
            const anomalies = [];
            
            for (let i = 0; i < Math.min(values.length, 1000); i++) { // Limit for performance
              const zScore = Math.abs((values[i] - stats.mean) / stats.std);
              if (zScore > threshold) {
                anomalies.push({
                  timestamp: Date.now() + i * 1000,
                  value: values[i],
                  severity: zScore > 3 ? 'high' : 'medium',
                  description: \`Response time \${values[i]}ms is \${zScore.toFixed(1)} standard deviations from mean\`
                });
              }
            }
            
            return anomalies;
          }

          static detectTrends(values) {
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
                  description: \`Response time \${change > 0 ? 'increased' : 'decreased'} by \${Math.abs(change).toFixed(1)}%\`
                });
              }
            }
            
            return trends;
          }

          static generatePredictions(values, count = 6) {
            if (values.length < 5) return [];
            
            const recent = values.slice(-20);
            const n = recent.length;
            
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
                confidence: Math.max(0.3, 1 - (i * 0.1)),
                timestamp: Date.now() + i * 3600000
              });
            }
            
            return predictions;
          }
        }

        self.onmessage = function(e) {
          const { type, data, id } = e.data;
          
          try {
            if (type === 'ANALYZE_PERFORMANCE') {
              const startTime = Date.now();
              const responseTimes = data.results.map(r => r.elapsed);
              const stats = WorkerAIEngine.calculateBasicStats(responseTimes);
              const anomalies = WorkerAIEngine.detectAnomalies(responseTimes);
              const trends = WorkerAIEngine.detectTrends(responseTimes);
              const predictions = WorkerAIEngine.generatePredictions(responseTimes);
              
              const avgResponseTime = stats.mean;
              const errorRate = ((data.results.length - data.results.filter(r => r.success).length) / data.results.length) * 100;
              
              let grade = 'A';
              if (avgResponseTime > 2000 || errorRate > 5) grade = 'F';
              else if (avgResponseTime > 1500 || errorRate > 3) grade = 'D';
              else if (avgResponseTime > 1000 || errorRate > 1) grade = 'C';
              else if (avgResponseTime > 500 || errorRate > 0.5) grade = 'B';
              
              let riskLevel = 'Low';
              if (avgResponseTime > 1500 || errorRate > 3) riskLevel = 'High';
              else if (avgResponseTime > 1000 || errorRate > 1) riskLevel = 'Medium';
              
              const result = {
                id: \`ai-analysis-\${Date.now()}\`,
                timestamp: Date.now(),
                dataSource: 'real',
                confidence: 0.85,
                processingTime: Date.now() - startTime,
                patterns: { trends, seasonality: [], anomalies },
                rootCauses: [],
                predictions,
                insights: {
                  summary: \`Analysis of \${data.results.length} requests shows \${grade} grade performance with \${riskLevel.toLowerCase()} risk level.\`,
                  keyMetrics: {
                    averageResponseTime: stats.mean,
                    medianResponseTime: stats.mean,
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
                recommendations: [{
                  category: 'Performance',
                  priority: 'Medium',
                  title: 'Response Time Optimization',
                  description: 'Consider optimizing slow endpoints',
                  actions: ['Profile slow queries', 'Add caching', 'Optimize database queries'],
                  expectedImpact: 'Reduce average response time by 20-30%'
                }]
              };
              
              self.postMessage({ type: 'SUCCESS', id, result });
            }
          } catch (error) {
            self.postMessage({ type: 'ERROR', id, error: error.message });
          }
        };
      `;

      const blob = new Blob([workerCode], { type: 'application/javascript' });
      this.worker = new Worker(URL.createObjectURL(blob));
    } catch (error) {
      console.warn('Web Worker not available, falling back to main thread');
      this.worker = null;
    }
  }

  private getCacheKey(data: JMeterAnalysis): string {
    // Fast hash based on key characteristics
    const hash = `${data.results.length}_${data.startTime}_${data.endTime}`;
    return `fast_analysis_${hash}`;
  }

  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > this.CACHE_TTL) {
        this.cache.delete(key);
      }
    }
  }

  async analyzePerformanceData(data: JMeterAnalysis): Promise<AIAnalysisResult> {
    if (!data || !data.results || data.results.length === 0) {
      throw new Error('No JMeter data provided');
    }

    // Check cache first
    const cacheKey = this.getCacheKey(data);
    const cached = this.cache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.CACHE_TTL) {
      console.log('🚀 Fast AI: Returning cached result');
      return cached.result;
    }

    // Check if analysis is already in progress
    if (this.pendingAnalyses.has(cacheKey)) {
      console.log('⏳ Fast AI: Analysis in progress, waiting...');
      return this.pendingAnalyses.get(cacheKey)!;
    }

    // Start new analysis
    const analysisPromise = this.performAnalysis(data, cacheKey);
    this.pendingAnalyses.set(cacheKey, analysisPromise);

    try {
      const result = await analysisPromise;
      
      // Cache the result
      this.cache.set(cacheKey, { result, timestamp: Date.now() });
      this.cleanupCache();
      
      return result;
    } finally {
      this.pendingAnalyses.delete(cacheKey);
    }
  }

  private async performAnalysis(data: JMeterAnalysis, cacheKey: string): Promise<AIAnalysisResult> {
    const startTime = Date.now();

    if (this.worker) {
      // Use Web Worker for analysis
      return new Promise((resolve, reject) => {
        const id = Math.random().toString(36).substr(2, 9);
        
        const timeout = setTimeout(() => {
          reject(new Error('Analysis timeout'));
        }, 10000); // 10 second timeout

        const handleMessage = (e: MessageEvent) => {
          if (e.data.id === id) {
            clearTimeout(timeout);
            this.worker!.removeEventListener('message', handleMessage);
            
            if (e.data.type === 'SUCCESS') {
              console.log(`⚡ Fast AI: Analysis completed in ${Date.now() - startTime}ms`);
              resolve(e.data.result);
            } else {
              reject(new Error(e.data.error));
            }
          }
        };

        this.worker!.addEventListener('message', handleMessage);
        this.worker!.postMessage({
          type: 'ANALYZE_PERFORMANCE',
          data: { ...data, startTime },
          id
        });
      });
    } else {
      // Fallback to main thread with simplified analysis
      return this.fallbackAnalysis(data, startTime);
    }
  }

  private fallbackAnalysis(data: JMeterAnalysis, startTime: number): AIAnalysisResult {
    console.log('🔄 Fast AI: Using main thread fallback');
    
    const responseTimes = data.results.map(r => r.elapsed);
    const avgResponseTime = responseTimes.reduce((sum, val) => sum + val, 0) / responseTimes.length;
    const errorRate = ((data.results.length - data.results.filter(r => r.success).length) / data.results.length) * 100;
    
    // Simple performance grading
    let grade = 'A';
    if (avgResponseTime > 2000 || errorRate > 5) grade = 'F';
    else if (avgResponseTime > 1500 || errorRate > 3) grade = 'D';
    else if (avgResponseTime > 1000 || errorRate > 1) grade = 'C';
    else if (avgResponseTime > 500 || errorRate > 0.5) grade = 'B';
    
    let riskLevel = 'Low';
    if (avgResponseTime > 1500 || errorRate > 3) riskLevel = 'High';
    else if (avgResponseTime > 1000 || errorRate > 1) riskLevel = 'Medium';

    return {
      id: `fast-analysis-${Date.now()}`,
      timestamp: Date.now(),
      dataSource: 'real',
      confidence: 0.8,
      processingTime: Date.now() - startTime,
      patterns: {
        trends: [],
        seasonality: [],
        anomalies: []
      },
      rootCauses: [],
      predictions: [],
      insights: {
        summary: `Fast analysis of ${data.results.length} requests shows ${grade} grade performance.`,
        keyMetrics: {
          averageResponseTime: avgResponseTime,
          medianResponseTime: avgResponseTime,
          p95ResponseTime: avgResponseTime * 1.5,
          p99ResponseTime: avgResponseTime * 2,
          errorRate,
          totalAnomalies: 0,
          trendsDetected: 0,
          seasonalityDetected: 0
        },
        performanceGrade: grade,
        riskLevel,
        nextSteps: ['Monitor performance trends', 'Optimize slow endpoints']
      },
      recommendations: [{
        category: 'Performance',
        priority: 'Medium' as const,
        title: 'Performance Optimization',
        description: 'Basic performance recommendations',
        actions: ['Monitor response times', 'Check for bottlenecks'],
        expectedImpact: 'Improved overall performance'
      }]
    };
  }

  destroy(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.cache.clear();
    this.pendingAnalyses.clear();
  }
}

// Singleton instance
let fastAIServiceInstance: FastAIService | null = null;

export function getFastAIService(): FastAIService {
  if (!fastAIServiceInstance) {
    fastAIServiceInstance = new FastAIService();
  }
  return fastAIServiceInstance;
}

export { FastAIService };