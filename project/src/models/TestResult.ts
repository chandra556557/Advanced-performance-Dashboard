import { ObjectId } from 'mongodb';
import { JMeterAnalysis } from '../types';

// MongoDB document interfaces
export interface TestResultDocument {
  _id?: ObjectId;
  id: string;
  userId: string;
  testName: string;
  fileName: string;
  timestamp: Date;
  analysis: JMeterAnalysis;
  metadata: TestMetadata;
  performance: PerformanceMetrics;
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestMetadata {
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
}

export interface PerformanceMetrics {
  overallScore: number;
  grade: string;
  responseTimeScore: number;
  throughputScore: number;
  errorRateScore: number;
  stabilityScore: number;
  scalabilityScore: number;
  bottleneckCount: number;
  criticalIssues: number;
  recommendations: string[];
}

export interface TestResultQuery {
  userId?: string;
  testName?: string;
  testEnvironment?: string;
  testType?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
  tags?: string[];
  isPublic?: boolean;
  limit?: number;
  skip?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface TestResultStats {
  totalTests: number;
  avgResponseTime: number;
  avgThroughput: number;
  avgErrorRate: number;
  avgScore: number;
  testsPerEnvironment: Record<string, number>;
  testsPerType: Record<string, number>;
  performanceTrend: {
    dates: string[];
    scores: number[];
    responseTimes: number[];
    throughputs: number[];
    errorRates: number[];
  };
}

export interface UserDocument {
  _id?: ObjectId;
  id: string;
  username: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  permissions: string[];
  profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    company?: string;
    department?: string;
  };
  preferences: {
    theme: 'light' | 'dark';
    notifications: boolean;
    defaultTestEnvironment?: string;
    dashboardLayout?: string;
  };
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionDocument {
  _id?: ObjectId;
  sessionId: string;
  userId: string;
  data: any;
  expiresAt: Date;
  createdAt: Date;
}

export interface ProjectDocument {
  _id?: ObjectId;
  id: string;
  name: string;
  description?: string;
  ownerId: string;
  memberIds: string[];
  settings: {
    defaultEnvironment?: string;
    performanceThresholds: {
      responseTime: number;
      throughput: number;
      errorRate: number;
    };
    notifications: {
      enabled: boolean;
      channels: string[];
      triggers: string[];
    };
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Export types for better TypeScript support
export type {
  TestResultDocument as TestResult,
  UserDocument as User,
  SessionDocument as Session,
  ProjectDocument as Project
};