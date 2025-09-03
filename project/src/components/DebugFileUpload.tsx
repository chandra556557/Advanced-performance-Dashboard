import React, { useState } from 'react';
import { useFileUpload } from '../hooks/useFileUpload';
import { JMeterAnalysis } from '../types';

export const DebugFileUpload: React.FC = () => {
  const [analysis, setAnalysis] = useState<JMeterAnalysis | null>(null);
  
  console.log('🔍 DebugFileUpload: Component rendering...');
  
  const [uploadState, uploadActions] = useFileUpload({
    onSuccess: (analysis, file) => {
      console.log('✅ Upload successful!', { 
        totalSamples: analysis.totalSamples,
        fileName: file.name 
      });
      setAnalysis(analysis);
    },
    onError: (error, file) => {
      console.error('❌ Upload failed:', error, file?.name);
    },
  });

  console.log('🔍 DebugFileUpload: Hook returned:', {
    uploadState: Object.keys(uploadState),
    uploadActions: Object.keys(uploadActions),
    handleFileUpload: typeof uploadActions.handleFileUpload
  });

  const { isLoading, isDragging, progress, error } = uploadState;
  const { handleFileUpload, handleDragOver, handleDragLeave, handleDrop, clearError } = uploadActions;

  console.log('🔍 DebugFileUpload: Destructured values:', {
    handleFileUpload: typeof handleFileUpload,
    handleDragOver: typeof handleDragOver,
    handleDragLeave: typeof handleDragLeave,
    handleDrop: typeof handleDrop,
    clearError: typeof clearError
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🔍 DebugFileUpload: File input changed');
    const files = e.target.files;
    if (files && files.length > 0) {
      console.log('🔍 DebugFileUpload: File selected:', files[0].name);
      console.log('🔍 DebugFileUpload: handleFileUpload type:', typeof handleFileUpload);
      
      if (typeof handleFileUpload === 'function') {
        console.log('🔍 DebugFileUpload: Calling handleFileUpload...');
        handleFileUpload(files[0]);
      } else {
        console.error('❌ DebugFileUpload: handleFileUpload is not a function!', handleFileUpload);
      }
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">Debug File Upload</h1>
      
      {/* Debug Info */}
      <div className="mb-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="font-bold mb-2">Debug Info:</h3>
        <div className="text-sm space-y-1">
          <div>handleFileUpload type: {typeof handleFileUpload}</div>
          <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
          <div>Dragging: {isDragging ? 'Yes' : 'No'}</div>
          <div>Progress: {progress}%</div>
          <div>Has Analysis: {analysis ? 'Yes' : 'No'}</div>
          <div>Has Error: {error ? 'Yes' : 'No'}</div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 font-medium">Error: {error}</p>
          <button 
            onClick={clearError}
            className="mt-2 text-red-600 hover:text-red-800 underline"
          >
            Clear Error
          </button>
        </div>
      )}

      {/* Simple File Input */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select File:
        </label>
        <input
          type="file"
          accept=".jtl,.csv"
          onChange={handleFileChange}
          disabled={isLoading}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
            <p className="text-blue-700 font-medium">
              Processing file... ({Math.round(progress)}% complete)
            </p>
          </div>
        </div>
      )}

      {/* Results Display */}
      {analysis && (
        <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-lg">
          <h2 className="text-xl font-bold text-green-800 mb-4">Upload Successful! 🎉</h2>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Total Samples:</strong> {analysis.totalSamples}
            </div>
            <div>
              <strong>Total Errors:</strong> {analysis.totalErrors}
            </div>
            <div>
              <strong>Test Duration:</strong> {(analysis.testDuration / 1000).toFixed(2)}s
            </div>
            <div>
              <strong>Average Response Time:</strong> {analysis.averageResponseTime.toFixed(2)}ms
            </div>
            <div>
              <strong>Max Concurrent Users:</strong> {analysis.maxConcurrentUsers}
            </div>
            <div>
              <strong>Error Rate:</strong> {((analysis.totalErrors / analysis.totalSamples) * 100).toFixed(2)}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
};