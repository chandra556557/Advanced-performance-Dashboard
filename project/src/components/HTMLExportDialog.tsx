import React, { useState } from 'react';
import { X, Download, FileText, Settings, Check } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportDashboardToHTML, HTMLExportOptions } from '../utils/htmlExport';

interface HTMLExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  jmeterAnalysis: JMeterAnalysis;
}

const HTMLExportDialog: React.FC<HTMLExportDialogProps> = ({
  isOpen,
  onClose,
  jmeterAnalysis
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [options, setOptions] = useState<HTMLExportOptions>({
    includeTitle: true,
    includeTimestamp: true,
    includeStyles: true,
    includeCharts: true,
    theme: 'light',
    sections: []
  });

  const availableSections = [
    { id: 'Header Section', name: 'Header Section', description: 'Dashboard title and basic info' },
    { id: 'Overview Cards', name: 'Overview Cards', description: 'Key performance metrics cards' },
    { id: 'Aggregate Data Analysis', name: 'Aggregate Data Analysis', description: 'Complete aggregate data table' },
    { id: 'Performance Statistics', name: 'Performance Statistics', description: 'Detailed performance statistics' },
    { id: 'Response Time Chart', name: 'Response Time Chart', description: 'Response time over time visualization' },
    { id: 'Throughput Chart', name: 'Throughput Chart', description: 'Throughput and active threads chart' },
    { id: 'Request Statistics', name: 'Request Statistics', description: 'Request statistics table' },
    { id: 'Error Analysis', name: 'Error Analysis', description: 'Error analysis and breakdown' },
    { id: 'Performance Insights', name: 'Performance Insights', description: 'AI-powered performance insights' }
  ];

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const testName = jmeterAnalysis.stats[0]?.label || 'test';
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `jmeter-dashboard-${testName}-${timestamp}.html`;

      await exportDashboardToHTML(jmeterAnalysis, {
        ...options,
        filename
      });

      onClose();
    } catch (error) {
      console.error('Failed to export HTML:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const toggleSection = (sectionId: string) => {
    setOptions(prev => ({
      ...prev,
      sections: prev.sections?.includes(sectionId)
        ? prev.sections.filter(id => id !== sectionId)
        : [...(prev.sections || []), sectionId]
    }));
  };

  const selectAllSections = () => {
    setOptions(prev => ({
      ...prev,
      sections: availableSections.map(s => s.id)
    }));
  };

  const clearAllSections = () => {
    setOptions(prev => ({
      ...prev,
      sections: []
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Export to HTML</h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Create a standalone HTML report with all dashboard content
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Export Options */}
          <div className="space-y-6">
            {/* Basic Options */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Export Options
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={options.includeTitle}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeTitle: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Include title page</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={options.includeTimestamp}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeTimestamp: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Include timestamp</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={options.includeStyles}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeStyles: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Include styles</span>
                </label>

                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={options.includeCharts}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeCharts: e.target.checked }))}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Include charts</span>
                </label>
              </div>
            </div>

            {/* Theme Selection */}
            <div>
              <h4 className="text-md font-medium text-gray-900 dark:text-white mb-3">Theme</h4>
              <div className="flex gap-3">
                {['light', 'dark', 'auto'].map((theme) => (
                  <label key={theme} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="theme"
                      value={theme}
                      checked={options.theme === theme}
                      onChange={(e) => setOptions(prev => ({ ...prev, theme: e.target.value as any }))}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{theme}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Section Selection */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-md font-medium text-gray-900 dark:text-white">
                  Sections to Include
                </h4>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllSections}
                    className="text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors"
                  >
                    Select All
                  </button>
                  <button
                    onClick={clearAllSections}
                    className="text-xs px-3 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto">
                {availableSections.map((section) => {
                  const isSelected = options.sections?.includes(section.id) || options.sections?.length === 0;
                  return (
                    <div
                      key={section.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'border-blue-300 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                      }`}
                      onClick={() => toggleSection(section.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center ${
                            isSelected
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                          }`}>
                            {isSelected && <Check className="w-3 h-3 text-white" />}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {section.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {section.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {options.sections?.length === 0 && (
                <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
                  All sections will be included when none are specifically selected.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
          <div className="text-sm text-gray-600 dark:text-gray-400">
            HTML export includes interactive elements and can be opened in any browser
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
              {isExporting ? 'Exporting...' : 'Export HTML'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HTMLExportDialog;