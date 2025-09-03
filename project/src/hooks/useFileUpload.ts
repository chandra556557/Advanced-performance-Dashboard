import { useState, useCallback } from 'react';
import { JMeterAnalysis, JMeterResult } from '../types';
import { performAdvancedAnalysis } from '../utils/jtlParser';
import { parseJMeterCSV } from '../utils/csvParser';
import { parseJMeterCSVEnhanced } from '../utils/csvParserEnhanced';

export interface FileUploadState {
  isLoading: boolean;
  isDragging: boolean;
  progress: number;
  error: string | null;
  analysis: JMeterAnalysis | null;
}

export interface FileUploadActions {
  handleFileUpload: (file: File) => Promise<JMeterAnalysis | null>;
  handleDragOver: (e: React.DragEvent) => void;
  handleDragLeave: (e: React.DragEvent) => void;
  handleDrop: (e: React.DragEvent) => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

export interface UseFileUploadOptions {
  onSuccess?: (analysis: JMeterAnalysis, file: File) => void;
  onError?: (error: string, file?: File) => void;
  acceptedFormats?: string[];
  maxFileSize?: number; // in bytes
}

const DEFAULT_ACCEPTED_FORMATS = ['.jtl', '.csv', '.txt'];
const DEFAULT_MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

export const useFileUpload = (options: UseFileUploadOptions = {}): [FileUploadState, FileUploadActions] => {
  const {
    onSuccess,
    onError,
    acceptedFormats = DEFAULT_ACCEPTED_FORMATS,
    maxFileSize = DEFAULT_MAX_FILE_SIZE
  } = options;

  const [state, setState] = useState<FileUploadState>({
    isLoading: false,
    isDragging: false,
    progress: 0,
    error: null,
    analysis: null
  });

  const updateState = useCallback((updates: Partial<FileUploadState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  // Helper function to convert aggregate stats to raw results
  const convertAggregateToRaw = (aggregateStats: any[]): JMeterResult[] => {
    const rawResults: JMeterResult[] = [];
    const baseTimestamp = Date.now() - (60 * 60 * 1000); // 1 hour ago

    aggregateStats.forEach((stat, statIndex) => {
      if (!stat || !stat.samples || stat.samples <= 0) return;

      const successCount = Math.round(stat.samples * (100 - (stat.errorRate || 0)) / 100);
      const errorCount = stat.samples - successCount;
      const avgResponseTime = stat.average || 250;

      // Create successful requests
      for (let i = 0; i < successCount; i++) {
        rawResults.push({
          timeStamp: baseTimestamp + (statIndex * 1000) + i * 100,
          elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.2),
          label: stat.label,
          responseCode: '200',
          responseMessage: 'OK',
          threadName: `Thread Group 1-${(i % 10) + 1}`,
          success: true,
          bytes: Math.round((stat.bandwidth || 1) * 1024 / (stat.throughput || 1)) || 1024,
          latency: Math.max(1, avgResponseTime * 0.8),
          grpThreads: Math.min(10, Math.max(1, Math.ceil(i / 10))),
          allThreads: Math.min(10, Math.max(1, Math.ceil(i / 10))),
          connect: Math.max(1, avgResponseTime * 0.1)
        });
      }

      // Create failed requests
      for (let i = 0; i < errorCount; i++) {
        rawResults.push({
          timeStamp: baseTimestamp + (statIndex * 1000) + (successCount + i) * 100,
          elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.3),
          label: stat.label,
          responseCode: '500',
          responseMessage: 'Internal Server Error',
          threadName: `Thread Group 1-${((successCount + i) % 10) + 1}`,
          success: false,
          bytes: 0,
          latency: Math.max(1, avgResponseTime * 0.9),
          grpThreads: Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10))),
          allThreads: Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10))),
          connect: Math.max(1, avgResponseTime * 0.15)
        });
      }
    });

    console.log(`🔄 Converted ${aggregateStats.length} aggregate stats to ${rawResults.length} raw results`);
    return rawResults;
  };

  const validateFile = useCallback((file: File): string | null => {
    // Check file size
    if (file.size > maxFileSize) {
      return `File size (${(file.size / 1024 / 1024).toFixed(1)}MB) exceeds maximum allowed size (${(maxFileSize / 1024 / 1024).toFixed(1)}MB)`;
    }

    // Check file format
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (!acceptedFormats.some(ext => fileExtension.endsWith(ext.toLowerCase()))) {
      return `Unsupported file format. Please upload a ${acceptedFormats.join(' or ')} file.`;
    }

    return null;
  }, [acceptedFormats, maxFileSize]);

  const handleFileUpload = useCallback(async (file: File): Promise<JMeterAnalysis | null> => {
    setState(prev => ({ 
      ...prev,
      isLoading: true, 
      error: null, 
      progress: 0,
      analysis: null
    }));

    try {
      // Validate file
      const validationError = validateFile(file);
      if (validationError) {
        throw new Error(validationError);
      }

      console.log(`Processing file: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)}MB)`);
      
      // Parse the CSV file with enhanced parser
      const enhancedResult = await parseJMeterCSVEnhanced(file, {
        onProgress: (progress) => {
          setState(prev => ({ ...prev, progress }));
        },
        fileSize: file.size,
        debugMode: true
      });

      if (!enhancedResult.success) {
        throw new Error(`CSV parsing failed: ${enhancedResult.errors.join(', ')}`);
      }

      // Convert aggregate data to raw format if needed
      let results: JMeterResult[];
      if (enhancedResult.type === 'aggregate') {
        console.log('🔄 Converting aggregate data to raw format...');
        const aggregateStats = enhancedResult.data as any[];
        results = convertAggregateToRaw(aggregateStats);
      } else {
        results = enhancedResult.data as JMeterResult[];
      }

      console.log(`Parsed ${results.length} records from ${file.name}`);
      
      if (results.length === 0) {
        throw new Error('No valid data found in the file');
      }

      // Perform analysis on the parsed results
      setState(prev => ({ ...prev, progress: 95 }));
      const analysis = performAdvancedAnalysis(results);
      
      console.log('JMeter analysis completed:', {
        totalSamples: analysis.totalSamples,
        testDuration: analysis.testDuration,
        errorRate: ((analysis.totalErrors / analysis.totalSamples) * 100).toFixed(2) + '%'
      });

      setState(prev => ({ 
        ...prev,
        analysis, 
        progress: 100,
        isLoading: false 
      }));

      onSuccess?.(analysis, file);
      return analysis;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred while parsing file';
      console.error('Error processing file:', error);
      
      setState(prev => ({ 
        ...prev,
        error: errorMessage,
        analysis: null,
        isLoading: false,
        progress: 0 
      }));

      onError?.(errorMessage, file);
      return null;
    }
  }, [validateFile, onSuccess, onError]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState(prev => ({ ...prev, isDragging: true }));
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setState(prev => ({ ...prev, isDragging: false }));
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setState(prev => ({ ...prev, isDragging: false }));

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) {
      setState(prev => ({ ...prev, error: 'No files were dropped' }));
      return;
    }

    if (files.length > 1) {
      setState(prev => ({ ...prev, error: 'Please upload only one file at a time' }));
      return;
    }

    const file = files[0];
    await handleFileUpload(file);
  }, [handleFileUpload]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const reset = useCallback(() => {
    setState({
      isLoading: false,
      isDragging: false,
      progress: 0,
      error: null,
      analysis: null
    });
  }, []);

  // Debug logging
  console.log('🔍 useFileUpload: Returning hook values:', {
    handleFileUpload: typeof handleFileUpload,
    handleFileUploadValue: handleFileUpload,
    handleDragOver: typeof handleDragOver,
    handleDragLeave: typeof handleDragLeave,
    handleDrop: typeof handleDrop,
    clearError: typeof clearError,
    reset: typeof reset
  });

  const actions = {
    handleFileUpload,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    clearError,
    reset
  };

  // Debug logging for return values
  console.log('🔍 useFileUpload: Final return values:', {
    stateKeys: Object.keys(state),
    actionsKeys: Object.keys(actions),
    handleFileUploadType: typeof actions.handleFileUpload,
    handleFileUploadValue: actions.handleFileUpload
  });

  return [state, actions];
};