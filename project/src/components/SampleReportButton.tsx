import React from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { generateSampleEnhancedReport } from '../utils/generateSampleReport';

export const SampleReportButton: React.FC = () => {
  const handleGenerateSample = () => {
    generateSampleEnhancedReport();
  };

  return (
    <button
      onClick={handleGenerateSample}
      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg hover:from-pink-600 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl"
    >
      <Sparkles className="h-4 w-4" />
      Generate Sample Report
    </button>
  );
};