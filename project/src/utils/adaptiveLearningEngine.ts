import { JMeterAnalysis, JMeterResult } from '../types';

/**
 * Adaptive Learning Engine
 * Self-improving AI model that learns from test data and continuously enhances predictions
 */
export interface LearningData {
  timestamp: number;
  features: number[];
  actualResults: {
    responseTime: number;
    throughput: number;
    errorRate: number;
    concurrency: number;
  };
  predictions: {
    responseTime: number;
    throughput: number;
    errorRate: number;
  };
  accuracy: number;
  modelVersion: string;
}

export interface AdaptiveModel {
  id: string;
  type: 'response_time' | 'throughput' | 'error_rate' | 'capacity';
  version: number;
  accuracy: number;
  trainingSamples: number;
  lastUpdated: number;
  weights: number[];
  bias: number;
  learningRate: number;
  features: string[];
}

export interface LearningInsights {
  modelImprovements: {
    modelId: string;
    accuracyGain: number;
    samplesAdded: number;
    newFeatures: string[];
  }[];
  performanceTrends: {
    metric: string;
    trend: 'improving' | 'stable' | 'declining';
    improvementRate: number;
  }[];
  recommendations: string[];
  confidence: number;
}

export class AdaptiveLearningEngine {
  private models: Map<string, AdaptiveModel> = new Map();
  private learningData: LearningData[] = [];
  private modelHistory: Map<string, AdaptiveModel[]> = new Map();
  private isInitialized = false;
  private learningEnabled = true;
  private minSamplesForTraining = 10;
  private maxHistorySize = 1000;

  constructor() {
    this.initializeModels();
  }

  /**
   * Initialize adaptive models
   */
  private initializeModels() {
    console.log('🧠 Initializing Adaptive Learning Models...');
    
    // Response Time Prediction Model
    this.models.set('response_time', {
      id: 'response_time',
      type: 'response_time',
      version: 1,
      accuracy: 0.7,
      trainingSamples: 0,
      lastUpdated: Date.now(),
      weights: [0.1, 0.1, 0.1, 0.1, 0.1],
      bias: 0,
      learningRate: 0.01,
      features: ['concurrency', 'request_size', 'time_of_day', 'day_of_week', 'previous_response_time']
    });

    // Throughput Prediction Model
    this.models.set('throughput', {
      id: 'throughput',
      type: 'throughput',
      version: 1,
      accuracy: 0.7,
      trainingSamples: 0,
      lastUpdated: Date.now(),
      weights: [0.1, 0.1, 0.1, 0.1, 0.1],
      bias: 0,
      learningRate: 0.01,
      features: ['concurrency', 'response_time', 'error_rate', 'time_of_day', 'previous_throughput']
    });

    // Error Rate Prediction Model
    this.models.set('error_rate', {
      id: 'error_rate',
      type: 'error_rate',
      version: 1,
      accuracy: 0.7,
      trainingSamples: 0,
      lastUpdated: Date.now(),
      weights: [0.1, 0.1, 0.1, 0.1, 0.1],
      bias: 0,
      learningRate: 0.01,
      features: ['concurrency', 'response_time', 'throughput', 'time_of_day', 'previous_error_rate']
    });

    // Capacity Planning Model
    this.models.set('capacity', {
      id: 'capacity',
      type: 'capacity',
      version: 1,
      accuracy: 0.7,
      trainingSamples: 0,
      lastUpdated: Date.now(),
      weights: [0.1, 0.1, 0.1, 0.1, 0.1],
      bias: 0,
      learningRate: 0.01,
      features: ['current_load', 'response_time', 'error_rate', 'throughput', 'target_performance']
    });

    this.isInitialized = true;
    console.log('✅ Adaptive Learning Models initialized successfully');
  }

  /**
   * Learn from new test data and improve models
   */
  async learnFromTestData(analysis: JMeterAnalysis): Promise<LearningInsights> {
    if (!this.learningEnabled) {
      return this.generateDefaultInsights();
    }

    console.log('🎓 Learning from new test data...');
    
    // Extract features from test data
    const features = this.extractFeatures(analysis);
    const actualResults = this.extractActualResults(analysis);
    
    // Generate predictions using current models
    const predictions = this.generatePredictions(features);
    
    // Calculate accuracy and store learning data
    const accuracy = this.calculateAccuracy(predictions, actualResults);
    const learningData: LearningData = {
      timestamp: Date.now(),
      features,
      actualResults,
      predictions,
      accuracy,
      modelVersion: this.getCurrentModelVersion()
    };

    this.learningData.push(learningData);
    
    // Maintain history size
    if (this.learningData.length > this.maxHistorySize) {
      this.learningData = this.learningData.slice(-this.maxHistorySize);
    }

    // Update models if we have enough samples
    if (this.learningData.length >= this.minSamplesForTraining) {
      await this.updateModels();
    }

    // Generate learning insights
    const insights = this.generateLearningInsights();
    
    console.log(`📈 Learning completed. Models updated: ${insights.modelImprovements.length}`);
    return insights;
  }

  /**
   * Extract features from JMeter analysis
   */
  private extractFeatures(analysis: JMeterAnalysis): number[] {
    const results = analysis.results || [];
    if (results.length === 0) return [0, 0, 0, 0, 0];

    const avgResponseTime = results.reduce((sum, r) => sum + r.elapsed, 0) / results.length;
    const avgThroughput = results.reduce((sum, r) => sum + (r.bytes || 0), 0) / results.length;
    const errorRate = results.filter(r => !r.success).length / results.length;
    const maxConcurrency = Math.max(...results.map(r => r.allThreads || 1));
    
    const now = new Date();
    const timeOfDay = now.getHours() + now.getMinutes() / 60;
    const dayOfWeek = now.getDay();

    return [
      maxConcurrency,
      avgResponseTime,
      avgThroughput,
      timeOfDay,
      dayOfWeek
    ];
  }

  /**
   * Extract actual results from test data
   */
  private extractActualResults(analysis: JMeterAnalysis) {
    const results = analysis.results || [];
    if (results.length === 0) {
      return {
        responseTime: 0,
        throughput: 0,
        errorRate: 0,
        concurrency: 0
      };
    }

    return {
      responseTime: results.reduce((sum, r) => sum + r.elapsed, 0) / results.length,
      throughput: results.reduce((sum, r) => sum + (r.bytes || 0), 0) / results.length,
      errorRate: results.filter(r => !r.success).length / results.length,
      concurrency: Math.max(...results.map(r => r.allThreads || 1))
    };
  }

  /**
   * Generate predictions using current models
   */
  private generatePredictions(features: number[]) {
    const predictions = {
      responseTime: this.predictResponseTime(features),
      throughput: this.predictThroughput(features),
      errorRate: this.predictErrorRate(features)
    };

    return predictions;
  }

  /**
   * Predict response time using adaptive model
   */
  private predictResponseTime(features: number[]): number {
    const model = this.models.get('response_time');
    if (!model) return 1000;

    const prediction = this.linearPredict(model, features);
    return Math.max(0, prediction);
  }

  /**
   * Predict throughput using adaptive model
   */
  private predictThroughput(features: number[]): number {
    const model = this.models.get('throughput');
    if (!model) return 1000;

    const prediction = this.linearPredict(model, features);
    return Math.max(0, prediction);
  }

  /**
   * Predict error rate using adaptive model
   */
  private predictErrorRate(features: number[]): number {
    const model = this.models.get('error_rate');
    if (!model) return 0.05;

    const prediction = this.linearPredict(model, features);
    return Math.max(0, Math.min(1, prediction));
  }

  /**
   * Linear prediction using model weights
   */
  private linearPredict(model: AdaptiveModel, features: number[]): number {
    let prediction = model.bias;
    
    for (let i = 0; i < Math.min(model.weights.length, features.length); i++) {
      prediction += model.weights[i] * features[i];
    }
    
    return prediction;
  }

  /**
   * Calculate prediction accuracy
   */
  private calculateAccuracy(predictions: any, actualResults: any): number {
    const responseTimeError = Math.abs(predictions.responseTime - actualResults.responseTime) / actualResults.responseTime;
    const throughputError = Math.abs(predictions.throughput - actualResults.throughput) / Math.max(actualResults.throughput, 1);
    const errorRateError = Math.abs(predictions.errorRate - actualResults.errorRate);

    const avgError = (responseTimeError + throughputError + errorRateError) / 3;
    return Math.max(0, 1 - avgError);
  }

  /**
   * Update models using gradient descent
   */
  private async updateModels(): Promise<void> {
    console.log('🔄 Updating models with gradient descent...');

    // Update each model
    for (const [modelId, model] of this.models) {
      const updatedModel = await this.updateModel(model);
      
      // Store model history
      if (!this.modelHistory.has(modelId)) {
        this.modelHistory.set(modelId, []);
      }
      this.modelHistory.get(modelId)!.push({ ...model });
      
      // Update current model
      this.models.set(modelId, updatedModel);
    }
  }

  /**
   * Update individual model using gradient descent
   */
  private async updateModel(model: AdaptiveModel): Promise<AdaptiveModel> {
    const recentData = this.learningData.slice(-50); // Use last 50 samples
    if (recentData.length < 5) return model;

    const gradients = new Array(model.weights.length).fill(0);
    let totalLoss = 0;

    // Calculate gradients
    for (const data of recentData) {
      const prediction = this.linearPredict(model, data.features);
      let target = 0;

      // Set target based on model type
      switch (model.type) {
        case 'response_time':
          target = data.actualResults.responseTime;
          break;
        case 'throughput':
          target = data.actualResults.throughput;
          break;
        case 'error_rate':
          target = data.actualResults.errorRate;
          break;
        case 'capacity':
          target = data.actualResults.concurrency;
          break;
      }

      const error = prediction - target;
      totalLoss += error * error;

      // Update gradients
      for (let i = 0; i < model.weights.length; i++) {
        gradients[i] += 2 * error * data.features[i] / recentData.length;
      }
    }

    // Update weights and bias
    const newWeights = model.weights.map((weight, i) => 
      weight - model.learningRate * gradients[i]
    );
    
    const newBias = model.bias - model.learningRate * (totalLoss / recentData.length);

    // Calculate new accuracy
    const newAccuracy = this.calculateModelAccuracy(model.type, recentData);

    return {
      ...model,
      version: model.version + 1,
      weights: newWeights,
      bias: newBias,
      accuracy: newAccuracy,
      trainingSamples: model.trainingSamples + recentData.length,
      lastUpdated: Date.now()
    };
  }

  /**
   * Calculate model accuracy on recent data
   */
  private calculateModelAccuracy(modelType: string, data: LearningData[]): number {
    let totalAccuracy = 0;
    
    for (const sample of data) {
      const features = sample.features;
      let prediction = 0;
      let actual = 0;

      switch (modelType) {
        case 'response_time':
          prediction = this.predictResponseTime(features);
          actual = sample.actualResults.responseTime;
          break;
        case 'throughput':
          prediction = this.predictThroughput(features);
          actual = sample.actualResults.throughput;
          break;
        case 'error_rate':
          prediction = this.predictErrorRate(features);
          actual = sample.actualResults.errorRate;
          break;
      }

      const error = Math.abs(prediction - actual) / Math.max(actual, 1);
      totalAccuracy += Math.max(0, 1 - error);
    }

    return totalAccuracy / data.length;
  }

  /**
   * Generate learning insights
   */
  private generateLearningInsights(): LearningInsights {
    const modelImprovements = [];
    const performanceTrends = [];

    // Analyze model improvements
    for (const [modelId, model] of this.models) {
      const history = this.modelHistory.get(modelId) || [];
      if (history.length > 1) {
        const previousModel = history[history.length - 2];
        const accuracyGain = model.accuracy - previousModel.accuracy;
        
        modelImprovements.push({
          modelId,
          accuracyGain,
          samplesAdded: model.trainingSamples - previousModel.trainingSamples,
          newFeatures: model.features.filter(f => !previousModel.features.includes(f))
        });
      }
    }

    // Analyze performance trends
    const recentData = this.learningData.slice(-20);
    if (recentData.length >= 10) {
      const avgAccuracy = recentData.reduce((sum, d) => sum + d.accuracy, 0) / recentData.length;
      const olderData = this.learningData.slice(-40, -20);
      const olderAvgAccuracy = olderData.reduce((sum, d) => sum + d.accuracy, 0) / olderData.length;
      
      const improvementRate = avgAccuracy - olderAvgAccuracy;
      
      performanceTrends.push({
        metric: 'Overall Accuracy',
        trend: improvementRate > 0.05 ? 'improving' : improvementRate < -0.05 ? 'declining' : 'stable',
        improvementRate
      });
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations();

    return {
      modelImprovements,
      performanceTrends,
      recommendations,
      confidence: this.calculateOverallConfidence()
    };
  }

  /**
   * Generate recommendations based on learning progress
   */
  private generateRecommendations(): string[] {
    const recommendations = [];
    const totalSamples = this.learningData.length;

    if (totalSamples < 20) {
      recommendations.push('Continue testing to gather more training data');
      recommendations.push('Test with different concurrency levels');
      recommendations.push('Vary test scenarios to improve model diversity');
    } else if (totalSamples < 100) {
      recommendations.push('Models are learning well - consider testing edge cases');
      recommendations.push('Test during different times of day for temporal patterns');
      recommendations.push('Try stress testing to improve capacity predictions');
    } else {
      recommendations.push('Models have sufficient data - focus on optimization scenarios');
      recommendations.push('Test with production-like data for better accuracy');
      recommendations.push('Consider A/B testing different configurations');
    }

    // Add specific recommendations based on model performance
    for (const [modelId, model] of this.models) {
      if (model.accuracy < 0.6) {
        recommendations.push(`Improve ${modelId} model by testing more ${modelId} scenarios`);
      }
    }

    return recommendations;
  }

  /**
   * Calculate overall confidence in the learning system
   */
  private calculateOverallConfidence(): number {
    const avgAccuracy = Array.from(this.models.values())
      .reduce((sum, model) => sum + model.accuracy, 0) / this.models.size;
    
    const dataConfidence = Math.min(1, this.learningData.length / 100);
    const modelStability = this.calculateModelStability();
    
    return (avgAccuracy * 0.5 + dataConfidence * 0.3 + modelStability * 0.2);
  }

  /**
   * Calculate model stability based on recent changes
   */
  private calculateModelStability(): number {
    let totalStability = 0;
    let modelCount = 0;

    for (const [modelId, model] of this.models) {
      const history = this.modelHistory.get(modelId) || [];
      if (history.length >= 3) {
        const recentChanges = history.slice(-3);
        const stability = 1 - Math.abs(recentChanges[2].accuracy - recentChanges[0].accuracy);
        totalStability += stability;
        modelCount++;
      }
    }

    return modelCount > 0 ? totalStability / modelCount : 0.5;
  }

  /**
   * Get current model version
   */
  private getCurrentModelVersion(): string {
    const versions = Array.from(this.models.values()).map(m => m.version);
    return versions.join('.');
  }

  /**
   * Generate default insights when learning is disabled
   */
  private generateDefaultInsights(): LearningInsights {
    return {
      modelImprovements: [],
      performanceTrends: [],
      recommendations: ['Enable adaptive learning to improve model accuracy'],
      confidence: 0.5
    };
  }

  /**
   * Get model statistics
   */
  getModelStats() {
    const stats = {
      totalSamples: this.learningData.length,
      models: Array.from(this.models.values()).map(model => ({
        id: model.id,
        type: model.type,
        version: model.version,
        accuracy: model.accuracy,
        trainingSamples: model.trainingSamples,
        lastUpdated: new Date(model.lastUpdated).toISOString()
      })),
      learningEnabled: this.learningEnabled,
      overallConfidence: this.calculateOverallConfidence()
    };

    return stats;
  }

  /**
   * Enable/disable learning
   */
  setLearningEnabled(enabled: boolean) {
    this.learningEnabled = enabled;
    console.log(`🎓 Adaptive learning ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Reset all models to initial state
   */
  resetModels() {
    console.log('🔄 Resetting all adaptive models...');
    this.learningData = [];
    this.modelHistory.clear();
    this.initializeModels();
    console.log('✅ Models reset successfully');
  }

  /**
   * Export learning data for backup
   */
  exportLearningData(): LearningData[] {
    return [...this.learningData];
  }

  /**
   * Import learning data from backup
   */
  importLearningData(data: LearningData[]) {
    this.learningData = [...data];
    console.log(`📥 Imported ${data.length} learning samples`);
  }
}

export default AdaptiveLearningEngine;
