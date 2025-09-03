import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { SavedReport, ReportSummary, ReportFilter, ReportComparison } from '../types/reports';
import { JMeterAnalysis } from '../types';
import { reportService } from '../services/reportService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface ReportState {
  reports: ReportSummary[];
  currentReport: SavedReport | null;
  comparisons: ReportComparison[];
  currentComparison: ReportComparison | null;
  tags: string[];
  isLoading: boolean;
  error: string | null;
}

type ReportAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_REPORTS'; payload: ReportSummary[] }
  | { type: 'SET_CURRENT_REPORT'; payload: SavedReport | null }
  | { type: 'SET_COMPARISONS'; payload: ReportComparison[] }
  | { type: 'SET_CURRENT_COMPARISON'; payload: ReportComparison | null }
  | { type: 'SET_TAGS'; payload: string[] }
  | { type: 'ADD_REPORT'; payload: ReportSummary }
  | { type: 'UPDATE_REPORT'; payload: ReportSummary }
  | { type: 'REMOVE_REPORT'; payload: string }
  | { type: 'ADD_COMPARISON'; payload: ReportComparison }
  | { type: 'REMOVE_COMPARISON'; payload: string };

const initialState: ReportState = {
  reports: [],
  currentReport: null,
  comparisons: [],
  currentComparison: null,
  tags: [],
  isLoading: false,
  error: null,
};

const reportReducer = (state: ReportState, action: ReportAction): ReportState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'SET_REPORTS':
      return { ...state, reports: action.payload };
    case 'SET_CURRENT_REPORT':
      return { ...state, currentReport: action.payload };
    case 'SET_COMPARISONS':
      return { ...state, comparisons: action.payload };
    case 'SET_CURRENT_COMPARISON':
      return { ...state, currentComparison: action.payload };
    case 'SET_TAGS':
      return { ...state, tags: action.payload };
    case 'ADD_REPORT':
      return { ...state, reports: [action.payload, ...state.reports] };
    case 'UPDATE_REPORT':
      return {
        ...state,
        reports: state.reports.map(r => r.id === action.payload.id ? action.payload : r),
      };
    case 'REMOVE_REPORT':
      return {
        ...state,
        reports: state.reports.filter(r => r.id !== action.payload),
        currentReport: state.currentReport?.id === action.payload ? null : state.currentReport,
      };
    case 'ADD_COMPARISON':
      return { ...state, comparisons: [action.payload, ...state.comparisons] };
    case 'REMOVE_COMPARISON':
      return {
        ...state,
        comparisons: state.comparisons.filter(c => c.id !== action.payload),
        currentComparison: state.currentComparison?.id === action.payload ? null : state.currentComparison,
      };
    default:
      return state;
  }
};

interface ReportContextType extends ReportState {
  // Report operations
  saveReport: (
    name: string,
    analysis: JMeterAnalysis,
    options?: {
      description?: string;
      tags?: string[];
      isPublic?: boolean;
      fileInfo?: {
        originalFileName: string;
        fileSize: number;
        fileType: string;
      };
    }
  ) => Promise<SavedReport>;
  loadReports: (filter?: ReportFilter) => Promise<void>;
  loadReport: (id: string) => Promise<void>;
  updateReport: (
    id: string,
    updates: Partial<Pick<SavedReport, 'name' | 'description' | 'tags' | 'isPublic'>>
  ) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;
  exportReport: (id: string, format: 'json' | 'csv') => Promise<string>;
  
  // Comparison operations
  saveComparison: (name: string, reportIds: string[], description?: string) => Promise<ReportComparison>;
  loadComparisons: () => Promise<void>;
  loadComparison: (id: string) => Promise<void>;
  deleteComparison: (id: string) => Promise<void>;
  
  // Utility operations
  loadTags: () => Promise<void>;
  clearCurrentReport: () => void;
  clearCurrentComparison: () => void;
  clearError: () => void;
}

const ReportContext = createContext<ReportContextType | undefined>(undefined);

export const useReports = (): ReportContextType => {
  const context = useContext(ReportContext);
  if (!context) {
    throw new Error('useReports must be used within a ReportProvider');
  }
  return context;
};

interface ReportProviderProps {
  children: React.ReactNode;
}

export const ReportProvider: React.FC<ReportProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(reportReducer, initialState);
  const { user } = useAuth();

  // Load initial data
  useEffect(() => {
    if (user) {
      loadReports();
      loadComparisons();
      loadTags();
    }
  }, [user]);

  const saveReport = async (
    name: string,
    analysis: JMeterAnalysis,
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
  ): Promise<SavedReport> => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const savedReport = await reportService.saveReport(name, analysis, user.id, options);
      
      // Add to reports list
      const reportSummary: ReportSummary = {
        id: savedReport.id,
        name: savedReport.name,
        description: savedReport.description,
        createdAt: savedReport.createdAt,
        updatedAt: savedReport.updatedAt,
        createdBy: savedReport.createdBy,
        tags: savedReport.tags,
        isPublic: savedReport.isPublic,
        metadata: savedReport.metadata,
      };
      
      dispatch({ type: 'ADD_REPORT', payload: reportSummary });
      
      // Update tags if new ones were added
      if (options.tags && options.tags.length > 0) {
        await loadTags();
      }
      
      toast.success('Report saved successfully!');
      return savedReport;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save report';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadReports = async (filter?: ReportFilter): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const reports = await reportService.getReports(filter);
      dispatch({ type: 'SET_REPORTS', payload: reports });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load reports';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadReport = async (id: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const report = await reportService.getReport(id);
      dispatch({ type: 'SET_CURRENT_REPORT', payload: report });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load report';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateReport = async (
    id: string,
    updates: Partial<Pick<SavedReport, 'name' | 'description' | 'tags' | 'isPublic'>>
  ): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const updatedReport = await reportService.updateReport(id, updates);
      
      // Update in reports list
      const reportSummary: ReportSummary = {
        id: updatedReport.id,
        name: updatedReport.name,
        description: updatedReport.description,
        createdAt: updatedReport.createdAt,
        updatedAt: updatedReport.updatedAt,
        createdBy: updatedReport.createdBy,
        tags: updatedReport.tags,
        isPublic: updatedReport.isPublic,
        metadata: updatedReport.metadata,
      };
      
      dispatch({ type: 'UPDATE_REPORT', payload: reportSummary });
      
      // Update current report if it's the one being updated
      if (state.currentReport?.id === id) {
        dispatch({ type: 'SET_CURRENT_REPORT', payload: updatedReport });
      }
      
      // Update tags if they were changed
      if (updates.tags) {
        await loadTags();
      }
      
      toast.success('Report updated successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update report';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deleteReport = async (id: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      await reportService.deleteReport(id);
      dispatch({ type: 'REMOVE_REPORT', payload: id });
      toast.success('Report deleted successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete report';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const exportReport = async (id: string, format: 'json' | 'csv'): Promise<string> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const exportData = await reportService.exportReport(id, format);
      toast.success(`Report exported as ${format.toUpperCase()}`);
      return exportData;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to export report';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const saveComparison = async (
    name: string,
    reportIds: string[],
    description?: string
  ): Promise<ReportComparison> => {
    if (!user) {
      throw new Error('User not authenticated');
    }

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const comparison = await reportService.saveComparison(name, reportIds, user.id, description);
      dispatch({ type: 'ADD_COMPARISON', payload: comparison });
      toast.success('Comparison saved successfully!');
      return comparison;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save comparison';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadComparisons = async (): Promise<void> => {
    if (!user) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const comparisons = await reportService.getComparisons(user.id);
      dispatch({ type: 'SET_COMPARISONS', payload: comparisons });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load comparisons';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadComparison = async (id: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const comparison = await reportService.getComparison(id);
      dispatch({ type: 'SET_CURRENT_COMPARISON', payload: comparison });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load comparison';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const deleteComparison = async (id: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      await reportService.deleteComparison(id);
      dispatch({ type: 'REMOVE_COMPARISON', payload: id });
      toast.success('Comparison deleted successfully!');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete comparison';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      toast.error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadTags = async (): Promise<void> => {
    try {
      const tags = await reportService.getAllTags();
      dispatch({ type: 'SET_TAGS', payload: tags });
    } catch (error) {
      console.error('Failed to load tags:', error);
    }
  };

  const clearCurrentReport = (): void => {
    dispatch({ type: 'SET_CURRENT_REPORT', payload: null });
  };

  const clearCurrentComparison = (): void => {
    dispatch({ type: 'SET_CURRENT_COMPARISON', payload: null });
  };

  const clearError = (): void => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const contextValue: ReportContextType = {
    ...state,
    saveReport,
    loadReports,
    loadReport,
    updateReport,
    deleteReport,
    exportReport,
    saveComparison,
    loadComparisons,
    loadComparison,
    deleteComparison,
    loadTags,
    clearCurrentReport,
    clearCurrentComparison,
    clearError,
  };

  return (
    <ReportContext.Provider value={contextValue}>
      {children}
    </ReportContext.Provider>
  );
};