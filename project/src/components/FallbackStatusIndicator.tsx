import React, { useState, useEffect } from 'react';
import {
  Database,
  HardDrive,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Info,
  X
} from 'lucide-react';
import { testResultsApi } from '../api/testResultsApi';
import { inMemoryStorageService } from '../services/inMemoryStorageService';

interface FallbackStatusProps {
  className?: string;
  showDetails?: boolean;
  autoHide?: boolean;
}

interface StorageStatus {
  isDatabaseConnected: boolean;
  isUsingFallback: boolean;
  storageInfo: {
    testResultsCount: number;
    historicalAnalysesCount: number;
    storageSize: number;
    lastUpdated: string;
  };
  lastChecked: Date;
  isChecking: boolean;
}

export const FallbackStatusIndicator: React.FC<FallbackStatusProps> = ({
  className = '',
  showDetails = false,
  autoHide = false
}) => {
  const [status, setStatus] = useState<StorageStatus>({
    isDatabaseConnected: false,
    isUsingFallback: true,
    storageInfo: {
      testResultsCount: 0,
      historicalAnalysesCount: 0,
      storageSize: 0,
      lastUpdated: new Date().toISOString()
    },
    lastChecked: new Date(),
    isChecking: true
  });
  
  const [isVisible, setIsVisible] = useState(true);
  const [isDismissed, setIsDismissed] = useState(false);

  const checkStatus = async () => {
    setStatus(prev => ({ ...prev, isChecking: true }));
    
    try {
      // Check database connection
      const dbResponse = await testResultsApi.checkDatabaseStatus();
      const isDatabaseConnected = dbResponse.success && dbResponse.data?.status !== 'offline';
      
      // Get in-memory storage info
      const storageInfo = inMemoryStorageService.getStorageInfo();
      
      setStatus({
        isDatabaseConnected,
        isUsingFallback: !isDatabaseConnected,
        storageInfo: {
          testResultsCount: storageInfo.testResultsCount,
          historicalAnalysesCount: storageInfo.historicalAnalysesCount,
          storageSize: storageInfo.storageSize,
          lastUpdated: storageInfo.lastUpdated
        },
        lastChecked: new Date(),
        isChecking: false
      });
      
      // Auto-hide if database is connected and autoHide is enabled
      if (isDatabaseConnected && autoHide) {
        setTimeout(() => setIsVisible(false), 3000);
      } else if (!isDatabaseConnected) {
        setIsVisible(true);
      }
    } catch (error) {
      console.error('Failed to check fallback status:', error);
      setStatus(prev => ({
        ...prev,
        isDatabaseConnected: false,
        isUsingFallback: true,
        isChecking: false
      }));
    }
  };

  useEffect(() => {
    checkStatus();
    
    // Check status every 30 seconds
    const interval = setInterval(checkStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    setIsVisible(false);
  };

  const handleRetry = () => {
    setIsDismissed(false);
    setIsVisible(true);
    checkStatus();
  };

  if (!isVisible || isDismissed) {
    return null;
  }

  // Don't show if database is connected
  if (status.isDatabaseConnected && !status.isUsingFallback) {
    return null;
  }

  const getStatusIcon = () => {
    if (status.isChecking) {
      return <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />;
    }
    
    if (status.isUsingFallback) {
      return <HardDrive className="w-4 h-4 text-orange-500" />;
    }
    
    return <CheckCircle className="w-4 h-4 text-green-500" />;
  };

  const getStatusColor = () => {
    if (status.isChecking) return 'border-blue-200 bg-blue-50';
    if (status.isUsingFallback) return 'border-orange-200 bg-orange-50';
    return 'border-green-200 bg-green-50';
  };

  const getTextColor = () => {
    if (status.isChecking) return 'text-blue-800';
    if (status.isUsingFallback) return 'text-orange-800';
    return 'text-green-800';
  };

  if (!showDetails) {
    // Compact notification banner
    return (
      <div className={`${getStatusColor()} border-l-4 p-3 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <div className={`text-sm font-medium ${getTextColor()}`}>
              {status.isUsingFallback ? (
                <>In-Memory Storage Active</>
              ) : (
                <>Database Connected</>
              )}
            </div>
            {status.isUsingFallback && (
              <div className="text-xs text-orange-600">
                ({status.storageInfo.testResultsCount} test results stored locally)
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleRetry}
              className="text-xs text-orange-600 hover:text-orange-800 underline"
              disabled={status.isChecking}
            >
              Retry Connection
            </button>
            <button
              onClick={handleDismiss}
              className="text-orange-400 hover:text-orange-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Detailed status card
  return (
    <div className={`bg-white rounded-lg border shadow-sm p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Database className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Storage Status</h3>
        </div>
        <button
          onClick={handleDismiss}
          className="text-gray-400 hover:text-gray-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Database:</span>
          <div className="flex items-center space-x-2">
            {status.isDatabaseConnected ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-red-500" />
            )}
            <span className={`font-medium ${
              status.isDatabaseConnected ? 'text-green-600' : 'text-red-600'
            }`}>
              {status.isDatabaseConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* Storage Mode */}
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Storage Mode:</span>
          <div className="flex items-center space-x-2">
            {status.isUsingFallback ? (
              <HardDrive className="w-4 h-4 text-orange-500" />
            ) : (
              <Database className="w-4 h-4 text-green-500" />
            )}
            <span className={`font-medium ${
              status.isUsingFallback ? 'text-orange-600' : 'text-green-600'
            }`}>
              {status.isUsingFallback ? 'In-Memory Storage' : 'Database Storage'}
            </span>
          </div>
        </div>

        {/* Storage Statistics */}
        {status.isUsingFallback && (
          <>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Test Results:</span>
              <span className="text-gray-900 font-medium">
                {status.storageInfo.testResultsCount}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Historical Data:</span>
              <span className="text-gray-900 font-medium">
                {status.storageInfo.historicalAnalysesCount}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Storage Size:</span>
              <span className="text-gray-900 font-medium">
                {(status.storageInfo.storageSize / 1024).toFixed(2)} KB
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Last Updated:</span>
              <span className="text-gray-900 text-sm">
                {new Date(status.storageInfo.lastUpdated).toLocaleTimeString()}
              </span>
            </div>
          </>
        )}

        {/* Last Checked */}
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Last Checked:</span>
          <span className="text-gray-900 text-sm">
            {status.lastChecked.toLocaleTimeString()}
          </span>
        </div>

        {/* Fallback Notice */}
        {status.isUsingFallback && (
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded">
            <div className="flex items-start space-x-2">
              <Info className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-orange-800">
                <p className="font-medium">In-Memory Storage Active</p>
                <p className="mt-1">
                  Database connection failed. Your data is being stored locally in browser memory 
                  and will persist across sessions using localStorage backup.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-2">
          <button
            onClick={handleRetry}
            disabled={status.isChecking}
            className="flex items-center space-x-1 px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100 disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${status.isChecking ? 'animate-spin' : ''}`} />
            <span>Retry Connection</span>
          </button>
          
          {status.isUsingFallback && (
            <button
              onClick={() => {
                const data = inMemoryStorageService.exportData();
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `jmeter-data-backup-${new Date().toISOString().split('T')[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="px-3 py-1 text-sm bg-gray-50 text-gray-700 rounded hover:bg-gray-100"
            >
              Export Data
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default FallbackStatusIndicator;