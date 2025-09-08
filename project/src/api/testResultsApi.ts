// API client for test results - works with both backend API and in-memory storage fallback
import { JMeterAnalysis } from '../types';
import { TestResultDocument, TestResultQuery, TestMetadata } from '../models/TestResult';
import { inMemoryStorageService } from '../services/inMemoryStorageService';

// Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';
const USE_IN_MEMORY_FALLBACK = true;
const FALLBACK_TIMEOUT = 5000; // 5 seconds timeout for API calls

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

      // Create a timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), FALLBACK_TIMEOUT);
      });

      // Race between fetch and timeout
      const response = await Promise.race([
        fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers,
        }),
        timeoutPromise
      ]);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error) {
      console.warn(`🔄 API request failed for ${endpoint}, using in-memory fallback:`, error);
      
      // Fallback to in-memory storage for offline/database failure mode
      if (USE_IN_MEMORY_FALLBACK) {
        return this.handleInMemoryFallback(endpoint, options);
      }
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private async handleInMemoryFallback<T>(
    endpoint: string,
    options: RequestInit
  ): Promise<ApiResponse<T>> {
    console.log('💾 Using in-memory storage fallback for:', endpoint);
    
    try {
      // Handle different API endpoints with in-memory storage
      if (endpoint === '/test-results' && options.method === 'POST') {
        const { testName, fileName, analysis, metadata, tags } = JSON.parse(options.body as string);
        const result = await inMemoryStorageService.saveTestResult(testName, fileName, analysis, metadata, tags);
        return { success: true, data: result as T };
      }
      
      if (endpoint.startsWith('/test-results') && (options.method === 'GET' || !options.method)) {
        if (endpoint.includes('/historical')) {
          // Handle historical analyses request
          const url = new URL(`http://localhost${endpoint}`);
          const excludeParam = url.searchParams.get('exclude');
          const limitParam = url.searchParams.get('limit');
          
          const excludeIds = excludeParam ? excludeParam.split(',') : [];
          const limit = limitParam ? parseInt(limitParam) : 20;
          
          const result = await inMemoryStorageService.getHistoricalAnalyses(excludeIds, limit);
          return { success: true, data: result as T };
        }
        
        if (endpoint.includes('/stats')) {
          // Handle stats request
          const url = new URL(`http://localhost${endpoint}`);
          const daysParam = url.searchParams.get('days');
          const days = daysParam ? parseInt(daysParam) : 30;
          
          const result = await inMemoryStorageService.getTestResultStats(days);
          return { success: true, data: result as T };
        }
        
        if (endpoint.includes('/similar')) {
          // Handle similar tests request
          const url = new URL(`http://localhost${endpoint}`);
          const testEnvironment = url.searchParams.get('testEnvironment');
          const testType = url.searchParams.get('testType');
          const limitParam = url.searchParams.get('limit');
          
          const metadata: TestMetadata = {};
          if (testEnvironment) metadata.testEnvironment = testEnvironment;
          if (testType) metadata.testType = testType;
          
          const limit = limitParam ? parseInt(limitParam) : 10;
          const result = await inMemoryStorageService.getSimilarTests(metadata, limit);
          return { success: true, data: result as T };
        }
        
        if (endpoint.match(/\/test-results\/[^/]+$/)) {
          // Handle single test result request
          const id = endpoint.split('/').pop()!;
          const result = await inMemoryStorageService.getTestResult(id);
          return { success: true, data: result as T };
        }
        
        // Handle general test results query
        const url = new URL(`http://localhost${endpoint}`);
        const query: TestResultQuery = {};
        
        if (url.searchParams.get('testName')) query.testName = url.searchParams.get('testName')!;
        if (url.searchParams.get('testEnvironment')) query.testEnvironment = url.searchParams.get('testEnvironment')!;
        if (url.searchParams.get('testType')) query.testType = url.searchParams.get('testType')!;
        if (url.searchParams.get('tags')) query.tags = url.searchParams.get('tags')!.split(',');
        if (url.searchParams.get('limit')) query.limit = parseInt(url.searchParams.get('limit')!);
        if (url.searchParams.get('skip')) query.skip = parseInt(url.searchParams.get('skip')!);
        if (url.searchParams.get('sortBy')) query.sortBy = url.searchParams.get('sortBy')!;
        if (url.searchParams.get('sortOrder')) query.sortOrder = url.searchParams.get('sortOrder') as 'asc' | 'desc';
        
        if (url.searchParams.get('startDate') && url.searchParams.get('endDate')) {
          query.dateRange = {
            start: new Date(url.searchParams.get('startDate')!),
            end: new Date(url.searchParams.get('endDate')!)
          };
        }
        
        const result = await inMemoryStorageService.getTestResults(query);
        return { success: true, data: result as T };
      }
      
      if (endpoint.match(/\/test-results\/[^/]+$/) && options.method === 'PUT') {
        const id = endpoint.split('/').pop()!;
        const updates = JSON.parse(options.body as string);
        const result = await inMemoryStorageService.updateTestResult(id, updates);
        return { success: true, data: result as T };
      }
      
      if (endpoint.match(/\/test-results\/[^/]+$/) && options.method === 'DELETE') {
        const id = endpoint.split('/').pop()!;
        const result = await inMemoryStorageService.deleteTestResult(id);
        return { success: true, data: result as T };
      }
      
      if (endpoint === '/health/database') {
        // Return offline status for database health check
        const storageInfo = inMemoryStorageService.getStorageInfo();
        return {
          success: true,
          data: {
            status: 'offline',
            message: 'Using in-memory storage fallback',
            details: {
              mode: 'in-memory',
              testResults: storageInfo.testResultsCount,
              historicalAnalyses: storageInfo.historicalAnalysesCount,
              lastUpdated: storageInfo.lastUpdated,
              storageSize: `${(storageInfo.storageSize / 1024).toFixed(2)} KB`
            }
          } as T
        };
      }
      
      // Default fallback
      return { success: true, data: [] as T };
    } catch (error) {
      console.error('❌ In-memory fallback failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'In-memory storage error'
      };
    }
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