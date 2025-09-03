import React, { useState } from 'react';
import { 
  BarChart3, FileText, Users, Settings, Shield, Activity, Zap, Brain, 
  GitCompare, Bell, TrendingUp, Sparkles, Eye, ChevronDown, ChevronRight, 
  Archive, AlertTriangle, Menu, X, Home, Search, Monitor, Bug
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavigationMenuProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

// Define all modules in the application
const allModules = [
  {
    id: 'performance',
    name: 'Main Dashboard',
    icon: BarChart3,
    category: 'Performance Analysis',
    description: 'JMeter test results and metrics',
  },
  {
    id: 'performance-insights',
    name: 'Performance Insights',
    icon: TrendingUp,
    category: 'Performance Analysis',
    description: 'Detailed performance insights',
  },
  {
    id: 'saved-reports',
    name: 'Saved Reports',
    icon: Archive,
    category: 'Performance Analysis',
    description: 'Manage and view saved reports',
  },
  {
    id: 'realtime',
    name: 'Real-Time Monitoring',
    icon: Activity,
    category: 'Real-Time Monitoring',
    description: 'Live system metrics',
  },
  {
    id: 'realtime-monitor',
    name: 'Real-Time Monitor',
    icon: Eye,
    category: 'Real-Time Monitoring',
    description: 'Advanced real-time monitoring',
  },
  {
    id: 'alerts',
    name: 'Alert System',
    icon: Bell,
    category: 'Real-Time Monitoring',
    description: 'Monitoring and alerting',
  },
  {
    id: 'analytics',
    name: 'Advanced Analytics',
    icon: Brain,
    category: 'Analytics & AI',
    description: 'AI-powered insights',
  },
  {
    id: 'ai-insights',
    name: 'AI Insights',
    icon: Sparkles,
    category: 'Analytics & AI',
    description: 'AI-powered performance analysis',
  },
  {
    id: 'enhanced-ai-insights',
    name: 'Enhanced AI Insights',
    icon: Zap,
    category: 'Analytics & AI',
    description: 'Advanced AI insights and recommendations',
  },
  {
    id: 'advanced-ai-dashboard',
    name: 'Advanced AI Dashboard',
    icon: Brain,
    category: 'Analytics & AI',
    description: 'Next-gen AI analysis with ML algorithms',
  },
  {
    id: 'ai-insights-dashboard',
    name: 'AI Insights Dashboard',
    icon: Brain,
    category: 'AI Insights Dashboard',
    description: 'Comprehensive AI-powered insights',
  },
  {
    id: 'ai-visualization',
    name: 'AI Visualization',
    icon: Eye,
    category: 'AI Insights Dashboard',
    description: 'Advanced data visualization',
  },
  {
    id: 'csv-diagnostic',
    name: 'CSV Diagnostic Tool',
    icon: FileText,
    category: 'Performance Analysis',
    description: 'Troubleshoot CSV parsing issues',
  },
  {
    id: 'error-analysis',
    name: 'Error Analysis',
    icon: AlertTriangle,
    category: 'AI Insights Dashboard',
    description: 'Detailed error analysis',
  },
  // {
  //   id: 'performance-dashboard',
  //   name: 'Performance Dashboard',
  //   icon: Activity,
  //   category: 'AI Insights Dashboard',
  //   description: 'Comprehensive performance metrics',
  // },
  // {
  //   id: 'predictive-analytics',
  //   name: 'Predictive Analytics',
  //   icon: BarChart3,
  //   category: 'AI Insights Dashboard',
  //   description: 'AI-powered predictions',
  // },
  {
    id: 'comparison',
    name: 'Performance Comparison',
    icon: GitCompare,
    category: 'Comparison Tools',
    description: 'Compare test runs',
  },
  {
    id: 'test-comparison',
    name: 'Test Comparison',
    icon: GitCompare,
    category: 'Comparison Tools',
    description: 'Advanced test comparison tools',
  },
  {
    id: 'logs',
    name: 'Log Analysis',
    icon: FileText,
    category: 'Log Analysis',
    description: 'Application server logs',
  },
  {
    id: 'ai-log-demo',
    name: 'AI Log Analysis Demo',
    icon: Brain,
    category: 'Log Analysis',
    description: 'AI-powered log analysis with advanced insights',
  },
  {
    id: 'adaptive-learning',
    name: 'Adaptive Learning',
    icon: Brain,
    category: 'Analytics & AI',
    description: 'Self-improving AI models that learn from test data',
  },
  {
    id: 'adaptive-learning-test',
    name: 'Adaptive Learning Test',
    icon: Brain,
    category: 'Analytics & AI',
    description: 'Test page for Adaptive Learning Dashboard',
  },
  {
    id: 'ai-error-dashboard',
    name: 'AI Error Analysis',
    icon: Bug,
    category: 'Analytics & AI',
    description: 'Comprehensive error analysis and remediation',
  },
  {
    id: 'log-analysis-demo',
    name: 'Log Analysis Demo',
    icon: FileText,
    category: 'Log Analysis',
    description: 'Test log parsing and AI analysis functionality',
  },
  {
    id: 'appdynamics-demo',
    name: 'AppDynamics Integration',
    icon: Monitor,
    category: 'Real-Time Monitoring',
    description: 'Connect to AppDynamics Controller for real-time monitoring',
  },
  {
    id: 'ai-realtime-dashboard',
    name: 'AI Real-time Dashboard',
    icon: Brain,
    category: 'Log Analysis',
    description: 'Fluentd + AI-powered real-time log analytics',
  },
  {
    id: 'users',
    name: 'User Management',
    icon: Users,
    category: 'Administration',
    description: 'Manage users and permissions',
    adminOnly: true,
  },
  {
    id: 'admin',
    name: 'Admin Panel',
    icon: Shield,
    category: 'Administration',
    description: 'System administration',
    adminOnly: true,
  },
  // {
  //   id: 'capacity-planning',
  //   name: 'Capacity Planning',
  //   icon: TrendingUp,
  //   category: 'Performance Analysis',
  //   description: 'Resource planning and optimization',
  // },
  {
    id: 'real-ai-dashboard',
    name: 'Real AI Dashboard',
    icon: Brain,
    category: 'Analytics & AI',
    description: 'Real-time AI analytics',
  },
];

export const NavigationMenu: React.FC<NavigationMenuProps> = ({ 
  activeModule, 
  onModuleChange,
  isOpen,
  onClose
}) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const hasPermission = (module: any) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (module.adminOnly) return false;
    return true; // Simplified for this implementation
  };

  // Filter modules based on search query and permissions
  const filteredModules = allModules
    .filter(hasPermission)
    .filter(module => 
      searchQuery === '' || 
      module.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      module.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

  // Group modules by category
  const modulesByCategory = filteredModules.reduce((acc, module) => {
    if (!acc[module.category]) {
      acc[module.category] = [];
    }
    acc[module.category].push(module);
    return acc;
  }, {} as Record<string, typeof allModules>);

  // Get all categories
  const categories = Object.keys(modulesByCategory);

  return (
    <div className={`fixed inset-0 z-50 ${isOpen ? 'block' : 'hidden'}`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      ></div>
      
      {/* Menu Panel */}
      <div className="absolute inset-y-0 left-0 w-80 bg-white shadow-xl overflow-y-auto">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">All Modules</h2>
            <button 
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        
        <div className="p-4">
          {/* Home */}
          <button
            onClick={() => {
              onModuleChange('performance');
              onClose();
            }}
            className={`w-full flex items-center gap-3 p-3 rounded-lg mb-4 ${
              activeModule === 'performance'
                ? 'bg-blue-500 text-white'
                : 'hover:bg-gray-100 text-gray-700'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="font-medium">Home Dashboard</span>
          </button>
          
          {/* Categories */}
          <div className="space-y-2">
            {categories.map((category) => {
              const isExpanded = expandedCategories.includes(category) || searchQuery !== '';
              
              return (
                <div key={category} className="border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100"
                  >
                    <span className="font-medium text-gray-900">{category}</span>
                    {searchQuery === '' && (
                      isExpanded 
                        ? <ChevronDown className="w-4 h-4 text-gray-500" />
                        : <ChevronRight className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                  
                  {isExpanded && (
                    <div className="p-2 space-y-1">
                      {modulesByCategory[category].map((module) => {
                        const ModuleIcon = module.icon;
                        const isActive = activeModule === module.id;
                        
                        return (
                          <button
                            key={module.id}
                            onClick={() => {
                              onModuleChange(module.id);
                              onClose();
                            }}
                            className={`w-full flex items-center gap-3 p-2 rounded-lg ${
                              isActive
                                ? 'bg-blue-500 text-white'
                                : 'hover:bg-gray-100 text-gray-700'
                            }`}
                          >
                            <ModuleIcon className="w-5 h-5" />
                            <div className="text-left">
                              <p className="font-medium">{module.name}</p>
                              <p className={`text-xs ${isActive ? 'text-blue-100' : 'text-gray-500'}`}>
                                {module.description}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};