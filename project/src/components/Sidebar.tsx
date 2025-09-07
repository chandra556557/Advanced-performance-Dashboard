import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  BarChart3, 
  Settings, 
  Activity,
  AlertTriangle,
  TrendingUp,
  Clock,
  Database,
  FileText,
  PieChart,
  Monitor,
  Wifi,
  Shield,
  HelpCircle,
  Server,
  Brain,
  Zap,
  Lightbulb
} from 'lucide-react';

interface SidebarProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
  hasData: boolean;
  isOpen: boolean;
  onClose?: () => void;
}

interface ModuleItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  badge?: string;
  subItems?: { id: string; label: string; description: string; icon?: React.ReactNode }[];
}

const MODULES: ModuleItem[] = [
  {
    id: 'overview',
    label: 'Overview',
    icon: <BarChart3 className="w-5 h-5" />,
    description: 'Dashboard summary and key metrics',
    badge: 'Main'
  },
  {
    id: 'performance',
    label: 'Performance Analysis',
    icon: <Activity className="w-5 h-5" />,
    description: 'Response times and throughput analysis',
    subItems: [
      { 
        id: 'response-times', 
        label: 'Response Times', 
        description: 'Detailed response time analysis',
        icon: <Clock className="w-4 h-4" />
      },
      { 
        id: 'throughput', 
        label: 'Throughput', 
        description: 'Requests per second metrics',
        icon: <TrendingUp className="w-4 h-4" />
      },
      { 
        id: 'bandwidth', 
        label: 'Bandwidth Usage', 
        description: 'Data transfer analysis',
        icon: <Wifi className="w-4 h-4" />
      }
    ]
  },
  {
    id: 'errors',
    label: 'Error Analysis',
    icon: <AlertTriangle className="w-5 h-5" />,
    description: 'Error patterns and failure analysis',
    subItems: [
      { 
        id: 'error-summary', 
        label: 'Error Summary', 
        description: 'Overview of all errors',
        icon: <PieChart className="w-4 h-4" />
      },
      { 
        id: 'error-details', 
        label: 'Error Details', 
        description: 'Detailed error breakdown',
        icon: <FileText className="w-4 h-4" />
      },
      { 
        id: 'error-trends', 
        label: 'Error Trends', 
        description: 'Error patterns over time',
        icon: <TrendingUp className="w-4 h-4" />
      }
    ]
  },
  {
    id: 'resources',
    label: 'Resource Monitoring',
    icon: <Monitor className="w-5 h-5" />,
    description: 'System resource utilization',
    subItems: [
      { 
        id: 'cpu-memory', 
        label: 'CPU & Memory', 
        description: 'CPU and memory usage',
        icon: <Zap className="w-4 h-4" />
      },
      { 
        id: 'database', 
        label: 'Database', 
        description: 'Database performance metrics',
        icon: <Database className="w-4 h-4" />
      },
      { 
        id: 'network', 
        label: 'Network', 
        description: 'Network performance analysis',
        icon: <Wifi className="w-4 h-4" />
      }
    ]
  },
  {
    id: 'server-logs',
    label: 'Server Log Analyzer',
    icon: <FileText className="w-5 h-5" />,
    description: 'Application server log analysis',
    subItems: [
      { 
        id: 'log-upload', 
        label: 'Log Upload', 
        description: 'Upload and parse server logs',
        icon: <Database className="w-4 h-4" />
      },
      { 
        id: 'log-dashboard', 
        label: 'Log Dashboard', 
        description: 'Log analysis dashboard',
        icon: <BarChart3 className="w-4 h-4" />
      },
      { 
        id: 'log-patterns', 
        label: 'Log Patterns', 
        description: 'Pattern recognition and analysis',
        icon: <TrendingUp className="w-4 h-4" />
      },
      { 
        id: 'log-alerts', 
        label: 'Log Alerts', 
        description: 'Real-time log monitoring',
        icon: <AlertTriangle className="w-4 h-4" />
      },
      { 
        id: 'server-logs-error-recommendations', 
        label: 'Error Recommendations', 
        description: 'AI-powered error remediation suggestions',
        icon: <Lightbulb className="w-4 h-4" />
      }
    ]
  },
  {
    id: 'ai-jtl-dashboard',
    label: 'AI JTL Dashboard',
    icon: <Brain className="w-5 h-5" />,
    description: 'AI-powered JTL file analysis and insights',
    badge: 'AI'
  },
  {
    id: 'ml-logs',
    label: 'ML Log Analyzer',
    icon: <Brain className="w-5 h-5" />,
    description: 'AI-powered machine learning log analysis',
    subItems: [
      { 
        id: 'ml-analyzer', 
        label: 'ML Analyzer', 
        description: 'Advanced ML analysis with pattern detection',
        icon: <Brain className="w-4 h-4" />
      },
      { 
        id: 'ml-training', 
        label: 'Model Training', 
        description: 'Train and improve ML models',
        icon: <Zap className="w-4 h-4" />
      }
    ]
  },
  {
    id: 'reports',
    label: 'Reports',
    icon: <FileText className="w-5 h-5" />,
    description: 'Generate and export reports',
    subItems: [
      { 
        id: 'summary-report', 
        label: 'Summary Report', 
        description: 'Executive summary report',
        icon: <BarChart3 className="w-4 h-4" />
      },
      { 
        id: 'detailed-report', 
        label: 'Detailed Report', 
        description: 'Comprehensive analysis report',
        icon: <FileText className="w-4 h-4" />
      },
      { 
        id: 'custom-report', 
        label: 'Custom Report', 
        description: 'Build custom reports',
        icon: <Settings className="w-4 h-4" />
      }
    ]
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: <Settings className="w-5 h-5" />,
    description: 'Application configuration',
    subItems: [
      { 
        id: 'general', 
        label: 'General', 
        description: 'General settings',
        icon: <Settings className="w-4 h-4" />
      },
      { 
        id: 'display', 
        label: 'Display', 
        description: 'UI preferences',
        icon: <Monitor className="w-4 h-4" />
      },
      { 
        id: 'data', 
        label: 'Data', 
        description: 'Data handling options',
        icon: <Database className="w-4 h-4" />
      },
      { 
        id: 'security', 
        label: 'Security', 
        description: 'Security settings',
        icon: <Shield className="w-4 h-4" />
      }
    ]
  }
];

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeModule, 
  onModuleChange, 
  hasData, 
  isOpen, 
  onClose 
}) => {
  const [expandedModules, setExpandedModules] = useState<string[]>(['overview']);

  const toggleModule = (moduleId: string) => {
    setExpandedModules(prev => 
      prev.includes(moduleId) 
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleModuleClick = (moduleId: string, subItemId?: string) => {
    const fullId = subItemId ? `${moduleId}-${subItemId}` : moduleId;
    console.log('Sidebar navigation:', { moduleId, subItemId, fullId });
    console.log('Calling onModuleChange with:', fullId);
    onModuleChange(fullId);
    // Close sidebar on mobile after selection
    if (onClose && window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-y-0 bg-gray-600 bg-opacity-75 z-30 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:inset-0 lg:relative
      `}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Modules</h2>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {hasData ? 'Data Loaded' : 'No Data'}
              </span>
            </div>
          </div>
          
          {/* Navigation */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-2">
              {MODULES.map((module) => {
                const isExpanded = expandedModules.includes(module.id);
                const hasSubItems = module.subItems && module.subItems.length > 0;
                const isActive = activeModule.startsWith(module.id);
                const isDisabled = !hasData && module.id !== 'overview';
                
                return (
                  <div key={module.id} className="space-y-1">
                    <button
                      onClick={() => {
                        if (hasSubItems) {
                          toggleModule(module.id);
                          // Also navigate to the first sub-module when expanding
                          if (!isExpanded) {
                            const firstSubItem = module.subItems![0];
                            handleModuleClick(module.id, firstSubItem.id);
                          }
                        } else {
                          handleModuleClick(module.id);
                        }
                      }}
                      className={`w-full flex items-center justify-between px-3 py-3 text-sm rounded-lg transition-all duration-200 group ${
                        isActive 
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-sm' 
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      } ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      disabled={isDisabled}
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <div className={`flex-shrink-0 ${isActive ? 'text-blue-600' : 'text-gray-500 group-hover:text-gray-700'}`}>
                          {module.icon}
                        </div>
                        <div className="text-left min-w-0 flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="font-medium truncate">{module.label}</div>
                            {module.badge && (
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {module.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {module.description}
                          </div>
                        </div>
                      </div>
                      {hasSubItems && (
                        <div className={`flex-shrink-0 ml-2 ${isActive ? 'text-blue-500' : 'text-gray-400'}`}>
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </div>
                      )}
                    </button>
                    
                    {hasSubItems && isExpanded && (
                      <div className="ml-8 space-y-1 border-l border-gray-200 pl-4">
                        {module.subItems!.map((subItem) => {
                          const subItemId = `${module.id}-${subItem.id}`;
                          const isSubActive = activeModule === subItemId;
                          
                          return (
                            <button
                              key={subItem.id}
                              onClick={() => handleModuleClick(module.id, subItem.id)}
                              className={`w-full flex items-center space-x-3 px-3 py-2 text-sm rounded-lg transition-all duration-200 text-left group ${
                                isSubActive 
                                  ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm' 
                                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                              } ${!hasData ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                              disabled={!hasData}
                            >
                              {subItem.icon && (
                                <div className={`flex-shrink-0 ${isSubActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-600'}`}>
                                  {subItem.icon}
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <div className="font-medium truncate">{subItem.label}</div>
                                <div className="text-xs text-gray-500 truncate">
                                  {subItem.description}
                                </div>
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

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <HelpCircle className="w-4 h-4" />
              <span>Need help? Check documentation</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
