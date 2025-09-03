import { ObjectId } from 'mongodb';
import { JMeterAnalysis } from '../types';

// Report document interfaces
export interface ReportDocument {
  _id?: ObjectId;
  id: string;
  userId: string;
  name: string;
  description?: string;
  type: ReportType;
  data: ReportData;
  metadata: ReportMetadata;
  settings: ReportSettings;
  isPublic: boolean;
  tags: string[];
  templateId?: string; // For reports created from templates
  createdAt: Date;
  updatedAt: Date;
  lastAccessedAt?: Date;
  accessCount: number;
}

export type ReportType = 
  | 'performance_summary'
  | 'detailed_analysis' 
  | 'comparison_report'
  | 'ai_insights'
  | 'trend_analysis'
  | 'custom';

export interface ReportData {
  // Core analysis data
  jmeterAnalysis?: JMeterAnalysis;
  analysisIds?: string[]; // For comparison reports
  
  // AI insights data
  performanceScore?: {
    overall: number;
    grade: string;
    breakdown: Record<string, number>;
  };
  
  bottlenecks?: Array<{
    type: string;
    severity: string;
    description: string;
    recommendations: string[];
  }>;
  
  trends?: {
    direction: string;
    confidence: string;
    metrics: Record<string, any>;
  };
  
  recommendations?: string[];
  
  // Comparison data (for comparison reports)
  comparisonResults?: {
    baseline: JMeterAnalysis;
    current: JMeterAnalysis;
    differences: Record<string, any>;
  };
  
  // Custom data for extensibility
  customData?: Record<string, any>;
}

export interface ReportMetadata {
  testEnvironment?: string;
  testType?: string;
  buildVersion?: string;
  userCount?: number;
  duration?: number;
  location?: string;
  branch?: string;
  commitId?: string;
  jmeterVersion?: string;
  reportVersion?: string;
  generatedBy?: 'user' | 'system' | 'ai';
  dataSource?: 'upload' | 'api' | 'integration';
}

export interface ReportSettings {
  format: 'html' | 'pdf' | 'json' | 'csv';
  theme: 'light' | 'dark' | 'auto';
  includeCharts: boolean;
  includeRawData: boolean;
  includeRecommendations: boolean;
  compressionLevel?: 'none' | 'standard' | 'high';
  chartSettings?: {
    width: number;
    height: number;
    showLegend: boolean;
    colors: string[];
  };
  exportSettings?: {
    pageSize: 'A4' | 'Letter' | 'A3';
    orientation: 'portrait' | 'landscape';
    margins: {
      top: number;
      right: number;
      bottom: number;
      left: number;
    };
  };
}

export interface ReportQuery {
  userId?: string;
  name?: string;
  type?: ReportType;
  tags?: string[];
  testEnvironment?: string;
  testType?: string;
  isPublic?: boolean;
  dateRange?: {
    start: Date;
    end: Date;
  };
  limit?: number;
  skip?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  search?: string; // Full-text search
}

export interface ReportStats {
  totalReports: number;
  reportsByType: Record<ReportType, number>;
  reportsByEnvironment: Record<string, number>;
  popularTags: Array<{
    tag: string;
    count: number;
  }>;
  recentActivity: Array<{
    date: string;
    reportsCreated: number;
    reportsAccessed: number;
  }>;
  topReports: Array<{
    id: string;
    name: string;
    accessCount: number;
    lastAccessed: Date;
  }>;
}

export interface ReportTemplate {
  _id?: ObjectId;
  id: string;
  name: string;
  description: string;
  type: ReportType;
  template: {
    sections: ReportSection[];
    settings: Partial<ReportSettings>;
    styling: ReportStyling;
  };
  isDefault: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportSection {
  id: string;
  type: 'header' | 'summary' | 'charts' | 'table' | 'insights' | 'recommendations' | 'raw_data' | 'custom';
  title: string;
  content: any;
  order: number;
  isVisible: boolean;
  settings?: Record<string, any>;
}

export interface ReportStyling {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    primary: string;
    secondary: string;
    monospace: string;
  };
  spacing: {
    small: number;
    medium: number;
    large: number;
  };
}

// Export types for better TypeScript support
export type {
  ReportDocument as Report,
  ReportTemplate as Template
};