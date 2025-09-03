// API client for test results - works with both backend API and browser fallback
import { JMeterAnalysis } from '../types';
import { TestResultDocument, TestResultQuery, TestMetadata } from '../models/TestResult';

// Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';
const USE_LOCAL_STORAGE_FALLBACK = true;

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

class TestResultsApi {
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
      console.error(`API request failed for ${endpoint}:`, error);
      
      // Fallback to localStorage for development/offline mode
      if (USE_LOCAL_STORAGE_FALLBACK) {
        return this.handleLocalStorageFallback(endpoint, options);
      }
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private handleLocalStorageFallback<T>(
    endpoint: string,
    options: RequestInit
  ): ApiResponse<T> {
    console.log('Using localStorage fallback for:', endpoint);
    
    // For now, return success with empty data for most operations
    // In a real implementation, you'd implement localStorage-based CRUD operations here
    
    if (endpoint.includes('test-results') && options.method === 'POST') {
      // Save to localStorage
      const testData = JSON.parse(options.body as string);
      const existingData = JSON.parse(localStorage.getItem('test_results') || '[]');
      existingData.push({ ...testData, id: Date.now().toString() });
      localStorage.setItem('test_results', JSON.stringify(existingData));
      
      return { success: true, data: { id: Date.now().toString() } as T };
    }
    
    if (endpoint.includes('test-results') && options.method === 'GET') {
      // Get from localStorage
      const existingData = JSON.parse(localStorage.getItem('test_results') || '[]');
      return { success: true, data: existingData as T };
    }
    
    return { success: true, data: [] as T };
  }

  /**
   * Save a test result
   */
  async saveTestResult(
    testName: string,
    fileName: string,
    analysis: JMeterAnalysis,
    metadata: TestMetadata = {},
    tags: string[] = []
  ): Promise<ApiResponse<{ id: string }>> {
    return this.makeRequest('/test-results', {
      method: 'POST',
      body: JSON.stringify({
        testName,
        fileName,
        analysis,
        metadata,
        tags
      })
    });
  }

  /**
   * Get test results with filtering
   */
  async getTestResults(query: TestResultQuery = {}): Promise<ApiResponse<TestResultDocument[]>> {
    const searchParams = new URLSearchParams();
    
    if (query.testName) searchParams.append('testName', query.testName);
    if (query.testEnvironment) searchParams.append('testEnvironment', query.testEnvironment);
    if (query.testType) searchParams.append('testType', query.testType);
    if (query.tags) searchParams.append('tags', query.tags.join(','));
    if (query.limit) searchParams.append('limit', query.limit.toString());
    if (query.skip) searchParams.append('skip', query.skip.toString());
    if (query.sortBy) searchParams.append('sortBy', query.sortBy);
    if (query.sortOrder) searchParams.append('sortOrder', query.sortOrder);
    
    if (query.dateRange) {
      searchParams.append('startDate', query.dateRange.start.toISOString());
      searchParams.append('endDate', query.dateRange.end.toISOString());
    }

    const queryString = searchParams.toString();
    const endpoint = `/test-results${queryString ? `?${queryString}` : ''}`;
    
    return this.makeRequest(endpoint);
  }

  /**
   * Get a specific test result
   */
  async getTestResult(id: string): Promise<ApiResponse<TestResultDocument>> {
    return this.makeRequest(`/test-results/${id}`);
  }

  /**
   * Get historical analyses for comparison
   */
  async getHistoricalAnalyses(
    excludeIds: string[] = [],
    limit: number = 20
  ): Promise<ApiResponse<JMeterAnalysis[]>> {
    const searchParams = new URLSearchParams();
    if (excludeIds.length > 0) searchParams.append('exclude', excludeIds.join(','));
    searchParams.append('limit', limit.toString());
    
    const queryString = searchParams.toString();
    const endpoint = `/test-results/historical${queryString ? `?${queryString}` : ''}`;
    
    return this.makeRequest(endpoint);
  }

  /**
   * Get test result statistics
   */
  async getTestResultStats(days: number = 30): Promise<ApiResponse<any>> {
    return this.makeRequest(`/test-results/stats?days=${days}`);
  }

  /**
   * Update test result
   */
  async updateTestResult(
    id: string,
    updates: Partial<Pick<TestResultDocument, 'testName' | 'metadata' | 'tags' | 'isPublic'>>
  ): Promise<ApiResponse<{ success: boolean }>> {
    return this.makeRequest(`/test-results/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
  }

  /**
   * Delete test result
   */
  async deleteTestResult(id: string): Promise<ApiResponse<{ success: boolean }>> {
    return this.makeRequest(`/test-results/${id}`, {
      method: 'DELETE'
    });
  }

  /**
   * Get similar tests
   */
  async getSimilarTests(
    metadata: TestMetadata,
    limit: number = 10
  ): Promise<ApiResponse<TestResultDocument[]>> {
    const searchParams = new URLSearchParams();
    if (metadata.testEnvironment) searchParams.append('testEnvironment', metadata.testEnvironment);
    if (metadata.testType) searchParams.append('testType', metadata.testType);
    searchParams.append('limit', limit.toString());
    
    const queryString = searchParams.toString();
    const endpoint = `/test-results/similar${queryString ? `?${queryString}` : ''}`;
    
    return this.makeRequest(endpoint);
  }

  /**
   * Check database connection status
   */
  async checkDatabaseStatus(): Promise<ApiResponse<{ status: string; message: string }>> {
    return this.makeRequest('/health/database');
  }
}

// Export singleton instance
export const testResultsApi = new TestResultsApi();

// Helper functions for easy access
export const saveTestResultApi = (
  testName: string,
  fileName: string,
  analysis: JMeterAnalysis,
  metadata?: TestMetadata,
  tags?: string[]
) => testResultsApi.saveTestResult(testName, fileName, analysis, metadata, tags);

export const getTestResultsApi = (query?: TestResultQuery) => 
  testResultsApi.getTestResults(query);

export const getTestResultApi = (id: string) => 
  testResultsApi.getTestResult(id);

export const getHistoricalAnalysesApi = (excludeIds?: string[], limit?: number) => 
  testResultsApi.getHistoricalAnalyses(excludeIds, limit);

export const getTestResultStatsApi = (days?: number) => 
  testResultsApi.getTestResultStats(days);

export { TestResultsApi };