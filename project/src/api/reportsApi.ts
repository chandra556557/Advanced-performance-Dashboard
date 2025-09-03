import { JMeterAnalysis } from '../types';
import { SavedReport, ReportFilter } from '../types/reports';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3003/api';

// Helper function to make authenticated API requests
const makeApiRequest = async (endpoint: string, options: RequestInit = {}): Promise<any> => {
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
};

// Save report to database via API
export const saveReportToAPI = async (
  userId: string,
  name: string,
  analysis: JMeterAnalysis,
  metadata: any = {},
  options: any = {}
): Promise<string> => {
  try {
    const reportData = {
      userId,
      name,
      analysis,
      metadata: {
        testEnvironment: metadata.testEnvironment || 'production',
        testType: metadata.testType || 'load_test',
        userCount: metadata.userCount || 0,
        duration: metadata.duration || 0,
        generatedBy: 'user',
        ...metadata
      },
      description: options.description || '',
      tags: options.tags || [],
      type: options.type || 'performance_summary',
      isPublic: options.isPublic || false
    };

    const result = await makeApiRequest('/reports', {
      method: 'POST',
      body: JSON.stringify(reportData)
    });

    console.log('Report saved to database via API:', result.id);
    return result.id;
  } catch (error) {
    console.warn('Failed to save report via API:', error);
    
    // Fallback to localStorage
    return saveReportToLocalStorage(userId, name, analysis, metadata, options);
  }
};

// Get reports from API
export const getReportsFromAPI = async (userId: string, filter: ReportFilter = {}): Promise<SavedReport[]> => {
  try {
    const params = new URLSearchParams();
    if (filter.search) params.append('search', filter.search);
    if (filter.tags) params.append('tags', filter.tags.join(','));
    if (filter.type) params.append('type', filter.type);
    if (filter.limit) params.append('limit', filter.limit.toString());

    const result = await makeApiRequest(`/reports?${params.toString()}`);
    return result.reports || [];
  } catch (error) {
    console.warn('Failed to get reports via API, using localStorage:', error);
    return getReportsFromLocalStorage(userId, filter);
  }
};

// Get specific report by ID
export const getReportByIdFromAPI = async (id: string, userId: string): Promise<SavedReport | null> => {
  try {
    const result = await makeApiRequest(`/reports/${id}`);
    return result.report || null;
  } catch (error) {
    console.warn('Failed to get report via API, using localStorage:', error);
    return getReportByIdFromLocalStorage(id, userId);
  }
};

// Delete report via API
export const deleteReportFromAPI = async (id: string, userId: string): Promise<boolean> => {
  try {
    await makeApiRequest(`/reports/${id}`, { method: 'DELETE' });
    return true;
  } catch (error) {
    console.warn('Failed to delete report via API, using localStorage:', error);
    return deleteReportFromLocalStorage(id, userId);
  }
};

// Update report via API
export const updateReportFromAPI = async (
  id: string, 
  userId: string, 
  updates: Partial<{ name: string; description: string; tags: string[]; isPublic: boolean }>
): Promise<boolean> => {
  try {
    await makeApiRequest(`/reports/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    });
    return true;
  } catch (error) {
    console.warn('Failed to update report via API, using localStorage:', error);
    return updateReportFromLocalStorage(id, userId, updates);
  }
};

// Generate AI Insights Report
export const generateAIInsightsReportAPI = async (
  userId: string,
  analysis: JMeterAnalysis,
  aiInsights: {
    performanceScore: any;
    bottlenecks: any[];
    trends: any;
    recommendations: string[];
  },
  options: { name?: string; tags?: string[] } = {}
): Promise<string> => {
  const metadata = {
    testEnvironment: 'production',
    generatedBy: 'ai',
    reportVersion: '2.0',
    aiInsights
  };

  return saveReportToAPI(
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
};

// LocalStorage fallback functions
const STORAGE_KEYS = {
  REPORTS: 'jmeter_reports',
  REPORT_COUNTER: 'jmeter_report_counter',
};

const getFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage key ${key}:`, error);
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving to localStorage key ${key}:`, error);
  }
};

const generateId = (): string => {
  const counter = getFromStorage(STORAGE_KEYS.REPORT_COUNTER, 0) + 1;
  saveToStorage(STORAGE_KEYS.REPORT_COUNTER, counter);
  return `report_${counter}_${Date.now()}`;
};

const saveReportToLocalStorage = (userId: string, name: string, analysis: JMeterAnalysis, metadata: any, options: any): string => {
  const reports = getFromStorage(STORAGE_KEYS.REPORTS, []);
  const id = generateId();
  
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
  saveToStorage(STORAGE_KEYS.REPORTS, reports);
  return id;
};

const getReportsFromLocalStorage = (userId: string, filter: ReportFilter): SavedReport[] => {
  const reports: SavedReport[] = getFromStorage(STORAGE_KEYS.REPORTS, []);
  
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
};

const getReportByIdFromLocalStorage = (id: string, userId: string): SavedReport | null => {
  const reports: SavedReport[] = getFromStorage(STORAGE_KEYS.REPORTS, []);
  return reports.find(report => report.id === id) || null;
};

const deleteReportFromLocalStorage = (id: string, userId: string): boolean => {
  const reports: SavedReport[] = getFromStorage(STORAGE_KEYS.REPORTS, []);
  const index = reports.findIndex(report => report.id === id);
  
  if (index !== -1) {
    reports.splice(index, 1);
    saveToStorage(STORAGE_KEYS.REPORTS, reports);
    return true;
  }
  
  return false;
};

const updateReportFromLocalStorage = (id: string, userId: string, updates: any): boolean => {
  const reports: SavedReport[] = getFromStorage(STORAGE_KEYS.REPORTS, []);
  const index = reports.findIndex(report => report.id === id);
  
  if (index !== -1) {
    reports[index] = { ...reports[index], ...updates };
    saveToStorage(STORAGE_KEYS.REPORTS, reports);
    return true;
  }
  
  return false;
};