import { MongoClient, Db, Collection, ObjectId } from 'mongodb';
import { SavedReport, ReportFilter, ReportSummary, ReportComparison } from '../src/types/reports';
import { JMeterAnalysis } from '../src/types';

// MongoDB configuration
const mongoConfig = {
  url: process.env.MONGODB_URL || 'mongodb://localhost:27017/jmeter_dashboard',
  options: {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    bufferMaxEntries: 0,
  }
};

class MongoDBService {
  private client: MongoClient;
  private db: Db;
  private reportsCollection: Collection;
  private comparisonsCollection: Collection;

  constructor() {
    this.client = new MongoClient(mongoConfig.url, mongoConfig.options);
  }

  async connect(): Promise<void> {
    await this.client.connect();
    this.db = this.client.db();
    this.reportsCollection = this.db.collection('reports');
    this.comparisonsCollection = this.db.collection('comparisons');

    // Create indexes
    await this.createIndexes();
  }

  private async createIndexes(): Promise<void> {
    // Reports collection indexes
    await this.reportsCollection.createIndex({ createdBy: 1 });
    await this.reportsCollection.createIndex({ createdAt: -1 });
    await this.reportsCollection.createIndex({ isPublic: 1 });
    await this.reportsCollection.createIndex({ tags: 1 });
    await this.reportsCollection.createIndex({ name: 'text', description: 'text' });
    await this.reportsCollection.createIndex({ 'metadata.averageResponseTime': 1 });
    await this.reportsCollection.createIndex({ 'metadata.totalSamples': 1 });
    
    // Compound indexes
    await this.reportsCollection.createIndex({ createdBy: 1, createdAt: -1 });
    await this.reportsCollection.createIndex({ isPublic: 1, createdAt: -1 });

    // Comparisons collection indexes
    await this.comparisonsCollection.createIndex({ createdBy: 1 });
    await this.comparisonsCollection.createIndex({ createdAt: -1 });
  }

  // Save a new report
  async saveReport(
    name: string,
    analysis: JMeterAnalysis,
    createdBy: string,
    options: {
      description?: string;
      tags?: string[];
      isPublic?: boolean;
      fileInfo?: {
        originalFileName: string;
        fileSize: number;
        fileType: string;
      };
    } = {}
  ): Promise<SavedReport> {
    const now = new Date();
    const metadata = {
      testDuration: analysis.testDuration,
      totalSamples: analysis.totalSamples,
      totalErrors: analysis.totalErrors,
      averageResponseTime: analysis.averageResponseTime,
      maxConcurrentUsers: analysis.maxConcurrentUsers,
      testStartTime: analysis.testStartTime,
      testEndTime: analysis.testEndTime,
    };

    const reportDoc = {
      name,
      description: options.description || '',
      analysis,
      createdAt: now,
      updatedAt: now,
      createdBy: new ObjectId(createdBy),
      tags: options.tags || [],
      isPublic: options.isPublic || false,
      fileInfo: options.fileInfo || {},
      metadata,
    };

    const result = await this.reportsCollection.insertOne(reportDoc);

    return {
      id: result.insertedId.toString(),
      name: reportDoc.name,
      description: reportDoc.description,
      analysis: reportDoc.analysis,
      createdAt: reportDoc.createdAt.toISOString(),
      updatedAt: reportDoc.updatedAt.toISOString(),
      createdBy: reportDoc.createdBy.toString(),
      tags: reportDoc.tags,
      isPublic: reportDoc.isPublic,
      fileInfo: reportDoc.fileInfo,
      metadata: reportDoc.metadata,
    };
  }

  // Get reports with filtering
  async getReports(filter?: ReportFilter): Promise<ReportSummary[]> {
    const query: any = {};

    if (filter) {
      if (filter.createdBy) {
        query.createdBy = new ObjectId(filter.createdBy);
      }

      if (filter.isPublic !== undefined) {
        query.isPublic = filter.isPublic;
      }

      if (filter.tags && filter.tags.length > 0) {
        query.tags = { $in: filter.tags };
      }

      if (filter.searchTerm) {
        query.$text = { $search: filter.searchTerm };
      }

      if (filter.dateRange) {
        query.createdAt = {
          $gte: new Date(filter.dateRange.start),
          $lte: new Date(filter.dateRange.end),
        };
      }
    }

    const cursor = this.reportsCollection
      .find(query, {
        projection: {
          analysis: 0, // Exclude large analysis data for list view
        },
      })
      .sort({ createdAt: -1 });

    const reports = await cursor.toArray();

    return reports.map(report => ({
      id: report._id.toString(),
      name: report.name,
      description: report.description,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
      createdBy: report.createdBy.toString(),
      tags: report.tags,
      isPublic: report.isPublic,
      metadata: report.metadata,
    }));
  }

  // Get a specific report by ID
  async getReport(id: string): Promise<SavedReport | null> {
    const report = await this.reportsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!report) {
      return null;
    }

    return {
      id: report._id.toString(),
      name: report.name,
      description: report.description,
      analysis: report.analysis,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
      createdBy: report.createdBy.toString(),
      tags: report.tags,
      isPublic: report.isPublic,
      fileInfo: report.fileInfo,
      metadata: report.metadata,
    };
  }

  // Update an existing report
  async updateReport(
    id: string,
    updates: Partial<Pick<SavedReport, 'name' | 'description' | 'tags' | 'isPublic'>>
  ): Promise<SavedReport> {
    const updateDoc: any = {
      updatedAt: new Date(),
    };

    if (updates.name !== undefined) updateDoc.name = updates.name;
    if (updates.description !== undefined) updateDoc.description = updates.description;
    if (updates.tags !== undefined) updateDoc.tags = updates.tags;
    if (updates.isPublic !== undefined) updateDoc.isPublic = updates.isPublic;

    const result = await this.reportsCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateDoc },
      { returnDocument: 'after' }
    );

    if (!result.value) {
      throw new Error('Report not found');
    }

    const report = result.value;
    return {
      id: report._id.toString(),
      name: report.name,
      description: report.description,
      analysis: report.analysis,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
      createdBy: report.createdBy.toString(),
      tags: report.tags,
      isPublic: report.isPublic,
      fileInfo: report.fileInfo,
      metadata: report.metadata,
    };
  }

  // Delete a report
  async deleteReport(id: string): Promise<void> {
    const result = await this.reportsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      throw new Error('Report not found');
    }
  }

  // Get reports by multiple IDs
  async getReportsByIds(ids: string[]): Promise<SavedReport[]> {
    const objectIds = ids.map(id => new ObjectId(id));
    const cursor = this.reportsCollection.find({
      _id: { $in: objectIds },
    });

    const reports = await cursor.toArray();
    return reports.map(report => ({
      id: report._id.toString(),
      name: report.name,
      description: report.description,
      analysis: report.analysis,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
      createdBy: report.createdBy.toString(),
      tags: report.tags,
      isPublic: report.isPublic,
      fileInfo: report.fileInfo,
      metadata: report.metadata,
    }));
  }

  // Get all unique tags
  async getAllTags(): Promise<string[]> {
    const tags = await this.reportsCollection.distinct('tags');
    return tags.sort();
  }

  // Save a report comparison
  async saveComparison(
    name: string,
    reportIds: string[],
    createdBy: string,
    description?: string
  ): Promise<ReportComparison> {
    const reports = await this.getReportsByIds(reportIds);
    
    if (reports.length !== reportIds.length) {
      throw new Error('Some reports not found');
    }

    const comparisonData = {
      metrics: reports.map(report => ({
        reportId: report.id,
        reportName: report.name,
        averageResponseTime: report.metadata.averageResponseTime,
        throughput: report.analysis.stats.reduce((sum, stat) => sum + stat.throughput, 0) / report.analysis.stats.length,
        errorRate: (report.metadata.totalErrors / report.metadata.totalSamples) * 100,
        totalSamples: report.metadata.totalSamples,
      })),
      insights: this.generateComparisonInsights(reports),
    };

    const comparisonDoc = {
      name,
      description,
      reportIds: reportIds.map(id => new ObjectId(id)),
      comparisonData,
      createdAt: new Date(),
      createdBy: new ObjectId(createdBy),
    };

    const result = await this.comparisonsCollection.insertOne(comparisonDoc);

    return {
      id: result.insertedId.toString(),
      name: comparisonDoc.name,
      description: comparisonDoc.description,
      reportIds: reportIds,
      createdAt: comparisonDoc.createdAt.toISOString(),
      createdBy: comparisonDoc.createdBy.toString(),
      comparisonData: comparisonDoc.comparisonData,
    };
  }

  // Get all comparisons
  async getComparisons(createdBy?: string): Promise<ReportComparison[]> {
    const query: any = {};
    
    if (createdBy) {
      query.createdBy = new ObjectId(createdBy);
    }

    const cursor = this.comparisonsCollection
      .find(query)
      .sort({ createdAt: -1 });

    const comparisons = await cursor.toArray();
    
    return comparisons.map(comparison => ({
      id: comparison._id.toString(),
      name: comparison.name,
      description: comparison.description,
      reportIds: comparison.reportIds.map((id: ObjectId) => id.toString()),
      createdAt: comparison.createdAt.toISOString(),
      createdBy: comparison.createdBy.toString(),
      comparisonData: comparison.comparisonData,
    }));
  }

  // Get a specific comparison
  async getComparison(id: string): Promise<ReportComparison | null> {
    const comparison = await this.comparisonsCollection.findOne({
      _id: new ObjectId(id),
    });

    if (!comparison) {
      return null;
    }

    return {
      id: comparison._id.toString(),
      name: comparison.name,
      description: comparison.description,
      reportIds: comparison.reportIds.map((id: ObjectId) => id.toString()),
      createdAt: comparison.createdAt.toISOString(),
      createdBy: comparison.createdBy.toString(),
      comparisonData: comparison.comparisonData,
    };
  }

  // Delete a comparison
  async deleteComparison(id: string): Promise<void> {
    const result = await this.comparisonsCollection.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      throw new Error('Comparison not found');
    }
  }

  // Helper method for generating comparison insights
  private generateComparisonInsights(reports: SavedReport[]): string[] {
    const insights: string[] = [];

    if (reports.length < 2) {
      return insights;
    }

    // Compare response times
    const avgResponseTimes = reports.map(r => r.metadata.averageResponseTime);
    const minResponseTime = Math.min(...avgResponseTimes);
    const maxResponseTime = Math.max(...avgResponseTimes);
    const bestReport = reports[avgResponseTimes.indexOf(minResponseTime)];
    const worstReport = reports[avgResponseTimes.indexOf(maxResponseTime)];

    if (maxResponseTime > minResponseTime * 1.2) {
      insights.push(`${bestReport.name} has significantly better response times (${minResponseTime.toFixed(0)}ms) compared to ${worstReport.name} (${maxResponseTime.toFixed(0)}ms)`);
    }

    return insights;
  }

  // Close database connection
  async close(): Promise<void> {
    await this.client.close();
  }
}

// Create singleton instance
const mongoService = new MongoDBService();

export const mongoReportService = {
  async connect() {
    await mongoService.connect();
  },

  async saveReport(
    name: string,
    analysis: JMeterAnalysis,
    createdBy: string,
    options: any = {}
  ): Promise<SavedReport> {
    return mongoService.saveReport(name, analysis, createdBy, options);
  },

  async getReports(filter?: ReportFilter): Promise<ReportSummary[]> {
    return mongoService.getReports(filter);
  },

  async getReport(id: string): Promise<SavedReport | null> {
    return mongoService.getReport(id);
  },

  async updateReport(
    id: string,
    updates: Partial<Pick<SavedReport, 'name' | 'description' | 'tags' | 'isPublic'>>
  ): Promise<SavedReport> {
    return mongoService.updateReport(id, updates);
  },

  async deleteReport(id: string): Promise<void> {
    return mongoService.deleteReport(id);
  },

  async getAllTags(): Promise<string[]> {
    return mongoService.getAllTags();
  },

  async saveComparison(
    name: string,
    reportIds: string[],
    createdBy: string,
    description?: string
  ): Promise<ReportComparison> {
    return mongoService.saveComparison(name, reportIds, createdBy, description);
  },

  async getComparisons(createdBy?: string): Promise<ReportComparison[]> {
    return mongoService.getComparisons(createdBy);
  },

  async getComparison(id: string): Promise<ReportComparison | null> {
    return mongoService.getComparison(id);
  },

  async deleteComparison(id: string): Promise<void> {
    return mongoService.deleteComparison(id);
  },

  async close(): Promise<void> {
    return mongoService.close();
  }
};