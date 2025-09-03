import React, { useState } from 'react';
import { FileText, Download, Settings, Loader } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportToEnhancedHTML } from '../utils/enhancedHtmlExport';

interface EnhancedHTMLExportButtonProps {
  analysis: JMeterAnalysis;
  className?: string;
  variant?: 'button' | 'card';
}

export const EnhancedHTMLExportButton: React.FC<EnhancedHTMLExportButtonProps> = ({
  analysis,
  className = '',
  variant = 'button'
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [options, setOptions] = useState({
    includeCharts: true,
    includeRawData: false,
    includeRecommendations: true,
    theme: 'light' as 'light' | 'dark'
  });

  const handleQuickExport = async () => {
    setIsExporting(true);
    try {
      await exportToEnhancedHTML(analysis, {
        ...options,
        title: `Performance Analysis Report - ${new Date().toLocaleDateString()}`
      });
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleCustomExport = async () => {
    setIsExporting(true);
    try {
      await exportToEnhancedHTML(analysis, {
        ...options,
        title: `Custom Performance Report - ${new Date().toLocaleDateString()}`
      });
      setShowOptions(false);
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  if (variant === 'card') {
    return (
      <div className={`bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-md transition-all ${className}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Enhanced HTML Report</h3>
              <p className="text-sm text-gray-600 mt-1">
                Interactive report with all charts and visualizations
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowOptions(true)}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Interactive Charts
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            Performance Scores
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            Recommendations
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            Detailed Statistics
          </div>
        </div>

        <button
          onClick={handleQuickExport}
          disabled={isExporting}
          className="w-full mt-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
        >
          {isExporting ? (
            <>
              <Loader className="h-4 w-4 animate-spin" />
              Generating Report...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Export HTML Report
            </>
          )}
        </button>

        {/* Options Modal */}
        {showOptions && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Export Options</h3>
              
              <div className="space-y-4">
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={options.includeCharts}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeCharts: e.target.checked }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span>Include Interactive Charts</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={options.includeRecommendations}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeRecommendations: e.target.checked }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span>Include Performance Recommendations</span>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={options.includeRawData}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeRawData: e.target.checked }))}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                  <span>Include Raw Data Sample</span>
                </label>

                <div>
                  <label className="block text-sm font-medium mb-2">Theme</label>
                  <select
                    value={options.theme}
                    onChange={(e) => setOptions(prev => ({ ...prev, theme: e.target.value as 'light' | 'dark' }))}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleCustomExport}
                  disabled={isExporting}
                  className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {isExporting ? (
                    <Loader className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  Export
                </button>
                
                <button
                  onClick={() => setShowOptions(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={handleQuickExport}
        disabled={isExporting}
        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 transition-all"
      >
        {isExporting ? (
          <>
            <Loader className="h-4 w-4 animate-spin" />
            Exporting...
          </>
        ) : (
          <>
            <FileText className="h-4 w-4" />
            Export Enhanced HTML
          </>
        )}
      </button>
    </div>
  );
};