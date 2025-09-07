import React from 'react';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';
import { OverviewDashboard } from './OverviewDashboard';
import { EnhancedDashboardWrapper } from './EnhancedDashboardWrapper';
import { ErrorDistributionChart } from './ErrorDistributionChart';
import { NetworkTrafficChart } from './NetworkTrafficChart';
import { ServerLogAnalyzer } from './ServerLogAnalyzer';
import { LogDashboard } from './LogDashboard';
import { LogPatterns } from './LogPatterns';
import { LogAlerts } from './LogAlerts';
import { ErrorRecommendationEngine } from './ErrorRecommendationEngine';

import { MLLogAnalyzer } from './MLLogAnalyzer';
import AIJTLDashboard from './AIJTLDashboard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ModuleContentProps {
  activeModule: string;
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
  onLogAnalysisUpdate?: (analysis: any) => void;
}

export const ModuleContent: React.FC<ModuleContentProps> = ({
  activeModule,
  results,
  stats,
  logAnalysis,
  onLogAnalysisUpdate
}) => {
  const hasData = results.length > 0 || logAnalysis !== null;
  
  // Safety check for results array
  if (!Array.isArray(results)) {
    console.warn('ModuleContent: results is not an array:', results);
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Data Error</h2>
          <p className="text-gray-600">Invalid data format. Please upload a valid file.</p>
        </div>
      </div>
    );
  }

  // Overview module
  if (activeModule === 'overview') {
    return (
      <OverviewDashboard 
        results={results} 
        stats={stats} 
        logAnalysis={logAnalysis} 
        hasData={hasData}
      />
    );
  }

  // Performance Analysis modules
  if (activeModule.startsWith('performance')) {
    return (
      <EnhancedDashboardWrapper 
        results={results} 
        stats={stats} 
        logAnalysis={logAnalysis}
        enableEnhancedAnalysis={true}
      />
    );
  }

  // Error Analysis modules
  if (activeModule.startsWith('errors')) {
    if (activeModule === 'errors-error-summary' || activeModule === 'error-summary') {
      // Error Summary - Overview with pie charts and basic stats
      return (
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Summary</h2>
            <p className="text-gray-600">Overview of all errors with distribution charts</p>
          </div>
          <ErrorDistributionChart results={results} stats={stats} />
        </div>
      );
    }
    
         if (activeModule === 'errors-error-details' || activeModule === 'error-details') {
               // Error Details - Detailed breakdown table - only show actual errors
        const errors = results.filter(r => {
          if (!r) return false;
          
          // Filter out specific endpoints that shouldn't be treated as errors
          const excludedEndpoints = ['Change Gpt', 'Login', 'Logout', 'Home'];
          if (r.label && excludedEndpoints.includes(r.label)) {
            return false;
          }
          
          // Check if it's actually an error based on response code and success flag
          const code = parseInt(r.responseCode);
          
          // HTTP 4xx and 5xx are definitely errors
          if (!isNaN(code) && code >= 400) {
            return true;
          }
          
          // Connection failures (no response code or 0)
          if (r.responseCode === '' || r.responseCode === '0') {
            return true;
          }
          
          // If success flag is false AND it's not a 2xx/3xx response, it's an error
          if (r.success === false) {
            // But double-check: if it's HTTP 200-399, it shouldn't be an error
            if (!isNaN(code) && code >= 200 && code < 400) {
              return false; // This is likely a data parsing issue, treat as success
            }
            return true;
          }
          
          return false;
        });
      return (
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Details</h2>
            <p className="text-gray-600">Detailed breakdown of individual errors</p>
          </div>
          
                     <div className="bg-white rounded-lg shadow-sm border">
             <div className="p-6">
               <div className="mb-4">
                 <h3 className="text-lg font-semibold text-gray-900">Individual Error Records</h3>
                 <p className="text-sm text-gray-600 mt-1">
                   Found {errors.length} actual error(s) out of {results.length} total requests
                 </p>
               </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timestamp</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Endpoint</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Response Code</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Response Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error Message</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                                         {errors.slice(0, 100).map((error, index) => (
                       <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                           {error.timeStamp ? new Date(error.timeStamp).toLocaleString() : 'No timestamp'}
                         </td>
                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                           {error.label || 'No label'}
                         </td>
                                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                           <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                             error.responseCode && error.responseCode.toString().startsWith('4') ? 'bg-yellow-100 text-yellow-800' :
                             error.responseCode && error.responseCode.toString().startsWith('5') ? 'bg-red-100 text-red-800' :
                             'bg-gray-100 text-gray-800'
                           }`}>
                             {error.responseCode || 'No Code'}
                           </span>
                         </td>
                                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                           {error.elapsed ? `${error.elapsed}ms` : 'No data'}
                         </td>
                         <td className="px-6 py-4 text-sm text-gray-900">
                           {error.responseMessage || 'No message'}
                         </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {errors.length > 100 && (
                <div className="p-4 text-center text-gray-500">
                  Showing first 100 errors of {errors.length} total
                </div>
              )}
              {errors.length === 0 && (
                <div className="p-4 text-center text-green-600">
                  ✅ No errors found in the test results!
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }
    
         if (activeModule === 'errors-error-trends' || activeModule === 'error-trends') {
               // Error Trends - Time-based error analysis - only show actual errors
        const errors = results.filter(r => {
          if (!r) return false;
          
          // Check if it's actually an error based on response code and success flag
          const code = parseInt(r.responseCode);
          
          // HTTP 4xx and 5xx are definitely errors
          if (!isNaN(code) && code >= 400) {
            return true;
          }
          
          // Connection failures (no response code or 0)
          if (r.responseCode === '' || r.responseCode === '0') {
            return true;
          }
          
          // If success flag is false AND it's not a 2xx/3xx response, it's an error
          if (r.success === false) {
            // But double-check: if it's HTTP 200-399, it shouldn't be an error
            if (!isNaN(code) && code >= 200 && code < 400) {
              return false; // This is likely a data parsing issue, treat as success
            }
            return true;
          }
          
          return false;
        });
             const errorTrends = errors.reduce((acc, error) => {
         if (error && error.timeStamp) {
           const hour = new Date(error.timeStamp).getHours();
           const key = `${hour}:00`;
           acc[key] = (acc[key] || 0) + 1;
         }
         return acc;
       }, {} as Record<string, number>);
      
      const trendData = Object.entries(errorTrends).map(([time, count]) => ({
        time,
        errors: count
      })).sort((a, b) => parseInt(a.time) - parseInt(b.time));
      
      return (
        <div className="p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error Trends</h2>
            <p className="text-gray-600">Error patterns over time</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Errors by Hour</h3>
            {trendData.length > 0 ? (
              <div className="space-y-6">
                {/* Error Trend Chart */}
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="time" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="errors" 
                        stroke="#ef4444" 
                        strokeWidth={2}
                        dot={{ fill: '#ef4444' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                
                                 {/* Error Count Cards */}
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {trendData.map(({ time, errors: errorCount }) => (
                     <div key={time} className="p-4 border border-gray-200 rounded-lg">
                       <div className="text-lg font-semibold text-gray-900">{time}</div>
                       <div className="text-2xl font-bold text-red-600">{errorCount}</div>
                       <div className="text-sm text-gray-500">errors</div>
                     </div>
                   ))}
                 </div>
                
                <div className="mt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-3">Error Timeline</h4>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time Period</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error Count</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentage of Total</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                                                 {trendData.map(({ time, errors: errorCount }) => (
                           <tr key={time}>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{time}</td>
                             <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{errorCount}</td>
                                                                                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {((errorCount / (errors.length || 1)) * 100).toFixed(1)}%
                            </td>
                           </tr>
                         ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 text-center text-green-600">
                ✅ No error trends detected - excellent performance!
              </div>
            )}
          </div>
        </div>
      );
    }
    
    // Default error analysis view
    return (
      <div className="p-6">
        <ErrorDistributionChart results={results} stats={stats} />
      </div>
    );
  }

  // Resource Monitoring modules
  if (activeModule.startsWith('resources')) {
    if (activeModule === 'resources-network' || activeModule === 'resources') {
      return (
        <div className="p-6">
          <NetworkTrafficChart results={results} />
        </div>
      );
    }
    
    // Other resource monitoring sub-modules can be added here
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Resource Monitoring</h2>
          <p className="text-gray-600">Resource monitoring details will be available here.</p>
        </div>
      </div>
    );
  }

  // Server Log Analyzer modules
  if (activeModule.startsWith('server-logs')) {
    if (activeModule === 'server-logs-log-upload') {
      return <ServerLogAnalyzer logAnalysis={logAnalysis} onLogAnalysisUpdate={onLogAnalysisUpdate} />;
    }
    
    if (activeModule === 'server-logs-log-dashboard') {
      return <LogDashboard logAnalysis={logAnalysis} />;
    }
    
    if (activeModule === 'server-logs-log-patterns') {
      return <LogPatterns logAnalysis={logAnalysis} />;
    }
    
    if (activeModule === 'server-logs-log-alerts') {
      return <LogAlerts logAnalysis={logAnalysis} />;
    }
    
    if (activeModule === 'server-logs-error-recommendations') {
      return <ErrorRecommendationEngine logAnalysis={logAnalysis} />;
    }
    
    // Default server logs view
    return <ServerLogAnalyzer logAnalysis={logAnalysis} onLogAnalysisUpdate={onLogAnalysisUpdate} />;
  }

  // AI JTL Dashboard module
  if (activeModule === 'ai-jtl-dashboard') {
    return <AIJTLDashboard />;
  }

  // ML Log Analyzer modules
  if (activeModule.startsWith('ml-logs')) {
    if (activeModule === 'ml-logs-ml-analyzer') {
      return <MLLogAnalyzer />;
    }
    
    if (activeModule === 'ml-logs-ml-training') {
      return <MLLogAnalyzer />;
    }
    
    // Default ML logs view
    return <MLLogAnalyzer />;
  }

  // Reports modules
  if (activeModule.startsWith('reports')) {
    if (!hasData) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">Reports</h2>
            <p className="text-gray-600">Upload data to generate comprehensive reports.</p>
          </div>
        </div>
      );
    }

    // Calculate summary statistics
    const totalRequests = results.length;
    const successfulRequests = results.filter(r => r && r.success === true).length;
    const errorRequests = results.filter(r => r && r.success === false).length;
    const errorRate = totalRequests > 0 ? ((errorRequests / totalRequests) * 100).toFixed(2) : '0.00';
    
    // Response time statistics
    const responseTimes = results.filter(r => r && r.elapsed).map(r => r.elapsed);
    const avgResponseTime = responseTimes.length > 0 
      ? (responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length).toFixed(2)
      : '0';
    const maxResponseTime = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;
    const minResponseTime = responseTimes.length > 0 ? Math.min(...responseTimes) : 0;
    
    // Error distribution by response code
    const errorDistribution = results
      .filter(r => r && !r.success)
      .reduce((acc, r) => {
        const code = r.responseCode || 'Unknown';
        acc[code] = (acc[code] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
    
    // Top endpoints by request count
    const endpointStats = results
      .filter(r => r && r.label)
      .reduce((acc, r) => {
        const label = r.label;
        if (!acc[label]) {
          acc[label] = { count: 0, totalTime: 0, errors: 0 };
        }
        acc[label].count++;
        acc[label].totalTime += r.elapsed || 0;
        if (!r.success) acc[label].errors++;
        return acc;
      }, {} as Record<string, { count: number; totalTime: number; errors: number }>);
    
    const topEndpoints = Object.entries(endpointStats)
      .map(([label, stats]) => ({
        label,
        count: stats.count,
        avgTime: stats.count > 0 ? (stats.totalTime / stats.count).toFixed(2) : '0',
        errorRate: stats.count > 0 ? ((stats.errors / stats.count) * 100).toFixed(2) : '0.00'
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return (
      <div className="p-6 space-y-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Summary Report</h2>
          <p className="text-gray-600">Comprehensive performance and error analysis summary</p>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-sm font-medium text-gray-500">Total Requests</div>
            <div className="text-2xl font-bold text-blue-600">{totalRequests.toLocaleString()}</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-sm font-medium text-gray-500">Success Rate</div>
            <div className="text-2xl font-bold text-green-600">{((successfulRequests / totalRequests) * 100).toFixed(2)}%</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-sm font-medium text-gray-500">Error Rate</div>
            <div className="text-2xl font-bold text-red-600">{errorRate}%</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border">
            <div className="text-sm font-medium text-gray-500">Avg Response Time</div>
            <div className="text-2xl font-bold text-purple-600">{avgResponseTime}ms</div>
          </div>
        </div>

        {/* Response Time Statistics */}
        <div className="bg-white p-6 rounded-lg shadow border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time Statistics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-sm font-medium text-gray-500">Minimum</div>
              <div className="text-xl font-bold text-green-600">{minResponseTime}ms</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-gray-500">Average</div>
              <div className="text-xl font-bold text-blue-600">{avgResponseTime}ms</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-medium text-gray-500">Maximum</div>
              <div className="text-xl font-bold text-red-600">{maxResponseTime}ms</div>
            </div>
          </div>
        </div>

        {/* Error Distribution */}
        {Object.keys(errorDistribution).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Distribution by Response Code</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Response Code</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Count</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Percentage</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {Object.entries(errorDistribution)
                    .sort(([,a], [,b]) => b - a)
                    .map(([code, count]) => (
                      <tr key={code}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{code}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{count}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {((count / errorRequests) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Top Endpoints */}
        <div className="bg-white p-6 rounded-lg shadow border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Endpoints by Request Count</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Endpoint</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Request Count</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Response Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Error Rate</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {topEndpoints.map((endpoint) => (
                  <tr key={endpoint.label}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{endpoint.label}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.count}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.avgTime}ms</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{endpoint.errorRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Log Analysis Summary */}
        {logAnalysis && (
          <div className="bg-white p-6 rounded-lg shadow border">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Log Analysis Summary</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             <div className="text-center">
                 <div className="text-sm font-medium text-gray-500">Total Log Entries</div>
                 <div className="text-xl font-bold text-blue-600">{logAnalysis.entries.length}</div>
               </div>
              <div className="text-center">
                <div className="text-sm font-medium text-gray-500">Error Logs</div>
                <div className="text-xl font-bold text-red-600">{logAnalysis.errorCount}</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-medium text-gray-500">Warning Logs</div>
                <div className="text-xl font-bold text-yellow-600">{logAnalysis.warningCount}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Settings modules
  if (activeModule.startsWith('settings')) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Settings</h2>
          <p className="text-gray-600">Settings configuration will be available here.</p>
        </div>
      </div>
    );
  }

  // Default fallback
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Module Not Found</h2>
        <p className="text-gray-600">The selected module is not available.</p>
      </div>
    </div>
  );
};
