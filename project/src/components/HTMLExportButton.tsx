import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportDashboardToHTML } from '../utils/htmlExport';
import HTMLExportDialog from './HTMLExportDialog';

interface HTMLExportButtonProps {
  jmeterAnalysis: JMeterAnalysis;
  className?: string;
  showDialog?: boolean;
}

const HTMLExportButton: React.FC<HTMLExportButtonProps> = ({ 
  jmeterAnalysis, 
  className = "",
  showDialog = true 
}) => {
  const [showHTMLExportDialog, setShowHTMLExportDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleQuickHTMLExport = async () => {
    setIsExporting(true);
    try {
      const testName = jmeterAnalysis.stats[0]?.label || 'test';
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `jmeter-dashboard-${testName}-${timestamp}.html`;

      await exportDashboardToHTML(jmeterAnalysis, {
        filename,
        includeTitle: true,
        includeTimestamp: true,
        includeStyles: true,
        includeCharts: true,
        theme: 'light'
      });
    } catch (error) {
      console.error('Failed to export HTML:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleClick = () => {
    if (showDialog) {
      setShowHTMLExportDialog(true);
    } else {
      handleQuickHTMLExport();
    }
  };

  const defaultClassName = "flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <>
      <button
        onClick={handleClick}
        disabled={isExporting}
        className={className || defaultClassName}
      >
        <FileText className={`w-4 h-4 ${isExporting ? 'animate-pulse' : ''}`} />
        {isExporting ? 'Exporting...' : 'Export HTML'}
      </button>

      {showDialog && (
        <HTMLExportDialog
          isOpen={showHTMLExportDialog}
          onClose={() => setShowHTMLExportDialog(false)}
          jmeterAnalysis={jmeterAnalysis}
        />
      )}
    </>
  );
};

export default HTMLExportButton;