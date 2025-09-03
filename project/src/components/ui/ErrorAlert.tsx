import React from 'react';
import { AlertCircle, X } from 'lucide-react';

interface ErrorAlertProps {
  error: string;
  onDismiss?: () => void;
  className?: string;
  variant?: 'error' | 'warning' | 'info';
}

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  error,
  onDismiss,
  className = '',
  variant = 'error'
}) => {
  const variantStyles = {
    error: {
      container: 'bg-red-50 border-red-200 text-red-700',
      icon: 'text-red-500',
      button: 'text-red-500 hover:text-red-700'
    },
    warning: {
      container: 'bg-yellow-50 border-yellow-200 text-yellow-700',
      icon: 'text-yellow-500',
      button: 'text-yellow-500 hover:text-yellow-700'
    },
    info: {
      container: 'bg-blue-50 border-blue-200 text-blue-700',
      icon: 'text-blue-500',
      button: 'text-blue-500 hover:text-blue-700'
    }
  };

  const styles = variantStyles[variant];

  return (
    <div className={`border rounded-xl p-4 shadow-lg ${styles.container} ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className={`h-5 w-5 mt-0.5 flex-shrink-0 ${styles.icon}`} />
          <div className="flex-1">
            <p className="font-medium">{error}</p>
          </div>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className={`ml-4 flex-shrink-0 text-xl font-bold transition-colors duration-200 ${styles.button}`}
            aria-label="Dismiss error"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};