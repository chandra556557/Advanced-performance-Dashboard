/**
 * In-Memory Storage Service with localStorage persistence
 * Provides a complete fallback mechanism when database connection fails
 */

import { JMeterAnalysis } from '../types';
import { TestResultDocument, TestResultQuery, TestMetadata } from '../models/TestResult';

interface StorageData {
  testResults: TestResultDocument[];
  historicalAnalyses: JMeterAnalysis[];
  stats: any;
  lastUpdated: string;
  version: string;
}

interface InMemoryCache {
  data: StorageData;
  isInitialized: boolean;
  lastSyncTime: number;
}

class InMemoryStorageService {
  private cache: InMemoryCache = {
    data: {
      testResults: [],
      historicalAnalyses: [],
      stats: null,
      lastUpdated: new Date().toISOString(),
      version: '1.0.0'
    },
    isInitialized: false,
    lastSyncTime: 0
  };

  private readonly STORAGE_KEY = 'jmeter_dashboard_data';
  private readonly BACKUP_KEY = 'jmeter_dashboard_backup';
  private readonly MAX_STORAGE_SIZE = 50 * 1024 * 1024; // 50MB limit
  private readonly SYNC_INTERVAL = 5000; // 5 seconds

  constructor() {
    this.initializeStorage();
    this.startPeriodicSync();
  }

  /**
   * Initialize storage from localStorage
   */
  private initializeStorage(): void {
    try {
      const storedData = localStorage.getItem(this.STORAGE_KEY);
      if (storedData) {
        const parsedData = JSON.parse(storedData) as StorageData;
        this.cache.data = {
          ...this.cache.data,
          ...parsedData
        };
        console.log('✅ In-memory storage initialized from localStorage');
      }
    } catch (error) {
      console.warn('⚠️ Failed to initialize from localStorage:', error);
      this.loadFromBackup();
    }
    
    this.cache.isInitialized = true;
    this.cache.lastSyncTime = Date.now();
  }

  /**
   * Load data from backup storage
   */
  private loadFromBackup(): void {
    try {
      const backupData = localStorage.getItem(this.BACKUP_KEY);
      if (backupData) {
        const parsedData = JSON.parse(backupData) as StorageData;
        this.cache.data = { ...this.cache.data, ...parsedData };
        console.log('✅ Loaded data from backup storage');
      }
    } catch (error) {
      console.warn('⚠️ Failed to load from backup:', error);
    }
  }

  /**
   * Persist data to localStorage with compression and error handling
   */
  private persistToStorage(): void {
    try {
      const dataString = JSON.stringify(this.cache.data);
      
      // Check storage size limit
      if (dataString.length > this.MAX_STORAGE_SIZE) {
        this.cleanupOldData();
        return this.persistToStorage(); // Retry after cleanup
      }

      // Save to primary storage
      localStorage.setItem(this.STORAGE_KEY, dataString);
      
      // Create backup
      localStorage.setItem(this.BACKUP_KEY, dataString);
      
      this.cache.data.lastUpdated = new Date().toISOString();
      this.cache.lastSyncTime = Date.now();
      
      console.log('💾 Data persisted to localStorage');
    } catch (error) {
      console.error('❌ Failed to persist data:', error);
      this.handleStorageError(error);
    }
  }

  /**
   * Clean up old data to free storage space
   */
  private cleanupOldData(): void {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Remove test results older than 30 days
    this.cache.data.testResults = this.cache.data.testResults.filter(
      result => new Date(result.createdAt) > thirtyDaysAgo
    );
    
    // Keep only the latest 50 historical analyses
    this.cache.data.historicalAnalyses = this.cache.data.historicalAnalyses
      .sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime())
      .slice(0, 50);
    
    console.log('🧹 Cleaned up old data to free storage space');
  }

  /**
   * Handle storage errors
   */
  private handleStorageError(error: any): void {
    if (error.name === 'QuotaExceededError') {
      console.warn('⚠️ Storage quota exceeded, cleaning up old data');
      this.cleanupOldData();
      this.persistToStorage();
    } else {
      console.error('❌ Storage error:', error);
    }
  }

  /**
   * Start periodic sync to localStorage
   */
  private startPeriodicSync(): void {
    setInterval(() => {
      if (Date.now() - this.cache.lastSyncTime > this.SYNC_INTERVAL) {
        this.persistToStorage();
      }
    }, this.SYNC_INTERVAL);
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Save test result to in-memory storage
   */
  async saveTestResult(
    testName: string,
    fileName: string,
    analysis: JMeterAnalysis,
    metadata: TestMetadata = {},
    tags: string[] = []
  ): Promise<{ id: string }> {
    const id = this.generateId();
    const now = new Date().toISOString();
    
    const testResult: TestResultDocument = {
      id,
      testName,
      fileName,
      analysis,
      metadata,
      tags,
      createdAt: now,
      updatedAt: now,
      isPublic: false
    };

    this.cache.data.testResults.unshift(testResult);
    
    // Also add to historical analyses for AI features
    this.cache.data.historicalAnalyses.unshift({
      ...analysis,
      id,
      timestamp: now
    });

    this.persistToStorage();
    
    console.log(`💾 Saved test result: ${testName} (ID: ${id})`);
    return { id };
  }

  /**
   * Get test results with filtering and pagination
   */
  async getTestResults(query: TestResultQuery = {}): Promise<TestResultDocument[]> {
    let results = [...this.cache.data.testResults];

    // Apply filters
    if (query.testName) {
      results = results.filter(r => 
        r.testName.toLowerCase().includes(query.testName!.toLowerCase())
      );
    }

    if (query.testEnvironment) {
      results = results.filter(r => 
        r.metadata?.testEnvironment === query.testEnvironment
      );
    }

    if (query.testType) {
      results = results.filter(r => 
        r.metadata?.testType === query.testType
      );
    }

    if (query.tags && query.tags.length > 0) {
      results = results.filter(r => 
        query.tags!.some(tag => r.tags.includes(tag))
      );
    }

    if (query.dateRange) {
      results = results.filter(r => {
        const createdAt = new Date(r.createdAt);
        return createdAt >= query.dateRange!.start && createdAt <= query.dateRange!.end;
      });
    }

    // Apply sorting
    if (query.sortBy) {
      results.sort((a, b) => {
        const aVal = this.getNestedValue(a, query.sortBy!);
        const bVal = this.getNestedValue(b, query.sortBy!);
        
        if (query.sortOrder === 'desc') {
          return bVal > aVal ? 1 : -1;
        }
        return aVal > bVal ? 1 : -1;
      });
    }

    // Apply pagination
    const skip = query.skip || 0;
    const limit = query.limit || results.length;
    
    return results.slice(skip, skip + limit);
  }

  /**
   * Get a specific test result by ID
   */
  async getTestResult(id: string): Promise<TestResultDocument | null> {
    return this.cache.data.testResults.find(r => r.id === id) || null;
  }

  /**
   * Get historical analyses for AI features
   */
  async getHistoricalAnalyses(
    excludeIds: string[] = [],
    limit: number = 20
  ): Promise<JMeterAnalysis[]> {
    return this.cache.data.historicalAnalyses
      .filter(analysis => !excludeIds.includes(analysis.id || ''))
      .slice(0, limit);
  }

  /**
   * Get test result statistics
   */
  async getTestResultStats(days: number = 30): Promise<any> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    const recentResults = this.cache.data.testResults.filter(
      r => new Date(r.createdAt) > cutoffDate
    );

    const stats = {
      totalTests: recentResults.length,
      totalRequests: recentResults.reduce((sum, r) => sum + (r.analysis.summary?.totalRequests || 0), 0),
      averageResponseTime: 0,
      errorRate: 0,
      testsPerDay: {},
      topEndpoints: [],
      performanceTrends: []
    };

    if (recentResults.length > 0) {
      const totalResponseTime = recentResults.reduce(
        (sum, r) => sum + (r.analysis.summary?.averageResponseTime || 0), 0
      );
      stats.averageResponseTime = totalResponseTime / recentResults.length;

      const totalErrors = recentResults.reduce(
        (sum, r) => sum + (r.analysis.summary?.errorCount || 0), 0
      );
      stats.errorRate = (totalErrors / stats.totalRequests) * 100;
    }

    this.cache.data.stats = stats;
    return stats;
  }

  /**
   * Update test result
   */
  async updateTestResult(
    id: string,
    updates: Partial<Pick<TestResultDocument, 'testName' | 'metadata' | 'tags' | 'isPublic'>>
  ): Promise<{ success: boolean }> {
    const index = this.cache.data.testResults.findIndex(r => r.id === id);
    
    if (index === -1) {
      return { success: false };
    }

    this.cache.data.testResults[index] = {
      ...this.cache.data.testResults[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.persistToStorage();
    return { success: true };
  }

  /**
   * Delete test result
   */
  async deleteTestResult(id: string): Promise<{ success: boolean }> {
    const initialLength = this.cache.data.testResults.length;
    
    this.cache.data.testResults = this.cache.data.testResults.filter(r => r.id !== id);
    this.cache.data.historicalAnalyses = this.cache.data.historicalAnalyses.filter(
      a => a.id !== id
    );

    const success = this.cache.data.testResults.length < initialLength;
    
    if (success) {
      this.persistToStorage();
      console.log(`🗑️ Deleted test result: ${id}`);
    }

    return { success };
  }

  /**
   * Get similar tests based on metadata
   */
  async getSimilarTests(
    metadata: TestMetadata,
    limit: number = 10
  ): Promise<TestResultDocument[]> {
    return this.cache.data.testResults
      .filter(r => {
        if (metadata.testEnvironment && r.metadata?.testEnvironment === metadata.testEnvironment) {
          return true;
        }
        if (metadata.testType && r.metadata?.testType === metadata.testType) {
          return true;
        }
        return false;
      })
      .slice(0, limit);
  }

  /**
   * Get storage information
   */
  getStorageInfo(): {
    isInitialized: boolean;
    testResultsCount: number;
    historicalAnalysesCount: number;
    lastUpdated: string;
    storageSize: number;
    isOnline: boolean;
  } {
    const dataString = JSON.stringify(this.cache.data);
    
    return {
      isInitialized: this.cache.isInitialized,
      testResultsCount: this.cache.data.testResults.length,
      historicalAnalysesCount: this.cache.data.historicalAnalyses.length,
      lastUpdated: this.cache.data.lastUpdated,
      storageSize: dataString.length,
      isOnline: false // Always false for in-memory storage
    };
  }

  /**
   * Clear all data (for testing/reset purposes)
   */
  async clearAllData(): Promise<void> {
    this.cache.data = {
      testResults: [],
      historicalAnalyses: [],
      stats: null,
      lastUpdated: new Date().toISOString(),
      version: '1.0.0'
    };
    
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.BACKUP_KEY);
    
    console.log('🧹 All in-memory data cleared');
  }

  /**
   * Export data for backup
   */
  exportData(): string {
    return JSON.stringify(this.cache.data, null, 2);
  }

  /**
   * Import data from backup
   */
  importData(dataString: string): boolean {
    try {
      const importedData = JSON.parse(dataString) as StorageData;
      this.cache.data = {
        ...this.cache.data,
        ...importedData,
        lastUpdated: new Date().toISOString()
      };
      
      this.persistToStorage();
      console.log('📥 Data imported successfully');
      return true;
    } catch (error) {
      console.error('❌ Failed to import data:', error);
      return false;
    }
  }

  /**
   * Helper method to get nested object values
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
}

// Export singleton instance
export const inMemoryStorageService = new InMemoryStorageService();
export default inMemoryStorageService;