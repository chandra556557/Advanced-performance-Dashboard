import { JMeterAnalysis } from '../types';

// Self-training AI model interfaces
export interface TrainingData {
  id: string;
  timestamp: number;
  features: PerformanceFeatures;
  labels: PerformanceLabels;
  userFeedback?: UserFeedback;
  context: TestContext;
}

export interface PerformanceFeatures {
  responseTime: number;
  throughput: number;
  errorRate: number;
  concurrentUsers: number;
  testDuration: number;
  resourceUtilization: {
    cpu: number;
    memory: number;
    disk: number;
    network: number;
  };
  timeOfDay: number; // Hour of day (0-23)
  dayOfWeek: number; // Day of week (0-6)
  testEnvironment: string;
  testType: string;
}

export interface PerformanceLabels {
  performanceCategory: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  anomalyDetected: boolean;
  bottleneckType?: 'cpu' | 'memory' | 'network' | 'database' | 'application';
  recommendedAction?: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface UserFeedback {
  insightAccuracy: number; // 1-5 rating
  recommendationHelpfulness: number; // 1-5 rating
  anomalyDetectionAccuracy: number; // 1-5 rating
  comments?: string;
  correctedLabels?: Partial<PerformanceLabels>;
}

export interface TestContext {
  buildVersion: string;
  environment: string;
  testType: string;
  businessHours: boolean;
  seasonality?: 'peak' | 'normal' | 'low';
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  trainingDataSize: number;
  lastTrainingTime: number;
  modelVersion: string;
}

export interface PredictionResult {
  prediction: PerformanceLabels;
  confidence: number;
  explanation: string[];
  recommendations: string[];
  similarCases: TrainingData[];
}

class SelfTrainingAIService {
  private trainingData: TrainingData[] = [];
  private modelWeights: Map<string, number> = new Map();
  private featureImportance: Map<string, number> = new Map();
  private modelMetrics: ModelMetrics = {
    accuracy: 0.75, // Initial baseline
    precision: 0.70,
    recall: 0.72,
    f1Score: 0.71,
    trainingDataSize: 0,
    lastTrainingTime: Date.now(),
    modelVersion: '1.0.0'
  };

  constructor() {
    this.initializeModel();
    this.loadTrainingData();
  }

  private initializeModel() {
    // Initialize feature weights with domain knowledge
    this.modelWeights.set('responseTime', 0.25);
    this.modelWeights.set('errorRate', 0.30);
    this.modelWeights.set('throughput', 0.20);
    this.modelWeights.set('resourceUtilization', 0.15);
    this.modelWeights.set('concurrentUsers', 0.10);

    // Initialize feature importance
    this.featureImportance.set('errorRate', 0.35);
    this.featureImportance.set('responseTime', 0.25);
    this.featureImportance.set('throughput', 0.20);
    this.featureImportance.set('cpu', 0.10);
    this.featureImportance.set('memory', 0.10);
  }

  private loadTrainingData() {
    try {
      const stored = localStorage.getItem('ai-training-data');
      if (stored) {
        this.trainingData = JSON.parse(stored);
        this.modelMetrics.trainingDataSize = this.trainingData.length;
      }
    } catch (error) {
      console.error('Failed to load training data:', error);
    }
  }

  private saveTrainingData() {
    try {
      localStorage.setItem('ai-training-data', JSON.stringify(this.trainingData));
    } catch (error) {
      console.error('Failed to save training data:', error);
    }
  }

  // Extract features from JMeter analysis
  public extractFeatures(analysis: JMeterAnalysis, context: TestContext): PerformanceFeatures {
    const now = new Date();
    
    return {
      responseTime: analysis.averageResponseTime,
      throughput: analysis.throughput,
      errorRate: analysis.errorRate,
      concurrentUsers: analysis.maxConcurrentUsers,
      testDuration: analysis.testDuration,
      resourceUtilization: analysis.resourceUtilization || {
        cpu: 50,
        memory: 60,
        disk: 30,
        network: 40
      },
      timeOfDay: now.getHours(),
      dayOfWeek: now.getDay(),
      testEnvironment: context.environment,
      testType: context.testType
    };
  }

  // Generate labels based on performance thresholds
  public generateLabels(features: PerformanceFeatures): PerformanceLabels {
    let performanceCategory: PerformanceLabels['performanceCategory'] = 'good';
    let riskLevel: PerformanceLabels['riskLevel'] = 'low';
    let anomalyDetected = false;
    let bottleneckType: PerformanceLabels['bottleneckType'];
    let recommendedAction = '';

    // Performance categorization logic
    if (features.errorRate > 5) {
      performanceCategory = 'critical';
      riskLevel = 'critical';
      anomalyDetected = true;
      recommendedAction = 'Immediate investigation required - high error rate';
    } else if (features.responseTime > 2000) {
      performanceCategory = 'poor';
      riskLevel = 'high';
      recommendedAction = 'Optimize response time - consider scaling or code optimization';
    } else if (features.errorRate > 2 || features.responseTime > 1000) {
      performanceCategory = 'fair';
      riskLevel = 'medium';
      recommendedAction = 'Monitor closely - performance degradation detected';
    } else if (features.responseTime < 500 && features.errorRate < 0.5) {
      performanceCategory = 'excellent';
      riskLevel = 'low';
      recommendedAction = 'Performance is optimal - maintain current configuration';
    }

    // Bottleneck detection
    if (features.resourceUtilization.cpu > 80) {
      bottleneckType = 'cpu';
      anomalyDetected = true;
    } else if (features.resourceUtilization.memory > 85) {
      bottleneckType = 'memory';
      anomalyDetected = true;
    } else if (features.resourceUtilization.network > 90) {
      bottleneckType = 'network';
      anomalyDetected = true;
    }

    return {
      performanceCategory,
      anomalyDetected,
      bottleneckType,
      recommendedAction,
      riskLevel
    };
  }

  // Add training data point
  public addTrainingData(
    analysis: JMeterAnalysis,
    context: TestContext,
    userFeedback?: UserFeedback
  ): string {
    const features = this.extractFeatures(analysis, context);
    const labels = this.generateLabels(features);

    const trainingPoint: TrainingData = {
      id: `training-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      features,
      labels,
      userFeedback,
      context
    };

    this.trainingData.push(trainingPoint);
    this.saveTrainingData();
    
    // Trigger incremental learning if we have enough new data
    if (this.trainingData.length % 10 === 0) {
      this.incrementalTrain();
    }

    return trainingPoint.id;
  }

  // Make prediction
  public predict(analysis: JMeterAnalysis, context: TestContext): PredictionResult {
    const features = this.extractFeatures(analysis, context);
    
    // Find similar cases
    const similarCases = this.findSimilarCases(features, 5);
    
    // Calculate prediction based on similar cases and model weights
    const prediction = this.calculatePrediction(features, similarCases);
    
    // Calculate confidence based on similarity and training data size
    const confidence = this.calculateConfidence(features, similarCases);
    
    // Generate explanation
    const explanation = this.generateExplanation(features, prediction, similarCases);
    
    // Generate recommendations
    const recommendations = this.generateRecommendations(features, prediction);

    return {
      prediction,
      confidence,
      explanation,
      recommendations,
      similarCases
    };
  }

  private findSimilarCases(features: PerformanceFeatures, limit: number): TrainingData[] {
    return this.trainingData
      .map(data => ({
        data,
        similarity: this.calculateSimilarity(features, data.features)
      }))
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit)
      .map(item => item.data);
  }

  private calculateSimilarity(features1: PerformanceFeatures, features2: PerformanceFeatures): number {
    const weights = {
      responseTime: 0.25,
      throughput: 0.20,
      errorRate: 0.30,
      concurrentUsers: 0.10,
      cpu: 0.05,
      memory: 0.05,
      network: 0.05
    };

    let similarity = 0;
    let totalWeight = 0;

    // Normalize and calculate weighted similarity
    const rtSim = 1 - Math.abs(features1.responseTime - features2.responseTime) / Math.max(features1.responseTime, features2.responseTime, 1);
    similarity += rtSim * weights.responseTime;
    totalWeight += weights.responseTime;

    const tpSim = 1 - Math.abs(features1.throughput - features2.throughput) / Math.max(features1.throughput, features2.throughput, 1);
    similarity += tpSim * weights.throughput;
    totalWeight += weights.throughput;

    const erSim = 1 - Math.abs(features1.errorRate - features2.errorRate) / Math.max(features1.errorRate, features2.errorRate, 1);
    similarity += erSim * weights.errorRate;
    totalWeight += weights.errorRate;

    // Environment and test type exact match bonus
    if (features1.testEnvironment === features2.testEnvironment) {
      similarity += 0.1;
      totalWeight += 0.1;
    }

    if (features1.testType === features2.testType) {
      similarity += 0.1;
      totalWeight += 0.1;
    }

    return similarity / totalWeight;
  }

  private calculatePrediction(features: PerformanceFeatures, similarCases: TrainingData[]): PerformanceLabels {
    if (similarCases.length === 0) {
      return this.generateLabels(features);
    }

    // Weighted voting based on similarity and user feedback
    const votes: { [key: string]: number } = {};
    let totalWeight = 0;

    similarCases.forEach((case_, index) => {
      const weight = (similarCases.length - index) / similarCases.length; // Higher weight for more similar cases
      const feedbackMultiplier = case_.userFeedback?.insightAccuracy ? case_.userFeedback.insightAccuracy / 5 : 1;
      const finalWeight = weight * feedbackMultiplier;

      votes[case_.labels.performanceCategory] = (votes[case_.labels.performanceCategory] || 0) + finalWeight;
      totalWeight += finalWeight;
    });

    // Find the category with highest vote
    const predictedCategory = Object.keys(votes).reduce((a, b) => votes[a] > votes[b] ? a : b) as PerformanceLabels['performanceCategory'];

    // Use the most similar case as base and adjust
    const baseCase = similarCases[0];
    return {
      ...baseCase.labels,
      performanceCategory: predictedCategory
    };
  }

  private calculateConfidence(features: PerformanceFeatures, similarCases: TrainingData[]): number {
    if (similarCases.length === 0) return 0.5;

    const avgSimilarity = similarCases.reduce((sum, case_) => 
      sum + this.calculateSimilarity(features, case_.features), 0) / similarCases.length;

    const dataQuality = Math.min(this.trainingData.length / 100, 1); // More data = higher confidence
    const feedbackQuality = similarCases.filter(c => c.userFeedback).length / similarCases.length;

    return Math.min((avgSimilarity * 0.4 + dataQuality * 0.4 + feedbackQuality * 0.2), 0.95);
  }

  private generateExplanation(
    features: PerformanceFeatures,
    prediction: PerformanceLabels,
    similarCases: TrainingData[]
  ): string[] {
    const explanations: string[] = [];

    // Feature-based explanations
    if (features.errorRate > 2) {
      explanations.push(`High error rate (${features.errorRate.toFixed(2)}%) indicates system instability`);
    }

    if (features.responseTime > 1000) {
      explanations.push(`Response time (${features.responseTime}ms) exceeds acceptable thresholds`);
    }

    if (features.resourceUtilization.cpu > 80) {
      explanations.push(`CPU utilization (${features.resourceUtilization.cpu}%) suggests resource constraints`);
    }

    // Historical pattern explanations
    if (similarCases.length > 0) {
      explanations.push(`Based on ${similarCases.length} similar test scenarios from historical data`);
    }

    // Contextual explanations
    if (features.timeOfDay >= 9 && features.timeOfDay <= 17) {
      explanations.push('Test conducted during business hours - higher baseline expected');
    }

    return explanations;
  }

  private generateRecommendations(features: PerformanceFeatures, prediction: PerformanceLabels): string[] {
    const recommendations: string[] = [];

    if (prediction.performanceCategory === 'critical' || prediction.performanceCategory === 'poor') {
      recommendations.push('🚨 Immediate action required - investigate root cause');
      
      if (features.errorRate > 5) {
        recommendations.push('🔍 Check application logs for error patterns');
        recommendations.push('🛠️ Review recent deployments or configuration changes');
      }

      if (features.responseTime > 2000) {
        recommendations.push('⚡ Optimize database queries and API calls');
        recommendations.push('📈 Consider horizontal scaling or load balancing');
      }
    }

    if (prediction.bottleneckType) {
      switch (prediction.bottleneckType) {
        case 'cpu':
          recommendations.push('🖥️ Scale CPU resources or optimize CPU-intensive operations');
          break;
        case 'memory':
          recommendations.push('💾 Increase memory allocation or optimize memory usage');
          break;
        case 'network':
          recommendations.push('🌐 Check network bandwidth and optimize data transfer');
          break;
      }
    }

    if (prediction.performanceCategory === 'excellent') {
      recommendations.push('✅ Performance is optimal - consider this as baseline');
      recommendations.push('📊 Document current configuration for future reference');
    }

    return recommendations;
  }

  // Incremental training with user feedback
  public incrementalTrain(): void {
    console.log('Starting incremental training...');
    
    // Update feature importance based on user feedback
    this.updateFeatureImportance();
    
    // Update model weights
    this.updateModelWeights();
    
    // Calculate new metrics
    this.updateModelMetrics();
    
    this.modelMetrics.lastTrainingTime = Date.now();
    this.modelMetrics.modelVersion = `${parseFloat(this.modelMetrics.modelVersion) + 0.1}`;
    
    console.log('Incremental training completed:', this.modelMetrics);
  }

  private updateFeatureImportance(): void {
    const feedbackData = this.trainingData.filter(d => d.userFeedback);
    
    if (feedbackData.length === 0) return;

    // Analyze which features correlate with accurate predictions
    const featureAccuracy: { [key: string]: number[] } = {};

    feedbackData.forEach(data => {
      const accuracy = data.userFeedback!.insightAccuracy / 5;
      
      // Track accuracy for each feature range
      if (data.features.errorRate > 2) {
        featureAccuracy['errorRate'] = featureAccuracy['errorRate'] || [];
        featureAccuracy['errorRate'].push(accuracy);
      }
      
      if (data.features.responseTime > 1000) {
        featureAccuracy['responseTime'] = featureAccuracy['responseTime'] || [];
        featureAccuracy['responseTime'].push(accuracy);
      }
    });

    // Update importance based on accuracy
    Object.keys(featureAccuracy).forEach(feature => {
      const avgAccuracy = featureAccuracy[feature].reduce((a, b) => a + b, 0) / featureAccuracy[feature].length;
      const currentImportance = this.featureImportance.get(feature) || 0.1;
      const newImportance = currentImportance * 0.9 + avgAccuracy * 0.1; // Exponential moving average
      this.featureImportance.set(feature, newImportance);
    });
  }

  private updateModelWeights(): void {
    // Update weights based on feature importance and user feedback
    this.featureImportance.forEach((importance, feature) => {
      const currentWeight = this.modelWeights.get(feature) || 0.1;
      const newWeight = currentWeight * 0.95 + importance * 0.05;
      this.modelWeights.set(feature, newWeight);
    });
  }

  private updateModelMetrics(): void {
    const recentData = this.trainingData.filter(d => 
      d.timestamp > Date.now() - 30 * 24 * 60 * 60 * 1000 && d.userFeedback
    );

    if (recentData.length === 0) return;

    const accuracyScores = recentData.map(d => d.userFeedback!.insightAccuracy / 5);
    const avgAccuracy = accuracyScores.reduce((a, b) => a + b, 0) / accuracyScores.length;

    // Update metrics with exponential moving average
    this.modelMetrics.accuracy = this.modelMetrics.accuracy * 0.8 + avgAccuracy * 0.2;
    this.modelMetrics.trainingDataSize = this.trainingData.length;
  }

  // Provide user feedback
  public provideFeedback(trainingId: string, feedback: UserFeedback): void {
    const trainingPoint = this.trainingData.find(d => d.id === trainingId);
    if (trainingPoint) {
      trainingPoint.userFeedback = feedback;
      
      // Apply corrected labels if provided
      if (feedback.correctedLabels) {
        trainingPoint.labels = { ...trainingPoint.labels, ...feedback.correctedLabels };
      }
      
      this.saveTrainingData();
      
      // Trigger incremental learning
      this.incrementalTrain();
    }
  }

  // Get model information
  public getModelInfo(): ModelMetrics & { 
    trainingDataSample: TrainingData[];
    featureImportance: { [key: string]: number };
  } {
    return {
      ...this.modelMetrics,
      trainingDataSample: this.trainingData.slice(-10),
      featureImportance: Object.fromEntries(this.featureImportance)
    };
  }

  // Export training data
  public exportTrainingData(): string {
    return JSON.stringify({
      trainingData: this.trainingData,
      modelWeights: Object.fromEntries(this.modelWeights),
      featureImportance: Object.fromEntries(this.featureImportance),
      modelMetrics: this.modelMetrics,
      exportedAt: new Date().toISOString()
    }, null, 2);
  }

  // Import training data
  public importTrainingData(data: string): boolean {
    try {
      const imported = JSON.parse(data);
      
      if (imported.trainingData && Array.isArray(imported.trainingData)) {
        this.trainingData = [...this.trainingData, ...imported.trainingData];
        
        if (imported.modelWeights) {
          this.modelWeights = new Map(Object.entries(imported.modelWeights));
        }
        
        if (imported.featureImportance) {
          this.featureImportance = new Map(Object.entries(imported.featureImportance));
        }
        
        this.saveTrainingData();
        this.incrementalTrain();
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to import training data:', error);
      return false;
    }
  }

  // Clear training data (for testing/reset)
  public clearTrainingData(): void {
    this.trainingData = [];
    this.saveTrainingData();
    this.initializeModel();
  }
}

// Singleton instance
export const selfTrainingAI = new SelfTrainingAIService();

// Utility functions for integration
export const trainFromAnalysis = (
  analysis: JMeterAnalysis,
  context: TestContext,
  feedback?: UserFeedback
): { success: boolean; trainingId: string; error?: string } => {
  try {
    const trainingId = selfTrainingAI.addTrainingData(analysis, context, feedback);
    return { success: true, trainingId };
  } catch (error) {
    return { 
      success: false, 
      trainingId: '', 
      error: error instanceof Error ? error.message : 'Training failed' 
    };
  }
};

export const predictPerformance = (params: {
  userCount: number;
  duration: number;
  environment: string;
}): PredictionResult => {
  // Create a mock analysis object for prediction
  const mockAnalysis: Partial<JMeterAnalysis> = {
    maxConcurrentUsers: params.userCount,
    testDuration: params.duration,
    totalSamples: params.userCount * 10,
    averageResponseTime: 500,
    totalErrors: 0
  };
  
  const context: TestContext = {
    testName: 'prediction-request',
    timestamp: new Date(),
    environment: params.environment
  };
  
  return selfTrainingAI.predict(mockAnalysis as JMeterAnalysis, context);
};

export const provideFeedback = (trainingId: string, feedback: UserFeedback): void => {
  selfTrainingAI.provideFeedback(trainingId, feedback);
};

export const getAIModelInfo = () => {
  return selfTrainingAI.getModelInfo();
};

export const getTrainingHistory = () => {
  return selfTrainingAI.trainingData.map(data => ({
    id: data.id,
    timestamp: data.timestamp,
    context: data.context,
    accuracy: data.userFeedback?.insightAccuracy || null,
    features: data.features
  }));
};

export const getModelMetrics = () => {
  return selfTrainingAI.modelMetrics;
};