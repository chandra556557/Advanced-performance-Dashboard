import React, { useState } from 'react';
import { FileText, Download, Globe, Settings } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportComprehensiveDashboardToHTML } from '../utils/comprehensiveHtmlExport';
import { exportDashboardToHTML } from '../utils/htmlExport';

interface ComprehensiveHTMLExportButtonProps {
  jmeterAnalysis: JMeterAnalysis;
  className?: string;
  variant?: 'comprehensive' | 'standard' | 'both';
}

const ComprehensiveHTMLExportButton: React.FC<ComprehensiveHTMLExportButtonProps> = ({ 
  jmeterAnalysis, 
  className = "",
  variant = 'both'
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);

  const handleComprehensiveExport = async () => {
    setIsExporting(true);
    try {
      const testName = jmeterAnalysis.stats[0]?.label || 'test';
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `jmeter-comprehensive-dashboard-${testName}-${timestamp}.html`;

      await exportComprehensiveDashboardToHTML(jmeterAnalysis, {
        filename,
        includeTitle: true,
        includeTimestamp: true,
        includeStyles: true,
        includeCharts: true,
        includeRawData: true,
        includeInsights: true,
        theme: 'light'
      });
    } catch (error) {
      console.error('Failed to export comprehensive HTML:', error);
    } finally {
      setIsExporting(false);
      setShowOptions(false);
    }
  };

  const handleStandardExport = async () => {
    setIsExporting(true);
    try {
      const testName = jmeterAnalysis.stats[0]?.label || 'test';
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `jmeter-standard-dashboard-${testName}-${timestamp}.html`;

      await exportDashboardToHTML(jmeterAnalysis, {
        filename,
        includeTitle: true,
        includeTimestamp: true,
        includeStyles: true,
        includeCharts: true,
        theme: 'light'
      });
    } catch (error) {
      console.error('Failed to export standard HTML:', error);
    } finally {
      setIsExporting(false);
      setShowOptions(false);
    }
  };

  const handleQuickExport = async () => {
    if (variant === 'comprehensive') {
      await handleComprehensiveExport();
    } else if (variant === 'standard') {
      await handleStandardExport();
    } else {
      setShowOptions(true);
    }
  };

  const defaultClassName = "relative inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold";

  if (variant === 'comprehensive') {
    return (
      <button
        onClick={handleComprehensiveExport}
        disabled={isExporting}
        className={className || defaultClassName}
      >
        <Globe className={`w-5 h-5 ${isExporting ? 'animate-pulse' : ''}`} />
        {isExporting ? 'Exporting Comprehensive Report...' : 'Export Comprehensive HTML'}
      </button>
    );
  }

  if (variant === 'standard') {
    return (
      <button
        onClick={handleStandardExport}
        disabled={isExporting}
        className={className || defaultClassName}
      >
        <FileText className={`w-5 h-5 ${isExporting ? 'animate-pulse' : ''}`} />
        {isExporting ? 'Exporting Standard Report...' : 'Export Standard HTML'}
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={handleQuickExport}
        disabled={isExporting}
        className={className || defaultClassName}
      >
        <Download className={`w-5 h-5 ${isExporting ? 'animate-pulse' : ''}`} />
        {isExporting ? 'Exporting...' : 'Export HTML Report'}
        <Settings className="w-4 h-4 ml-1" />
      </button>

      {showOptions && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden">
          <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900 text-lg">Choose Export Type</h3>
            <p className="text-sm text-gray-600 mt-1">Select the type of HTML report you want to generate</p>
          </div>
          
          <div className="p-4 space-y-3">
            <button
              onClick={handleComprehensiveExport}
              disabled={isExporting}
              className="w-full flex items-start gap-3 p-4 bg-gradient-to-r from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg border border-blue-200 transition-all duration-200 text-left disabled:opacity-50"
            >
              <Globe className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-semibold text-blue-900">Comprehensive Report</div>
                <div className="text-sm text-blue-700 mt-1">
                  Complete dashboard with insights, raw data sample, performance analysis, and all visualizations
                </div>
                <div className="text-xs text-blue-600 mt-2 font-medium">
                  ✨ Includes: All sections + AI insights + Raw data + Performance scoring
                </div>
              </div>
            </button>

            <button
              onClick={handleStandardExport}
              disabled={isExporting}
              className="w-full flex items-start gap-3 p-4 bg-gradient-to-r from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-lg border border-green-200 transition-all duration-200 text-left disabled:opacity-50"
            >
              <FileText className="w-6 h-6 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <div className="font-semibold text-green-900">Standard Report</div>
                <div className="text-sm text-green-700 mt-1">
                  Essential dashboard sections with charts and key metrics
                </div>
                <div className="text-xs text-green-600 mt-2 font-medium">
                  📊 Includes: Core sections + Charts + Key statistics
                </div>
              </div>
            </button>
          </div>

          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <button
              onClick={() => setShowOptions(false)}
              className="w-full px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors duration-200 font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showOptions && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setShowOptions(false)}
        />
      )}
    </div>
  );
};

export default ComprehensiveHTMLExportButton;