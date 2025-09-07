import React from 'react';
import { CheckCircle, AlertCircle, Clock, Database } from 'lucide-react';

interface StatusIndicatorProps {
  hasData: boolean;
  dataType?: 'jtl' | 'log' | null;
  recordCount?: number;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ 
  hasData, 
  dataType, 
  recordCount 
}) => {
  if (!hasData) {
    return (
      <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded-full">
        <AlertCircle className="w-4 h-4 text-gray-500" />
        <span className="text-sm text-gray-600">No Data</span>
      </div>
    );
  }

  const getStatusInfo = () => {
    if (dataType === 'jtl') {
      return {
        icon: <Database className="w-4 h-4 text-green-500" />,
        text: `JTL Data (${recordCount?.toLocaleString() || 0} records)`,
        bgColor: 'bg-green-100',
        textColor: 'text-green-700'
      };
    } else if (dataType === 'log') {
      return {
        icon: <CheckCircle className="w-4 h-4 text-blue-500" />,
        text: 'Log Data Loaded',
        bgColor: 'bg-blue-100',
        textColor: 'text-blue-700'
      };
    } else {
      return {
        icon: <CheckCircle className="w-4 h-4 text-green-500" />,
        text: 'Data Loaded',
        bgColor: 'bg-green-100',
        textColor: 'text-green-700'
      };
    }
  };

  const status = getStatusInfo();

  return (
    <div className={`flex items-center space-x-2 px-3 py-1 ${status.bgColor} rounded-full`}>
      {status.icon}
      <span className={`text-sm font-medium ${status.textColor}`}>
        {status.text}
      </span>
    </div>
  );
};