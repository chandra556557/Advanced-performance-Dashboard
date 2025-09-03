import React, { useState } from 'react';
import { Upload, FileText, AlertTriangle, CheckCircle, Info, Download } from 'lucide-react';
import { diagnoseCSVFile, CSVDiagnosticResult } from '../utils/csvDiagnostic';

interface CSVDiagnosticToolProps {
  onAnalysisLoad?: (analysis: any) => void;
}

export const CSVDiagnosticTool: React.FC<CSVDiagnosticToolProps> = ({ onAnalysisLoad }) => {
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<CSVDiagnosticResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setDiagnosticResult(null);
    }
  };

  const handleDiagnose = async () => {
    if (!selectedFile) return;

    setIsDiagnosing(true);
    try {
      const result = await diagnoseCSVFile(selectedFile);
      setDiagnosticResult(result);
      
      // If we have valid data, offer to load it
      if (result.analysisResults.totalSamples > 0) {
        console.log('✅ Valid data found - ready to load into dashboard');
      }
    } catch (error) {
      console.error('Diagnostic failed:', error);
    } finally {
      setIsDiagnosing(false);
    }
  };

  const handleLoadAnalysis = () => {
    if (diagnosticResult && diagnosticResult.parsingResults.rawResults.length > 0) {
      // Import the analysis function
      import('../utils/jtlParser').then(({ performAdvancedAnalysis }) => {
        const analysis = performAdvancedAnalysis(diagnosticResult.parsingResults.rawResults);
        onAnalysisLoad?.(analysis);
      });
    }
  };

  const getStatusIcon = () => {
    if (!diagnosticResult) return <Info className="w-5 h-5 text-gray-400" />;
    
    if (diagnosticResult.issues.length > 0) {
      return <AlertTriangle className="w-5 h-5 text-red-500" />;
    }
    
    if (diagnosticResult.analysisResults.totalSamples > 0) {
      return <CheckCircle className="w-5 h-5 text-green-500" />;
    }
    
    return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
  };

  const getStatusText = () => {
    if (!diagnosticResult) return 'Ready to diagnose';
    
    if (diagnosticResult.issues.length > 0) {
      return `${diagnosticResult.issues.length} issues found`;
    }
    
    if (diagnosticResult.analysisResults.totalSamples > 0) {
      return `${diagnosticResult.analysisResults.totalSamples} samples ready`;
    }
    
    return 'No valid data found';
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <FileText className="w-8 h-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">CSV Diagnostic Tool</h2>
          <p className="text-gray-600">Troubleshoot CSV parsing issues and validate your JMeter data</p>
        </div>
      </div>

      {/* File Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select JMeter CSV/JTL File
        </label>
        <div className="flex items-center gap-4">
          <input
            type="file"
            accept=".csv,.jtl,.txt"
            onChange={handleFileSelect}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {selectedFile && (
            <button
              onClick={handleDiagnose}
              disabled={isDiagnosing}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isDiagnosing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Diagnosing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Diagnose File
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Status */}
      {selectedFile && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            {getStatusIcon()}
            <div>
              <p className="font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-sm text-gray-600">
                {(selectedFile.size / 1024).toFixed(2)} KB • {getStatusText()}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Diagnostic Results */}
      {diagnosticResult && (
        <div className="space-y-6">
          {/* File Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">File Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Name:</span> {diagnosticResult.fileInfo.name}</p>
                <p><span className="font-medium">Size:</span> {(diagnosticResult.fileInfo.size / 1024).toFixed(2)} KB</p>
                <p><span className="font-medium">Type:</span> {diagnosticResult.fileInfo.type || 'Unknown'}</p>
                <p><span className="font-medium">Modified:</span> {diagnosticResult.fileInfo.lastModified.toLocaleDateString()}</p>
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">Parsing Results</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Format:</span> {diagnosticResult.parsingResults.parseType}</p>
                <p><span className="font-medium">Total Rows:</span> {diagnosticResult.parsingResults.totalRows}</p>
                <p><span className="font-medium">Valid Rows:</span> {diagnosticResult.parsingResults.validRows}</p>
                <p><span className="font-medium">Skipped:</span> {diagnosticResult.parsingResults.skippedRows}</p>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">Analysis Results</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Total Samples:</span> {diagnosticResult.analysisResults.totalSamples.toLocaleString()}</p>
                <p><span className="font-medium">Total Errors:</span> {diagnosticResult.analysisResults.totalErrors.toLocaleString()}</p>
                <p><span className="font-medium">Avg Response:</span> {diagnosticResult.analysisResults.averageResponseTime.toFixed(2)}ms</p>
                <p><span className="font-medium">Max Users:</span> {diagnosticResult.analysisResults.maxConcurrentUsers}</p>
              </div>
            </div>
          </div>

          {/* Issues */}
          {diagnosticResult.issues.length > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h3 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Issues Found
              </h3>
              <ul className="space-y-1 text-sm text-red-800">
                {diagnosticResult.issues.map((issue, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-red-600">•</span>
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {diagnosticResult.recommendations.length > 0 && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-semibold text-yellow-900 mb-2 flex items-center gap-2">
                <Info className="w-5 h-5" />
                Recommendations
              </h3>
              <ul className="space-y-1 text-sm text-yellow-800">
                {diagnosticResult.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-yellow-600">•</span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            {diagnosticResult.analysisResults.totalSamples > 0 && (
              <button
                onClick={handleLoadAnalysis}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Load into Dashboard
              </button>
            )}
            
            <button
              onClick={() => {
                console.log('Full diagnostic result:', diagnosticResult);
                console.log('Raw results sample:', diagnosticResult.parsingResults.rawResults.slice(0, 3));
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Log to Console
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-semibold text-gray-900 mb-2">How to Use</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
          <li>Select your JMeter CSV or JTL file</li>
          <li>Click "Diagnose File" to analyze the file</li>
          <li>Review the parsing results and any issues found</li>
          <li>If valid data is found, click "Load into Dashboard"</li>
          <li>Use "Log to Console" for detailed debugging information</li>
        </ol>
      </div>
    </div>
  );
};
