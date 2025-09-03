import React from 'react';

interface ProgressBarProps {
  progress: number;
  className?: string;
  showLabel?: boolean;
  animated?: boolean;
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  className = '',
  showLabel = true,
  animated = true,
  color = 'blue'
}) => {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
    purple: 'bg-purple-500'
  };

  const backgroundColorClasses = {
    blue: 'bg-blue-100',
    green: 'bg-green-100',
    red: 'bg-red-100',
    yellow: 'bg-yellow-100',
    purple: 'bg-purple-100'
  };

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full ${backgroundColorClasses[color]} rounded-full h-2 overflow-hidden`}>
        <div
          className={`h-full ${colorClasses[color]} transition-all duration-300 ease-out ${
            animated ? 'animate-pulse' : ''
          }`}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between items-center mt-1 text-sm text-gray-600">
          <span>Processing...</span>
          <span>{Math.round(progress)}%</span>
        </div>
      )}
    </div>
  );
};