import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Download } from 'lucide-react';
import { parseJMeterCSVEnhanced } from '../utils/csvParserEnhanced';
import { performAdvancedAnalysis } from '../utils/jtlParser';

interface CSVParserTestProps {
  onAnalysisLoad?: (analysis: any) => void;
}

export const CSVParserTest: React.FC<CSVParserTestProps> = ({ onAnalysisLoad }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setResult(null);
    }
  };

  const handleTestParse = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    try {
      console.log('🧪 Testing Enhanced CSV Parser...');
      
      // Test the enhanced parser
      const enhancedResult = await parseJMeterCSVEnhanced(selectedFile, {
        debugMode: true
      });

      console.log('📊 Enhanced Parser Result:', enhancedResult);

      if (enhancedResult.success) {
        let rawResults: any[] = [];
        
        if (enhancedResult.type === 'aggregate') {
          // Convert aggregate to raw
          const aggregateStats = enhancedResult.data as any[];
          rawResults = convertAggregateToRaw(aggregateStats);
        } else {
          rawResults = enhancedResult.data as any[];
        }

        // Perform analysis
        const analysis = performAdvancedAnalysis(rawResults);
        
        setResult({
          enhancedResult,
          analysis,
          rawResults: rawResults.slice(0, 5) // Show first 5 results
        });

        console.log('✅ Test completed successfully!');
        console.log('📈 Analysis:', {
          totalSamples: analysis.totalSamples,
          totalErrors: analysis.totalErrors,
          averageResponseTime: analysis.averageResponseTime,
          maxConcurrentUsers: analysis.maxConcurrentUsers
        });

      } else {
        setResult({
          enhancedResult,
          error: 'Parsing failed'
        });
      }

    } catch (error) {
      console.error('❌ Test failed:', error);
      setResult({
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadAnalysis = () => {
    if (result?.analysis) {
      onAnalysisLoad?.(result.analysis);
    }
  };

  const convertAggregateToRaw = (aggregateStats: any[]): any[] => {
    const rawResults: any[] = [];
    const baseTimestamp = Date.now() - (60 * 60 * 1000);

    aggregateStats.forEach((stat, statIndex) => {
      if (!stat || !stat.samples || stat.samples <= 0) return;

      const successCount = Math.round(stat.samples * (100 - (stat.errorRate || 0)) / 100);
      const errorCount = stat.samples - successCount;
      const avgResponseTime = stat.average || 250;

      // Create successful requests
      for (let i = 0; i < successCount; i++) {
        rawResults.push({
          timeStamp: baseTimestamp + (statIndex * 1000) + i * 100,
          elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.2),
          label: stat.label,
          responseCode: '200',
          responseMessage: 'OK',
          threadName: `Thread Group 1-${(i % 10) + 1}`,
          success: true,
          bytes: Math.round((stat.bandwidth || 1) * 1024 / (stat.throughput || 1)) || 1024,
          latency: Math.max(1, avgResponseTime * 0.8),
          grpThreads: Math.min(10, Math.max(1, Math.ceil(i / 10))),
          allThreads: Math.min(10, Math.max(1, Math.ceil(i / 10))),
          connect: Math.max(1, avgResponseTime * 0.1)
        });
      }

      // Create failed requests
      for (let i = 0; i < errorCount; i++) {
        rawResults.push({
          timeStamp: baseTimestamp + (statIndex * 1000) + (successCount + i) * 100,
          elapsed: Math.max(1, avgResponseTime + (Math.random() - 0.5) * avgResponseTime * 0.3),
          label: stat.label,
          responseCode: '500',
          responseMessage: 'Internal Server Error',
          threadName: `Thread Group 1-${((successCount + i) % 10) + 1}`,
          success: false,
          bytes: 0,
          latency: Math.max(1, avgResponseTime * 0.9),
          grpThreads: Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10))),
          allThreads: Math.min(10, Math.max(1, Math.ceil((successCount + i) / 10))),
          connect: Math.max(1, avgResponseTime * 0.15)
        });
      }
    });

    return rawResults;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center gap-3 mb-6">
        <FileText className="w-8 h-8 text-blue-600" />
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Enhanced CSV Parser Test</h2>
          <p className="text-gray-600">Test the improved CSV parsing functionality</p>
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
              onClick={handleTestParse}
              disabled={isProcessing}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Testing...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  Test Parser
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* File Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">File Information</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Name:</span> {result.enhancedResult?.fileInfo?.name || 'N/A'}</p>
                <p><span className="font-medium">Size:</span> {result.enhancedResult?.fileInfo?.size ? `${(result.enhancedResult.fileInfo.size / 1024).toFixed(2)} KB` : 'N/A'}</p>
                <p><span className="font-medium">Type:</span> {result.enhancedResult?.type || 'N/A'}</p>
                <p><span className="font-medium">Headers:</span> {result.enhancedResult?.fileInfo?.headers?.length || 0}</p>
              </div>
            </div>

            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">Parsing Results</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Success:</span> {result.enhancedResult?.success ? '✅ Yes' : '❌ No'}</p>
                <p><span className="font-medium">Total Rows:</span> {result.enhancedResult?.totalRows || 0}</p>
                <p><span className="font-medium">Valid Rows:</span> {result.enhancedResult?.validRows || 0}</p>
                <p><span className="font-medium">Errors:</span> {result.enhancedResult?.errors?.length || 0}</p>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">Analysis Results</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Total Samples:</span> {result.analysis?.totalSamples?.toLocaleString() || 0}</p>
                <p><span className="font-medium">Total Errors:</span> {result.analysis?.totalErrors?.toLocaleString() || 0}</p>
                <p><span className="font-medium">Avg Response:</span> {result.analysis?.averageResponseTime?.toFixed(2) || 0}ms</p>
                <p><span className="font-medium">Max Users:</span> {result.analysis?.maxConcurrentUsers || 0}</p>
              </div>
            </div>
          </div>

          {/* Errors */}
          {result.enhancedResult?.errors?.length > 0 && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h3 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Parsing Errors
              </h3>
              <ul className="space-y-1 text-sm text-red-800">
                {result.enhancedResult.errors.map((error: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-red-600">•</span>
                    <span>{error}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Sample Data */}
          {result.rawResults && result.rawResults.length > 0 && (
            <div className="p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-2">Sample Data (First 5 rows)</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Label</th>
                      <th className="text-left p-2">Response Time</th>
                      <th className="text-left p-2">Success</th>
                      <th className="text-left p-2">Response Code</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.rawResults.map((row: any, index: number) => (
                      <tr key={index} className="border-b">
                        <td className="p-2">{row.label}</td>
                        <td className="p-2">{row.elapsed}ms</td>
                        <td className="p-2">{row.success ? '✅' : '❌'}</td>
                        <td className="p-2">{row.responseCode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            {result.analysis && (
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
                console.log('Full test result:', result);
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Log to Console
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">How to Use</h3>
        <ol className="list-decimal list-inside space-y-1 text-sm text-blue-800">
          <li>Select your JMeter CSV or JTL file</li>
          <li>Click "Test Parser" to analyze the file with enhanced parser</li>
          <li>Review the parsing results and any errors found</li>
          <li>If successful, click "Load into Dashboard" to see the results</li>
          <li>Check browser console for detailed debugging information</li>
        </ol>
      </div>
    </div>
  );
};
