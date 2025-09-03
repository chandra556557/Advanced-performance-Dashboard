import { SavedReport, ReportFilter, ReportSummary, ReportComparison } from '../types/reports';
import { JMeterAnalysis } from '../types';

// Utility functions for localStorage operations
const getFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key ${key}:`, error);
    return defaultValue;
  }
};

const STORAGE_KEYS = {
  REPORTS: 'jmeter_reports',
  COMPARISONS: 'jmeter_comparisons',
  REPORT_COUNTER: 'jmeter_report_counter',
};

const saveToStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving to localStorage key ${key}:`, error);
    throw new Error('Failed to save data to storage');
  }
};

const generateId = (): string => {
  const counter = getFromStorage(STORAGE_KEYS.REPORT_COUNTER, 0) + 1;
  saveToStorage(STORAGE_KEYS.REPORT_COUNTER, counter);
  return `report_${counter}_${Date.now()}`;
};

// Helper function for generating comparison insights
const generateComparisonInsights = (reports: SavedReport[]): string[] => {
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

  // Compare error rates
  const errorRates = reports.map(r => (r.metadata.totalErrors / r.metadata.totalSamples) * 100);
  const minErrorRate = Math.min(...errorRates);
  const maxErrorRate = Math.max(...errorRates);

  if (maxErrorRate > minErrorRate + 1) {
    const bestErrorReport = reports[errorRates.indexOf(minErrorRate)];
    const worstErrorReport = reports[errorRates.indexOf(maxErrorRate)];
    insights.push(`${bestErrorReport.name} has a lower error rate (${minErrorRate.toFixed(1)}%) compared to ${worstErrorReport.name} (${maxErrorRate.toFixed(1)}%)`);
  }

  // Compare throughput
  const throughputs = reports.map(r => 
    r.analysis.stats.reduce((sum, stat) => sum + stat.throughput, 0) / r.analysis.stats.length
  );
  const maxThroughput = Math.max(...throughputs);
  const minThroughput = Math.min(...throughputs);

  if (maxThroughput > minThroughput * 1.2) {
    const bestThroughputReport = reports[throughputs.indexOf(maxThroughput)];
    insights.push(`${bestThroughputReport.name} achieved the highest throughput (${maxThroughput.toFixed(1)} req/sec)`);
  }

  return insights;
};

export const reportService = {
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
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const now = new Date().toISOString();
    const reportId = generateId();

    const report: SavedReport = {
      id: reportId,
      name,
      description: options.description || '',
      analysis,
      createdAt: now,
      updatedAt: now,
      createdBy,
      tags: options.tags || [],
      isPublic: options.isPublic || false,
      fileInfo: options.fileInfo || {
        originalFileName: 'unknown.jtl',
        fileSize: 0,
        fileType: 'jtl',
      },
      metadata: {
        testDuration: analysis.testDuration,
        totalSamples: analysis.totalSamples,
        totalErrors: analysis.totalErrors,
        averageResponseTime: analysis.averageResponseTime,
        maxConcurrentUsers: analysis.maxConcurrentUsers,
        testStartTime: analysis.testStartTime,
        testEndTime: analysis.testEndTime,
      },
    };

    const reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);
    reports.push(report);
    saveToStorage(STORAGE_KEYS.REPORTS, reports);

    return report;
  },

  // Get all reports with optional filtering
  async getReports(filter?: ReportFilter): Promise<ReportSummary[]> {
    await new Promise(resolve => setTimeout(resolve, 300));

    let reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);

    // Apply filters
    if (filter) {
      if (filter.createdBy) {
        reports = reports.filter(r => r.createdBy === filter.createdBy);
      }

      if (filter.isPublic !== undefined) {
        reports = reports.filter(r => r.isPublic === filter.isPublic);
      }

      if (filter.tags && filter.tags.length > 0) {
        reports = reports.filter(r => 
          filter.tags!.some(tag => r.tags.includes(tag))
        );
      }

      if (filter.dateRange) {
        const startDate = new Date(filter.dateRange.start);
        const endDate = new Date(filter.dateRange.end);
        reports = reports.filter(r => {
          const reportDate = new Date(r.createdAt);
          return reportDate >= startDate && reportDate <= endDate;
        });
      }

      if (filter.searchTerm) {
        const searchLower = filter.searchTerm.toLowerCase();
        reports = reports.filter(r => 
          r.name.toLowerCase().includes(searchLower) ||
          (r.description && r.description.toLowerCase().includes(searchLower)) ||
          r.tags.some(tag => tag.toLowerCase().includes(searchLower))
        );
      }
    }

    // Convert to summaries (without full analysis data)
    return reports.map(report => ({
      id: report.id,
      name: report.name,
      description: report.description,
      createdAt: report.createdAt,
      updatedAt: report.updatedAt,
      createdBy: report.createdBy,
      tags: report.tags,
      isPublic: report.isPublic,
      metadata: report.metadata,
    }));
  },

  // Get a specific report by ID
  async getReport(id: string): Promise<SavedReport | null> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);
    return reports.find(r => r.id === id) || null;
  },

  // Update an existing report
  async updateReport(
    id: string,
    updates: Partial<Pick<SavedReport, 'name' | 'description' | 'tags' | 'isPublic'>>
  ): Promise<SavedReport> {
    await new Promise(resolve => setTimeout(resolve, 400));

    const reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);
    const reportIndex = reports.findIndex(r => r.id === id);

    if (reportIndex === -1) {
      throw new Error('Report not found');
    }

    const updatedReport = {
      ...reports[reportIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    reports[reportIndex] = updatedReport;
    saveToStorage(STORAGE_KEYS.REPORTS, reports);

    return updatedReport;
  },

  // Delete a report
  async deleteReport(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);
    const filteredReports = reports.filter(r => r.id !== id);

    if (filteredReports.length === reports.length) {
      throw new Error('Report not found');
    }

    saveToStorage(STORAGE_KEYS.REPORTS, filteredReports);
  },

  // Get reports by multiple IDs (for comparison)
  async getReportsByIds(ids: string[]): Promise<SavedReport[]> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);
    return reports.filter(r => ids.includes(r.id));
  },

  // Save a report comparison
  async saveComparison(
    name: string,
    reportIds: string[],
    createdBy: string,
    description?: string
  ): Promise<ReportComparison> {
    await new Promise(resolve => setTimeout(resolve, 500));

    const reports = await this.getReportsByIds(reportIds);
    
    if (reports.length !== reportIds.length) {
      throw new Error('Some reports not found');
    }

    const comparisonId = `comparison_${Date.now()}`;
    const now = new Date().toISOString();

    const comparison: ReportComparison = {
      id: comparisonId,
      name,
      description,
      reportIds,
      createdAt: now,
      createdBy,
      comparisonData: {
        metrics: reports.map(report => ({
          reportId: report.id,
          reportName: report.name,
          averageResponseTime: report.metadata.averageResponseTime,
          throughput: report.analysis.stats.reduce((sum, stat) => sum + stat.throughput, 0) / report.analysis.stats.length,
          errorRate: (report.metadata.totalErrors / report.metadata.totalSamples) * 100,
          totalSamples: report.metadata.totalSamples,
        })),
        insights: generateComparisonInsights(reports),
      },
    };

    const comparisons = getFromStorage<ReportComparison[]>(STORAGE_KEYS.COMPARISONS, []);
    comparisons.push(comparison);
    saveToStorage(STORAGE_KEYS.COMPARISONS, comparisons);

    return comparison;
  },

  // Get all comparisons
  async getComparisons(createdBy?: string): Promise<ReportComparison[]> {
    await new Promise(resolve => setTimeout(resolve, 200));

    let comparisons = getFromStorage<ReportComparison[]>(STORAGE_KEYS.COMPARISONS, []);
    
    if (createdBy) {
      comparisons = comparisons.filter(c => c.createdBy === createdBy);
    }

    return comparisons;
  },

  // Get a specific comparison
  async getComparison(id: string): Promise<ReportComparison | null> {
    await new Promise(resolve => setTimeout(resolve, 200));

    const comparisons = getFromStorage<ReportComparison[]>(STORAGE_KEYS.COMPARISONS, []);
    return comparisons.find(c => c.id === id) || null;
  },

  // Delete a comparison
  async deleteComparison(id: string): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const comparisons = getFromStorage<ReportComparison[]>(STORAGE_KEYS.COMPARISONS, []);
    const filteredComparisons = comparisons.filter(c => c.id !== id);

    if (filteredComparisons.length === comparisons.length) {
      throw new Error('Comparison not found');
    }

    saveToStorage(STORAGE_KEYS.COMPARISONS, filteredComparisons);
  },

  // Get all unique tags
  async getAllTags(): Promise<string[]> {
    await new Promise(resolve => setTimeout(resolve, 100));

    const reports = getFromStorage<SavedReport[]>(STORAGE_KEYS.REPORTS, []);
    const allTags = reports.flatMap(r => r.tags);
    return [...new Set(allTags)].sort();
  },

  // Export report data
  async exportReport(id: string, format: 'json' | 'csv'): Promise<string> {
    await new Promise(resolve => setTimeout(resolve, 300));

    const report = await this.getReport(id);
    if (!report) {
      throw new Error('Report not found');
    }

    if (format === 'json') {
      return JSON.stringify(report, null, 2);
    } else {
      // Convert to CSV format
      const csvHeaders = ['Label', 'Samples', 'Average', 'Median', 'Min', 'Max', 'Error Rate', 'Throughput'];
      const csvRows = report.analysis.stats.map(stat => [
        stat.label,
        stat.samples,
        stat.average,
        stat.median,
        stat.min,
        stat.max,
        stat.errorRate,
        stat.throughput,
      ]);

      return [csvHeaders, ...csvRows].map(row => row.join(',')).join('\n');
    }
  },
};