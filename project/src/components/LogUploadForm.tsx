import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, Loader2, Download } from 'lucide-react';
import { LogFormat, LogUploadOptions } from '../types/logAnalysis';
import { downloadSampleLog } from '../utils/sampleLogGenerator';

interface LogUploadFormProps {
  onFileUpload: (file: File, options: LogUploadOptions) => void;
  loading: boolean;
  error: string | null;
  uploadProgress: {
    totalLines: number;
    parsedLines: number;
    errors: string[];
  } | null;
}

export const LogUploadForm: React.FC<LogUploadFormProps> = ({
  onFileUpload,
  loading,
  error,
  uploadProgress
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<LogFormat>('apache-combined');
  const [customPattern, setCustomPattern] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      setSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (!selectedFile) return;

    const options: LogUploadOptions = {
      format: selectedFormat,
      customPattern: selectedFormat === 'custom' ? customPattern : undefined,
      timezone,
      encoding: 'utf-8'
    };

    onFileUpload(selectedFile, options);
  };

  const formatExamples = {
    'apache-common': '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326',
    'apache-combined': '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"',
    'nginx': '127.0.0.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.0" 200 2326 "http://www.example.com/" "Mozilla/4.08"',
    'iis': '2000-10-10 13:55:36 GET /default.htm - 80 - 127.0.0.1 Mozilla/4.0+(compatible;+MSIE+5.0) 200 0 0 234',
    'custom': 'Define your own pattern using placeholders like {timestamp} {ip} {method} {url} {status} {size}'
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6">
          <h2 className="text-2xl font-bold text-white mb-2">Upload Server Logs</h2>
          <p className="text-blue-100">
            Select your log format and upload files for comprehensive analysis
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Log Format Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Log Format
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(['apache-common', 'apache-combined', 'nginx', 'iis', 'custom'] as LogFormat[]).map((format) => (
                <label
                  key={format}
                  className={`relative cursor-pointer rounded-lg border p-4 hover:bg-gray-50 transition-colors ${
                    selectedFormat === format
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500'
                      : 'border-gray-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="logFormat"
                    value={format}
                    checked={selectedFormat === format}
                    onChange={(e) => setSelectedFormat(e.target.value as LogFormat)}
                    className="sr-only"
                  />
                  <div className="flex items-center">
                    <div className={`mr-3 flex h-5 w-5 items-center justify-center rounded-full border ${
                      selectedFormat === format
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedFormat === format && (
                        <div className="h-2 w-2 rounded-full bg-white"></div>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900 capitalize">
                        {format.replace('-', ' ')}
                      </div>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {/* Format Example */}
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-700 mb-2">Example format:</div>
              <code className="text-xs text-gray-600 break-all">
                {formatExamples[selectedFormat]}
              </code>
            </div>
          </div>

          {/* Custom Pattern Input */}
          {selectedFormat === 'custom' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Pattern
              </label>
              <input
                type="text"
                value={customPattern}
                onChange={(e) => setCustomPattern(e.target.value)}
                placeholder="Enter your custom log pattern..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <p className="mt-1 text-xs text-gray-500">
                Use placeholders like: {'{timestamp}'} {'{ip}'} {'{method}'} {'{url}'} {'{status}'} {'{size}'}
              </p>
            </div>
          )}

          {/* Timezone Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
              <option value="Europe/London">London</option>
              <option value="Europe/Paris">Paris</option>
              <option value="Asia/Tokyo">Tokyo</option>
            </select>
          </div>

          {/* File Upload Area */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Upload Log File
            </label>
            <div
              className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : selectedFile
                  ? 'border-green-500 bg-green-50'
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
                accept=".log,.txt,.csv"
                onChange={handleFileSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              
              {selectedFile ? (
                <div className="space-y-2">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                  <div className="text-sm font-medium text-gray-900">{selectedFile.name}</div>
                  <div className="text-xs text-gray-500">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Upload className="mx-auto h-12 w-12 text-gray-400" />
                  <div className="text-sm font-medium text-gray-900">
                    Drop your log file here, or click to browse
                  </div>
                  <div className="text-xs text-gray-500">
                    Supports .log, .txt, .csv files up to 100MB
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-center p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-500 mr-3 flex-shrink-0" />
              <div className="text-sm text-red-700">{error}</div>
            </div>
          )}

          {/* Sample Log Downloads */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-sm font-medium text-blue-900 mb-3">🧪 Test with Sample Logs</h3>
            <p className="text-xs text-blue-700 mb-3">
              Don't have log files? Download sample logs to test the analysis features:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => downloadSampleLog('apache', 100)}
                className="flex items-center px-3 py-2 bg-white border border-blue-300 rounded-lg text-blue-700 hover:bg-blue-50 transition-colors text-xs"
              >
                <Download className="h-3 w-3 mr-1" />
                Apache Sample
              </button>
              <button
                onClick={() => downloadSampleLog('nginx', 100)}
                className="flex items-center px-3 py-2 bg-white border border-blue-300 rounded-lg text-blue-700 hover:bg-blue-50 transition-colors text-xs"
              >
                <Download className="h-3 w-3 mr-1" />
                Nginx Sample
              </button>
              <button
                onClick={() => downloadSampleLog('iis', 100)}
                className="flex items-center px-3 py-2 bg-white border border-blue-300 rounded-lg text-blue-700 hover:bg-blue-50 transition-colors text-xs"
              >
                <Download className="h-3 w-3 mr-1" />
                IIS Sample
              </button>
            </div>
          </div>

          {/* Upload Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={!selectedFile || loading}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                !selectedFile || loading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl'
              }`}
            >
              {loading ? (
                <div className="flex items-center">
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  Analyzing...
                </div>
              ) : (
                <div className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Analyze Logs
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Upload Tips */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">💡 Upload Tips</h3>
        <ul className="text-xs text-blue-700 space-y-1">
          <li>• This tool is designed for <strong>web server access logs</strong> (Apache, Nginx, IIS)</li>
          <li>• Larger files may take longer to process</li>
          <li>• Ensure your log format matches the selected option</li>
          <li>• Check timezone settings for accurate time-based analysis</li>
          <li>• For custom formats, define patterns clearly using placeholders</li>
        </ul>
      </div>

      {/* Supported vs Unsupported */}
      <div className="mt-4 grid md:grid-cols-2 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-green-900 mb-2">✅ Supported Log Types</h4>
          <ul className="text-xs text-green-700 space-y-1">
            <li>• Apache access logs</li>
            <li>• Nginx access logs</li>
            <li>• IIS web server logs</li>
            <li>• HTTP request/response logs</li>
          </ul>
        </div>
        
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-orange-900 mb-2">❌ Not Supported</h4>
          <ul className="text-xs text-orange-700 space-y-1">
            <li>• Application error logs</li>
            <li>• Python/Java console output</li>
            <li>• System logs (syslog)</li>
            <li>• Database logs</li>
          </ul>
        </div>
      </div>
    </div>
  );
};