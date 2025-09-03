import React, { memo } from 'react';
import { Lightbulb } from 'lucide-react';
import { AIAnalysisResult } from '../../services/modernAIService';

interface RecommendationsTabProps {
  aiAnalysis: AIAnalysisResult | null;
}

const getPriorityColor = (priority: string) => {
  switch (priority.toLowerCase()) {
    case 'low': return 'text-green-600 bg-green-100';
    case 'medium': return 'text-yellow-600 bg-yellow-100';
    case 'high': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

const RecommendationsTab: React.FC<RecommendationsTabProps> = memo(({ aiAnalysis }) => {
  return (
    <div className="space-y-6">
      {aiAnalysis && aiAnalysis.recommendations.length > 0 ? (
        aiAnalysis.recommendations.map((rec, index) => (
          <div key={index} className="bg-white rounded-xl p-6 border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{rec.title}</h3>
                <p className="text-gray-600 mt-1">{rec.description}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPriorityColor(rec.priority)}`}>
                {rec.priority} Priority
              </span>
            </div>
            
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-2">Recommended Actions:</h4>
              <ul className="space-y-1">
                {rec.actions.map((action, actionIndex) => (
                  <li key={actionIndex} className="text-sm text-gray-600 flex items-start">
                    <span className="text-blue-600 mr-2">•</span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Expected Impact:</strong> {rec.expectedImpact}
              </p>
            </div>
          </div>
        ))
      ) : (
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="text-center py-8 text-gray-500">
            <Lightbulb className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
            <p>AI recommendations will be displayed here</p>
            <p className="text-sm mt-2">Recommendations are generated based on performance analysis</p>
          </div>
        </div>
      )}
    </div>
  );
});

RecommendationsTab.displayName = 'RecommendationsTab';

export default RecommendationsTab;