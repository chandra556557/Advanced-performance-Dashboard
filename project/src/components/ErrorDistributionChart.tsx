import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { JMeterResult, AggregateStats } from '../types';

interface ErrorDistributionChartProps {
  results: JMeterResult[];
  stats: AggregateStats[];
}

export const ErrorDistributionChart: React.FC<ErrorDistributionChartProps> = ({ results, stats }) => {
  // Helper function to determine if a response is actually an error
  const isActualError = (result: JMeterResult): boolean => {
    // Parse response code as number
    const code = parseInt(result.responseCode);
    
    // HTTP 4xx and 5xx are definitely errors
    if (!isNaN(code) && code >= 400) {
      return true;
    }
    
    // Connection failures (no response code or 0)
    if (result.responseCode === '' || result.responseCode === '0') {
      return true;
    }
    
    // If success flag is false AND it's not a 2xx/3xx response, it's an error
    if (result.success === false) {
      // But double-check: if it's HTTP 200-399, it shouldn't be an error
      if (!isNaN(code) && code >= 200 && code < 400) {
        return false; // This is likely a data parsing issue, treat as success
      }
      return true;
    }
    
    return false;
  };

  // Calculate error distribution by response code
  const errorDistribution = results
    .filter(result => isActualError(result))
    .reduce((acc, result) => {
      // Handle empty or invalid response codes
      let responseCode = result.responseCode;
      if (!responseCode || responseCode === '' || responseCode === '0') {
        responseCode = 'Connection Failed';
      }
      acc[responseCode] = (acc[responseCode] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  // Calculate error distribution by endpoint
  const errorsByEndpoint = results
    .filter(result => isActualError(result))
    .reduce((acc, result) => {
      acc[result.label] = (acc[result.label] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  // Prepare data for pie chart (response codes)
  const pieData = Object.entries(errorDistribution).map(([code, count]) => ({
    name: `HTTP ${code}`,
    value: count,
    percentage: ((count / results.filter(r => isActualError(r)).length) * 100).toFixed(1)
  }));

  // Prepare data for bar chart (endpoints)
  const barData = Object.entries(errorsByEndpoint)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([endpoint, count]) => {
      const stat = stats.find(s => s.label === endpoint);
      return {
        name: endpoint.length > 30 ? endpoint.substring(0, 27) + '...' : endpoint,
        errors: count,
        errorRate: stat?.errorRate || 0,
        totalRequests: stat?.samples || 0
      };
    });

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'];

  const totalErrors = results.filter(r => isActualError(r)).length;
  const totalRequests = results.length;
  const totalSuccessful = totalRequests - totalErrors;
  const overallErrorRate = ((totalErrors / totalRequests) * 100).toFixed(2);
  const successRate = ((totalSuccessful / totalRequests) * 100).toFixed(2);

  if (totalErrors === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Distribution</h3>
        <div className="flex items-center justify-center h-64 text-gray-500">
          <div className="text-center">
            <div className="text-6xl mb-4">🎉</div>
            <p className="text-lg font-medium">No Errors Detected!</p>
            <p className="text-sm">All {totalRequests.toLocaleString()} requests completed successfully.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 error-distribution-chart">
      {/* Summary */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Error Distribution Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{totalSuccessful.toLocaleString()}</div>
            <div className="text-sm text-green-700">Successful Requests</div>
            <div className="text-xs text-green-600 mt-1">{successRate}% success rate</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{totalErrors.toLocaleString()}</div>
            <div className="text-sm text-red-700">Total Errors</div>
            <div className="text-xs text-red-600 mt-1">{overallErrorRate}% error rate</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{Object.keys(errorDistribution).length}</div>
            <div className="text-sm text-blue-700">Error Types</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-gray-600">{totalRequests.toLocaleString()}</div>
            <div className="text-sm text-gray-700">Total Requests</div>
          </div>
        </div>
        
        {/* Debug Information */}
        <div className="mt-4 p-3 bg-gray-50 rounded text-xs">
          <details>
            <summary className="cursor-pointer text-gray-600 hover:text-gray-800">
              Debug: Response Code Analysis (Click to expand)
            </summary>
            <div className="mt-2 space-y-1">
              <div><strong>Total Requests:</strong> {totalRequests}</div>
              <div><strong>Successful (HTTP 2xx/3xx):</strong> {totalSuccessful}</div>
              <div><strong>Errors (HTTP 4xx/5xx/0/empty):</strong> {totalErrors}</div>
              <div className="mt-2">
                <strong>Sample Response Codes:</strong>
                <div className="grid grid-cols-6 gap-2 mt-1">
                  {Array.from(new Set(results.slice(0, 30).map(r => r.responseCode)))
                    .sort()
                    .map(code => {
                      const testResult = { responseCode: code, success: true } as JMeterResult;
                      const isError = isActualError(testResult);
                      return (
                        <span key={code} className={`px-2 py-1 rounded text-xs ${
                          isError ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {code || 'empty'}
                        </span>
                      );
                    })}
                </div>
              </div>
            </div>
          </details>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Error Distribution by Response Code */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Errors by Response Code</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} (${percentage}%)`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => [value, 'Errors']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Bar Chart - Error Distribution by Endpoint */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h4 className="text-md font-semibold text-gray-900 mb-4">Top 10 Endpoints with Errors</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} margin={{ top: 5, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                angle={-45}
                textAnchor="end"
                height={80}
                fontSize={10}
              />
              <YAxis />
              <Tooltip 
                formatter={(value: number, name: string) => [
                  name === 'errors' ? `${value} errors` : `${value.toFixed(2)}%`,
                  name === 'errors' ? 'Error Count' : 'Error Rate'
                ]}
                labelFormatter={(label) => `Endpoint: ${label}`}
              />
              <Legend />
              <Bar dataKey="errors" fill="#ef4444" name="Error Count" />
              <Bar dataKey="errorRate" fill="#f97316" name="Error Rate %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Error Details Table */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h4 className="text-md font-semibold text-gray-900 mb-4">Error Details by Response Code</h4>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Response Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Percentage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Object.entries(errorDistribution)
                .sort(([, a], [, b]) => b - a)
                .map(([code, count]) => {
                  const percentage = ((count / totalErrors) * 100).toFixed(1);
                  const getDescription = (code: string) => {
                    switch (code) {
                      case '400': return 'Bad Request';
                      case '401': return 'Unauthorized';
                      case '403': return 'Forbidden';
                      case '404': return 'Not Found';
                      case '500': return 'Internal Server Error';
                      case '502': return 'Bad Gateway';
                      case '503': return 'Service Unavailable';
                      case '504': return 'Gateway Timeout';
                      default: return 'Unknown Error';
                    }
                  };

                  return (
                    <tr key={code}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        HTTP {code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {count.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {percentage}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getDescription(code)}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};