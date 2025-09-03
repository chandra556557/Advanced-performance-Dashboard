// Note: MongoDB operations will be handled by backend API
// This service provides browser-compatible interface with fallback to localStorage
import { 
  ReportDocument, 
  ReportQuery, 
  ReportType,
  ReportData,
  ReportMetadata,
  ReportSettings
} from '../models/Report';
import { JMeterAnalysis } from '../types';
import { SavedReport, ReportFilter } from '../types/reports';

/**
 * MongoDB-based report service with localStorage fallback
 * Enhances the existing report functionality with database persistence
 */
class MongoReportService {
  private useDatabase = true; // Will fallback to localStorage if DB unavailable

  // API endpoint for reports (would be implemented in backend)
  private async makeApiRequest(endpoint: string, options: RequestInit = {}) {
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';
    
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

      return await response.json();
    } catch (error) {
      console.warn('API request failed, using localStorage fallback:', error);
      this.useDatabase = false;
      throw error;
    }
  }

  /**
   * Save a report to MongoDB
   */
  async saveReport(
    userId: string,
    name: string,
    analysis: JMeterAnalysis,
    metadata: ReportMetadata = {},
    options: {
      description?: string;
      tags?: string[];
      type?: ReportType;
      isPublic?: boolean;
    } = {}
  ): Promise<string> {
    if (!this.useDatabase) {
      return this.saveReportLocalStorage(userId, name, analysis, metadata, options);
    }

    try {
      const reportData: ReportData = {
        jmeterAnalysis: analysis,
        customData: {
          generationTime: new Date().toISOString(),
          summary: {
            totalRequests: analysis.totalSamples,
            averageResponseTime: analysis.averageResponseTime,
            throughput: analysis.stats.reduce((sum, s) => sum + s.throughput, 0) / analysis.stats.length,
            errorRate: (analysis.totalErrors / analysis.totalSamples) * 100,
            testDuration: analysis.testDuration
          }
        }
      };

      const defaultSettings: ReportSettings = {
        format: 'html',
        theme: 'light',
        includeCharts: true,
        includeRawData: false,
        includeRecommendations: true,
        chartSettings: {
          width: 800,
          height: 400,
          showLegend: true,
          colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']
        }
      };

      const report: ReportDocument = {
        id: this.generateId(),
        userId,
        name,
        description: options.description || '',
        type: options.type || 'performance_summary',
        data: reportData,
        metadata: { ...metadata, generatedBy: 'user' },
        settings: defaultSettings,
        isPublic: options.isPublic || false,
        tags: options.tags || [],
        createdAt: new Date(),
        updatedAt: new Date(),
        accessCount: 0
      };

      const result = await this.makeApiRequest('/reports', {
        method: 'POST',
        body: JSON.stringify(report)
      });
      
      console.log(`Report saved to MongoDB: ${report.id}`);
      return report.id;
    } catch (error) {
      console.error('Failed to save report to MongoDB, using localStorage:', error);
      this.useDatabase = false;
      return this.saveReportLocalStorage(userId, name, analysis, metadata, options);
    }
  }

  /**
   * Get reports from MongoDB
   */
  async getReports(userId: string, filter: ReportFilter = {}): Promise<SavedReport[]> {
    if (!this.useDatabase) {
      return this.getReportsLocalStorage(userId, filter);
    }

    try {
      const collection = this.getReportsCollection();
      
      const query: any = { userId };
      
      if (filter.type) query.type = filter.type;
      if (filter.search) {
        query.$or = [
          { name: new RegExp(filter.search, 'i') },
          { description: new RegExp(filter.search, 'i') },
          { tags: new RegExp(filter.search, 'i') }
        ];
      }
      if (filter.tags && filter.tags.length > 0) {
        query.tags = { $in: filter.tags };
      }
      if (filter.dateRange) {
        query.createdAt = {
          $gte: filter.dateRange.start,
          $lte: filter.dateRange.end
        };
      }

      const reports = await collection
        .find(query)
        .sort({ updatedAt: -1 })
        .limit(filter.limit || 50)
        .toArray();

      // Convert to SavedReport format for compatibility
      return reports.map(this.convertToSavedReport);
    } catch (error) {
      console.error('Failed to get reports from MongoDB, using localStorage:', error);
      this.useDatabase = false;
      return this.getReportsLocalStorage(userId, filter);
    }
  }

  /**
   * Get a specific report by ID
   */
  async getReportById(id: string, userId: string): Promise<SavedReport | null> {
    if (!this.useDatabase) {
      return this.getReportByIdLocalStorage(id, userId);
    }

    try {
      const collection = this.getReportsCollection();
      const report = await collection.findOne({ 
        id, 
        $or: [{ userId }, { isPublic: true }] 
      });

      if (!report) return null;

      // Update access tracking
      await collection.updateOne(
        { _id: report._id },
        { 
          $set: { lastAccessedAt: new Date() },
          $inc: { accessCount: 1 }
        }
      );

      return this.convertToSavedReport(report);
    } catch (error) {
      console.error('Failed to get report from MongoDB, using localStorage:', error);
      this.useDatabase = false;
      return this.getReportByIdLocalStorage(id, userId);
    }
  }

  /**
   * Delete a report
   */
  async deleteReport(id: string, userId: string): Promise<boolean> {
    if (!this.useDatabase) {
      return this.deleteReportLocalStorage(id, userId);
    }

    try {
      const collection = this.getReportsCollection();
      const result = await collection.deleteOne({ id, userId });
      return result.deletedCount > 0;
    } catch (error) {
      console.error('Failed to delete report from MongoDB, using localStorage:', error);
      this.useDatabase = false;
      return this.deleteReportLocalStorage(id, userId);
    }
  }

  /**
   * Update a report
   */
  async updateReport(
    id: string, 
    userId: string, 
    updates: Partial<{ name: string; description: string; tags: string[]; isPublic: boolean }>
  ): Promise<boolean> {
    if (!this.useDatabase) {
      return this.updateReportLocalStorage(id, userId, updates);
    }

    try {
      const collection = this.getReportsCollection();
      const result = await collection.updateOne(
        { id, userId },
        { 
          $set: { 
            ...updates, 
            updatedAt: new Date() 
          } 
        }
      );
      return result.modifiedCount > 0;
    } catch (error) {
      console.error('Failed to update report in MongoDB, using localStorage:', error);
      this.useDatabase = false;
      return this.updateReportLocalStorage(id, userId, updates);
    }
  }

  /**
   * Generate AI Insights Report
   */
  async generateAIInsightsReport(
    userId: string,
    analysis: JMeterAnalysis,
    aiInsights: {
      performanceScore: any;
      bottlenecks: any[];
      trends: any;
      recommendations: string[];
    },
    options: { name?: string; tags?: string[] } = {}
  ): Promise<string> {
    const metadata: ReportMetadata = {
      testEnvironment: 'production',
      generatedBy: 'ai',
      reportVersion: '2.0'
    };

    return this.saveReport(
      userId,
      options.name || `AI Performance Insights - ${new Date().toLocaleDateString()}`,
      analysis,
      metadata,
      {
        type: 'ai_insights',
        tags: [...(options.tags || []), 'ai-generated', 'insights'],
        description: 'AI-powered performance analysis with recommendations'
      }
    );
  }

  // Convert MongoDB document to SavedReport format for compatibility
  private convertToSavedReport(doc: ReportDocument): SavedReport {
    return {
      id: doc.id,
      name: doc.name,
      analysis: doc.data.jmeterAnalysis!,
      metadata: {
        totalSamples: doc.data.jmeterAnalysis?.totalSamples || 0,
        averageResponseTime: doc.data.jmeterAnalysis?.averageResponseTime || 0,
        totalErrors: doc.data.jmeterAnalysis?.totalErrors || 0,
        testDuration: doc.data.jmeterAnalysis?.testDuration || 0,
        environment: doc.metadata.testEnvironment || 'unknown',
        testType: doc.metadata.testType || 'unknown',
        userCount: doc.metadata.userCount || 0,
        generatedBy: doc.metadata.generatedBy || 'user'
      },
      createdAt: doc.createdAt,
      tags: doc.tags || [],
      description: doc.description || '',
      isPublic: doc.isPublic || false
    };
  }

  // LocalStorage fallback methods
  private saveReportLocalStorage(userId: string, name: string, analysis: JMeterAnalysis, metadata: any, options: any): string {
    const reports = this.getFromStorage('jmeter_reports', []);
    const id = this.generateId();
    
    const report: SavedReport = {
      id,
      name,
      analysis,
      metadata: {
        totalSamples: analysis.totalSamples,
        averageResponseTime: analysis.averageResponseTime,
        totalErrors: analysis.totalErrors,
        testDuration: analysis.testDuration,
        environment: metadata.testEnvironment || 'unknown',
        testType: metadata.testType || 'unknown',
        userCount: metadata.userCount || 0,
        generatedBy: 'user'
      },
      createdAt: new Date(),
      tags: options.tags || [],
      description: options.description || '',
      isPublic: options.isPublic || false
    };

    reports.push(report);
    this.saveToStorage('jmeter_reports', reports);
    return id;
  }

  private getReportsLocalStorage(userId: string, filter: ReportFilter): SavedReport[] {
    const reports: SavedReport[] = this.getFromStorage('jmeter_reports', []);
    
    let filtered = reports;
    
    if (filter.search) {
      const search = filter.search.toLowerCase();
      filtered = filtered.filter(report => 
        report.name.toLowerCase().includes(search) ||
        (report.description && report.description.toLowerCase().includes(search))
      );
    }
    
    if (filter.tags && filter.tags.length > 0) {
      filtered = filtered.filter(report => 
        filter.tags!.some(tag => report.tags.includes(tag))
      );
    }
    
    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  private getReportByIdLocalStorage(id: string, userId: string): SavedReport | null {
    const reports: SavedReport[] = this.getFromStorage('jmeter_reports', []);
    return reports.find(report => report.id === id) || null;
  }

  private deleteReportLocalStorage(id: string, userId: string): boolean {
    const reports: SavedReport[] = this.getFromStorage('jmeter_reports', []);
    const index = reports.findIndex(report => report.id === id);
    
    if (index !== -1) {
      reports.splice(index, 1);
      this.saveToStorage('jmeter_reports', reports);
      return true;
    }
    
    return false;
  }

  private updateReportLocalStorage(id: string, userId: string, updates: any): boolean {
    const reports: SavedReport[] = this.getFromStorage('jmeter_reports', []);
    const index = reports.findIndex(report => report.id === id);
    
    if (index !== -1) {
      reports[index] = { ...reports[index], ...updates };
      this.saveToStorage('jmeter_reports', reports);
      return true;
    }
    
    return false;
  }

  private getFromStorage<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage key ${key}:`, error);
      return defaultValue;
    }
  }

  private saveToStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error saving to localStorage key ${key}:`, error);
    }
  }

  private generateId(): string {
    return `report_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const mongoReportService = new MongoReportService();

// Enhanced helper functions that use MongoDB
export const saveReportToDB = (
  userId: string,
  name: string,
  analysis: JMeterAnalysis,
  metadata?: ReportMetadata,
  options?: any
) => mongoReportService.saveReport(userId, name, analysis, metadata, options);

export const getReportsFromDB = (userId: string, filter?: ReportFilter) => 
  mongoReportService.getReports(userId, filter);

export const getReportByIdFromDB = (id: string, userId: string) => 
  mongoReportService.getReportById(id, userId);

export const deleteReportFromDB = (id: string, userId: string) => 
  mongoReportService.deleteReport(id, userId);

export const generateAIInsightsReportDB = (
  userId: string,
  analysis: JMeterAnalysis,
  aiInsights: any,
  options?: any
) => mongoReportService.generateAIInsightsReport(userId, analysis, aiInsights, options);

export { MongoReportService };