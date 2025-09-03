import React, { useState } from 'react';
import { Download, FileText, Loader2, AlertCircle } from 'lucide-react';
import { 
  captureAIDashboardCharts, 
  captureLogAnalysisCharts, 
  formatChartsForPDF, 
  waitForChartsToRender 
} from '../utils/chartCapture';

const PDFExport = ({ 
  reportData, 
  reportType = 'ai-dashboard', 
  filename,
  className = '',
  variant = 'default' // 'default', 'icon', 'minimal'
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  const generatePDF = async () => {
    if (!reportData) {
      setError('No report data available');
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      // Wait for charts to render
      await waitForChartsToRender();

      // Capture charts based on report type
      let chartImages = {};
      if (reportType === 'ai-dashboard') {
        const charts = await captureAIDashboardCharts();
        chartImages = formatChartsForPDF(charts);
      } else if (reportType === 'log-analysis') {
        const charts = await captureLogAnalysisCharts();
        chartImages = formatChartsForPDF(charts);
      }

      let endpoint;
      let payload;

      // Determine endpoint and payload based on report type
      switch (reportType) {
        case 'ai-dashboard':
          endpoint = '/api/pdf/generate/ai-dashboard';
          payload = { reportData, chartImages };
          break;
        case 'log-analysis':
          endpoint = '/api/pdf/generate/log-analysis';
          payload = { logData: reportData, chartImages };
          break;
        case 'custom':
          endpoint = '/api/pdf/generate/custom';
          payload = { ...reportData, chartImages };
          break;
        case 'saved-report':
          endpoint = `/api/pdf/generate/report/${reportData.id}`;
          payload = null;
          break;
        default:
          throw new Error(`Unsupported report type: ${reportType}`);
      }

      const response = await fetch(endpoint, {
        method: payload ? 'POST' : 'GET',
        headers: payload ? {
          'Content-Type': 'application/json',
        } : {},
        body: payload ? JSON.stringify(payload) : null,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Get the PDF blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      // Set filename
      const defaultFilename = `${reportType}-report-${new Date().toISOString().split('T')[0]}.pdf`;
      link.download = filename || defaultFilename;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (err) {
      console.error('PDF generation error:', err);
      setError(err.message || 'Failed to generate PDF report');
    } finally {
      setIsGenerating(false);
    }
  };

  const buttonContent = () => {
    if (isGenerating) {
      return (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          {variant !== 'icon' && <span>Generating PDF...</span>}
        </>
      );
    }

    switch (variant) {
      case 'icon':
        return <Download className="w-4 h-4" />;
      case 'minimal':
        return (
          <>
            <FileText className="w-4 h-4" />
            <span>PDF</span>
          </>
        );
      default:
        return (
          <>
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </>
        );
    }
  };

  const getButtonClasses = () => {
    const baseClasses = 'inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
    
    switch (variant) {
      case 'icon':
        return `${baseClasses} p-2 bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg`;
      case 'minimal':
        return `${baseClasses} text-gray-600 hover:text-blue-600 hover:bg-blue-50 border border-gray-300 hover:border-blue-300`;
      default:
        return `${baseClasses} bg-blue-600 hover:bg-blue-700 text-white hover:shadow-lg`;
    }
  };

  return (
    <div className={`pdf-export ${className}`}>
      <button
        onClick={generatePDF}
        disabled={isGenerating || !reportData}
        className={getButtonClasses()}
        title={variant === 'icon' ? 'Export PDF Report' : undefined}
      >
        {buttonContent()}
      </button>
      
      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2 text-sm text-red-700">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div>
            <div className="font-medium">PDF Generation Failed</div>
            <div className="mt-1">{error}</div>
            <button
              onClick={() => setError(null)}
              className="mt-2 text-red-600 hover:text-red-800 underline text-xs"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Specialized components for different use cases
export const DashboardPDFExport = ({ dashboardData, className }) => {
  return (
    <PDFExport
      reportData={dashboardData}
      reportType="ai-dashboard"
      filename={`ai-dashboard-${new Date().toISOString().split('T')[0]}.pdf`}
      className={className}
    />
  );
};

export const LogAnalysisPDFExport = ({ logData, className }) => {
  return (
    <PDFExport
      reportData={logData}
      reportType="log-analysis"
      filename={`log-analysis-${new Date().toISOString().split('T')[0]}.pdf`}
      className={className}
    />
  );
};

export const SavedReportPDFExport = ({ reportId, reportName, className, variant = 'icon' }) => {
  return (
    <PDFExport
      reportData={{ id: reportId }}
      reportType="saved-report"
      filename={`${reportName?.replace(/[^a-zA-Z0-9]/g, '-') || 'report'}.pdf`}
      className={className}
      variant={variant}
    />
  );
};

export const CustomPDFExport = ({ 
  title, 
  sections, 
  charts, 
  metadata, 
  className, 
  variant = 'default' 
}) => {
  const customReportData = {
    title,
    sections,
    charts,
    metadata
  };

  return (
    <PDFExport
      reportData={customReportData}
      reportType="custom"
      filename={`${title?.replace(/[^a-zA-Z0-9]/g, '-') || 'custom-report'}.pdf`}
      className={className}
      variant={variant}
    />
  );
};

// Hook for programmatic PDF generation
export const usePDFExport = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  const generatePDF = async (reportData, reportType = 'ai-dashboard', filename) => {
    setIsGenerating(true);
    setError(null);

    try {
      // Wait for charts to render
      await waitForChartsToRender();

      // Capture charts based on report type
      let chartImages = {};
      if (reportType === 'ai-dashboard') {
        const charts = await captureAIDashboardCharts();
        chartImages = formatChartsForPDF(charts);
      } else if (reportType === 'log-analysis') {
        const charts = await captureLogAnalysisCharts();
        chartImages = formatChartsForPDF(charts);
      }

      let endpoint;
      let payload;

      switch (reportType) {
        case 'ai-dashboard':
          endpoint = '/api/pdf/generate/ai-dashboard';
          payload = { reportData, chartImages };
          break;
        case 'log-analysis':
          endpoint = '/api/pdf/generate/log-analysis';
          payload = { logData: reportData, chartImages };
          break;
        case 'custom':
          endpoint = '/api/pdf/generate/custom';
          payload = { ...reportData, chartImages };
          break;
        case 'saved-report':
          endpoint = `/api/pdf/generate/report/${reportData.id}`;
          payload = null;
          break;
        default:
          throw new Error(`Unsupported report type: ${reportType}`);
      }

      const response = await fetch(endpoint, {
        method: payload ? 'POST' : 'GET',
        headers: payload ? {
          'Content-Type': 'application/json',
        } : {},
        body: payload ? JSON.stringify(payload) : null,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const defaultFilename = `${reportType}-report-${new Date().toISOString().split('T')[0]}.pdf`;
      link.download = filename || defaultFilename;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      return true;
    } catch (err) {
      console.error('PDF generation error:', err);
      setError(err.message || 'Failed to generate PDF report');
      return false;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generatePDF,
    isGenerating,
    error,
    clearError: () => setError(null)
  };
};

export default PDFExport;