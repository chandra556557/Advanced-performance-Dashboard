import React from 'react';
import { CSVDiagnosticTool } from './CSVDiagnosticTool';

export const CSVDiagnosticTest: React.FC = () => {
  const handleAnalysisLoad = (analysis: any) => {
    console.log('✅ Analysis loaded successfully:', analysis);
    alert(`Analysis loaded! Total samples: ${analysis.totalSamples}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">CSV Diagnostic Tool Test</h1>
          <p className="text-gray-600 mt-2">Test the CSV diagnostic functionality</p>
        </div>
        
        <CSVDiagnosticTool onAnalysisLoad={handleAnalysisLoad} />
        
        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
            <li>Select a JMeter CSV or JTL file</li>
            <li>Click "Diagnose File" to analyze it</li>
            <li>Review the results and any issues found</li>
            <li>If valid data is found, click "Load into Dashboard"</li>
          </ol>
        </div>
      </div>
    </div>
  );
};
