import React, { useState } from 'react';
import { FileUploadContainer } from './FileUploadContainer';
import { ErrorAlert } from '../ui/ErrorAlert';
import { useDataPersistence } from '../../hooks/useDataPersistence';
import { JMeterAnalysis } from '../../types';
import { CheckCircle, Database, FileText, Loader } from 'lucide-react';

interface EnhancedFileUploadProps {
  onAnalysisComplete: (analysis: JMeterAnalysis) => void;
  className?: string;
}

interface PersistenceState {
  isLoading: boolean;
  success: boolean;
  errors: string[];
  testResultId?: string;
  reportId?: string;
}

export const EnhancedFileUpload: React.FC<EnhancedFileUploadProps> = ({
  onAnalysisComplete,
  className = ''
}) => {
  const { saveAnalysisData } = useDataPersistence();
  const [persistenceState, setPersistenceState] = useState<PersistenceState>({
    isLoading: false,
    success: false,
    errors: []
  });

  const handleFileAnalyzed = async (analysis: JMeterAnalysis, file: File) => {
    // First, call the callback to show the analysis immediately
    onAnalysisComplete(analysis);

    // Then, save the data in the background
    setPersistenceState({
      isLoading: true,
      success: false,
      errors: []
    });

    try {
      const result = await saveAnalysisData(analysis, file, {
        saveTestResults: true,
        saveReports: true,
        testEnvironment: 'production', // This could be configurable
        testType: 'load_test',
        reportDescription: `Performance analysis of ${file.name} uploaded on ${new Date().toLocaleString()}`,
        reportTags: ['upload', 'performance', 'auto-generated']
      });

      setPersistenceState({
        isLoading: false,
        success: result.success,
        errors: result.errors,
        testResultId: result.testResultId,
        reportId: result.reportId
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred during data persistence';
      setPersistenceState({
        isLoading: false,
        success: false,
        errors: [errorMessage]
      });
    }
  };

  const clearPersistenceState = () => {
    setPersistenceState({
      isLoading: false,
      success: false,
      errors: []
    });
  };

  return (
    <div className={className}>
      <FileUploadContainer onFileAnalyzed={handleFileAnalyzed} />
      
      {/* Data Persistence Status */}
      {(persistenceState.isLoading || persistenceState.success || persistenceState.errors.length > 0) && (
        <div className="fixed bottom-4 right-4 max-w-md space-y-2 z-50">
          {/* Loading State */}
          {persistenceState.isLoading && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 shadow-lg">
              <div className="flex items-center gap-3">
                <Loader className="h-5 w-5 text-blue-500 animate-spin" />
                <div>
                  <p className="text-blue-700 font-medium">Saving data...</p>
                  <p className="text-blue-600 text-sm">Storing analysis results to database</p>
                </div>
              </div>
            </div>
          )}

          {/* Success State */}
          {persistenceState.success && !persistenceState.isLoading && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-green-700 font-medium">Data saved successfully!</p>
                    <div className="mt-2 space-y-1 text-sm text-green-600">
                      {persistenceState.testResultId && (
                        <div className="flex items-center gap-2">
                          <Database className="h-4 w-4" />
                          <span>Test result: {persistenceState.testResultId.substring(0, 8)}...</span>
                        </div>
                      )}
                      {persistenceState.reportId && (
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span>Report: {persistenceState.reportId.substring(0, 8)}...</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={clearPersistenceState}
                  className="text-green-500 hover:text-green-700 text-xl font-bold ml-2"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {/* Error State */}
          {persistenceState.errors.length > 0 && !persistenceState.isLoading && (
            <div className="space-y-2">
              {persistenceState.errors.map((error, index) => (
                <ErrorAlert
                  key={index}
                  error={error}
                  onDismiss={index === persistenceState.errors.length - 1 ? clearPersistenceState : undefined}
                  variant="warning"
                />
              ))}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-700">
                ⚠️ Analysis completed but some data wasn't saved. Check your connection and try again.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};