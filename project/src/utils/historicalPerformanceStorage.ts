import { JMeterAnalysis } from '../types';

interface StoredPerformanceData {
  id: string;
  timestamp: number;
  testName: string;
  analysis: JMeterAnalysis;
  metadata: {
    testEnvironment?: string;
    testType?: string;
    buildVersion?: string;
    userCount?: number;
    duration?: number;
  };
}

class HistoricalPerformanceStorage {
  private readonly STORAGE_KEY = 'jmeter_historical_performance';
  private readonly MAX_STORED_TESTS = 50; // Limit storage to prevent localStorage overflow

  /**
   * Save a performance test result to historical storage
   */
  saveTestResult(
    testName: string, 
    analysis: JMeterAnalysis, 
    metadata: StoredPerformanceData['metadata'] = {}
  ): string {
    const testData: StoredPerformanceData = {
      id: this.generateId(),
      timestamp: Date.now(),
      testName,
      analysis,
      metadata
    };

    const existingData = this.getAllStoredTests();
    const updatedData = [testData, ...existingData].slice(0, this.MAX_STORED_TESTS);
    
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedData));
      console.log(`Saved test result: ${testName} (${testData.id})`);
      return testData.id;
    } catch (error) {
      console.error('Failed to save test result to localStorage:', error);
      // If localStorage is full, try removing oldest entries
      this.cleanupOldEntries();
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedData.slice(0, 25)));
        return testData.id;
      } catch (secondError) {
        console.error('Failed to save after cleanup:', secondError);
        throw new Error('Unable to save test result - storage full');
      }
    }
  }

  /**
   * Get all stored test results
   */
  getAllStoredTests(): StoredPerformanceData[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to load historical data:', error);
      return [];
    }
  }

  /**
   * Get historical analyses for comparison
   */
  getHistoricalAnalyses(excludeIds: string[] = []): JMeterAnalysis[] {
    const storedTests = this.getAllStoredTests();
    return storedTests
      .filter(test => !excludeIds.includes(test.id))
      .map(test => test.analysis)
      .slice(0, 20); // Limit to last 20 tests for performance
  }

  /**
   * Get test results within a date range
   */
  getTestsInDateRange(startDate: Date, endDate: Date): StoredPerformanceData[] {
    const allTests = this.getAllStoredTests();
    return allTests.filter(test => 
      test.timestamp >= startDate.getTime() && 
      test.timestamp <= endDate.getTime()
    );
  }

  /**
   * Get test results by name pattern
   */
  getTestsByName(namePattern: string): StoredPerformanceData[] {
    const allTests = this.getAllStoredTests();
    const regex = new RegExp(namePattern, 'i');
    return allTests.filter(test => regex.test(test.testName));
  }

  /**
   * Get similar tests for comparison (same test type/environment)
   */
  getSimilarTests(
    currentMetadata: StoredPerformanceData['metadata'], 
    limit: number = 10
  ): StoredPerformanceData[] {
    const allTests = this.getAllStoredTests();
    
    return allTests
      .filter(test => {
        // Match by test environment and type if available
        if (currentMetadata.testEnvironment && test.metadata.testEnvironment) {
          return test.metadata.testEnvironment === currentMetadata.testEnvironment;
        }
        if (currentMetadata.testType && test.metadata.testType) {
          return test.metadata.testType === currentMetadata.testType;
        }
        return true; // Include all if no specific metadata
      })
      .slice(0, limit);
  }

  /**
   * Delete a specific test result
   */
  deleteTestResult(id: string): boolean {
    try {
      const existingData = this.getAllStoredTests();
      const filteredData = existingData.filter(test => test.id !== id);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredData));
      return true;
    } catch (error) {
      console.error('Failed to delete test result:', error);
      return false;
    }
  }

  /**
   * Clear all historical data
   */
  clearAllData(): boolean {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Failed to clear historical data:', error);
      return false;
    }
  }

  /**
   * Get storage statistics
   */
  getStorageStats() {
    const allTests = this.getAllStoredTests();
    const dataSize = JSON.stringify(allTests).length;
    const oldestTest = allTests.length > 0 ? new Date(allTests[allTests.length - 1].timestamp) : null;
    const newestTest = allTests.length > 0 ? new Date(allTests[0].timestamp) : null;

    return {
      totalTests: allTests.length,
      dataSizeBytes: dataSize,
      dataSizeKB: Math.round(dataSize / 1024),
      oldestTest,
      newestTest,
      storageUsagePercent: Math.round((dataSize / (5 * 1024 * 1024)) * 100) // Assuming 5MB localStorage limit
    };
  }

  /**
   * Export historical data for backup
   */
  exportData(): string {
    const allTests = this.getAllStoredTests();
    return JSON.stringify({
      exportDate: new Date().toISOString(),
      version: '1.0',
      data: allTests
    }, null, 2);
  }

  /**
   * Import historical data from backup
   */
  importData(jsonData: string): boolean {
    try {
      const importedData = JSON.parse(jsonData);
      if (importedData.data && Array.isArray(importedData.data)) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(importedData.data));
        return true;
      }
      throw new Error('Invalid data format');
    } catch (error) {
      console.error('Failed to import data:', error);
      return false;
    }
  }

  /**
   * Get performance trends over time
   */
  getPerformanceTrends(days: number = 30): {
    dates: string[];
    responseTimeAvg: number[];
    throughputAvg: number[];
    errorRateAvg: number[];
  } {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const recentTests = this.getTestsInDateRange(cutoffDate, new Date());
    
    // Group by day and calculate averages
    const dailyData: Record<string, {
      responseTime: number[];
      throughput: number[];
      errorRate: number[];
    }> = {};

    recentTests.forEach(test => {
      const date = new Date(test.timestamp).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = { responseTime: [], throughput: [], errorRate: [] };
      }
      
      dailyData[date].responseTime.push(test.analysis.averageResponseTime);
      
      const avgThroughput = test.analysis.stats.reduce((sum, s) => sum + s.throughput, 0) / test.analysis.stats.length;
      dailyData[date].throughput.push(avgThroughput);
      
      const errorRate = (test.analysis.totalErrors / test.analysis.totalSamples) * 100;
      dailyData[date].errorRate.push(errorRate);
    });

    const dates = Object.keys(dailyData).sort();
    const responseTimeAvg = dates.map(date => 
      dailyData[date].responseTime.reduce((sum, val) => sum + val, 0) / dailyData[date].responseTime.length
    );
    const throughputAvg = dates.map(date => 
      dailyData[date].throughput.reduce((sum, val) => sum + val, 0) / dailyData[date].throughput.length
    );
    const errorRateAvg = dates.map(date => 
      dailyData[date].errorRate.reduce((sum, val) => sum + val, 0) / dailyData[date].errorRate.length
    );

    return { dates, responseTimeAvg, throughputAvg, errorRateAvg };
  }

  private generateId(): string {
    return `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private cleanupOldEntries(): void {
    try {
      const existingData = this.getAllStoredTests();
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 90); // Keep only last 90 days
      
      const filteredData = existingData.filter(test => test.timestamp > cutoffDate.getTime());
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredData));
      
      console.log(`Cleaned up old entries. Removed ${existingData.length - filteredData.length} old tests.`);
    } catch (error) {
      console.error('Failed to cleanup old entries:', error);
    }
  }
}

// Export singleton instance
export const historicalPerformanceStorage = new HistoricalPerformanceStorage();

// Helper functions for easy access
export const savePerformanceTest = (
  testName: string, 
  analysis: JMeterAnalysis, 
  metadata?: StoredPerformanceData['metadata']
) => {
  return historicalPerformanceStorage.saveTestResult(testName, analysis, metadata);
};

export const getHistoricalAnalyses = (excludeIds?: string[]) => {
  return historicalPerformanceStorage.getHistoricalAnalyses(excludeIds);
};

export const getStorageStats = () => {
  return historicalPerformanceStorage.getStorageStats();
};

export type { StoredPerformanceData };