import { JMeterAnalysis } from '../types';
import { testResultsApi } from '../api/testResultsApi';
import { historicalPerformanceStorage, StoredPerformanceData } from '../utils/historicalPerformanceStorage';

export interface HistoricalTestResult {
  id: string;
  testName: string;
  fileName: string;
  timestamp: Date;
  analysis: JMeterAnalysis;
  metadata: {
    testEnvironment?: string;
    testType?: string;
    buildVersion?: string;
    userCount?: number;
    duration?: number;
    location?: string;
    branch?: string;
    commitId?: string;
    description?: string;
    jmeterVersion?: string;
    testPlan?: string;
  };
  tags: string[];
  isPublic?: boolean;
  userId?: string;
}

export interface HistoricalDataQuery {
  testName?: string;
  testEnvironment?: string;
  testType?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  limit?: number;
  skip?: number;
  sortBy?: 'timestamp' | 'testName' | 'responseTime' | 'errorRate';
  sortOrder?: 'asc' | 'desc';
}

export interface HistoricalDataStats {
  totalTests: number;
  uniqueTestNames: number;
  averageResponseTime: number;
  averageThroughput: number;
  averageErrorRate: number;
  testEnvironments: Record<string, number>;
  testTypes: Record<string, number>;
  tags: Record<string, number>;
  performanceTrend: {
    dates: string[];
    responseTimeAvg: number[];
    throughputAvg: number[];
    errorRateAvg: number[];
  };
  oldestTest?: Date;
  newestTest?: Date;
  storageUsed: number; // in KB
}

class HistoricalDataService {
  private useBackend = true;

  /**
   * Save a test result to historical storage
   */
  async saveTestResult(
    testName: string,
    fileName: string,
    analysis: JMeterAnalysis,
    metadata: HistoricalTestResult['metadata'] = {},
    tags: string[] = []
  ): Promise<{ success: boolean; id?: string; error?: string }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.saveTestResult(
          testName,
          fileName,
          analysis,
          metadata,
          tags
        );

        if (response.success && response.data?.id) {
          // Also save to localStorage as backup
          historicalPerformanceStorage.saveTestResult(testName, analysis, metadata);
          
          return {
            success: true,
            id: response.data.id
          };
        }
      }

      // Fallback to localStorage
      const id = historicalPerformanceStorage.saveTestResult(testName, analysis, metadata);
      return {
        success: true,
        id
      };

    } catch (error) {
      console.error('Failed to save test result:', error);
      
      // Try localStorage as final fallback
      try {
        const id = historicalPerformanceStorage.saveTestResult(testName, analysis, metadata);
        return {
          success: true,
          id,
          error: 'Saved to local storage only - backend unavailable'
        };
      } catch (localError) {
        return {
          success: false,
          error: 'Failed to save test result to both backend and local storage'
        };
      }
    }
  }

  /**
   * Get historical test results with filtering and pagination
   */
  async getHistoricalTests(query: HistoricalDataQuery = {}): Promise<{
    success: boolean;
    data?: HistoricalTestResult[];
    total?: number;
    error?: string;
  }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.getTestResults({
          testName: query.testName,
          testEnvironment: query.testEnvironment,
          testType: query.testType,
          dateRange: query.dateRange,
          tags: query.tags,
          limit: query.limit,
          skip: query.skip,
          sortBy: query.sortBy,
          sortOrder: query.sortOrder
        });

        if (response.success && response.data) {
          const historicalTests: HistoricalTestResult[] = response.data.map((test: any) => ({
            id: test.id,
            testName: test.testName,
            fileName: test.fileName,
            timestamp: new Date(test.timestamp),
            analysis: test.analysis,
            metadata: test.metadata || {},
            tags: test.tags || [],
            isPublic: test.isPublic,
            userId: test.userId
          }));

          return {
            success: true,
            data: historicalTests,
            total: response.data.length
          };
        }
      }

      // Fallback to localStorage
      const localTests = historicalPerformanceStorage.getAllStoredTests();
      let filteredTests = localTests;

      // Apply filters
      if (query.testName) {
        filteredTests = filteredTests.filter(test =>
          test.testName.toLowerCase().includes(query.testName!.toLowerCase())
        );
      }

      if (query.testEnvironment) {
        filteredTests = filteredTests.filter(test =>
          test.metadata.testEnvironment === query.testEnvironment
        );
      }

      if (query.testType) {
        filteredTests = filteredTests.filter(test =>
          test.metadata.testType === query.testType
        );
      }

      if (query.dateRange) {
        filteredTests = filteredTests.filter(test =>
          test.timestamp >= query.dateRange!.start.getTime() &&
          test.timestamp <= query.dateRange!.end.getTime()
        );
      }

      // Apply sorting
      filteredTests.sort((a, b) => {
        let aValue: any, bValue: any;

        switch (query.sortBy) {
          case 'testName':
            aValue = a.testName;
            bValue = b.testName;
            break;
          case 'responseTime':
            aValue = a.analysis.averageResponseTime;
            bValue = b.analysis.averageResponseTime;
            break;
          case 'errorRate':
            aValue = (a.analysis.totalErrors / a.analysis.totalSamples) * 100;
            bValue = (b.analysis.totalErrors / b.analysis.totalSamples) * 100;
            break;
          default:
            aValue = a.timestamp;
            bValue = b.timestamp;
        }

        if (query.sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });

      // Apply pagination
      const skip = query.skip || 0;
      const limit = query.limit || 50;
      const paginatedTests = filteredTests.slice(skip, skip + limit);

      const historicalTests: HistoricalTestResult[] = paginatedTests.map(test => ({
        id: test.id,
        testName: test.testName,
        fileName: 'local-storage.jtl',
        timestamp: new Date(test.timestamp),
        analysis: test.analysis,
        metadata: test.metadata,
        tags: [],
        isPublic: false
      }));

      return {
        success: true,
        data: historicalTests,
        total: filteredTests.length
      };

    } catch (error) {
      console.error('Failed to get historical tests:', error);
      return {
        success: false,
        error: 'Failed to retrieve historical test data'
      };
    }
  }

  /**
   * Get a specific test result by ID
   */
  async getTestResult(id: string): Promise<{
    success: boolean;
    data?: HistoricalTestResult;
    error?: string;
  }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.getTestResult(id);
        
        if (response.success && response.data) {
          const historicalTest: HistoricalTestResult = {
            id: response.data.id,
            testName: response.data.testName,
            fileName: response.data.fileName,
            timestamp: new Date(response.data.timestamp),
            analysis: response.data.analysis,
            metadata: response.data.metadata || {},
            tags: response.data.tags || [],
            isPublic: response.data.isPublic,
            userId: response.data.userId
          };

          return {
            success: true,
            data: historicalTest
          };
        }
      }

      // Fallback to localStorage
      const localTests = historicalPerformanceStorage.getAllStoredTests();
      const test = localTests.find(t => t.id === id);

      if (test) {
        const historicalTest: HistoricalTestResult = {
          id: test.id,
          testName: test.testName,
          fileName: 'local-storage.jtl',
          timestamp: new Date(test.timestamp),
          analysis: test.analysis,
          metadata: test.metadata,
          tags: [],
          isPublic: false
        };

        return {
          success: true,
          data: historicalTest
        };
      }

      return {
        success: false,
        error: 'Test result not found'
      };

    } catch (error) {
      console.error('Failed to get test result:', error);
      return {
        success: false,
        error: 'Failed to retrieve test result'
      };
    }
  }

  /**
   * Delete a test result
   */
  async deleteTestResult(id: string): Promise<{
    success: boolean;
    error?: string;
  }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.deleteTestResult(id);
        
        if (response.success) {
          // Also remove from localStorage if it exists
          historicalPerformanceStorage.deleteTestResult(id);
          
          return { success: true };
        }
      }

      // Fallback to localStorage
      const success = historicalPerformanceStorage.deleteTestResult(id);
      
      return {
        success,
        error: success ? undefined : 'Failed to delete test result'
      };

    } catch (error) {
      console.error('Failed to delete test result:', error);
      return {
        success: false,
        error: 'Failed to delete test result'
      };
    }
  }

  /**
   * Get historical data statistics
   */
  async getHistoricalStats(days: number = 30): Promise<{
    success: boolean;
    data?: HistoricalDataStats;
    error?: string;
  }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.getTestResultStats(days);
        
        if (response.success && response.data) {
          return {
            success: true,
            data: response.data
          };
        }
      }

      // Fallback to localStorage
      const localStats = historicalPerformanceStorage.getStorageStats();
      const trends = historicalPerformanceStorage.getPerformanceTrends(days);
      const allTests = historicalPerformanceStorage.getAllStoredTests();

      // Calculate statistics
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      
      const recentTests = allTests.filter(test => 
        test.timestamp >= cutoffDate.getTime()
      );

      const stats: HistoricalDataStats = {
        totalTests: recentTests.length,
        uniqueTestNames: [...new Set(recentTests.map(t => t.testName))].length,
        averageResponseTime: 0,
        averageThroughput: 0,
        averageErrorRate: 0,
        testEnvironments: {},
        testTypes: {},
        tags: {},
        performanceTrend: trends,
        oldestTest: localStats.oldestTest,
        newestTest: localStats.newestTest,
        storageUsed: localStats.dataSizeKB
      };

      if (recentTests.length > 0) {
        // Calculate averages
        stats.averageResponseTime = recentTests.reduce((sum, test) => 
          sum + test.analysis.averageResponseTime, 0
        ) / recentTests.length;

        stats.averageThroughput = recentTests.reduce((sum, test) => {
          const avgThroughput = test.analysis.stats.reduce((s, stat) => s + stat.throughput, 0) / test.analysis.stats.length;
          return sum + avgThroughput;
        }, 0) / recentTests.length;

        stats.averageErrorRate = recentTests.reduce((sum, test) => 
          sum + ((test.analysis.totalErrors / test.analysis.totalSamples) * 100), 0
        ) / recentTests.length;

        // Count environments and types
        recentTests.forEach(test => {
          if (test.metadata.testEnvironment) {
            stats.testEnvironments[test.metadata.testEnvironment] = 
              (stats.testEnvironments[test.metadata.testEnvironment] || 0) + 1;
          }
          if (test.metadata.testType) {
            stats.testTypes[test.metadata.testType] = 
              (stats.testTypes[test.metadata.testType] || 0) + 1;
          }
        });
      }

      return {
        success: true,
        data: stats
      };

    } catch (error) {
      console.error('Failed to get historical stats:', error);
      return {
        success: false,
        error: 'Failed to retrieve historical statistics'
      };
    }
  }

  /**
   * Get tests for comparison (excluding specified IDs)
   */
  async getTestsForComparison(
    excludeIds: string[] = [],
    limit: number = 20
  ): Promise<{
    success: boolean;
    data?: JMeterAnalysis[];
    error?: string;
  }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.getHistoricalAnalyses(excludeIds, limit);
        
        if (response.success && response.data) {
          return {
            success: true,
            data: response.data
          };
        }
      }

      // Fallback to localStorage
      const analyses = historicalPerformanceStorage.getHistoricalAnalyses(excludeIds);
      
      return {
        success: true,
        data: analyses.slice(0, limit)
      };

    } catch (error) {
      console.error('Failed to get tests for comparison:', error);
      return {
        success: false,
        error: 'Failed to retrieve comparison data'
      };
    }
  }

  /**
   * Get similar tests based on metadata
   */
  async getSimilarTests(
    metadata: HistoricalTestResult['metadata'],
    limit: number = 10
  ): Promise<{
    success: boolean;
    data?: HistoricalTestResult[];
    error?: string;
  }> {
    try {
      // Try backend first
      if (this.useBackend) {
        const response = await testResultsApi.getSimilarTests(metadata, limit);
        
        if (response.success && response.data) {
          const historicalTests: HistoricalTestResult[] = response.data.map((test: any) => ({
            id: test.id,
            testName: test.testName,
            fileName: test.fileName,
            timestamp: new Date(test.timestamp),
            analysis: test.analysis,
            metadata: test.metadata || {},
            tags: test.tags || [],
            isPublic: test.isPublic,
            userId: test.userId
          }));

          return {
            success: true,
            data: historicalTests
          };
        }
      }

      // Fallback to localStorage
      const similarTests = historicalPerformanceStorage.getSimilarTests(metadata, limit);
      
      const historicalTests: HistoricalTestResult[] = similarTests.map(test => ({
        id: test.id,
        testName: test.testName,
        fileName: 'local-storage.jtl',
        timestamp: new Date(test.timestamp),
        analysis: test.analysis,
        metadata: test.metadata,
        tags: [],
        isPublic: false
      }));

      return {
        success: true,
        data: historicalTests
      };

    } catch (error) {
      console.error('Failed to get similar tests:', error);
      return {
        success: false,
        error: 'Failed to retrieve similar tests'
      };
    }
  }

  /**
   * Export historical data
   */
  exportHistoricalData(): string {
    return historicalPerformanceStorage.exportData();
  }

  /**
   * Import historical data
   */
  importHistoricalData(jsonData: string): boolean {
    return historicalPerformanceStorage.importData(jsonData);
  }

  /**
   * Clear all historical data
   */
  async clearAllData(): Promise<{ success: boolean; error?: string }> {
    try {
      // Clear localStorage
      const localSuccess = historicalPerformanceStorage.clearAllData();
      
      // Note: We don't clear backend data automatically for safety
      // That would require a separate admin operation
      
      return {
        success: localSuccess,
        error: localSuccess ? undefined : 'Failed to clear local data'
      };

    } catch (error) {
      console.error('Failed to clear historical data:', error);
      return {
        success: false,
        error: 'Failed to clear historical data'
      };
    }
  }

  /**
   * Check backend connectivity
   */
  async checkBackendStatus(): Promise<{ available: boolean; error?: string }> {
    try {
      const response = await testResultsApi.checkDatabaseStatus();
      return {
        available: response.success,
        error: response.success ? undefined : response.error
      };
    } catch (error) {
      return {
        available: false,
        error: 'Backend unavailable'
      };
    }
  }

  /**
   * Set backend usage preference
   */
  setBackendUsage(useBackend: boolean) {
    this.useBackend = useBackend;
  }
}

// Export singleton instance
export const historicalDataService = new HistoricalDataService();

// Helper functions for easy access
export const saveHistoricalTest = (
  testName: string,
  fileName: string,
  analysis: JMeterAnalysis,
  metadata?: HistoricalTestResult['metadata'],
  tags?: string[]
) => historicalDataService.saveTestResult(testName, fileName, analysis, metadata, tags);

export const getHistoricalTests = (query?: HistoricalDataQuery) =>
  historicalDataService.getHistoricalTests(query);

export const getHistoricalStats = (days?: number) =>
  historicalDataService.getHistoricalStats(days);

export const getTestsForComparison = (excludeIds?: string[], limit?: number) =>
  historicalDataService.getTestsForComparison(excludeIds, limit);

export type { HistoricalTestResult, HistoricalDataQuery, HistoricalDataStats };