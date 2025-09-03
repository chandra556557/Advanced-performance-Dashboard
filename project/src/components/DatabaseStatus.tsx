import React, { useState, useEffect } from 'react';
import { 
  Database, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  RefreshCw,
  Wifi,
  WifiOff
} from 'lucide-react';
import { testResultsApi } from '../api/testResultsApi';

interface DatabaseStatusProps {
  className?: string;
  showDetails?: boolean;
}

interface ConnectionStatus {
  isConnected: boolean;
  message: string;
  details?: any;
  lastChecked?: Date;
  isChecking: boolean;
}

export const DatabaseStatus: React.FC<DatabaseStatusProps> = ({ 
  className = '', 
  showDetails = false 
}) => {
  const [status, setStatus] = useState<ConnectionStatus>({
    isConnected: false,
    message: 'Checking connection...',
    isChecking: true
  });

  const checkDatabaseStatus = async () => {
    setStatus(prev => ({ ...prev, isChecking: true }));
    
    try {
      const response = await testResultsApi.checkDatabaseStatus();
      
      setStatus({
        isConnected: response.success,
        message: response.data?.message || (response.success ? 'Connected' : 'Disconnected'),
        details: response.data?.details,
        lastChecked: new Date(),
        isChecking: false
      });
    } catch (error) {
      setStatus({
        isConnected: false,
        message: 'Connection failed',
        lastChecked: new Date(),
        isChecking: false
      });
    }
  };

  useEffect(() => {
    checkDatabaseStatus();
    
    // Check status every 30 seconds
    const interval = setInterval(checkDatabaseStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    if (status.isChecking) {
      return <RefreshCw className="w-4 h-4 animate-spin" />;
    }
    
    if (status.isConnected) {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    
    return <XCircle className="w-4 h-4 text-red-500" />;
  };

  const getStatusColor = () => {
    if (status.isChecking) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (status.isConnected) return 'text-green-600 bg-green-50 border-green-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getConnectionIcon = () => {
    return status.isConnected ? (
      <Wifi className="w-4 h-4 text-green-500" />
    ) : (
      <WifiOff className="w-4 h-4 text-red-500" />
    );
  };

  if (!showDetails) {
    // Compact version for header/navbar
    return (
      <div 
        className={`flex items-center space-x-2 px-3 py-1 rounded-lg border ${getStatusColor()} ${className}`}
        title={`Database ${status.isConnected ? 'Connected' : 'Disconnected'}: ${status.message}`}
      >
        <Database className="w-4 h-4" />
        {getStatusIcon()}
      </div>
    );
  }

  // Detailed version for settings/admin panel
  return (
    <div className={`bg-white rounded-lg border border-gray-200 p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Database className="w-5 h-5 text-gray-600" />
          <h3 className="font-semibold text-gray-900">Database Status</h3>
        </div>
        <button
          onClick={checkDatabaseStatus}
          disabled={status.isChecking}
          className="flex items-center space-x-1 px-2 py-1 text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${status.isChecking ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="space-y-3">
        {/* Connection Status */}
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Connection:</span>
          <div className="flex items-center space-x-2">
            {getConnectionIcon()}
            <span className={`font-medium ${status.isConnected ? 'text-green-600' : 'text-red-600'}`}>
              {status.isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* Status Message */}
        <div className="flex items-center justify-between">
          <span className="text-gray-600">Status:</span>
          <span className="text-gray-900">{status.message}</span>
        </div>

        {/* Last Checked */}
        {status.lastChecked && (
          <div className="flex items-center justify-between">
            <span className="text-gray-600">Last Checked:</span>
            <span className="text-gray-900">
              {status.lastChecked.toLocaleTimeString()}
            </span>
          </div>
        )}

        {/* Connection Details */}
        {status.details && (
          <div className="mt-4 p-3 bg-gray-50 rounded border">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Connection Details</h4>
            <div className="space-y-1 text-sm text-gray-600">
              {status.details.database && (
                <div>Database: <span className="font-mono">{status.details.database}</span></div>
              )}
              {status.details.collections && (
                <div>Collections: {status.details.collections}</div>
              )}
              {status.details.dataSize && (
                <div>Data Size: {(status.details.dataSize / 1024 / 1024).toFixed(2)} MB</div>
              )}
              {status.details.storageSize && (
                <div>Storage Size: {(status.details.storageSize / 1024 / 1024).toFixed(2)} MB</div>
              )}
            </div>
          </div>
        )}

        {/* Fallback Notice */}
        {!status.isConnected && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">Using Local Storage Fallback</p>
                <p className="mt-1">
                  Database connection failed. The application is running in offline mode using 
                  browser localStorage for data persistence.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Simplified hook for components that just need connection status
export const useDatabaseStatus = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      setIsChecking(true);
      try {
        const response = await testResultsApi.checkDatabaseStatus();
        setIsConnected(response.success);
      } catch {
        setIsConnected(false);
      } finally {
        setIsChecking(false);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 60000); // Check every minute
    
    return () => clearInterval(interval);
  }, []);

  return { isConnected, isChecking };
};

export default DatabaseStatus;