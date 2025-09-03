import React, { useState } from 'react';
import { EnhancedLogAnalysisService } from '../services/enhancedLogAnalysisService';
import { LogAnalysisResponse } from '../services/logAnalysisApi';

export const LogAnalysisDemo: React.FC = () => {
  const [result, setResult] = useState<LogAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sampleLogContent = `192.168.1.100 - - [28/Aug/2024:10:15:30 +0000] "GET /api/users HTTP/1.1" 200 1234 "https://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.101 - - [28/Aug/2024:10:15:31 +0000] "POST /api/login HTTP/1.1" 401 567 "https://example.com/login" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
192.168.1.102 - - [28/Aug/2024:10:15:32 +0000] "GET /api/products HTTP/1.1" 200 2345 "https://example.com/products" "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"
192.168.1.103 - - [28/Aug/2024:10:15:33 +0000] "GET /api/orders HTTP/1.1" 500 0 "https://example.com/orders" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.104 - - [28/Aug/2024:10:15:34 +0000] "PUT /api/users/123 HTTP/1.1" 200 890 "https://example.com/profile" "Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15"
192.168.1.105 - - [28/Aug/2024:10:15:35 +0000] "DELETE /api/users/456 HTTP/1.1" 404 123 "https://example.com/admin" "Mozilla/5.0 (Android 11; Mobile) AppleWebKit/537.36"
192.168.1.106 - - [28/Aug/2024:10:15:36 +0000] "GET /api/health HTTP/1.1" 200 45 "https://example.com/health" "curl/7.68.0"
192.168.1.107 - - [28/Aug/2024:10:15:37 +0000] "POST /api/upload HTTP/1.1" 413 0 "https://example.com/upload" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.108 - - [28/Aug/2024:10:15:38 +0000] "GET /api/search?q=test HTTP/1.1" 200 1567 "https://example.com/search" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
192.168.1.109 - - [28/Aug/2024:10:15:39 +0000] "GET /api/analytics HTTP/1.1" 403 0 "https://example.com/analytics" "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"`;

  const testLogAnalysis = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Starting log analysis demo...');
      
      // Test parsing first
      console.log('Testing log parsing...');
      const testResult = EnhancedLogAnalysisService.testParsing();
      console.log('Test parsing result:', testResult);
      
      const startTime = Date.now();
      const entries = EnhancedLogAnalysisService.parseLogFile(sampleLogContent, 'apache');
      
      console.log('Parsed entries:', entries.length);
      console.log('First entry:', entries[0]);
      
      if (entries.length === 0) {
        throw new Error('Failed to parse any log entries');
      }
      
      const processingTime = Date.now() - startTime;
      const analysisResult = EnhancedLogAnalysisService.createEnhancedResponse(
        entries,
        'demo-apache.log',
        processingTime
      );
      
      setResult(analysisResult);
      console.log('Analysis completed successfully:', analysisResult);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Analysis failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const testParsingOnly = () => {
    console.log('Testing parsing only...');
    const result = EnhancedLogAnalysisService.testParsing();
    console.log('Parsing test result:', result);
    alert(`Parsing test ${result ? 'PASSED' : 'FAILED'}. Check console for details.`);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Log Analysis Demo</h2>
      
      <button
        onClick={testLogAnalysis}
        disabled={loading}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
      >
        {loading ? 'Analyzing...' : 'Test Log Analysis'}
      </button>

      <button
        onClick={testParsingOnly}
        className="ml-2 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 disabled:bg-gray-400"
      >
        Test Parsing Only
      </button>

      {error && (
        <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-4">Analysis Results</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">
                {result.result?.totalEntries || 0}
              </div>
              <div className="text-sm text-gray-600">Total Entries</div>
            </div>
            
            <div className="p-4 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">
                {result.result?.aiInsights?.healthScore || 0}%
              </div>
              <div className="text-sm text-gray-600">Health Score</div>
            </div>
            
            <div className="p-4 bg-yellow-50 rounded">
              <div className="text-2xl font-bold text-yellow-600">
                {result.result?.aiInsights?.anomalies?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Anomalies</div>
            </div>
            
            <div className="p-4 bg-red-50 rounded">
              <div className="text-2xl font-bold text-red-600">
                {result.result?.aiInsights?.securityThreats?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Security Threats</div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">AI Insights</h4>
              <div className="p-4 bg-gray-50 rounded">
                <p><strong>Risk Level:</strong> {result.result?.aiInsights?.riskLevel}</p>
                <p><strong>Health Score:</strong> {result.result?.aiInsights?.healthScore}%</p>
              </div>
            </div>

            {result.result?.aiInsights?.anomalies && result.result.aiInsights.anomalies.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Anomalies Detected</h4>
                <div className="space-y-2">
                  {result.result.aiInsights.anomalies.map((anomaly, index) => (
                    <div key={index} className="p-3 bg-yellow-50 border border-yellow-200 rounded">
                      <p><strong>{anomaly.type}</strong> ({anomaly.severity})</p>
                      <p className="text-sm">{anomaly.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.result?.aiInsights?.securityThreats && result.result.aiInsights.securityThreats.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Security Threats</h4>
                <div className="space-y-2">
                  {result.result.aiInsights.securityThreats.map((threat, index) => (
                    <div key={index} className="p-3 bg-red-50 border border-red-200 rounded">
                      <p><strong>{threat.type}</strong> ({threat.severity})</p>
                      <p className="text-sm">{threat.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.result?.aiInsights?.recommendations && result.result.aiInsights.recommendations.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Recommendations</h4>
                <div className="space-y-2">
                  {result.result.aiInsights.recommendations.map((rec, index) => (
                    <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded">
                      <p><strong>{rec.title}</strong> ({rec.priority} priority)</p>
                      <p className="text-sm">{rec.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
