import React, { useState } from 'react';
import { Globe, Download } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { exportBasicHTMLReport } from '../utils/basicHtmlExport';

interface SimpleHTMLExportButtonProps {
  jmeterAnalysis: JMeterAnalysis;
  className?: string;
}

const SimpleHTMLExportButton: React.FC<SimpleHTMLExportButtonProps> = ({ 
  jmeterAnalysis, 
  className = ""
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const testName = jmeterAnalysis.stats[0]?.label || 'test';
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `jmeter-report-${testName}-${timestamp}.html`;

      await exportBasicHTMLReport(jmeterAnalysis, {
        filename,
        includeTitle: true,
        includeTimestamp: true
      });
    } catch (error) {
      console.error('Failed to export HTML:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const defaultClassName = "inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-medium";

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className={className || defaultClassName}
      title="Export dashboard as HTML report"
    >
      {isExporting ? (
        <>
          <Download className="w-4 h-4 animate-pulse" />
          Exporting...
        </>
      ) : (
        <>
          <Globe className="w-4 h-4" />
          Export HTML
        </>
      )}
    </button>
  );
};

export default SimpleHTMLExportButton;