import React, { memo } from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import { AIAnalysisResult } from '../../services/modernAIService';

interface AnomaliesTabProps {
  aiAnalysis: AIAnalysisResult | null;
}

const getSeverityColor = (severity: string) => {
  switch (severity.toLowerCase()) {
    case 'low': return 'text-blue-600 bg-blue-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const AnomaliesTab: React.FC<AnomaliesTabProps> = memo(({ aiAnalysis }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
          Detected Anomalies
        </h3>
        
        {aiAnalysis && aiAnalysis.patterns.anomalies.length > 0 ? (
          <div className="space-y-4">
            {aiAnalysis.patterns.anomalies.map((anomaly, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">Anomaly #{index + 1}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(anomaly.severity)}`}>
                    {anomaly.severity}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{anomaly.description}</p>
                <div className="text-sm text-gray-500">
                  <span>Value: {anomaly.value}ms</span>
                  <span className="ml-4">Time: {new Date(anomaly.timestamp).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
            <p>No anomalies detected in your data</p>
            <p className="text-sm mt-2">Your performance metrics are within normal ranges</p>
          </div>
        )}
      </div>
    </div>
  );
});

AnomaliesTab.displayName = 'AnomaliesTab';

export default AnomaliesTab;