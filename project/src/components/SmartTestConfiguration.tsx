import React, { useState, useEffect } from 'react';
import {
  Settings,
  Zap,
  Target,
  Users,
  Clock,
  TrendingUp,
  BarChart3,
  Activity,
  Brain,
  Lightbulb,
  CheckCircle,
  AlertTriangle,
  Play,
  Save,
  Download,
  Upload,
  RotateCcw,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  Cpu,
  Server,
  Database,
  Network
} from 'lucide-react';
import { intelligentRecommendationEngine } from '../utils/intelligentRecommendationEngine';

interface SmartTestConfigurationProps {
  theme?: 'light' | 'dark';
  onConfigurationChange?: (config: TestConfiguration) => void;
  onRunTest?: (config: TestConfiguration) => void;
}

interface TestConfiguration {
  testName: string;
  testType: 'load' | 'stress' | 'spike' | 'volume' | 'endurance';
  targetUrl: string;
  
  // Load Configuration
  users: {
    initial: number;
    target: number;
    rampUpTime: number;
    sustainTime: number;
    rampDownTime: number;
  };
  
  // Performance Targets
  targets: {
    responseTime: number;
    throughput: number;
    errorRate: number;
    availability: number;
  };
  
  // Advanced Settings
  advanced: {
    thinkTime: number;
    connectionTimeout: number;
    responseTimeout: number;
    followRedirects: boolean;
    keepAlive: boolean;
    userAgent: string;
  };
  
  // Monitoring
  monitoring: {
    enableRealTime: boolean;
    alertThresholds: {
      responseTime: number;
      errorRate: number;
      throughput: number;
    };
    reportingInterval: number;
  };
  
  // AI Optimization
  aiOptimization: {
    enabled: boolean;
    autoScale: boolean;
    predictiveAdjustments: boolean;
    intelligentRampUp: boolean;
  };
}

interface TestTemplate {
  id: string;
  name: string;
  description: string;
  type: TestConfiguration['testType'];
  icon: React.ReactNode;
  config: Partial<TestConfiguration>;
  tags: string[];
}

interface SmartRecommendation {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  category: 'performance' | 'reliability' | 'scalability' | 'optimization';
  action: () => void;
}

export const SmartTestConfiguration: React.FC<SmartTestConfigurationProps> = ({
  theme = 'light',
  onConfigurationChange,
  onRunTest
}) => {
  const [config, setConfig] = useState<TestConfiguration>({
    testName: 'Performance Test',
    testType: 'load',
    targetUrl: 'https://example.com',
    users: {
      initial: 1,
      target: 100,
      rampUpTime: 300,
      sustainTime: 600,
      rampDownTime: 300
    },
    targets: {
      responseTime: 1000,
      throughput: 50,
      errorRate: 2,
      availability: 99.9
    },
    advanced: {
      thinkTime: 1000,
      connectionTimeout: 30000,
      responseTimeout: 60000,
      followRedirects: true,
      keepAlive: true,
      userAgent: 'JMeter Performance Test'
    },
    monitoring: {
      enableRealTime: true,
      alertThresholds: {
        responseTime: 2000,
        errorRate: 5,
        throughput: 10
      },
      reportingInterval: 10
    },
    aiOptimization: {
      enabled: true,
      autoScale: false,
      predictiveAdjustments: true,
      intelligentRampUp: true
    }
  });

  const [activeTab, setActiveTab] = useState<'basic' | 'advanced' | 'monitoring' | 'ai'>('basic');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [recommendations, setRecommendations] = useState<SmartRecommendation[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [savedConfigs, setSavedConfigs] = useState<TestConfiguration[]>([]);

  const testTemplates: TestTemplate[] = [
    {
      id: 'load-test',
      name: 'Load Test',
      description: 'Test normal expected load',
      type: 'load',
      icon: <Users className="w-5 h-5" />,
      config: {
        testType: 'load',
        users: { initial: 1, target: 100, rampUpTime: 300, sustainTime: 600, rampDownTime: 300 },
        targets: { responseTime: 1000, throughput: 50, errorRate: 2, availability: 99.9 }
      },
      tags: ['baseline', 'capacity', 'normal']
    },
    {
      id: 'stress-test',
      name: 'Stress Test',
      description: 'Test beyond normal capacity',
      type: 'stress',
      icon: <Zap className="w-5 h-5" />,
      config: {
        testType: 'stress',
        users: { initial: 1, target: 500, rampUpTime: 600, sustainTime: 1200, rampDownTime: 300 },
        targets: { responseTime: 2000, throughput: 200, errorRate: 5, availability: 99.5 }
      },
      tags: ['breaking-point', 'limits', 'failure']
    },
    {
      id: 'spike-test',
      name: 'Spike Test',
      description: 'Test sudden load increases',
      type: 'spike',
      icon: <TrendingUp className="w-5 h-5" />,
      config: {
        testType: 'spike',
        users: { initial: 10, target: 1000, rampUpTime: 60, sustainTime: 300, rampDownTime: 60 },
        targets: { responseTime: 1500, throughput: 100, errorRate: 3, availability: 99.0 }
      },
      tags: ['sudden', 'peak', 'burst']
    },
    {
      id: 'volume-test',
      name: 'Volume Test',
      description: 'Test with large amounts of data',
      type: 'volume',
      icon: <Database className="w-5 h-5" />,
      config: {
        testType: 'volume',
        users: { initial: 1, target: 50, rampUpTime: 300, sustainTime: 1800, rampDownTime: 300 },
        targets: { responseTime: 2000, throughput: 25, errorRate: 1, availability: 99.9 }
      },
      tags: ['data', 'storage', 'database']
    },
    {
      id: 'endurance-test',
      name: 'Endurance Test',
      description: 'Test system stability over time',
      type: 'endurance',
      icon: <Clock className="w-5 h-5" />,
      config: {
        testType: 'endurance',
        users: { initial: 1, target: 100, rampUpTime: 600, sustainTime: 7200, rampDownTime: 300 },
        targets: { responseTime: 1000, throughput: 50, errorRate: 1, availability: 99.95 }
      },
      tags: ['stability', 'memory-leaks', 'long-running']
    }
  ];

  // Generate smart recommendations based on current configuration
  useEffect(() => {
    generateSmartRecommendations();
  }, [config]);

  // Validate configuration when it changes
  useEffect(() => {
    validateConfiguration();
    if (onConfigurationChange) {
      onConfigurationChange(config);
    }
  }, [config, onConfigurationChange]);

  const generateSmartRecommendations = async () => {
    const recs: SmartRecommendation[] = [];

    // Performance recommendations
    if (config.targets.responseTime > 2000) {
      recs.push({
        id: 'response-time-target',
        title: 'High Response Time Target',
        description: 'Consider lowering response time target for better user experience',
        impact: 'high',
        confidence: 0.9,
        category: 'performance',
        action: () => updateConfig({ targets: { ...config.targets, responseTime: 1000 } })
      });
    }

    // Load pattern recommendations
    if (config.users.target > 1000 && config.users.rampUpTime < 600) {
      recs.push({
        id: 'ramp-up-time',
        title: 'Insufficient Ramp-up Time',
        description: 'Increase ramp-up time for high user loads to avoid overwhelming the system',
        impact: 'medium',
        confidence: 0.85,
        category: 'reliability',
        action: () => updateConfig({ 
          users: { ...config.users, rampUpTime: Math.max(600, config.users.target / 2) }
        })
      });
    }

    // AI optimization recommendations
    if (!config.aiOptimization.enabled) {
      recs.push({
        id: 'enable-ai',
        title: 'Enable AI Optimization',
        description: 'AI optimization can improve test accuracy and efficiency',
        impact: 'medium',
        confidence: 0.8,
        category: 'optimization',
        action: () => updateConfig({ 
          aiOptimization: { ...config.aiOptimization, enabled: true }
        })
      });
    }

    // Monitoring recommendations
    if (!config.monitoring.enableRealTime) {
      recs.push({
        id: 'enable-monitoring',
        title: 'Enable Real-time Monitoring',
        description: 'Real-time monitoring helps identify issues during test execution',
        impact: 'high',
        confidence: 0.95,
        category: 'reliability',
        action: () => updateConfig({ 
          monitoring: { ...config.monitoring, enableRealTime: true }
        })
      });
    }

    // Scalability recommendations
    if (config.testType === 'load' && config.users.target < 50) {
      recs.push({
        id: 'increase-load',
        title: 'Low Load Test Users',
        description: 'Consider increasing user count for more realistic load testing',
        impact: 'medium',
        confidence: 0.7,
        category: 'scalability',
        action: () => updateConfig({ 
          users: { ...config.users, target: 100 }
        })
      });
    }

    setRecommendations(recs);
  };

  const validateConfiguration = () => {
    setIsValidating(true);
    const errors: string[] = [];

    // Basic validation
    if (!config.testName.trim()) {
      errors.push('Test name is required');
    }

    if (!config.targetUrl.trim()) {
      errors.push('Target URL is required');
    } else if (!isValidUrl(config.targetUrl)) {
      errors.push('Target URL is not valid');
    }

    // User configuration validation
    if (config.users.target <= 0) {
      errors.push('Target users must be greater than 0');
    }

    if (config.users.initial > config.users.target) {
      errors.push('Initial users cannot exceed target users');
    }

    if (config.users.rampUpTime < 0 || config.users.sustainTime < 0 || config.users.rampDownTime < 0) {
      errors.push('Time values cannot be negative');
    }

    // Performance targets validation
    if (config.targets.responseTime <= 0) {
      errors.push('Response time target must be greater than 0');
    }

    if (config.targets.throughput <= 0) {
      errors.push('Throughput target must be greater than 0');
    }

    if (config.targets.errorRate < 0 || config.targets.errorRate > 100) {
      errors.push('Error rate must be between 0 and 100');
    }

    if (config.targets.availability < 0 || config.targets.availability > 100) {
      errors.push('Availability must be between 0 and 100');
    }

    setValidationErrors(errors);
    setIsValidating(false);
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const updateConfig = (updates: Partial<TestConfiguration>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  const applyTemplate = (template: TestTemplate) => {
    setConfig(prev => ({
      ...prev,
      ...template.config,
      testName: `${template.name} - ${new Date().toLocaleDateString()}`
    }));
  };

  const saveConfiguration = () => {
    const savedConfig = { ...config, id: Date.now().toString() };
    setSavedConfigs(prev => [savedConfig, ...prev.slice(0, 9)]); // Keep last 10 configs
    
    // Save to localStorage
    localStorage.setItem('jmeter-test-configs', JSON.stringify([savedConfig, ...savedConfigs]));
  };

  const loadConfiguration = (savedConfig: TestConfiguration) => {
    setConfig(savedConfig);
  };

  const exportConfiguration = () => {
    const dataStr = JSON.stringify(config, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${config.testName.replace(/\s+/g, '_')}_config.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importConfiguration = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedConfig = JSON.parse(e.target?.result as string);
          setConfig(importedConfig);
        } catch (error) {
          console.error('Error importing configuration:', error);
        }
      };
      reader.readAsText(file);
    }
  };

  const resetConfiguration = () => {
    setConfig({
      testName: 'Performance Test',
      testType: 'load',
      targetUrl: 'https://example.com',
      users: {
        initial: 1,
        target: 100,
        rampUpTime: 300,
        sustainTime: 600,
        rampDownTime: 300
      },
      targets: {
        responseTime: 1000,
        throughput: 50,
        errorRate: 2,
        availability: 99.9
      },
      advanced: {
        thinkTime: 1000,
        connectionTimeout: 30000,
        responseTimeout: 60000,
        followRedirects: true,
        keepAlive: true,
        userAgent: 'JMeter Performance Test'
      },
      monitoring: {
        enableRealTime: true,
        alertThresholds: {
          responseTime: 2000,
          errorRate: 5,
          throughput: 10
        },
        reportingInterval: 10
      },
      aiOptimization: {
        enabled: true,
        autoScale: false,
        predictiveAdjustments: true,
        intelligentRampUp: true
      }
    });
  };

  const runTest = () => {
    if (validationErrors.length === 0 && onRunTest) {
      onRunTest(config);
    }
  };

  const renderBasicConfiguration = () => (
    <div className="space-y-6">
      {/* Test Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">Test Name</label>
          <input
            type="text"
            value={config.testName}
            onChange={(e) => updateConfig({ testName: e.target.value })}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
            }`}
            placeholder="Enter test name"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2">Test Type</label>
          <select
            value={config.testType}
            onChange={(e) => updateConfig({ testType: e.target.value as TestConfiguration['testType'] })}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
            }`}
          >
            <option value="load">Load Test</option>
            <option value="stress">Stress Test</option>
            <option value="spike">Spike Test</option>
            <option value="volume">Volume Test</option>
            <option value="endurance">Endurance Test</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Target URL</label>
        <input
          type="url"
          value={config.targetUrl}
          onChange={(e) => updateConfig({ targetUrl: e.target.value })}
          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
          }`}
          placeholder="https://example.com"
        />
      </div>

      {/* User Load Configuration */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Users className="w-5 h-5 mr-2" />
          User Load Configuration
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Initial Users</label>
            <input
              type="number"
              min="1"
              value={config.users.initial}
              onChange={(e) => updateConfig({ 
                users: { ...config.users, initial: parseInt(e.target.value) || 1 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Target Users</label>
            <input
              type="number"
              min="1"
              value={config.users.target}
              onChange={(e) => updateConfig({ 
                users: { ...config.users, target: parseInt(e.target.value) || 1 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Ramp-up (s)</label>
            <input
              type="number"
              min="0"
              value={config.users.rampUpTime}
              onChange={(e) => updateConfig({ 
                users: { ...config.users, rampUpTime: parseInt(e.target.value) || 0 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Sustain (s)</label>
            <input
              type="number"
              min="0"
              value={config.users.sustainTime}
              onChange={(e) => updateConfig({ 
                users: { ...config.users, sustainTime: parseInt(e.target.value) || 0 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Ramp-down (s)</label>
            <input
              type="number"
              min="0"
              value={config.users.rampDownTime}
              onChange={(e) => updateConfig({ 
                users: { ...config.users, rampDownTime: parseInt(e.target.value) || 0 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Performance Targets */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Target className="w-5 h-5 mr-2" />
          Performance Targets
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Response Time (ms)</label>
            <input
              type="number"
              min="1"
              value={config.targets.responseTime}
              onChange={(e) => updateConfig({ 
                targets: { ...config.targets, responseTime: parseInt(e.target.value) || 1 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Throughput (req/s)</label>
            <input
              type="number"
              min="1"
              value={config.targets.throughput}
              onChange={(e) => updateConfig({ 
                targets: { ...config.targets, throughput: parseInt(e.target.value) || 1 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Error Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={config.targets.errorRate}
              onChange={(e) => updateConfig({ 
                targets: { ...config.targets, errorRate: parseFloat(e.target.value) || 0 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Availability (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={config.targets.availability}
              onChange={(e) => updateConfig({ 
                targets: { ...config.targets, availability: parseFloat(e.target.value) || 0 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderAdvancedConfiguration = () => (
    <div className="space-y-6">
      {/* Connection Settings */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Network className="w-5 h-5 mr-2" />
          Connection Settings
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Think Time (ms)</label>
            <input
              type="number"
              min="0"
              value={config.advanced.thinkTime}
              onChange={(e) => updateConfig({ 
                advanced: { ...config.advanced, thinkTime: parseInt(e.target.value) || 0 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Connection Timeout (ms)</label>
            <input
              type="number"
              min="1000"
              value={config.advanced.connectionTimeout}
              onChange={(e) => updateConfig({ 
                advanced: { ...config.advanced, connectionTimeout: parseInt(e.target.value) || 30000 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Response Timeout (ms)</label>
            <input
              type="number"
              min="1000"
              value={config.advanced.responseTimeout}
              onChange={(e) => updateConfig({ 
                advanced: { ...config.advanced, responseTimeout: parseInt(e.target.value) || 60000 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
        </div>
      </div>

      {/* HTTP Settings */}
      <div>
        <h3 className="text-lg font-semibold mb-4">HTTP Settings</h3>
        
        <div className="space-y-4">
          <div className="flex items-center space-x-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.advanced.followRedirects}
                onChange={(e) => updateConfig({ 
                  advanced: { ...config.advanced, followRedirects: e.target.checked }
                })}
                className="mr-2"
              />
              Follow Redirects
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={config.advanced.keepAlive}
                onChange={(e) => updateConfig({ 
                  advanced: { ...config.advanced, keepAlive: e.target.checked }
                })}
                className="mr-2"
              />
              Keep Alive
            </label>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">User Agent</label>
            <input
              type="text"
              value={config.advanced.userAgent}
              onChange={(e) => updateConfig({ 
                advanced: { ...config.advanced, userAgent: e.target.value }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
              placeholder="User agent string"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderMonitoringConfiguration = () => (
    <div className="space-y-6">
      {/* Real-time Monitoring */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Activity className="w-5 h-5 mr-2" />
          Real-time Monitoring
        </h3>
        
        <div className="space-y-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={config.monitoring.enableRealTime}
              onChange={(e) => updateConfig({ 
                monitoring: { ...config.monitoring, enableRealTime: e.target.checked }
              })}
              className="mr-2"
            />
            Enable Real-time Monitoring
          </label>
          
          <div>
            <label className="block text-sm font-medium mb-2">Reporting Interval (seconds)</label>
            <input
              type="number"
              min="1"
              max="300"
              value={config.monitoring.reportingInterval}
              onChange={(e) => updateConfig({ 
                monitoring: { ...config.monitoring, reportingInterval: parseInt(e.target.value) || 10 }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
        </div>
      </div>

      {/* Alert Thresholds */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2" />
          Alert Thresholds
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Response Time Alert (ms)</label>
            <input
              type="number"
              min="100"
              value={config.monitoring.alertThresholds.responseTime}
              onChange={(e) => updateConfig({ 
                monitoring: { 
                  ...config.monitoring, 
                  alertThresholds: { 
                    ...config.monitoring.alertThresholds, 
                    responseTime: parseInt(e.target.value) || 2000 
                  }
                }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Error Rate Alert (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={config.monitoring.alertThresholds.errorRate}
              onChange={(e) => updateConfig({ 
                monitoring: { 
                  ...config.monitoring, 
                  alertThresholds: { 
                    ...config.monitoring.alertThresholds, 
                    errorRate: parseFloat(e.target.value) || 5 
                  }
                }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Throughput Alert (req/s)</label>
            <input
              type="number"
              min="1"
              value={config.monitoring.alertThresholds.throughput}
              onChange={(e) => updateConfig({ 
                monitoring: { 
                  ...config.monitoring, 
                  alertThresholds: { 
                    ...config.monitoring.alertThresholds, 
                    throughput: parseInt(e.target.value) || 10 
                  }
                }
              })}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderAIConfiguration = () => (
    <div className="space-y-6">
      {/* AI Optimization */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Brain className="w-5 h-5 mr-2" />
          AI Optimization
        </h3>
        
        <div className="space-y-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={config.aiOptimization.enabled}
              onChange={(e) => updateConfig({ 
                aiOptimization: { ...config.aiOptimization, enabled: e.target.checked }
              })}
              className="mr-2"
            />
            Enable AI Optimization
          </label>
          
          {config.aiOptimization.enabled && (
            <div className="ml-6 space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.aiOptimization.autoScale}
                  onChange={(e) => updateConfig({ 
                    aiOptimization: { ...config.aiOptimization, autoScale: e.target.checked }
                  })}
                  className="mr-2"
                />
                Auto-scale based on performance
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.aiOptimization.predictiveAdjustments}
                  onChange={(e) => updateConfig({ 
                    aiOptimization: { ...config.aiOptimization, predictiveAdjustments: e.target.checked }
                  })}
                  className="mr-2"
                />
                Predictive adjustments during test
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={config.aiOptimization.intelligentRampUp}
                  onChange={(e) => updateConfig({ 
                    aiOptimization: { ...config.aiOptimization, intelligentRampUp: e.target.checked }
                  })}
                  className="mr-2"
                />
                Intelligent ramp-up patterns
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderTemplates = () => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-4">Test Templates</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {testTemplates.map((template) => (
          <button
            key={template.id}
            onClick={() => applyTemplate(template)}
            className={`p-4 rounded-lg border-2 border-dashed transition-all duration-200 hover:border-solid hover:shadow-md ${
              theme === 'dark' 
                ? 'border-gray-600 hover:border-blue-500 bg-gray-800' 
                : 'border-gray-300 hover:border-blue-500 bg-white'
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 mb-2">
                {template.icon}
              </div>
              <h4 className="font-medium mb-1">{template.name}</h4>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{template.description}</p>
              <div className="flex flex-wrap gap-1">
                {template.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderRecommendations = () => {
    if (recommendations.length === 0) return null;

    return (
      <div className={`p-4 rounded-lg border ${
        theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-200'
      }`}>
        <h3 className="text-lg font-semibold mb-3 flex items-center">
          <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
          Smart Recommendations
        </h3>
        
        <div className="space-y-3">
          {recommendations.slice(0, 3).map((rec) => (
            <div
              key={rec.id}
              className={`p-3 rounded-lg border ${
                theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="font-medium">{rec.title}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      rec.impact === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300' :
                      rec.impact === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
                      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                    }`}>
                      {rec.impact} impact
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{rec.description}</p>
                  <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    Confidence: {(rec.confidence * 100).toFixed(0)}%
                  </div>
                </div>
                
                <button
                  onClick={rec.action}
                  className="ml-3 px-3 py-1 bg-blue-100 text-blue-700 rounded text-sm font-medium hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-300 dark:hover:bg-blue-800 transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderValidationErrors = () => {
    if (validationErrors.length === 0) return null;

    return (
      <div className="p-4 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-700">
        <h3 className="text-lg font-semibold mb-2 flex items-center text-red-800 dark:text-red-300">
          <AlertTriangle className="w-5 h-5 mr-2" />
          Configuration Issues
        </h3>
        
        <ul className="space-y-1">
          {validationErrors.map((error, index) => (
            <li key={index} className="text-sm text-red-700 dark:text-red-300 flex items-center">
              <span className="w-1 h-1 bg-red-500 rounded-full mr-2" />
              {error}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className={`p-6 rounded-xl ${theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
            <Settings className="w-6 h-6 text-blue-600 dark:text-blue-300" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Smart Test Configuration</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              AI-powered test configuration with intelligent recommendations
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <button
            onClick={saveConfiguration}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          
          <button
            onClick={exportConfiguration}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          
          <label className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Import</span>
            <input
              type="file"
              accept=".json"
              onChange={importConfiguration}
              className="hidden"
            />
          </label>
          
          <button
            onClick={resetConfiguration}
            className="p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 transition-colors"
            title="Reset Configuration"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Templates */}
      {renderTemplates()}

      {/* Recommendations */}
      {renderRecommendations()}

      {/* Validation Errors */}
      {renderValidationErrors()}

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
        {[
          { id: 'basic', label: 'Basic Configuration', icon: <Settings className="w-4 h-4" /> },
          { id: 'advanced', label: 'Advanced Settings', icon: <Cpu className="w-4 h-4" /> },
          { id: 'monitoring', label: 'Monitoring', icon: <Activity className="w-4 h-4" /> },
          { id: 'ai', label: 'AI Optimization', icon: <Brain className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-2 flex-1 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-300 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Configuration Content */}
      <div className="mb-6">
        {activeTab === 'basic' && renderBasicConfiguration()}
        {activeTab === 'advanced' && renderAdvancedConfiguration()}
        {activeTab === 'monitoring' && renderMonitoringConfiguration()}
        {activeTab === 'ai' && renderAIConfiguration()}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-2 ${
            validationErrors.length === 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {validationErrors.length === 0 ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertTriangle className="w-5 h-5" />
            )}
            <span className="text-sm font-medium">
              {validationErrors.length === 0 ? 'Configuration Valid' : `${validationErrors.length} Issues Found`}
            </span>
          </div>
          
          {config.aiOptimization.enabled && (
            <div className="flex items-center space-x-2 text-blue-600">
              <Brain className="w-4 h-4" />
              <span className="text-sm">AI Optimization Enabled</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 transition-colors"
          >
            {showAdvanced ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showAdvanced ? 'Hide' : 'Show'} Advanced</span>
          </button>
          
          <button
            onClick={runTest}
            disabled={validationErrors.length > 0}
            className={`flex items-center space-x-2 px-6 py-2 rounded-lg font-medium transition-colors ${
              validationErrors.length === 0
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400'
            }`}
          >
            <Play className="w-4 h-4" />
            <span>Run Test</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SmartTestConfiguration;