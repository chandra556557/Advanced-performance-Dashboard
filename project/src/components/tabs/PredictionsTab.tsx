import React, { memo } from 'react';
import { TrendingUp } from 'lucide-react';
import { AIAnalysisResult } from '../../services/modernAIService';

interface PredictionsTabProps {
  aiAnalysis: AIAnalysisResult | null;
}

const PredictionsTab: React.FC<PredictionsTabProps> = memo(({ aiAnalysis }) => {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
          Performance Predictions
        </h3>
        
        {aiAnalysis && aiAnalysis.predictions.length > 0 ? (
          <div className="space-y-3">
            {aiAnalysis.predictions.slice(0, 6).map((prediction, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <span className="font-medium text-gray-900">+{index + 1} hour</span>
                  <p className="text-sm text-gray-600">
                    {new Date(prediction.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-medium text-gray-900">{prediction.value.toFixed(0)}ms</span>
                  <p className="text-sm text-gray-500">{(prediction.confidence * 100).toFixed(1)}% confidence</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-blue-500" />
            <p>AI predictions will be displayed here</p>
            <p className="text-sm mt-2">Predictions are generated based on historical trends</p>
          </div>
        )}
      </div>
    </div>
  );
});

PredictionsTab.displayName = 'PredictionsTab';

export default PredictionsTab;