import React, { useState } from 'react';
import { FileUploadZone } from './upload/FileUploadZone';
import { useFileUpload } from '../hooks/useFileUpload';
import { JMeterAnalysis } from '../types';

export const FileUploadTest: React.FC = () => {
  const [analysis, setAnalysis] = useState<JMeterAnalysis | null>(null);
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

  const { isLoading, isDragging, progress, error } = uploadState;
  const { handleFileUpload, handleDragOver, handleDragLeave, handleDrop, clearError } = uploadActions;

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">File Upload Test</h1>
      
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

      {/* Upload Zone */}
      <FileUploadZone
        isDragging={isDragging}
        isLoading={isLoading}
        progress={progress}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onFileSelect={handleFileUpload}
        acceptedFormats={['.jtl', '.csv']}
        disabled={isLoading}
        title="Test File Upload"
        description="Upload a JMeter CSV/JTL file to test the functionality"
      />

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

      {/* Debug Info */}
      <div className="mt-8 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="font-bold mb-2">Debug Info:</h3>
        <div className="text-sm space-y-1">
          <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
          <div>Dragging: {isDragging ? 'Yes' : 'No'}</div>
          <div>Progress: {progress}%</div>
          <div>Has Analysis: {analysis ? 'Yes' : 'No'}</div>
          <div>Has Error: {error ? 'Yes' : 'No'}</div>
        </div>
      </div>
    </div>
  );
};