import { JMeterAnalysis } from '../types';

export interface SavedReport {
  id: string;
  name: string;
  description?: string;
  analysis: JMeterAnalysis;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  tags: string[];
  isPublic: boolean;
  fileInfo: {
    originalFileName: string;
    fileSize: number;
    fileType: string;
  };
  metadata: {
    testDuration: number;
    totalSamples: number;
    totalErrors: number;
    averageResponseTime: number;
    maxConcurrentUsers: number;
    testStartTime: number;
    testEndTime: number;
  };
}

export interface ReportFilter {
  createdBy?: string;
  tags?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  isPublic?: boolean;
  searchTerm?: string;
}

export interface ReportSummary {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  tags: string[];
  isPublic: boolean;
  metadata: {
    testDuration: number;
    totalSamples: number;
    totalErrors: number;
    averageResponseTime: number;
    maxConcurrentUsers: number;
  };
}

export interface ReportComparison {
  id: string;
  name: string;
  description?: string;
  reportIds: string[];
  createdAt: string;
  createdBy: string;
  comparisonData: {
    metrics: {
      reportId: string;
      reportName: string;
      averageResponseTime: number;
      throughput: number;
      errorRate: number;
      totalSamples: number;
    }[];
    insights: string[];
  };
}