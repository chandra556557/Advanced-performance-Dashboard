import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Database, 
  TrendingUp, 
  GitCompare, 
  Download, 
  Upload, 
  Trash2, 
  Filter,
  Calendar,
  BarChart3,
  Activity,
  AlertCircle,
  CheckCircle,
  Search,
  Tag,
  Settings,
  Sparkles
} from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { historicalPerformanceStorage, StoredPerformanceData, getStorageStats } from '../utils/historicalPerformanceStorage';
import { testResultsApi } from '../api/testResultsApi';
import { format } from 'date-fns';
import { generateDemoHistoricalData, generatePerformanceInsights } from '../utils/historicalDemoData';

interface HistoricalDataManagerProps {
  currentAnalysis?: JMeterAnalysis | null;
  onCompareTests?: (tests: JMeterAnalysis[]) => void;
  onLoadAnalysis?: (analysis: JMeterAnalysis) => void;
}

interface FilterOptions {
  testName: string;
  testEnvironment: string;
  testType: string;
  dateRange: {
    start: string;
    end: string;
  };
  tags: string[];
}

export const HistoricalDataManager: React.FC<HistoricalDataManagerProps> = ({
  currentAnalysis,
  onCompareTests,
  onLoadAnalysis
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'comparison' | 'trends' | 'settings'>('overview');
  const [historicalTests, setHistoricalTests] = useState<StoredPerformanceData[]>([]);
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [storageStats, setStorageStats] = useState<any>(null);
  const [filters, setFilters] = useState<FilterOptions>({
    testName: '',
    testEnvironment: '',
    testType: '',
    dateRange: { start: '', end: '' },
    tags: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'timestamp' | 'testName' | 'responseTime' | 'errorRate'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    loadHistoricalData();
    updateStorageStats();
  }, []);

  const loadHistoricalData = async () => {
    setIsLoading(true);
    try {
      // Try to load from backend first, fallback to localStorage
      const backendResponse = await testResultsApi.getTestResults({
        limit: 100,
        sortBy: 'timestamp',
        sortOrder: 'desc'
      });

      if (backendResponse.success && backendResponse.data) {
        // Convert backend format to our format
        const backendTests = backendResponse.data.map((test: any) => ({
          id: test.id,
          timestamp: new Date(test.timestamp).getTime(),
          testName: test.testName,
          analysis: test.analysis,
          metadata: test.metadata || {}
        }));
        setHistoricalTests(backendTests);
      } else {
        // Fallback to localStorage
        const localTests = historicalPerformanceStorage.getAllStoredTests();
        
        // If no local tests either, use demo data
        if (localTests.length === 0) {
          const demoTests = generateDemoHistoricalData();
          setHistoricalTests(demoTests);
        } else {
          setHistoricalTests(localTests);
        }
      }
    } catch (error) {
      console.error('Failed to load historical data:', error);
      // Fallback to localStorage
      const localTests = historicalPerformanceStorage.getAllStoredTests();
      
      // If no local tests either, use demo data
      if (localTests.length === 0) {
        const demoTests = generateDemoHistoricalData();
        setHistoricalTests(demoTests);
      } else {
        setHistoricalTests(localTests);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const updateStorageStats = () => {
    const stats = getStorageStats();
    setStorageStats(stats);
  };

  const saveCurrentTest = async () => {
    if (!currentAnalysis) return;

    const testName = prompt('Enter a name for this test:');
    if (!testName) return;

    const metadata = {
      testEnvironment: prompt('Test Environment (optional):') || undefined,
      testType: prompt('Test Type (optional):') || undefined,
      buildVersion: prompt('Build Version (optional):') || undefined,
      userCount: currentAnalysis.maxConcurrentUsers,
      duration: currentAnalysis.testDuration
    };

    try {
      // Try to save to backend first
      const backendResponse = await testResultsApi.saveTestResult(
        testName,
        'current-test.jtl',
        currentAnalysis,
        metadata,
        []
      );

      if (backendResponse.success) {
        console.log('Test saved to backend successfully');
      } else {
        // Fallback to localStorage
        historicalPerformanceStorage.saveTestResult(testName, currentAnalysis, metadata);
      }

      await loadHistoricalData();
      updateStorageStats();
    } catch (error) {
      console.error('Failed to save test:', error);
      // Fallback to localStorage
      historicalPerformanceStorage.saveTestResult(testName, currentAnalysis, metadata);
      await loadHistoricalData();
      updateStorageStats();
    }
  };

  const deleteTest = async (testId: string) => {
    if (!confirm('Are you sure you want to delete this test?')) return;

    try {
      // Try to delete from backend first
      const backendResponse = await testResultsApi.deleteTestResult(testId);
      
      if (backendResponse.success) {
        console.log('Test deleted from backend successfully');
      } else {
        // Fallback to localStorage
        historicalPerformanceStorage.deleteTestResult(testId);
      }

      await loadHistoricalData();
      updateStorageStats();
    } catch (error) {
      console.error('Failed to delete test:', error);
      // Fallback to localStorage
      historicalPerformanceStorage.deleteTestResult(testId);
      await loadHistoricalData();
      updateStorageStats();
    }
  };

  const exportData = () => {
    const data = historicalPerformanceStorage.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jmeter-historical-data-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result as string;
        const success = historicalPerformanceStorage.importData(data);
        if (success) {
          loadHistoricalData();
          updateStorageStats();
          alert('Data imported successfully!');
        } else {
          alert('Failed to import data. Please check the file format.');
        }
      } catch (error) {
        alert('Failed to import data. Invalid file format.');
      }
    };
    reader.readAsText(file);
  };

  const filteredTests = historicalTests.filter(test => {
    if (searchTerm && !test.testName.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (filters.testName && !test.testName.toLowerCase().includes(filters.testName.toLowerCase())) {
      return false;
    }
    if (filters.testEnvironment && test.metadata.testEnvironment !== filters.testEnvironment) {
      return false;
    }
    if (filters.testType && test.metadata.testType !== filters.testType) {
      return false;
    }
    if (filters.dateRange.start && test.timestamp < new Date(filters.dateRange.start).getTime()) {
      return false;
    }
    if (filters.dateRange.end && test.timestamp > new Date(filters.dateRange.end).getTime()) {
      return false;
    }
    return true;
  }).sort((a, b) => {
    let aValue: any, bValue: any;
    
    switch (sortBy) {
      case 'testName':
        aValue = a.testName;
        bValue = b.testName;
        break;
      case 'responseTime':
        aValue = a.analysis.averageResponseTime;
        bValue = b.analysis.averageResponseTime;
        break;
      case 'errorRate':
        aValue = (a.analysis.totalErrors / a.analysis.totalSamples) * 100;
        bValue = (b.analysis.totalErrors / b.analysis.totalSamples) * 100;
        break;
      default:
        aValue = a.timestamp;
        bValue = b.timestamp;
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const compareSelectedTests = () => {
    const selectedAnalyses = selectedTests.map(id => {
      const test = historicalTests.find(t => t.id === id);
      return test?.analysis;
    }).filter(Boolean) as JMeterAnalysis[];

    if (selectedAnalyses.length > 0 && onCompareTests) {
      onCompareTests(selectedAnalyses);
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tests</p>
              <p className="text-2xl font-bold text-gray-900">{storageStats?.totalTests || 0}</p>
            </div>
            <Database className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Storage Used</p>
              <p className="text-2xl font-bold text-gray-900">{storageStats?.dataSizeKB || 0} KB</p>
            </div>
            <Activity className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Oldest Test</p>
              <p className="text-sm font-bold text-gray-900">
                {storageStats?.oldestTest ? format(storageStats.oldestTest, 'MMM dd, yyyy') : 'N/A'}
              </p>
            </div>
            <Clock className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Storage Usage</p>
              <p className="text-2xl font-bold text-gray-900">{storageStats?.storageUsagePercent || 0}%</p>
            </div>
            <BarChart3 className="h-8 w-8 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={saveCurrentTest}
            disabled={!currentAnalysis}
            className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            <Database className="h-5 w-5" />
            <span>Save Current Test</span>
          </button>

          <button
            onClick={exportData}
            className="flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
          >
            <Download className="h-5 w-5" />
            <span>Export Data</span>
          </button>

          <label className="flex items-center justify-center space-x-2 bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-4 rounded-lg transition-colors cursor-pointer">
            <Upload className="h-5 w-5" />
            <span>Import Data</span>
            <input
              type="file"
              accept=".json"
              onChange={importData}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );

  const renderHistory = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Test History</h3>
          
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search tests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="timestamp">Sort by Date</option>
              <option value="testName">Sort by Name</option>
              <option value="responseTime">Sort by Response Time</option>
              <option value="errorRate">Sort by Error Rate</option>
            </select>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg transition-colors"
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>

        {selectedTests.length > 0 && (
          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-800">
                {selectedTests.length} test(s) selected for comparison
              </span>
              <div className="space-x-2">
                <button
                  onClick={compareSelectedTests}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                >
                  Compare Selected
                </button>
                <button
                  onClick={() => setSelectedTests([])}
                  className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded transition-colors"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTests(filteredTests.map(t => t.id));
                      } else {
                        setSelectedTests([]);
                      }
                    }}
                    checked={selectedTests.length === filteredTests.length && filteredTests.length > 0}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Test Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Duration
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Response Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Error Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Environment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTests.map((test) => {
                const errorRate = ((test.analysis.totalErrors / test.analysis.totalSamples) * 100).toFixed(2);
                const isSelected = selectedTests.includes(test.id);
                
                return (
                  <tr key={test.id} className={isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTests([...selectedTests, test.id]);
                          } else {
                            setSelectedTests(selectedTests.filter(id => id !== test.id));
                          }
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{test.testName}</div>
                      {test.metadata.testType && (
                        <div className="text-sm text-gray-500">{test.metadata.testType}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(test.timestamp), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {Math.round(test.analysis.testDuration / 1000)}s
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {test.analysis.averageResponseTime.toFixed(0)}ms
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        parseFloat(errorRate) > 5 
                          ? 'bg-red-100 text-red-800' 
                          : parseFloat(errorRate) > 1 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {errorRate}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {test.metadata.testEnvironment || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => onLoadAnalysis?.(test.analysis)}
                        className="text-blue-600 hover:text-blue-900 transition-colors"
                      >
                        Load
                      </button>
                      <button
                        onClick={() => deleteTest(test.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredTests.length === 0 && (
          <div className="text-center py-8">
            <Database className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No test results found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {historicalTests.length === 0 
                ? 'Start by saving your first test result.' 
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderTrends = () => {
    const trends = historicalPerformanceStorage.getPerformanceTrends(30);
    
    return (
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends (Last 30 Days)</h3>
          
          {trends.dates.length > 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">Avg Response Time</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {trends.responseTimeAvg.length > 0 
                      ? Math.round(trends.responseTimeAvg.reduce((a, b) => a + b, 0) / trends.responseTimeAvg.length)
                      : 0
                    }ms
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">Avg Throughput</p>
                  <p className="text-2xl font-bold text-green-600">
                    {trends.throughputAvg.length > 0 
                      ? Math.round(trends.throughputAvg.reduce((a, b) => a + b, 0) / trends.throughputAvg.length)
                      : 0
                    }/s
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">Avg Error Rate</p>
                  <p className="text-2xl font-bold text-red-600">
                    {trends.errorRateAvg.length > 0 
                      ? (trends.errorRateAvg.reduce((a, b) => a + b, 0) / trends.errorRateAvg.length).toFixed(2)
                      : 0
                    }%
                  </p>
                </div>
              </div>
              
              <div className="text-sm text-gray-600">
                <p>Data points: {trends.dates.length} days</p>
                <p>Date range: {trends.dates[0]} to {trends.dates[trends.dates.length - 1]}</p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <TrendingUp className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No trend data available</h3>
              <p className="mt-1 text-sm text-gray-500">
                Save more test results to see performance trends over time.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'history', name: 'Test History', icon: Clock },
    { id: 'comparison', name: 'Comparison', icon: GitCompare },
    { id: 'trends', name: 'Trends', icon: TrendingUp },
    { id: 'settings', name: 'Settings', icon: Settings }
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {/* Demo Mode Indicator */}
          {historicalTests.length > 0 && historicalTests[0].id?.startsWith('demo-test-') && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-800">Demo Mode</span>
              </div>
              <p className="text-blue-700 mt-1">
                Exploring with sample historical data. Save real test results to build your performance history!
              </p>
            </div>
          )}
          
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading historical data...</span>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'history' && renderHistory()}
              {activeTab === 'trends' && renderTrends()}
              {activeTab === 'comparison' && (
                <div className="text-center py-8">
                  <GitCompare className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Test Comparison</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Select tests from the History tab to compare them.
                  </p>
                </div>
              )}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-2">Storage Management</h4>
                    <div className="space-y-2 text-sm text-gray-600">
                      <p>Total tests stored: {storageStats?.totalTests || 0}</p>
                      <p>Storage used: {storageStats?.dataSizeKB || 0} KB</p>
                      <p>Storage limit: 5 MB (localStorage)</p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to clear all historical data?')) {
                          historicalPerformanceStorage.clearAllData();
                          loadHistoricalData();
                          updateStorageStats();
                        }
                      }}
                      className="mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                    >
                      Clear All Data
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoricalDataManager;