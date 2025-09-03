// API client for ML service
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

interface ModelTrainingRequest {
  features: number[][];
  labels: number[];
  options?: {
    modelType?: 'random-forest' | 'svm' | 'logistic-regression';
    testSize?: number;
    randomState?: number;
  };
}

interface ClusteringRequest {
  data: number[][];
  options?: {
    k?: number;
    maxIterations?: number;
    distanceFunction?: 'euclidean' | 'manhattan' | 'cosine';
  };
}

interface ModelInfo {
  id: string;
  type: string;
  trainedAt: string;
  metrics?: {
    accuracy?: number;
    precision?: number;
    recall?: number;
    f1?: number;
  };
}

class MLApi {
  private async makeRequest<T>(
    endpoint: string,
    method: string = 'GET',
    body?: any
  ): Promise<ApiResponse<T>> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      const token = localStorage.getItem('authToken');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/ml${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process ML request');
      }

      return { success: true, data };
    } catch (error) {
      console.error(`ML API Error (${endpoint}):`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  // Model Training
  async trainModel(request: ModelTrainingRequest): Promise<ApiResponse<{ modelId: string; metrics: any }>> {
    return this.makeRequest<{ modelId: string; metrics: any }>(
      '/train',
      'POST',
      request
    );
  }

  // Clustering
  async performClustering(
    data: number[][],
    options: ClusteringRequest['options'] = {}
  ): Promise<ApiResponse<{ clusters: number[]; centroids: number[][]; pca?: any }>> {
    return this.makeRequest<{ clusters: number[]; centroids: number[][]; pca?: any }>(
      '/cluster',
      'POST',
      { data, options }
    );
  }

  // List Models
  async listModels(): Promise<ApiResponse<ModelInfo[]>> {
    return this.makeRequest<ModelInfo[]>('/models');
  }

  // Get Model Details
  async getModel(modelId: string): Promise<ApiResponse<ModelInfo>> {
    return this.makeRequest<ModelInfo>(`/models/${modelId}`);
  }

  // Delete Model
  async deleteModel(modelId: string): Promise<ApiResponse<void>> {
    return this.makeRequest<void>(`/models/${modelId}`, 'DELETE');
  }

  // Predict using a trained model
  async predict(
    modelId: string,
    features: number[][]
  ): Promise<ApiResponse<{ predictions: number[] }>> {
    return this.makeRequest<{ predictions: number[] }>(
      `/${modelId}/predict`,
      'POST',
      { features }
    );
  }
}

// Export singleton instance
export const mlApi = new MLApi();

// Helper functions for easy access
export const trainModel = (features: number[][], labels: number[], options = {}) =>
  mlApi.trainModel({ features, labels, options });

export const performClustering = (data: number[][], options = {}) =>
  mlApi.performClustering(data, options);

export const listModels = () => mlApi.listModels();
export const getModel = (modelId: string) => mlApi.getModel(modelId);
export const deleteModel = (modelId: string) => mlApi.deleteModel(modelId);
export const predict = (modelId: string, features: number[][]) =>
  mlApi.predict(modelId, features);
