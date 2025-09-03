import { useState, useEffect, useCallback } from 'react';
import { testResultsApi } from '../api/testResultsApi';
import { TestResultDocument, TestResultQuery } from '../models/TestResult';
import { JMeterAnalysis } from '../types';

interface DatabaseHookState {
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  testResults: TestResultDocument[];
  historicalAnalyses: JMeterAnalysis[];
  stats: any;
}

interface DatabaseHookActions {
  saveTestResult: (
    testName: string,
    fileName: string,
    analysis: JMeterAnalysis,
    metadata?: any,
    tags?: string[]
  ) => Promise<string | null>;
  loadTestResults: (query?: TestResultQuery) => Promise<void>;
  loadHistoricalAnalyses: (excludeIds?: string[], limit?: number) => Promise<void>;
  loadStats: (days?: number) => Promise<void>;
  deleteTestResult: (id: string) => Promise<boolean>;
  checkConnection: () => Promise<void>;
  refreshData: () => Promise<void>;
}

export const useDatabase = (): DatabaseHookState & DatabaseHookActions => {
  const [state, setState] = useState<DatabaseHookState>({
    isConnected: false,
    isLoading: false,
    error: null,
    testResults: [],
    historicalAnalyses: [],
    stats: null
  });

  // Check database connection
  const checkConnection = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await testResultsApi.checkDatabaseStatus();
      
      setState(prev => ({
        ...prev,
        isConnected: response.success,
        error: response.success ? null : response.error || 'Connection failed',
        isLoading: false
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isConnected: false,
        error: 'Failed to check database connection',
        isLoading: false
      }));
    }
  }, []);

  // Save test result
  const saveTestResult = useCallback(async (
    testName: string,
    fileName: string,
    analysis: JMeterAnalysis,
    metadata?: any,
    tags?: string[]
  ): Promise<string | null> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await testResultsApi.saveTestResult(testName, fileName, analysis, metadata, tags);
      
      if (response.success && response.data) {
        setState(prev => ({ ...prev, isLoading: false }));
        return response.data.id;
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to save test result',
          isLoading: false
        }));
        return null;
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to save test result',
        isLoading: false
      }));
      return null;
    }
  }, []);

  // Load test results
  const loadTestResults = useCallback(async (query?: TestResultQuery) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await testResultsApi.getTestResults(query);
      
      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          testResults: response.data || [],
          isLoading: false
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to load test results',
          isLoading: false
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to load test results',
        isLoading: false
      }));
    }
  }, []);

  // Load historical analyses
  const loadHistoricalAnalyses = useCallback(async (excludeIds?: string[], limit?: number) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await testResultsApi.getHistoricalAnalyses(excludeIds, limit);
      
      if (response.success && response.data) {
        setState(prev => ({
          ...prev,
          historicalAnalyses: response.data || [],
          isLoading: false
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to load historical analyses',
          isLoading: false
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to load historical analyses',
        isLoading: false
      }));
    }
  }, []);

  // Load statistics
  const loadStats = useCallback(async (days?: number) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await testResultsApi.getTestResultStats(days);
      
      if (response.success) {
        setState(prev => ({
          ...prev,
          stats: response.data,
          isLoading: false
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to load statistics',
          isLoading: false
        }));
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to load statistics',
        isLoading: false
      }));
    }
  }, []);

  // Delete test result
  const deleteTestResult = useCallback(async (id: string): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await testResultsApi.deleteTestResult(id);
      
      if (response.success) {
        // Remove from local state
        setState(prev => ({
          ...prev,
          testResults: prev.testResults.filter(result => result.id !== id),
          isLoading: false
        }));
        return true;
      } else {
        setState(prev => ({
          ...prev,
          error: response.error || 'Failed to delete test result',
          isLoading: false
        }));
        return false;
      }
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: 'Failed to delete test result',
        isLoading: false
      }));
      return false;
    }
  }, []);

  // Refresh all data
  const refreshData = useCallback(async () => {
    await Promise.all([
      loadTestResults(),
      loadHistoricalAnalyses(),
      loadStats()
    ]);
  }, [loadTestResults, loadHistoricalAnalyses, loadStats]);

  // Check connection on mount
  useEffect(() => {
    checkConnection();
  }, [checkConnection]);

  return {
    ...state,
    saveTestResult,
    loadTestResults,
    loadHistoricalAnalyses,
    loadStats,
    deleteTestResult,
    checkConnection,
    refreshData
  };
};

// Hook for specifically managing historical data for AI insights
export const useHistoricalData = (currentAnalysis?: JMeterAnalysis) => {
  const [historicalAnalyses, setHistoricalAnalyses] = useState<JMeterAnalysis[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistoricalData = useCallback(async () => {
    if (!currentAnalysis) return;

    try {
      setIsLoading(true);
      setError(null);
      
      const response = await testResultsApi.getHistoricalAnalyses([], 20);
      
      if (response.success && response.data) {
        setHistoricalAnalyses(response.data);
      } else {
        setError(response.error || 'Failed to load historical data');
      }
    } catch (err) {
      setError('Failed to load historical data');
    } finally {
      setIsLoading(false);
    }
  }, [currentAnalysis]);

  useEffect(() => {
    loadHistoricalData();
  }, [loadHistoricalData]);

  return {
    historicalAnalyses,
    isLoading,
    error,
    refreshHistoricalData: loadHistoricalData
  };
};