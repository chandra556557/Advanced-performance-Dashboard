import React from 'react';
import { FileUploadZone } from './FileUploadZone';
import { useFileUpload } from '../../hooks/useFileUpload';

export const FileUploadDebugTest: React.FC = () => {
  console.log('🔍 FileUploadDebugTest: Component rendering...');

  const [uploadState, uploadActions] = useFileUpload({
    onSuccess: (analysis, file) => {
      console.log('✅ FileUploadDebugTest: Upload successful!', { 
        totalSamples: analysis.totalSamples,
        fileName: file.name 
      });
    },
    onError: (error, file) => {
      console.error('❌ FileUploadDebugTest: Upload failed:', error, file?.name);
    },
  });

  const { isLoading, isDragging, progress, error } = uploadState;
  const { handleFileUpload, handleDragOver, handleDragLeave, handleDrop, clearError } = uploadActions;

  console.log('🔍 FileUploadDebugTest: Hook values:', {
    handleFileUpload: typeof handleFileUpload,
    handleFileUploadValue: handleFileUpload,
    uploadState: Object.keys(uploadState),
    uploadActions: Object.keys(uploadActions)
  });

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-center">File Upload Debug Test</h1>
      
      {/* Debug Info */}
      <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="font-bold mb-2">Debug Info:</h3>
        <div className="text-sm space-y-1">
          <div>handleFileUpload type: {typeof handleFileUpload}</div>
          <div>Loading: {isLoading ? 'Yes' : 'No'}</div>
          <div>Dragging: {isDragging ? 'Yes' : 'No'}</div>
          <div>Progress: {progress}%</div>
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
        title="Debug File Upload"
        description="Upload a JMeter CSV/JTL file to test the functionality"
      />
    </div>
  );
};
