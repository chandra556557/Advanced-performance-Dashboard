import React, { useState } from 'react';
import { BarChart3, FileText, Users, Settings, Shield, Activity, Zap, Brain, GitCompare, Bell, TrendingUp, Sparkles, Eye, ChevronDown, ChevronRight, Archive, AlertTriangle, Database, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeModule, onModuleChange }) => {
  const { user } = useAuth();
  const [expandedSections, setExpandedSections] = useState<string[]>(['performance', 'monitoring', 'analytics', 'ai-insights-dashboard']);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const moduleGroups = [
    {
      id: 'performance',
      name: 'Performance Analysis',
      icon: BarChart3,
      modules: [
        {
          id: 'performance',
          name: 'Main Dashboard',
          icon: BarChart3,
          description: 'JMeter test results and metrics',
          requiredPermission: 'perf-view',
          gradient: 'from-blue-500 to-cyan-500',
        },

        {
          id: 'performance-insights',
          name: 'Performance Insights',
          icon: TrendingUp,
          description: 'Detailed performance insights',
          requiredPermission: 'perf-view',
          gradient: 'from-orange-500 to-red-500',
        },
        {
          id: 'saved-reports',
          name: 'Saved Reports',
          icon: Archive,
          description: 'Manage and view saved reports',
          requiredPermission: 'perf-view',
          gradient: 'from-indigo-500 to-blue-500',
        },
      ]
    },
    {
      id: 'monitoring',
      name: 'Real-Time Monitoring',
      icon: Activity,
      modules: [
        {
          id: 'realtime',
          name: 'Real-Time Monitoring',
          icon: Activity,
          description: 'Live system metrics',
          requiredPermission: 'perf-view',
          gradient: 'from-green-500 to-emerald-500',
        },
        {
          id: 'realtime-monitor',
          name: 'Real-Time Monitor',
          icon: Eye,
          description: 'Advanced real-time monitoring',
          requiredPermission: 'perf-view',
          gradient: 'from-cyan-500 to-blue-500',
        },
        {
          id: 'alerts',
          name: 'Alert System',
          icon: Bell,
          description: 'Monitoring and alerting',
          requiredPermission: 'perf-view',
          gradient: 'from-red-500 to-orange-500',
        },
      ]
    },
    {
      id: 'analytics',
      name: 'Analytics & AI',
      icon: Brain,
      modules: [
        {
          id: 'analytics',
          name: 'Advanced Analytics',
          icon: Brain,
          description: 'AI-powered insights',
          requiredPermission: 'perf-view',
          gradient: 'from-purple-500 to-pink-500',
        },
        {
          id: 'ai-insights',
          name: 'AI Insights',
          icon: Sparkles,
          description: 'AI-powered insights and recommendations',
          requiredPermission: 'ai-view',
          gradient: 'from-purple-500 to-pink-500',
        },
        {
          id: 'ml-dashboard',
          name: 'ML Dashboard',
          icon: Brain,
          description: 'Machine Learning Model Management',
          requiredPermission: 'ai-view',
          gradient: 'from-green-500 to-emerald-500',
        },
        {
          id: 'enhanced-ai-insights',
          name: 'Enhanced AI Insights',
          icon: Zap,
          description: 'Advanced AI insights and recommendations',
          requiredPermission: 'perf-view',
          gradient: 'from-pink-500 to-rose-500',
        },
        {
          id: 'advanced-ai-dashboard',
          name: 'Advanced AI Dashboard',
          icon: Brain,
          description: 'Next-gen AI analysis with ML algorithms',
          requiredPermission: 'perf-view',
          gradient: 'from-indigo-500 to-purple-600',
        },
        {
          id: 'self-training-ai',
          name: 'Self-Training AI',
          icon: Brain,
          description: 'AI that learns from your performance data',
          requiredPermission: 'ai-view',
          gradient: 'from-emerald-500 to-teal-600',
        },
      ]
    },
    {
      id: 'ai-insights-dashboard',
      name: 'AI Insights Dashboard',
      icon: Brain,
      modules: [
        {
          id: 'ai-insights-dashboard',
          name: 'AI Insights Dashboard',
          icon: Brain,
          description: 'Comprehensive AI-powered insights',
          requiredPermission: 'perf-view',
          gradient: 'from-purple-500 to-pink-500',
        },
        {
          id: 'ai-visualization',
          name: 'AI Visualization',
          icon: Eye,
          description: 'Advanced data visualization',
          requiredPermission: 'perf-view',
          gradient: 'from-pink-500 to-rose-500',
        },
        {
          id: 'error-analysis',
          name: 'Error Analysis',
          icon: AlertTriangle,
          description: 'Detailed error analysis',
          requiredPermission: 'perf-view',
          gradient: 'from-red-500 to-orange-500',
        },
        {
          id: 'performance-dashboard',
          name: 'Performance Dashboard',
          icon: Activity,
          description: 'Comprehensive performance metrics',
          requiredPermission: 'perf-view',
          gradient: 'from-blue-500 to-cyan-500',
        },
        {
          id: 'predictive-analytics',
          name: 'Predictive Analytics',
          icon: BarChart3,
          description: 'AI-powered predictions',
          requiredPermission: 'perf-view',
          gradient: 'from-indigo-500 to-purple-600',
        },
      ]
    },
    {
      id: 'comparison',
      name: 'Comparison Tools',
      icon: GitCompare,
      modules: [
        {
          id: 'comparison',
          name: 'Performance Comparison',
          icon: GitCompare,
          description: 'Compare test runs',
          requiredPermission: 'perf-view',
          gradient: 'from-blue-500 to-indigo-500',
        },
        {
          id: 'test-comparison',
          name: 'Test Comparison',
          icon: GitCompare,
          description: 'Advanced test comparison tools',
          requiredPermission: 'perf-view',
          gradient: 'from-indigo-500 to-purple-500',
        },
        {
          id: 'historical-data',
          name: 'Historical Data',
          icon: Database,
          description: 'Manage and analyze historical test data',
          requiredPermission: 'perf-view',
          gradient: 'from-blue-500 to-cyan-500',
        },
        {
          id: 'enhanced-comparison',
          name: 'Enhanced Comparison',
          icon: Clock,
          description: 'Advanced historical test comparison',
          requiredPermission: 'perf-view',
          gradient: 'from-purple-500 to-pink-500',
        },
      ]
    },
    {
      id: 'logs',
      name: 'Log Analysis',
      icon: FileText,
      modules: [
        {
          id: 'logs',
          name: 'Log Analysis',
          icon: FileText,
          description: 'Application server logs',
          requiredPermission: 'log-view',
          gradient: 'from-green-500 to-emerald-500',
        },
        {
          id: 'ai-realtime-dashboard',
          name: 'AI Real-time Dashboard',
          icon: Brain,
          description: 'Fluentd + AI-powered real-time log analytics',
          requiredPermission: 'log-view',
          gradient: 'from-purple-500 to-blue-600',
        },
      ]
    },
    {
      id: 'admin',
      name: 'Administration',
      icon: Shield,
      modules: [
        {
          id: 'users',
          name: 'User Management',
          icon: Users,
          description: 'Manage users and permissions',
          requiredPermission: 'user-manage',
          adminOnly: true,
          gradient: 'from-purple-500 to-pink-500',
        },
        {
          id: 'admin',
          name: 'Admin Panel',
          icon: Shield,
          description: 'System administration',
          requiredPermission: 'admin-panel',
          adminOnly: true,
          gradient: 'from-red-500 to-orange-500',
        },
      ]
    },
  ];

  const hasPermission = (module: any) => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    if (module.adminOnly) return false;
    return user.permissions.some(p => p.id === module.requiredPermission);
  };

  const getAvailableGroups = () => {
    return moduleGroups.map(group => ({
      ...group,
      modules: group.modules.filter(hasPermission)
    })).filter(group => group.modules.length > 0);
  };

  const availableGroups = getAvailableGroups();

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-100 h-full overflow-y-auto">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Navigation</h2>
        
        <div className="space-y-2">
          {availableGroups.map((group) => {
            const GroupIcon = group.icon;
            const isExpanded = expandedSections.includes(group.id);
            
            return (
              <div key={group.id} className="space-y-1">
                <button
                  onClick={() => toggleSection(group.id)}
                  className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  <div className="flex items-center gap-3">
                    <GroupIcon className="w-5 h-5 text-gray-600" />
                    <span className="font-medium text-gray-900">{group.name}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                
                {isExpanded && (
                  <div className="ml-4 space-y-1">
                    {group.modules.map((module) => {
                      const Icon = module.icon;
                      const isActive = activeModule === module.id;
                      
                      return (
                        <button
                          key={module.id}
                          onClick={() => onModuleChange(module.id)}
                          className={`w-full flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                            isActive
                              ? 'bg-gradient-to-r ' + module.gradient + ' text-white shadow-md transform scale-105'
                              : 'hover:bg-gray-50 text-gray-700 hover:shadow-sm'
                          }`}
                        >
                          <div className={`p-1.5 rounded-md ${
                            isActive 
                              ? 'bg-white bg-opacity-20' 
                              : 'bg-gradient-to-r ' + module.gradient + ' text-white'
                          }`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="text-left flex-1">
                            <p className="text-sm font-medium">{module.name}</p>
                            <p className={`text-xs ${
                              isActive ? 'text-white text-opacity-80' : 'text-gray-500'
                            }`}>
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

        {user?.role === 'user' && (
          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-center gap-3 mb-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <p className="text-sm font-medium text-blue-900">Your Permissions</p>
            </div>
            <div className="space-y-1">
              {user.permissions.map((permission) => (
                <div key={permission.id} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <p className="text-xs text-blue-700">{permission.name}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};