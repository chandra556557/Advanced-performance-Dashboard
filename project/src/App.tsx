import React, { useState } from 'react';
import { Upload, BarChart3, Clock, Activity, AlertCircle, Users, FileJson, FileText, ArrowLeft } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Navigation } from './components/Navigation';
import { ModuleContent } from './components/ModuleContent';
import { parseJTLFile, calculateStats } from './utils/jtlParser';
import { parseLogFile } from './utils/logParser';
import { JMeterResult, AggregateStats, LogAnalysis } from './types';

function App() {
  const [results, setResults] = useState<JMeterResult[]>([]);
  const [stats, setStats] = useState<AggregateStats[]>([]);
  const [logAnalysis, setLogAnalysis] = useState<LogAnalysis | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeModule, setActiveModule] = useState<string>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleFileUpload = async (file: File) => {
    try {
      console.log('Uploading file:', file.name, 'Type:', file.type, 'Size:', file.size);
      
      if (file.name.toLowerCase().endsWith('.log')) {
        const analysis = await parseLogFile(file);
        setLogAnalysis(analysis);
        setResults([]);
        setStats([]);
      } else {
        const parsedResults = await parseJTLFile(file);
        console.log('Parsed results:', parsedResults.length);
        
        const calculatedStats = calculateStats(parsedResults);
        console.log('Calculated stats:', calculatedStats.length);
        
        setResults(parsedResults);
        setStats(calculatedStats);
        setLogAnalysis(null);
      }
    } catch (error) {
      console.error('Error parsing file:', error);
      const errorMessage = error instanceof Error ? error.message : 'Error parsing file';
      alert(`Failed to parse file: ${errorMessage}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.jtl') || file.name.endsWith('.csv') || file.name.endsWith('.log'))) {
      await handleFileUpload(file);
    } else {
      alert('Please upload a valid JTL, CSV, or LOG file');
    }
  };

  const handleBackToUpload = () => {
    setResults([]);
    setStats([]);
    setLogAnalysis(null);
    setActiveModule('overview');
    setSidebarOpen(false);
  };

  // Remove the old export handler as it's now handled by ExportButton component

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {results.length === 0 && !logAnalysis ? (
        <div className="min-h-screen flex flex-col items-center justify-center p-8">
          <div className="max-w-4xl w-full space-y-8">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Performance Analysis Dashboard</h1>
              <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                Upload JMeter results (.jtl/.csv) or log files (.log) to analyze performance metrics and error patterns
              </p>
            </div>

            <div
              className={`mt-8 p-8 border-2 border-dashed rounded-xl transition-colors duration-200 ${
                isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <h2 className="mt-4 text-xl font-semibold text-gray-900">Upload Analysis File</h2>
                <p className="mt-2 text-gray-500">Drag and drop your JTL, CSV, or LOG file here, or click to browse</p>
                <label className="mt-6 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer">
                  <span>Select File</span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".jtl,.csv,.log"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
              <div className="bg-white rounded-lg p-6 shadow-md">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
                    <p className="text-gray-600">Analyze JMeter test results with detailed charts</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-md">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <FileText className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Log Analysis</h3>
                    <p className="text-gray-600">Identify patterns and issues in log files</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-6 shadow-md">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Error Detection</h3>
                    <p className="text-gray-600">Automatic error pattern recognition</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex h-screen bg-gray-100">
          {/* Sidebar - always render when there's data */}
          <Sidebar 
            activeModule={activeModule}
            onModuleChange={setActiveModule}
            hasData={results.length > 0 || logAnalysis !== null}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />
          <div className="flex-1 flex flex-col min-w-0">
            <Navigation
              activeModule={activeModule}
              onBackToUpload={handleBackToUpload}
              hasData={results.length > 0 || logAnalysis !== null}
              sidebarOpen={sidebarOpen}
              onToggleSidebar={toggleSidebar}
              dataType={logAnalysis ? 'log' : results.length > 0 ? 'jtl' : null}
              recordCount={results.length}
              results={results}
              stats={stats}
              logAnalysis={logAnalysis}
            />
            <div className="flex-1 overflow-auto">
              <ModuleContent 
              activeModule={activeModule}
              results={results}
              stats={stats}
              logAnalysis={logAnalysis}
              onLogAnalysisUpdate={setLogAnalysis}
            />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;