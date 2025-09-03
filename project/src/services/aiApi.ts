// AI API Service for connecting frontend AI dashboards with backend AI endpoints
import { JMeterAnalysis } from '../types';

// Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface AIInsightsRequest {
  analysisData: JMeterAnalysis;
  options?: {
    includePatterns?: boolean;
    includeAnomalies?: boolean;
    includePredictions?: boolean;
    includeRecommendations?: boolean;
  };
}

interface AIVisualizationRequest {
  analysisData: JMeterAnalysis;
  visualizationType?: 'comprehensive' | 'performance' | 'patterns' | 'trends';
}

interface AdaptiveLearningTrainingRequest {
  trainingData: Array<{
    timestamp: string;
    responseTime: number;
    throughput: number;
    errorRate: number;
    concurrency: number;
    metadata?: any;
  }>;
  modelType?: 'all' | 'responseTime' | 'throughput' | 'errorRate' | 'capacity';
}

interface AdaptiveLearningPredictionRequest {
  inputData: {
    concurrency: number;
    timestamp: string;
    metadata?: any;
  };
  modelType?: 'all' | 'responseTime' | 'throughput' | 'errorRate' | 'capacity';
}

class AIApi {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const token = localStorage.getItem('authToken');
      const headers = {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.error(`AI API request failed for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Generate AI insights for JMeter analysis data
   */
  async generateInsights(request: AIInsightsRequest): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/insights', {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Generate AI-powered visualizations
   */
  async generateVisualizations(request: AIVisualizationRequest): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/visualization', {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Train adaptive learning models
   */
  async trainAdaptiveModels(request: AdaptiveLearningTrainingRequest): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/adaptive-learning/train', {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Get adaptive learning model status
   */
  async getAdaptiveModels(modelType?: string): Promise<ApiResponse<any>> {
    const queryParams = modelType ? `?modelType=${modelType}` : '';
    return this.makeRequest(`/ai/adaptive-learning/models${queryParams}`);
  }

  /**
   * Make predictions using adaptive learning models
   */
  async makeAdaptivePredictions(request: AdaptiveLearningPredictionRequest): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/adaptive-learning/predict', {
      method: 'POST',
      body: JSON.stringify(request)
    });
  }

  /**
   * Reset adaptive learning models
   */
  async resetAdaptiveModels(modelType: string = 'all'): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/adaptive-learning/reset', {
      method: 'POST',
      body: JSON.stringify({ modelType })
    });
  }

  /**
   * Detect patterns in analysis data
   */
  async detectPatterns(
    analysisData: JMeterAnalysis,
    patternTypes: string[] = ['performance', 'error', 'temporal']
  ): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/patterns/detect', {
      method: 'POST',
      body: JSON.stringify({ analysisData, patternTypes })
    });
  }

  /**
   * Detect anomalies in analysis data
   */
  async detectAnomalies(
    analysisData: JMeterAnalysis,
    anomalyTypes: string[] = ['performance', 'error', 'statistical']
  ): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/anomalies/detect', {
      method: 'POST',
      body: JSON.stringify({ analysisData, anomalyTypes })
    });
  }

  /**
   * Generate predictions based on analysis data
   */
  async generatePredictions(
    analysisData: JMeterAnalysis,
    predictionTypes: string[] = ['performance', 'capacity', 'failure']
  ): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/predictions/generate', {
      method: 'POST',
      body: JSON.stringify({ analysisData, predictionTypes })
    });
  }

  /**
   * Generate AI recommendations for optimization
   */
  async generateRecommendations(
    analysisData: JMeterAnalysis,
    recommendationTypes: string[] = ['performance', 'security', 'optimization']
  ): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/recommendations/generate', {
      method: 'POST',
      body: JSON.stringify({ analysisData, recommendationTypes })
    });
  }

  /**
   * Check AI services health
   */
  async checkHealth(): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/health');
  }

  /**
   * Comprehensive AI analysis - combines multiple AI features
   */
  async comprehensiveAnalysis(analysisData: JMeterAnalysis): Promise<ApiResponse<any>> {
    try {
      // Run all AI analyses in parallel
      const [
        insightsResponse,
        visualizationsResponse,
        patternsResponse,
        anomaliesResponse,
        predictionsResponse,
        recommendationsResponse
      ] = await Promise.all([
        this.generateInsights({ analysisData }),
        this.generateVisualizations({ analysisData }),
        this.detectPatterns(analysisData),
        this.detectAnomalies(analysisData),
        this.generatePredictions(analysisData),
        this.generateRecommendations(analysisData)
      ]);

      // Combine results
      const comprehensiveResult = {
        insights: insightsResponse.data?.insights,
        visualizations: visualizationsResponse.data?.visualizations,
        patterns: patternsResponse.data?.patterns,
        anomalies: anomaliesResponse.data?.anomalies,
        predictions: predictionsResponse.data?.predictions,
        recommendations: recommendationsResponse.data?.recommendations,
        timestamp: new Date().toISOString()
      };

      return {
        success: true,
        data: comprehensiveResult
      };

    } catch (error) {
      console.error('Comprehensive AI analysis failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Real-time AI monitoring for live data
   */
  async realTimeAnalysis(liveData: any): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/realtime', {
      method: 'POST',
      body: JSON.stringify({ liveData })
    });
  }

  /**
   * Export AI analysis results
   */
  async exportAnalysis(analysisId: string, format: 'json' | 'csv' | 'pdf' = 'json'): Promise<ApiResponse<any>> {
    return this.makeRequest(`/ai/export/${analysisId}?format=${format}`);
  }

  /**
   * Get AI model performance metrics
   */
  async getModelMetrics(): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/metrics');
  }

  /**
   * Update AI model configuration
   */
  async updateModelConfig(config: any): Promise<ApiResponse<any>> {
    return this.makeRequest('/ai/config', {
      method: 'PUT',
      body: JSON.stringify(config)
    });
  }
}

// Create singleton instance
const aiApi = new AIApi();

export default aiApi;
