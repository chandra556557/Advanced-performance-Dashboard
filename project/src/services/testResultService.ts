import { ObjectId } from 'mongodb';
import { getCollection } from '../config/database';
import { 
  TestResultDocument, 
  TestResultQuery, 
  TestResultStats, 
  TestMetadata, 
  PerformanceMetrics 
} from '../models/TestResult';
import { JMeterAnalysis } from '../types';
import { calculatePerformanceScore, detectBottlenecks } from '../utils/performanceScoring';

class TestResultService {
  private getCollection() {
    return getCollection<TestResultDocument>('test_results');
  }

  /**
   * Save a new test result
   */
  async saveTestResult(
    userId: string,
    testName: string,
    fileName: string,
    analysis: JMeterAnalysis,
    metadata: TestMetadata = {},
    tags: string[] = []
  ): Promise<string> {
    try {
      // Calculate performance metrics
      const performanceScore = calculatePerformanceScore(analysis);
      const bottlenecks = detectBottlenecks(analysis);
      
      const performanceMetrics: PerformanceMetrics = {
        overallScore: performanceScore.overall,
        grade: performanceScore.grade,
        responseTimeScore: performanceScore.responseTime,
        throughputScore: performanceScore.throughput,
        errorRateScore: performanceScore.errorRate,
        stabilityScore: performanceScore.stability,
        scalabilityScore: performanceScore.scalability,
        bottleneckCount: bottlenecks.length,
        criticalIssues: bottlenecks.filter(b => b.severity === 'critical').length,
        recommendations: performanceScore.recommendations
      };

      const testResult: TestResultDocument = {
        id: this.generateId(),
        userId,
        testName,
        fileName,
        timestamp: new Date(),
        analysis,
        metadata,
        performance: performanceMetrics,
        tags,
        isPublic: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const collection = this.getCollection();
      const result = await collection.insertOne(testResult);
      
      console.log(`Test result saved to MongoDB: ${testResult.id}`);
      return testResult.id;
    } catch (error) {
      console.error('Failed to save test result:', error);
      throw new Error(`Failed to save test result: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get test results with filtering and pagination
   */
  async getTestResults(query: TestResultQuery = {}): Promise<TestResultDocument[]> {
    try {
      const collection = this.getCollection();
      
      // Build MongoDB query
      const mongoQuery: any = {};
      
      if (query.userId) mongoQuery.userId = query.userId;
      if (query.testName) mongoQuery.testName = new RegExp(query.testName, 'i');
      if (query.testEnvironment) mongoQuery['metadata.testEnvironment'] = query.testEnvironment;
      if (query.testType) mongoQuery['metadata.testType'] = query.testType;
      if (query.isPublic !== undefined) mongoQuery.isPublic = query.isPublic;
      if (query.tags && query.tags.length > 0) mongoQuery.tags = { $in: query.tags };
      
      if (query.dateRange) {
        mongoQuery.timestamp = {
          $gte: query.dateRange.start,
          $lte: query.dateRange.end
        };
      }

      // Build sort criteria
      const sortCriteria: any = {};
      if (query.sortBy) {
        sortCriteria[query.sortBy] = query.sortOrder === 'asc' ? 1 : -1;
      } else {
        sortCriteria.timestamp = -1; // Default: newest first
      }

      const cursor = collection
        .find(mongoQuery)
        .sort(sortCriteria);

      if (query.skip) cursor.skip(query.skip);
      if (query.limit) cursor.limit(query.limit);

      return await cursor.toArray();
    } catch (error) {
      console.error('Failed to get test results:', error);
      throw new Error(`Failed to get test results: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get a specific test result by ID
   */
  async getTestResultById(id: string, userId?: string): Promise<TestResultDocument | null> {
    try {
      const collection = this.getCollection();
      const query: any = { id };
      
      // If userId is provided, ensure user can only access their own results or public ones
      if (userId) {
        query.$or = [
          { userId },
          { isPublic: true }
        ];
      }

      return await collection.findOne(query);
    } catch (error) {
      console.error('Failed to get test result:', error);
      throw new Error(`Failed to get test result: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get historical analyses for comparison (excluding specific IDs)
   */
  async getHistoricalAnalyses(
    userId: string, 
    excludeIds: string[] = [], 
    limit: number = 20
  ): Promise<JMeterAnalysis[]> {
    try {
      const collection = this.getCollection();
      
      const query: any = {
        userId,
        id: { $nin: excludeIds }
      };

      const results = await collection
        .find(query)
        .sort({ timestamp: -1 })
        .limit(limit)
        .toArray();

      return results.map(result => result.analysis);
    } catch (error) {
      console.error('Failed to get historical analyses:', error);
      return []; // Return empty array on error to maintain functionality
    }
  }

  /**
   * Get test results statistics for a user
   */
  async getTestResultStats(
    userId: string, 
    days: number = 30
  ): Promise<TestResultStats> {
    try {
      const collection = this.getCollection();
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const pipeline = [
        {
          $match: {
            userId,
            timestamp: { $gte: cutoffDate }
          }
        },
        {
          $group: {
            _id: null,
            totalTests: { $sum: 1 },
            avgResponseTime: { $avg: '$analysis.averageResponseTime' },
            avgThroughput: { 
              $avg: { 
                $avg: '$analysis.stats.throughput' 
              } 
            },
            avgErrorRate: { 
              $avg: { 
                $multiply: [
                  { $divide: ['$analysis.totalErrors', '$analysis.totalSamples'] },
                  100
                ]
              }
            },
            avgScore: { $avg: '$performance.overallScore' },
            tests: { $push: '$$ROOT' }
          }
        }
      ];

      const [result] = await collection.aggregate(pipeline).toArray();
      
      if (!result) {
        return {
          totalTests: 0,
          avgResponseTime: 0,
          avgThroughput: 0,
          avgErrorRate: 0,
          avgScore: 0,
          testsPerEnvironment: {},
          testsPerType: {},
          performanceTrend: {
            dates: [],
            scores: [],
            responseTimes: [],
            throughputs: [],
            errorRates: []
          }
        };
      }

      // Calculate additional statistics
      const testsPerEnvironment: Record<string, number> = {};
      const testsPerType: Record<string, number> = {};
      const performanceTrend = this.calculatePerformanceTrend(result.tests);

      result.tests.forEach((test: TestResultDocument) => {
        const env = test.metadata.testEnvironment || 'Unknown';
        const type = test.metadata.testType || 'Unknown';
        
        testsPerEnvironment[env] = (testsPerEnvironment[env] || 0) + 1;
        testsPerType[type] = (testsPerType[type] || 0) + 1;
      });

      return {
        totalTests: result.totalTests,
        avgResponseTime: Math.round(result.avgResponseTime || 0),
        avgThroughput: Number((result.avgThroughput || 0).toFixed(2)),
        avgErrorRate: Number((result.avgErrorRate || 0).toFixed(2)),
        avgScore: Math.round(result.avgScore || 0),
        testsPerEnvironment,
        testsPerType,
        performanceTrend
      };
    } catch (error) {
      console.error('Failed to get test result stats:', error);
      throw new Error(`Failed to get test result stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update test result metadata
   */
  async updateTestResult(
    id: string,
    userId: string,
    updates: Partial<Pick<TestResultDocument, 'testName' | 'metadata' | 'tags' | 'isPublic'>>
  ): Promise<boolean> {
    try {
      const collection = this.getCollection();
      
      const result = await collection.updateOne(
        { id, userId }, // Ensure user can only update their own results
        { 
          $set: { 
            ...updates, 
            updatedAt: new Date() 
          } 
        }
      );

      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Failed to update test result:', error);
      throw new Error(`Failed to update test result: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a test result
   */
  async deleteTestResult(id: string, userId: string): Promise<boolean> {
    try {
      const collection = this.getCollection();
      
      const result = await collection.deleteOne({ id, userId });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Failed to delete test result:', error);
      throw new Error(`Failed to delete test result: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get similar tests for comparison
   */
  async getSimilarTests(
    userId: string,
    metadata: TestMetadata,
    limit: number = 10
  ): Promise<TestResultDocument[]> {
    try {
      const collection = this.getCollection();
      
      const query: any = { userId };
      
      // Build similarity query
      if (metadata.testEnvironment) {
        query['metadata.testEnvironment'] = metadata.testEnvironment;
      }
      if (metadata.testType) {
        query['metadata.testType'] = metadata.testType;
      }

      return await collection
        .find(query)
        .sort({ timestamp: -1 })
        .limit(limit)
        .toArray();
    } catch (error) {
      console.error('Failed to get similar tests:', error);
      return [];
    }
  }

  /**
   * Cleanup old test results
   */
  async cleanupOldResults(userId: string, daysToKeep: number = 90): Promise<number> {
    try {
      const collection = this.getCollection();
      
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      const result = await collection.deleteMany({
        userId,
        timestamp: { $lt: cutoffDate }
      });

      console.log(`Cleaned up ${result.deletedCount} old test results for user ${userId}`);
      return result.deletedCount;
    } catch (error) {
      console.error('Failed to cleanup old results:', error);
      return 0;
    }
  }

  private calculatePerformanceTrend(tests: TestResultDocument[]) {
    // Sort tests by timestamp
    const sortedTests = tests.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    const dates: string[] = [];
    const scores: number[] = [];
    const responseTimes: number[] = [];
    const throughputs: number[] = [];
    const errorRates: number[] = [];

    sortedTests.forEach(test => {
      dates.push(test.timestamp.toISOString().split('T')[0]);
      scores.push(test.performance.overallScore);
      responseTimes.push(test.analysis.averageResponseTime);
      
      const avgThroughput = test.analysis.stats.reduce((sum, s) => sum + s.throughput, 0) / test.analysis.stats.length;
      throughputs.push(avgThroughput);
      
      const errorRate = (test.analysis.totalErrors / test.analysis.totalSamples) * 100;
      errorRates.push(errorRate);
    });

    return { dates, scores, responseTimes, throughputs, errorRates };
  }

  private generateId(): string {
    return `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const testResultService = new TestResultService();

// Helper functions for easy access
export const saveTestResult = (
  userId: string,
  testName: string,
  fileName: string,
  analysis: JMeterAnalysis,
  metadata?: TestMetadata,
  tags?: string[]
) => testResultService.saveTestResult(userId, testName, fileName, analysis, metadata, tags);

export const getTestResults = (query?: TestResultQuery) => 
  testResultService.getTestResults(query);

export const getTestResultById = (id: string, userId?: string) => 
  testResultService.getTestResultById(id, userId);

export const getHistoricalAnalyses = (userId: string, excludeIds?: string[], limit?: number) => 
  testResultService.getHistoricalAnalyses(userId, excludeIds, limit);

export const getTestResultStats = (userId: string, days?: number) => 
  testResultService.getTestResultStats(userId, days);

export { TestResultService };