import React, { useState } from 'react';
import { 
  Download, 
  FileText, 
  Database, 
  Code, 
  X, 
  CheckCircle,
  Settings,
  Calendar,
  BarChart3
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportAnalysis, generateExecutiveSummary, ExportOptions } from '../utils/advancedExport';
import { exportToEnhancedHTML } from '../utils/enhancedHtmlExport';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  jmeterAnalysis: JMeterAnalysis;
}

const ExportDialog: React.FC<ExportDialogProps> = ({ isOpen, onClose, jmeterAnalysis }) => {
  const [selectedFormat, setSelectedFormat] = useState<ExportOptions['format'] | 'html'>('html');
  const [includeRawData, setIncludeRawData] = useState(false);
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeRecommendations, setIncludeRecommendations] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const formatOptions = [
    {
      id: 'html' as const,
      name: 'Enhanced HTML',
      description: 'Interactive HTML report with all charts and visualizations',
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'text-purple-600 bg-purple-100'
    },
    {
      id: 'json' as const,
      name: 'JSON',
      description: 'Structured data format, ideal for APIs and data processing',
      icon: <Code className="w-5 h-5" />,
      color: 'text-blue-600 bg-blue-100'
    },
    {
      id: 'csv' as const,
      name: 'CSV',
      description: 'Spreadsheet format, perfect for Excel and data analysis',
      icon: <BarChart3 className="w-5 h-5" />,
      color: 'text-green-600 bg-green-100'
    },
    {
      id: 'xml' as const,
      name: 'XML',
      description: 'Structured markup format, great for system integration',
      icon: <FileText className="w-5 h-5" />,
      color: 'text-orange-600 bg-orange-100'
    }
  ];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (selectedFormat === 'html') {
        // Use enhanced HTML export
        exportToEnhancedHTML(jmeterAnalysis, {
          includeCharts,
          includeRawData,
          includeRecommendations,
          title: `JMeter Performance Analysis Report - ${new Date().toLocaleDateString()}`
        });
      } else {
        // Use existing export for other formats
        const options: ExportOptions = {
          format: selectedFormat as ExportOptions['format'],
          includeRawData,
          includeCharts,
          includeRecommendations
        };
        
        exportAnalysis(jmeterAnalysis, options);
      }
      
      // Show success message
      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 1000);
    } catch (error) {
      console.error('Export failed:', error);
      setIsExporting(false);
    }
  };

  const handleExecutiveSummary = () => {
    const summary = generateExecutiveSummary(jmeterAnalysis);
    const blob = new Blob([summary], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `executive-summary-${new Date().toISOString().slice(0, 10)}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <Download className="w-6 h-6 text-blue-600 mr-3" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Export Analysis</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Format Selection */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2" />
              Export Format
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {formatOptions.map((format) => (
                <button
                  key={format.id}
                  onClick={() => setSelectedFormat(format.id)}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedFormat === format.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className={`inline-flex p-2 rounded-lg mb-2 ${format.color}`}>
                    {format.icon}
                  </div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">{format.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{format.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Export Options */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              Export Options
            </h3>
            <div className="space-y-3">
              <label className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <input
                  type="checkbox"
                  checked={includeRecommendations}
                  onChange={(e) => setIncludeRecommendations(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="ml-3">
                  <span className="font-medium text-gray-900 dark:text-white">Include Recommendations</span>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Performance insights and bottleneck analysis</p>
                </div>
              </label>

              <label className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <input
                  type="checkbox"
                  checked={includeCharts}
                  onChange={(e) => setIncludeCharts(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="ml-3">
                  <span className="font-medium text-gray-900 dark:text-white">Include Chart Data</span>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Time series and visualization data</p>
                </div>
              </label>

              <label className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <input
                  type="checkbox"
                  checked={includeRawData}
                  onChange={(e) => setIncludeRawData(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="ml-3">
                  <span className="font-medium text-gray-900 dark:text-white">Include Raw Data</span>
                  <p className="text-sm text-gray-600 dark:text-gray-300">Individual test results (increases file size)</p>
                </div>
              </label>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
            <button
              onClick={handleExecutiveSummary}
              className="w-full p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all flex items-center justify-center"
            >
              <FileText className="w-5 h-5 mr-2" />
              Generate Executive Summary
            </button>
          </div>

          {/* Export Preview */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Export Preview</h4>
            <div className="text-sm text-gray-600 dark:text-gray-300 space-y-1">
              <p>• Format: {formatOptions.find(f => f.id === selectedFormat)?.name}</p>
              <p>• Total Samples: {jmeterAnalysis.totalSamples.toLocaleString()}</p>
              <p>• Test Duration: {Math.round(jmeterAnalysis.testDuration / 1000)}s</p>
              <p>• Includes: {[
                includeRecommendations && 'Recommendations',
                includeCharts && 'Charts',
                includeRawData && 'Raw Data'
              ].filter(Boolean).join(', ') || 'Basic metrics only'}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
          >
            {isExporting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Exporting...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportDialog;