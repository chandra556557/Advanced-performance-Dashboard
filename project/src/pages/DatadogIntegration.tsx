import React, { useState } from 'react';
import DatadogIntegrationPanel from '../components/DatadogIntegrationPanel';

const DatadogIntegrationPage: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isConnected, setIsConnected] = useState(false);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      theme === 'dark' ? 'bg-gray-900' : 'bg-gray-100'
    }`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-3xl font-bold ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Datadog Integration
            </h1>
            <p className={`text-lg ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Connect your JMeter Dashboard to Datadog for advanced monitoring
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Connection Status */}
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`} />
              <span className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' 
                  ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </div>

        {/* Integration Panel */}
        <DatadogIntegrationPanel 
          theme={theme}
          onConnectionChange={setIsConnected}
        />

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {/* Features Card */}
          <div className={`p-6 rounded-xl ${
            theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
          }`}>
            <h3 className="text-lg font-semibold mb-4">🚀 Features</h3>
            <ul className="space-y-2 text-sm">
              <li>• Real-time metrics streaming</li>
              <li>• Intelligent alerting</li>
              <li>• Custom dashboards</li>
              <li>• Anomaly detection</li>
              <li>• Performance insights</li>
              <li>• Historical analysis</li>
            </ul>
          </div>

          {/* Metrics Card */}
          <div className={`p-6 rounded-xl ${
            theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
          }`}>
            <h3 className="text-lg font-semibold mb-4">📊 Metrics</h3>
            <ul className="space-y-2 text-sm">
              <li>• Response time</li>
              <li>• Throughput</li>
              <li>• Error rate</li>
              <li>• Active users</li>
              <li>• CPU & Memory usage</li>
              <li>• Network latency</li>
            </ul>
          </div>

          {/* Benefits Card */}
          <div className={`p-6 rounded-xl ${
            theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
          }`}>
            <h3 className="text-lg font-semibold mb-4">💡 Benefits</h3>
            <ul className="space-y-2 text-sm">
              <li>• Proactive monitoring</li>
              <li>• Faster issue detection</li>
              <li>• Better visibility</li>
              <li>• Automated alerting</li>
              <li>• Performance optimization</li>
              <li>• Team collaboration</li>
            </ul>
          </div>
        </div>

        {/* Setup Instructions */}
        <div className={`mt-8 p-6 rounded-xl ${
          theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
        }`}>
          <h3 className="text-lg font-semibold mb-4">🔧 Quick Setup</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">1. Get Datadog Credentials</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Obtain your API key and Application key from Datadog:
              </p>
              <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                <li>• Go to Datadog → Organization Settings</li>
                <li>• Navigate to API Keys section</li>
                <li>• Create or copy existing keys</li>
                <li>• Ensure proper permissions are set</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">2. Configure Integration</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Enter your credentials in the form above:
              </p>
              <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                <li>• Enter API Key and App Key</li>
                <li>• Select your Datadog site</li>
                <li>• Configure service and environment</li>
                <li>• Click "Connect to Datadog"</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Documentation Link */}
        <div className="mt-8 text-center">
          <p className={`text-sm ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
          }`}>
            For detailed setup instructions, see the{' '}
            <a 
              href="/DATADOG_INTEGRATION_GUIDE.md" 
              target="_blank"
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Datadog Integration Guide
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DatadogIntegrationPage;