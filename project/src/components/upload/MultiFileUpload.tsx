import React, { useState } from 'react';
import { FileUploadZone } from './FileUploadZone';
import { ErrorAlert } from '../ui/ErrorAlert';
import { JMeterAnalysis } from '../../types';
import { parseJTLFile, performAdvancedAnalysis } from '../../utils/jtlParser';
import { 
  Upload, 
  FileText, 
  Trash2, 
  GitCompare, 
  Loader, 
  CheckCircle, 
  AlertTriangle 
} from 'lucide-react';

interface MultiFileUploadProps {
  onFilesAnalyzed: (analyses: Array<{
    id: string;
    name: string;
    date: Date;
    analysis: JMeterAnalysis;
  }>) => void;
  onNavigateToComparison: () => void;
  className?: string;
}

interface UploadedFile {
  id: string;
  file: File;
  name: string;
  status: 'pending' | 'processing' | 'success' | 'error';
  progress: number;
  error?: string;
  analysis?: JMeterAnalysis;
}

export const MultiFileUpload: React.FC<MultiFileUploadProps> = ({
  onFilesAnalyzed,
  onNavigateToComparison,
  className = ''
}) => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) {
      setError('No files were dropped');
      return;
    }

    addFiles(files);
  };

  const handleFileSelect = (file: File) => {
    // Add the single file to the list
    addFiles([file]);
  };

  const addFiles = (files: File[]) => {
    const newFiles = files.map(file => ({
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      file,
      name: file.name,
      status: 'pending' as const,
      progress: 0
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== id));
  };

  const processFile = async (fileId: string) => {
    const fileIndex = uploadedFiles.findIndex(f => f.id === fileId);
    if (fileIndex === -1) return;

    const fileToProcess = uploadedFiles[fileIndex];
    
    // Update status to processing
    setUploadedFiles(prev => prev.map(f => 
      f.id === fileId ? { ...f, status: 'processing', progress: 10 } : f
    ));

    try {
      // Parse file
      const parsedResults = await parseJTLFile(fileToProcess.file);
      
      // Update progress
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId ? { ...f, progress: 60 } : f
      ));

      // Perform analysis
      const analysis = performAdvancedAnalysis(parsedResults);
      
      // Add a unique identifier to the analysis
      const uniqueAnalysis = {
        ...analysis,
        id: `analysis-${fileId}`,
        fileName: fileToProcess.name,
        fileSize: fileToProcess.file.size,
        processingTime: Date.now(),
        // Add some random variation to ensure analyses are different
        randomSeed: Math.random()
      };
      
      console.log(`Processed file ${fileToProcess.name} with unique ID ${uniqueAnalysis.id}`);
      
      // Update progress
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId ? { ...f, progress: 100, status: 'success', analysis: uniqueAnalysis } : f
      ));

      return uniqueAnalysis;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred while parsing file';
      
      // Update status to error
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId ? { ...f, status: 'error', error: errorMessage } : f
      ));

      return null;
    }
  };

  const processAllFiles = async () => {
    setIsProcessing(true);
    setError(null);

    const pendingFiles = uploadedFiles.filter(f => f.status === 'pending');
    
    if (pendingFiles.length === 0) {
      setError('No files to process');
      setIsProcessing(false);
      return;
    }

    try {
      // Process files sequentially to avoid memory issues
      for (const file of pendingFiles) {
        await processFile(file.id);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred while processing files';
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCompare = () => {
    const successfulFiles = uploadedFiles.filter(f => f.status === 'success' && f.analysis);
    
    if (successfulFiles.length < 2) {
      setError('You need at least 2 successfully processed files to compare');
      return;
    }

    // Create a unique analysis for each file with a different ID
    const analyses = successfulFiles.map((f, index) => {
      // Create a deep copy of the analysis to ensure they're completely separate
      const analysisCopy = JSON.parse(JSON.stringify(f.analysis));
      
      // Add a unique identifier to the analysis
      analysisCopy.id = `analysis-${Date.now()}-${index}`;
      
      return {
        id: f.id,
        name: f.name.replace(/\.[^/.]+$/, ""), // Remove file extension for cleaner display
        date: new Date(),
        analysis: analysisCopy
      };
    });

    console.log("Created analyses with unique IDs:", analyses.map(a => a.id));
    
    // Send the analyses to the parent component
    onFilesAnalyzed(analyses);
    
    // Navigate to comparison view if needed
    onNavigateToComparison();
    
    console.log("Sending analyses for comparison:", analyses.length);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <FileText className="w-5 h-5 text-gray-400" />;
      case 'processing':
        return <Loader className="w-5 h-5 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-400" />;
    }
  };

  const allFilesProcessed = uploadedFiles.length > 0 && 
    uploadedFiles.every(f => f.status === 'success' || f.status === 'error');
  
  const successfulFilesCount = uploadedFiles.filter(f => f.status === 'success').length;
  const canCompare = successfulFilesCount >= 2;

  return (
    <div className={className}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center mb-8">
          <div className="p-3 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl inline-block mb-4">
            <GitCompare className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            CSV Comparison Upload
          </h1>
          <p className="text-gray-600">
            Upload multiple CSV files to compare data and identify trends
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <ErrorAlert
            error={error}
            onDismiss={() => setError(null)}
            variant="error"
          />
        )}

        {/* File Upload Zone */}
        <FileUploadZone
          isDragging={isDragging}
          isLoading={isProcessing}
          progress={0}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onFileSelect={handleFileSelect}
          acceptedFormats={['.csv']}
          disabled={isProcessing}
          title="Upload Multiple CSV Files"
          description="Drag and drop your CSV files here, or click to browse"
          buttonText="Select CSV Files"
        />

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Uploaded Files</h3>
            
            <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
              {uploadedFiles.map(file => (
                <div 
                  key={file.id} 
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    file.status === 'error' 
                      ? 'bg-red-50 border border-red-200' 
                      : file.status === 'success'
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-gray-50 border border-gray-200'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {getStatusIcon(file.status)}
                    <div>
                      <p className="font-medium text-gray-900">{file.name}</p>
                      <div className="flex items-center text-sm">
                        {file.status === 'processing' && (
                          <span className="text-blue-600">Processing: {file.progress}%</span>
                        )}
                        {file.status === 'error' && (
                          <span className="text-red-600">{file.error}</span>
                        )}
                        {file.status === 'success' && file.analysis && (
                          <span className="text-green-600">
                            {file.analysis.totalSamples.toLocaleString()} samples, 
                            {' '}{(file.analysis.totalErrors / file.analysis.totalSamples * 100).toFixed(2)}% errors
                          </span>
                        )}
                        {file.status === 'pending' && (
                          <span className="text-gray-500">Pending processing</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => removeFile(file.id)}
                    disabled={isProcessing}
                    className={`p-2 rounded-lg hover:bg-gray-200 text-gray-500 ${
                      isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            
            <div className="flex flex-wrap gap-3 justify-center">
              {!allFilesProcessed && (
                <button
                  onClick={processAllFiles}
                  disabled={isProcessing || uploadedFiles.length === 0}
                  className={`
                    flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg 
                    hover:bg-blue-700 transition-colors
                    ${(isProcessing || uploadedFiles.length === 0) ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  {isProcessing ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Processing Files...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      Process Files
                    </>
                  )}
                </button>
              )}
              
              <button
                onClick={handleCompare}
                disabled={!canCompare}
                className={`
                  flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg 
                  hover:bg-purple-700 transition-colors
                  ${!canCompare ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                <GitCompare className="w-5 h-5" />
                Compare Tests
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};