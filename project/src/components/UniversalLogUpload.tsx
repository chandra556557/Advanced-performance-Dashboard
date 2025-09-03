import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  Loader2, 
  Download, 
  Settings,
  Info,
  Zap,
  Database,
  Globe,
  Code,
  Brain,
  Sparkles,
  Shield,
  Activity
} from 'lucide-react';
import { 
  logAnalysisApi, 
  LogAnalysisRequest, 
  LogAnalysisResponse,
  LogFormat,
  SupportedFormatsResponse 
} from '../services/logAnalysisApi';
import { EnhancedLogAnalysisService } from '../services/enhancedLogAnalysisService';

interface UniversalLogUploadProps {
  onAnalysisComplete: (result: LogAnalysisResponse) => void;
  onError: (error: string) => void;
}

export const UniversalLogUpload: React.FC<UniversalLogUploadProps> = ({
  onAnalysisComplete,
  onError
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedLogType, setSelectedLogType] = useState<string>('auto');
  const [customPattern, setCustomPattern] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [supportedFormats, setSupportedFormats] = useState<SupportedFormatsResponse | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [progress, setProgress] = useState(0);
  const [useEnhancedAnalysis, setUseEnhancedAnalysis] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load supported formats on component mount
  useEffect(() => {
    loadSupportedFormats();
  }, []);

  const loadSupportedFormats = async () => {
    try {
      const formats = await logAnalysisApi.getSupportedFormats();
      setSupportedFormats(formats);
    } catch (error) {
      console.error('Failed to load supported formats:', error);
      // Continue without formats - we'll use enhanced analysis
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = async (file: File) => {
    setSelectedFile(file);
    setValidationResult(null);
    
    // Auto-validate if not using auto-detection
    if (selectedLogType !== 'auto') {
      await validateFile(file, selectedLogType);
    }
  };

  const validateFile = async (file: File, logType: string) => {
    if (logType === 'auto') return;
    
    setValidating(true);
    try {
      const result = await logAnalysisApi.validateLogFile(file, logType);
      setValidationResult(result);
    } catch (error) {
      console.error('Validation failed:', error);
      setValidationResult({
        success: false,
        validation: {
          isValid: false,
          errors: ['Validation failed']
        }
      });
    } finally {
      setValidating(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setProgress(0);
    
    try {
      let result: LogAnalysisResponse;

      if (useEnhancedAnalysis) {
        // Use enhanced analysis for better parsing and AI insights
        result = await performEnhancedAnalysis(selectedFile);
      } else {
        // Use backend API
        const options: LogAnalysisRequest = {
          logType: selectedLogType as any,
          customPattern: customPattern || undefined,
          timezone,
          outputFormat: 'json',
          maxLines: 10000,
          includeRawData: false,
          enableRealTime: false
        };

        result = await logAnalysisApi.analyzeLogFile(selectedFile, options, (progress) => {
          setProgress(progress);
        });
      }

      onAnalysisComplete(result);
    } catch (error) {
      console.error('Analysis failed:', error);
      onError(error instanceof Error ? error.message : 'Analysis failed');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const performEnhancedAnalysis = async (file: File): Promise<LogAnalysisResponse> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = async (e) => {
        try {
          const content = e.target?.result as string;
          const startTime = Date.now();
          
          console.log('File content preview:', content.substring(0, 200) + '...');
          console.log('Selected log type:', selectedLogType);
          
          // Test parsing first
          console.log('Testing log parsing...');
          EnhancedLogAnalysisService.testParsing();
          
          // Parse log entries
          const entries = EnhancedLogAnalysisService.parseLogFile(content, selectedLogType);
          
          console.log('Parsed entries:', entries.length);
          console.log('First few entries:', entries.slice(0, 3));
          
          if (entries.length === 0) {
            // Try with 'auto' detection if specific type failed
            if (selectedLogType !== 'auto') {
              console.log('Trying with auto-detection...');
              const autoEntries = EnhancedLogAnalysisService.parseLogFile(content, 'auto');
              if (autoEntries.length > 0) {
                console.log('Auto-detection succeeded with', autoEntries.length, 'entries');
                const processingTime = Date.now() - startTime;
                const result = EnhancedLogAnalysisService.createEnhancedResponse(
                  autoEntries,
                  file.name,
                  processingTime
                );
                resolve(result);
                return;
              }
            }
            
            // Show sample of what we're trying to parse
            const lines = content.split('\n').filter(line => line.trim());
            console.error('Failed to parse any lines. Sample lines:');
            lines.slice(0, 5).forEach((line, index) => {
              console.error(`Line ${index + 1}:`, line);
            });
            
            throw new Error('No valid log entries found. Please check the log format. Supported formats: Apache, Nginx, IIS.');
          }
          
          const processingTime = Date.now() - startTime;
          
          // Create enhanced response with AI insights
          const result = EnhancedLogAnalysisService.createEnhancedResponse(
            entries,
            file.name,
            processingTime
          );
          
          resolve(result);
        } catch (error) {
          console.error('Enhanced analysis failed:', error);
          reject(error);
        }
      };
      
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
      
      reader.readAsText(file);
    });
  };

  const getSampleLog = async (logType: string) => {
    try {
      // Create sample log content based on type
      let sampleContent = '';
      
      switch (logType) {
        case 'apache':
          sampleContent = `192.168.1.100 - - [28/Aug/2024:10:15:30 +0000] "GET /api/users HTTP/1.1" 200 1234 "https://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.101 - - [28/Aug/2024:10:15:31 +0000] "POST /api/login HTTP/1.1" 401 567 "https://example.com/login" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
192.168.1.102 - - [28/Aug/2024:10:15:32 +0000] "GET /api/products HTTP/1.1" 200 2345 "https://example.com/products" "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"`;
          break;
        case 'nginx':
          sampleContent = `192.168.1.100 - - [28/Aug/2024:10:15:30 +0000] "GET /api/users HTTP/1.1" 200 1234 "https://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.101 - - [28/Aug/2024:10:15:31 +0000] "POST /api/login HTTP/1.1" 401 567 "https://example.com/login" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"`;
          break;
        case 'iis':
          sampleContent = `2024-08-28 10:15:30 192.168.1.100 GET /api/users 200 1234
2024-08-28 10:15:31 192.168.1.101 POST /api/login 401 567`;
          break;
        default:
          sampleContent = `# Sample ${logType} log file
# Add your log entries here`;
      }
      
      // Create a downloadable file
      const blob = new Blob([sampleContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sample-${logType}.log`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to create sample log:', error);
    }
  };

  const canAnalyze = selectedFile && (!validationResult || validationResult.validation?.isValid);

  return (
    <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
          <Upload className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Upload Log File for Analysis
        </h2>
        <p className="text-gray-600">
          Drag and drop your log file or click to browse. We support Apache, Nginx, IIS, and custom formats.
        </p>
      </div>

      {/* Enhanced Analysis Toggle */}
      <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Brain className="h-5 w-5 text-purple-600" />
            <div>
              <h3 className="font-semibold text-gray-900">AI-Powered Analysis</h3>
              <p className="text-sm text-gray-600">Enhanced parsing with intelligent insights and anomaly detection</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={useEnhancedAnalysis}
              onChange={(e) => setUseEnhancedAnalysis(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
          </label>
        </div>
      </div>

      {/* File Upload Area */}
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".log,.txt,.csv,.json"
          onChange={handleFileSelect}
          className="hidden"
        />
        
        {!selectedFile ? (
          <div>
            <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-900 mb-2">
              Drop your log file here, or{' '}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-blue-600 hover:text-blue-700 underline"
              >
                browse
              </button>
            </p>
            <p className="text-sm text-gray-500">
              Supports .log, .txt, .csv, .json files up to 500MB
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-center space-x-4">
            <FileText className="h-8 w-8 text-green-600" />
            <div className="text-left">
              <p className="font-medium text-gray-900">{selectedFile.name}</p>
              <p className="text-sm text-gray-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <button
              onClick={() => setSelectedFile(null)}
              className="text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      {/* Analysis Options */}
      <div className="mt-6 space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Log Format
            </label>
            <select
              value={selectedLogType}
              onChange={(e) => setSelectedLogType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="auto">Auto-detect</option>
              <option value="apache">Apache</option>
              <option value="nginx">Nginx</option>
              <option value="iis">IIS</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
            </select>
          </div>
        </div>

        {/* Advanced Options */}
        <div>
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-800"
          >
            <Settings className="h-4 w-4" />
            <span>Advanced Options</span>
          </button>
          
          {showAdvanced && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Custom Pattern (Regex)
                  </label>
                  <input
                    type="text"
                    value={customPattern}
                    onChange={(e) => setCustomPattern(e.target.value)}
                    placeholder="Enter custom regex pattern"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sample Logs */}
        {supportedFormats && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Need sample logs? Download examples:</p>
            <div className="flex flex-wrap gap-2">
              {['apache', 'nginx', 'iis'].map((type) => (
                <button
                  key={type}
                  onClick={() => getSampleLog(type)}
                  className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200"
                >
                  {type.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Validation Result */}
      {validationResult && (
        <div className={`mt-4 p-4 rounded-lg ${
          validationResult.validation?.isValid 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center space-x-2">
            {validationResult.validation?.isValid ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600" />
            )}
            <span className="font-medium">
              {validationResult.validation?.isValid ? 'Valid Format' : 'Invalid Format'}
            </span>
          </div>
          {validationResult.validation?.recommendation && (
            <p className="text-sm mt-1">{validationResult.validation.recommendation}</p>
          )}
        </div>
      )}

      {/* Progress Bar */}
      {loading && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Analyzing...</span>
            <span className="text-sm text-gray-500">{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={!canAnalyze || loading}
          className={`px-8 py-3 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
            canAnalyze && !loading
              ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5" />
              <span>Start AI Analysis</span>
            </>
          )}
        </button>
      </div>

      {/* Features Highlight */}
      <div className="mt-8 grid md:grid-cols-3 gap-4">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <Brain className="h-8 w-8 text-blue-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900">AI Insights</h3>
          <p className="text-sm text-gray-600">Intelligent anomaly detection and recommendations</p>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900">Security Analysis</h3>
          <p className="text-sm text-gray-600">Threat detection and security recommendations</p>
        </div>
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <Activity className="h-8 w-8 text-purple-600 mx-auto mb-2" />
          <h3 className="font-semibold text-gray-900">Performance Metrics</h3>
          <p className="text-sm text-gray-600">Comprehensive performance analysis and trends</p>
        </div>
      </div>
    </div>
  );
};