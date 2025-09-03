import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  text?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  text = 'Loading...', 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  return (
    <div className={`flex flex-col items-center justify-center p-8 ${className}`}>
      <div className={`animate-spin rounded-full border-2 border-gray-200 border-t-blue-500 ${sizeClasses[size]}`}></div>
      {text && (
        <p className={`mt-4 text-gray-600 animate-pulse ${textSizes[size]}`}>
          {text}
        </p>
      )}
    </div>
  );
};

// Specialized loading components for different contexts
export const ModuleLoadingSpinner: React.FC<{ moduleName?: string }> = ({ 
  moduleName = 'module' 
}) => (
  <div className="min-h-[400px] flex items-center justify-center">
    <LoadingSpinner 
      size="lg" 
      text={`Loading ${moduleName}...`}
      className="bg-white rounded-lg shadow-sm border"
    />
  </div>
);

export const ChartLoadingSpinner: React.FC = () => (
  <div className="w-full h-96 flex items-center justify-center bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
    <LoadingSpinner 
      size="md" 
      text="Loading chart..."
    />
  </div>
);

export default LoadingSpinner;