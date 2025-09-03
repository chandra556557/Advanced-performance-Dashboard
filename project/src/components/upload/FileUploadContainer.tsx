import React from 'react';
import { BarChart3, Activity, AlertCircle, Sparkles } from 'lucide-react';
import { FileUploadZone } from './FileUploadZone';
import { ErrorAlert } from '../ui/ErrorAlert';
import { useFileUpload } from '../../hooks/useFileUpload';
import { JMeterAnalysis } from '../../types';
import { SampleReportButton } from '../SampleReportButton';

interface FileUploadContainerProps {
  onFileAnalyzed: (analysis: JMeterAnalysis, file: File) => void;
  className?: string;
}

export const FileUploadContainer: React.FC<FileUploadContainerProps> = ({
  onFileAnalyzed,
  className = ''
}) => {
  const [uploadState, uploadActions] = useFileUpload({
    onSuccess: onFileAnalyzed,
    onError: (error, file) => {
      console.error('Upload failed:', error, file?.name);
    },
    maxFileSize: 500 * 1024 * 1024, // 500MB
  });

  const { isLoading, isDragging, progress, error } = uploadState;
  const { handleFileUpload, handleDragOver, handleDragLeave, handleDrop, clearError } = uploadActions;

  // Debug logging for destructuring
  console.log('🔍 FileUploadContainer: Destructured values:', {
    handleFileUpload: typeof handleFileUpload,
    handleFileUploadValue: handleFileUpload,
    uploadActions: Object.keys(uploadActions),
    uploadState: Object.keys(uploadState)
  });

  // Debug logging
  console.log('🔍 FileUploadContainer: Hook returned:', {
    uploadState: Object.keys(uploadState),
    uploadActions: Object.keys(uploadActions),
    handleFileUpload: typeof handleFileUpload,
    handleFileUploadValue: handleFileUpload
  });

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-8 ${className}`}>
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
            Advanced JMeter Dashboard
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Upload JMeter test results (.jtl/.csv) to analyze performance metrics, 
            visualize response times, throughput patterns, and get comprehensive insights for optimization
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <ErrorAlert
            error={error}
            onDismiss={clearError}
            variant="error"
          />
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 shadow-lg">
            <div className="flex items-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3"></div>
              <p className="text-blue-700 font-medium">
                Processing file... Please wait. ({Math.round(progress)}% complete)
              </p>
            </div>
          </div>
        )}

        {/* File Upload Zone */}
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
        />

        {/* Sample Report Demo */}
        <div className="text-center mt-8">
          <p className="text-gray-600 mb-4">Don't have test data? Try our enhanced HTML export with sample data:</p>
          <SampleReportButton />
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <FeatureCard
            icon={<BarChart3 className="h-6 w-6 text-white" />}
            title="Response Time Analysis"
            description="Detailed response time metrics with percentiles and trends"
            gradient="from-blue-400 to-blue-600"
            hoverColor="hover:border-blue-200"
          />

          <FeatureCard
            icon={<Activity className="h-6 w-6 text-white" />}
            title="Throughput & Load"
            description="Monitor throughput patterns and concurrent user behavior"
            gradient="from-green-400 to-green-600"
            hoverColor="hover:border-green-200"
          />

          <FeatureCard
            icon={<AlertCircle className="h-6 w-6 text-white" />}
            title="Error Analysis"
            description="Comprehensive error detection and failure pattern analysis"
            gradient="from-red-400 to-red-600"
            hoverColor="hover:border-red-200"
          />
        </div>
      </div>
    </div>
  );
};

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
  hoverColor: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon,
  title,
  description,
  gradient,
  hoverColor
}) => (
  <div className={`bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 ${hoverColor}`}>
    <div className="flex items-center space-x-4">
      <div className={`p-3 bg-gradient-to-r ${gradient} rounded-lg`}>
        {icon}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  </div>
);