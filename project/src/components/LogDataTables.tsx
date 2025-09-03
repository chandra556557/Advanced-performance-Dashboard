import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, AlertCircle, Globe, Monitor } from 'lucide-react';
import { LogAnalysis } from '../types/logAnalysis';

interface LogDataTablesProps {
  analysis: LogAnalysis;
}

export const LogDataTables: React.FC<LogDataTablesProps> = ({ analysis }) => {
  const [activeTab, setActiveTab] = useState<'endpoints' | 'errors' | 'geographic' | 'browsers' | 'raw'>('endpoints');
  const [sortField, setSortField] = useState<string>('requests');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
  };

  const formatNumber = (num: number, decimals = 0) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(decimals)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(decimals)}K`;
    }
    return num.toLocaleString();
  };

  const getStatusBadge = (code: number) => {
    if (code >= 200 && code < 300) {
      return <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">Success</span>;
    } else if (code >= 300 && code < 400) {
      return <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">Redirect</span>;
    } else if (code >= 400 && code < 500) {
      return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">Client Error</span>;
    } else if (code >= 500) {
      return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">Server Error</span>;
    }
    return <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">Other</span>;
  };

  const tabs = [
    { id: 'endpoints', label: 'Top Endpoints', icon: ExternalLink },
    { id: 'errors', label: 'Error Analysis', icon: AlertCircle },
    { id: 'geographic', label: 'Geographic', icon: Globe },
    { id: 'browsers', label: 'User Agents', icon: Monitor },
    { id: 'raw', label: 'Raw Data Sample', icon: ExternalLink }
  ];

  const renderEndpointsTable = () => {
    const sortedEndpoints = [...analysis.topEndpoints].sort((a, b) => {
      const aValue = a[sortField as keyof typeof a] as number;
      const bValue = b[sortField as keyof typeof b] as number;
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    });

    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">
                <button
                  onClick={() => handleSort('endpoint')}
                  className="flex items-center space-x-1 hover:text-gray-900"
                >
                  <span>Endpoint</span>
                  {getSortIcon('endpoint')}
                </button>
              </th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">
                <button
                  onClick={() => handleSort('requests')}
                  className="flex items-center space-x-1 hover:text-gray-900"
                >
                  <span>Requests</span>
                  {getSortIcon('requests')}
                </button>
              </th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">
                <button
                  onClick={() => handleSort('averageResponseTime')}
                  className="flex items-center space-x-1 hover:text-gray-900"
                >
                  <span>Avg Response Time</span>
                  {getSortIcon('averageResponseTime')}
                </button>
              </th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">
                <button
                  onClick={() => handleSort('errorRate')}
                  className="flex items-center space-x-1 hover:text-gray-900"
                >
                  <span>Error Rate</span>
                  {getSortIcon('errorRate')}
                </button>
              </th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">
                <button
                  onClick={() => handleSort('uniqueIPs')}
                  className="flex items-center space-x-1 hover:text-gray-900"
                >
                  <span>Unique IPs</span>
                  {getSortIcon('uniqueIPs')}
                </button>
              </th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">
                <button
                  onClick={() => handleSort('totalBytes')}
                  className="flex items-center space-x-1 hover:text-gray-900"
                >
                  <span>Total Bytes</span>
                  {getSortIcon('totalBytes')}
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {sortedEndpoints.map((endpoint, index) => (
              <tr key={index} className="hover:bg-gray-50 border-b">
                <td className="p-4">
                  <div className="font-mono text-sm text-gray-900 break-all">
                    {endpoint.endpoint}
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-900">
                  {formatNumber(endpoint.requests)}
                </td>
                <td className="p-4 text-sm text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    endpoint.averageResponseTime > 1000 
                      ? 'bg-red-100 text-red-800' 
                      : endpoint.averageResponseTime > 500 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {endpoint.averageResponseTime.toFixed(0)}ms
                  </span>
                </td>
                <td className="p-4 text-sm text-gray-900">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    endpoint.errorRate > 5 
                      ? 'bg-red-100 text-red-800' 
                      : endpoint.errorRate > 1 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {endpoint.errorRate.toFixed(2)}%
                  </span>
                </td>
                <td className="p-4 text-sm text-gray-900">
                  {formatNumber(endpoint.uniqueIPs)}
                </td>
                <td className="p-4 text-sm text-gray-900">
                  {formatNumber(endpoint.totalBytes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderErrorsTable = () => {
    return (
      <div className="space-y-6">
        {/* Error Types */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Error Types</h4>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Error Code</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Message</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Count</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Percentage</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {analysis.errorsByType.map((error, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b">
                    <td className="p-4 text-sm font-mono text-gray-900">{error.errorCode}</td>
                    <td className="p-4 text-sm text-gray-900">{error.errorMessage}</td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(error.count)}</td>
                    <td className="p-4 text-sm text-gray-900">{error.percentage.toFixed(2)}%</td>
                    <td className="p-4">{getStatusBadge(error.errorCode)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Error-Prone Endpoints */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Error-Prone Endpoints</h4>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Endpoint</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Total Requests</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Error Count</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Error Rate</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Common Errors</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {analysis.errorsByEndpoint.slice(0, 10).map((endpoint, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b">
                    <td className="p-4 font-mono text-sm text-gray-900 break-all">{endpoint.endpoint}</td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(endpoint.totalRequests)}</td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(endpoint.errorCount)}</td>
                    <td className="p-4 text-sm text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        endpoint.errorRate > 10 
                          ? 'bg-red-100 text-red-800' 
                          : endpoint.errorRate > 5 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {endpoint.errorRate.toFixed(2)}%
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-900">
                      {endpoint.commonErrors.join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderGeographicTable = () => {
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Location</th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Requests</th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Percentage</th>
              <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Unique IPs</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            {analysis.requestsByCountry.map((location, index) => (
              <tr key={index} className="hover:bg-gray-50 border-b">
                <td className="p-4 text-sm text-gray-900 font-medium">{location.location}</td>
                <td className="p-4 text-sm text-gray-900">{formatNumber(location.requests)}</td>
                <td className="p-4 text-sm text-gray-900">
                  <div className="flex items-center">
                    <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${location.percentage}%` }}
                      ></div>
                    </div>
                    {location.percentage.toFixed(1)}%
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-900">{formatNumber(location.uniqueIPs)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderBrowsersTable = () => {
    return (
      <div className="space-y-6">
        {/* Browsers */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Browsers</h4>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Browser</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Requests</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Percentage</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Unique IPs</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {analysis.topBrowsers.map((browser, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b">
                    <td className="p-4 text-sm text-gray-900 font-medium">{browser.name}</td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(browser.requests)}</td>
                    <td className="p-4 text-sm text-gray-900">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${browser.percentage}%` }}
                          ></div>
                        </div>
                        {browser.percentage.toFixed(1)}%
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(browser.uniqueIPs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Operating Systems */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Top Operating Systems</h4>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">OS</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Requests</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Percentage</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Unique IPs</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {analysis.topOperatingSystems.map((os, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b">
                    <td className="p-4 text-sm text-gray-900 font-medium">{os.name}</td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(os.requests)}</td>
                    <td className="p-4 text-sm text-gray-900">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: `${os.percentage}%` }}
                          ></div>
                        </div>
                        {os.percentage.toFixed(1)}%
                      </div>
                    </td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(os.uniqueIPs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bot Traffic */}
        <div>
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Bot Traffic</h4>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Bot Name</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Requests</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Percentage</th>
                  <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">IP Addresses</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {analysis.botTraffic.map((bot, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b">
                    <td className="p-4 text-sm text-gray-900 font-medium">{bot.botName}</td>
                    <td className="p-4 text-sm text-gray-900">{formatNumber(bot.requests)}</td>
                    <td className="p-4 text-sm text-gray-900">{bot.percentage.toFixed(1)}%</td>
                    <td className="p-4 text-sm text-gray-900 font-mono">
                      {bot.ips.slice(0, 3).join(', ')}
                      {bot.ips.length > 3 && ` +${bot.ips.length - 3} more`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderRawDataTable = () => {
    return (
      <div>
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            Showing first {analysis.sampleEntries.length} log entries. 
            Full data processing includes {analysis.totalRequests.toLocaleString()} total requests.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Timestamp</th>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">IP</th>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Method</th>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">URL</th>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Status</th>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">Size</th>
                <th className="p-4 text-left text-sm font-medium text-gray-700 border-b">User Agent</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {analysis.sampleEntries.map((entry, index) => (
                <tr key={index} className="hover:bg-gray-50 border-b">
                  <td className="p-4 text-xs text-gray-900 font-mono">
                    {new Date(entry.timestamp).toLocaleString()}
                  </td>
                  <td className="p-4 text-xs text-gray-900 font-mono">{entry.ip}</td>
                  <td className="p-4 text-xs text-gray-900">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      entry.method === 'GET' ? 'bg-green-100 text-green-800' :
                      entry.method === 'POST' ? 'bg-blue-100 text-blue-800' :
                      entry.method === 'PUT' ? 'bg-yellow-100 text-yellow-800' :
                      entry.method === 'DELETE' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {entry.method}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-gray-900 font-mono break-all max-w-xs">{entry.url}</td>
                  <td className="p-4 text-xs">{getStatusBadge(entry.responseCode)}</td>
                  <td className="p-4 text-xs text-gray-900">{formatNumber(entry.responseSize)}</td>
                  <td className="p-4 text-xs text-gray-900 max-w-xs truncate">
                    {entry.userAgent || 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'endpoints':
        return renderEndpointsTable();
      case 'errors':
        return renderErrorsTable();
      case 'geographic':
        return renderGeographicTable();
      case 'browsers':
        return renderBrowsersTable();
      case 'raw':
        return renderRawDataTable();
      default:
        return renderEndpointsTable();
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6">
        {renderTabContent()}
      </div>
    </div>
  );
};