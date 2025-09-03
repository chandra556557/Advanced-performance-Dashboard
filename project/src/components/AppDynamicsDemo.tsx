import React, { useState } from 'react';
import { AppDynamicsDashboard } from './AppDynamicsDashboard';
import { AppDynamicsConfig } from '../services/appDynamicsService';
import { Settings, Eye, EyeOff, Save, Loader2 } from 'lucide-react';

export const AppDynamicsDemo: React.FC = () => {
  const [config, setConfig] = useState<AppDynamicsConfig | null>(null);
  const [showConfig, setShowConfig] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    controllerUrl: '',
    clientId: '',
    clientSecret: '',
    applicationId: '',
    accountName: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newConfig: AppDynamicsConfig = {
      controllerUrl: formData.controllerUrl,
      clientId: formData.clientId,
      clientSecret: formData.clientSecret,
      applicationId: formData.applicationId,
      accountName: formData.accountName || undefined
    };
    
    setConfig(newConfig);
    setShowConfig(false);
    setIsLoading(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetConfig = () => {
    setConfig(null);
    setFormData({
      controllerUrl: '',
      clientId: '',
      clientSecret: '',
      applicationId: '',
      accountName: ''
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {!config ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Settings className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                AppDynamics Integration
              </h1>
              <p className="text-lg text-gray-600">
                Connect to your AppDynamics Controller to monitor application performance in real-time
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Configuration Form */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Configuration
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Controller URL *
                    </label>
                    <input
                      type="url"
                      required
                      value={formData.controllerUrl}
                      onChange={(e) => handleInputChange('controllerUrl', e.target.value)}
                      placeholder="https://your-controller.company.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Your AppDynamics Controller base URL
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      OAuth Client ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.clientId}
                      onChange={(e) => handleInputChange('clientId', e.target.value)}
                      placeholder="your-oauth-client-id"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      OAuth Client Secret *
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={formData.clientSecret}
                        onChange={(e) => handleInputChange('clientSecret', e.target.value)}
                        placeholder="your-oauth-client-secret"
                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Application ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.applicationId}
                      onChange={(e) => handleInputChange('applicationId', e.target.value)}
                      placeholder="123"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Name (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.accountName}
                      onChange={(e) => handleInputChange('accountName', e.target.value)}
                      placeholder="your-account-name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Connecting...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Connect to AppDynamics
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Instructions */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Setup Instructions
                </h2>
                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-medium text-blue-900 mb-2">1. Create OAuth API Client</h3>
                    <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                      <li>Log into your AppDynamics Controller</li>
                      <li>Go to Administration → API Clients</li>
                      <li>Click "Create API Client"</li>
                      <li>Note down the Client ID and Client Secret</li>
                    </ol>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h3 className="font-medium text-green-900 mb-2">2. Find Application ID</h3>
                    <ol className="text-sm text-green-800 space-y-1 list-decimal list-inside">
                      <li>Navigate to your application in the Controller</li>
                      <li>Check the URL: /controller/#/location=APP&app=123</li>
                      <li>The number after "app=" is your Application ID</li>
                    </ol>
                  </div>

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h3 className="font-medium text-yellow-900 mb-2">3. Controller URL Format</h3>
                    <ul className="text-sm text-yellow-800 space-y-1">
                      <li>• SaaS: https://your-account.saas.appdynamics.com</li>
                      <li>• On-premise: https://your-controller.company.com</li>
                      <li>• Include protocol (https://) and no trailing slash</li>
                    </ul>
                  </div>

                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h3 className="font-medium text-purple-900 mb-2">4. Security Notes</h3>
                    <ul className="text-sm text-purple-800 space-y-1">
                      <li>• Store credentials securely</li>
                      <li>• Use environment variables in production</li>
                      <li>• Rotate API client secrets regularly</li>
                      <li>• Monitor API usage and permissions</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Sample Configuration */}
            <div className="mt-8 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-900 mb-2">Sample Configuration (for testing)</h3>
              <button
                onClick={() => {
                  setFormData({
                    controllerUrl: 'https://demo.appdynamics.com',
                    clientId: 'demo-client-id',
                    clientSecret: 'demo-client-secret',
                    applicationId: '123',
                    accountName: 'demo-account'
                  });
                }}
                className="text-blue-500 hover:text-blue-600 text-sm"
              >
                Load sample configuration →
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Dashboard Header with Config Info */}
          <div className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <h1 className="text-xl font-semibold text-gray-900">
                    AppDynamics Dashboard
                  </h1>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <span>•</span>
                    <span>Connected to: {config.controllerUrl}</span>
                    <span>•</span>
                    <span>App ID: {config.applicationId}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowConfig(!showConfig)}
                    className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Config</span>
                  </button>
                  <button
                    onClick={resetConfig}
                    className="text-red-500 hover:text-red-600 text-sm"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Panel */}
          {showConfig && (
            <div className="bg-gray-50 border-b border-gray-200 p-4">
              <div className="max-w-7xl mx-auto">
                <h3 className="font-medium text-gray-900 mb-3">Current Configuration</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Controller URL:</span>
                    <p className="font-mono text-gray-900">{config.controllerUrl}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Client ID:</span>
                    <p className="font-mono text-gray-900">{config.clientId}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Application ID:</span>
                    <p className="font-mono text-gray-900">{config.applicationId}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Account:</span>
                    <p className="font-mono text-gray-900">{config.accountName || 'Not specified'}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AppDynamics Dashboard */}
          <AppDynamicsDashboard config={config} />
        </div>
      )}
    </div>
  );
};

export default AppDynamicsDemo;
