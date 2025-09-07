import React, { useState } from 'react';
import { Download, FileText, BarChart3, AlertCircle, Eye } from 'lucide-react';
import { exportEnhancedDashboardToPDF } from '../utils/enhancedPdfExporter';
import { exportDashboardContentToPDF, exportLogAnalysisToPDF } from '../utils/pdfExporter';
import { PDFPreview } from './PDFPreview';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';

interface ExportButtonProps {
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
  hasData: boolean;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  results,
  stats,
  logAnalysis,
  hasData
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleEnhancedExport = async () => {
    if (!hasData) return;
    
    setIsExporting(true);
    try {
      await exportEnhancedDashboardToPDF(results, stats, logAnalysis, {
        filename: `enhanced-performance-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Enhanced Performance Analysis Report',
        orientation: 'landscape'
      });
    } catch (error) {
      console.error('Enhanced export failed:', error);
      alert('Failed to export enhanced report. Please try again.');
    } finally {
      setIsExporting(false);
      setShowDropdown(false);
    }
  };

  const handleBasicExport = async () => {
    if (!hasData) return;
    
    setIsExporting(true);
    try {
      await exportDashboardContentToPDF(results, stats, logAnalysis, {
        filename: `basic-performance-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Basic Performance Analysis Report',
        orientation: 'landscape'
      });
    } catch (error) {
      console.error('Basic export failed:', error);
      alert('Failed to export basic report. Please try again.');
    } finally {
      setIsExporting(false);
      setShowDropdown(false);
    }
  };

  const handleLogExport = async () => {
    if (!logAnalysis) return;
    
    setIsExporting(true);
    try {
      await exportLogAnalysisToPDF(logAnalysis, {
        filename: `log-analysis-report-${new Date().toISOString().split('T')[0]}.pdf`,
        title: 'Log Analysis Report'
      });
    } catch (error) {
      console.error('Log export failed:', error);
      alert('Failed to export log analysis report. Please try again.');
    } finally {
      setIsExporting(false);
      setShowDropdown(false);
    }
  };

  if (!hasData) {
    return (
      <button
        disabled
        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-400 bg-gray-100 cursor-not-allowed"
      >
        <Download className="h-4 w-4 mr-2" />
        Export
      </button>
    );
  }

  return (
    <>
      <div className="relative">
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          disabled={isExporting}
          className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? 'Exporting...' : 'Export'}
        </button>

        {showDropdown && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
            <div className="py-1">
              <PDFPreview results={results} stats={stats} logAnalysis={logAnalysis} />
              
              <div className="border-t border-gray-100 my-1"></div>
              
              <button
                onClick={handleEnhancedExport}
                disabled={isExporting}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
              >
                <BarChart3 className="h-4 w-4 mr-3 text-blue-500" />
                <div className="text-left">
                  <div className="font-medium">Comprehensive Report</div>
                  <div className="text-xs text-gray-500">
                    All charts & modules, no page limits
                  </div>
                </div>
              </button>
              
              <button
                onClick={handleBasicExport}
                disabled={isExporting}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
              >
                <FileText className="h-4 w-4 mr-3 text-green-500" />
                <div className="text-left">
                  <div className="font-medium">Basic Report</div>
                  <div className="text-xs text-gray-500">
                    Standard performance metrics
                  </div>
                </div>
              </button>

              {logAnalysis && (
                <button
                  onClick={handleLogExport}
                  disabled={isExporting}
                  className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
                >
                  <AlertCircle className="h-4 w-4 mr-3 text-orange-500" />
                  <div className="text-left">
                    <div className="font-medium">Log Analysis</div>
                    <div className="text-xs text-gray-500">
                      Error patterns and log insights
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Click outside to close dropdown */}
        {showDropdown && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowDropdown(false)}
          />
        )}
      </div>
    </>
  );
};