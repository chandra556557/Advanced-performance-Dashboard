import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbProps {
  activeModule: string;
  onModuleChange: (module: string) => void;
}

// Define module metadata for breadcrumb
const moduleMetadata: Record<string, { name: string; category: string }> = {
  'performance': { name: 'Main Dashboard', category: 'Performance Analysis' },
  'performance-insights': { name: 'Performance Insights', category: 'Performance Analysis' },
  'saved-reports': { name: 'Saved Reports', category: 'Performance Analysis' },
  'realtime': { name: 'Real-Time Monitoring', category: 'Real-Time Monitoring' },
  'realtime-monitor': { name: 'Real-Time Monitor', category: 'Real-Time Monitoring' },
  'alerts': { name: 'Alert System', category: 'Real-Time Monitoring' },
  'analytics': { name: 'Advanced Analytics', category: 'Analytics & AI' },
  'ai-insights': { name: 'AI Insights', category: 'Analytics & AI' },
  'enhanced-ai-insights': { name: 'Enhanced AI Insights', category: 'Analytics & AI' },
  'advanced-ai-dashboard': { name: 'Advanced AI Dashboard', category: 'Analytics & AI' },
  'ai-insights-dashboard': { name: 'AI Insights Dashboard', category: 'AI Insights Dashboard' },
  'ai-visualization': { name: 'AI Visualization', category: 'AI Insights Dashboard' },
  'error-analysis': { name: 'Error Analysis', category: 'AI Insights Dashboard' },
  // 'performance-dashboard': { name: 'Performance Dashboard', category: 'AI Insights Dashboard' },
  // 'predictive-analytics': { name: 'Predictive Analytics', category: 'AI Insights Dashboard' },
  'realtime-analytics': { name: 'Real-time Analytics', category: 'AI Insights Dashboard' },
  'mobile-dashboard': { name: 'Mobile Dashboard', category: 'AI Insights Dashboard' },
  'enterprise-upgrade': { name: 'Enterprise Upgrade', category: 'AI Insights Dashboard' },
  'comparison': { name: 'Performance Comparison', category: 'Comparison Tools' },
  'test-comparison': { name: 'Test Comparison', category: 'Comparison Tools' },
  'logs': { name: 'Log Analysis', category: 'Log Analysis' },
  'ai-realtime-dashboard': { name: 'AI Real-time Dashboard', category: 'Log Analysis' },
  'users': { name: 'User Management', category: 'Administration' },
  'admin': { name: 'Admin Panel', category: 'Administration' },
  // 'capacity-planning': { name: 'Capacity Planning', category: 'Performance Analysis' },
  'real-ai-dashboard': { name: 'Real AI Dashboard', category: 'Analytics & AI' },
  'ai-error-dashboard': { name: 'AI Error Analysis', category: 'Analytics & AI' },
  'log-analysis-demo': { name: 'Log Analysis Demo', category: 'Log Analysis' },
};

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ activeModule, onModuleChange }) => {
  const metadata = moduleMetadata[activeModule] || { name: 'Unknown Module', category: 'Unknown Category' };
  
  return (
    <div className="flex items-center text-sm text-gray-600 py-2 px-4 bg-white border-b border-gray-200">
      <button 
        onClick={() => onModuleChange('performance')}
        className="flex items-center hover:text-blue-600"
      >
        <Home className="w-4 h-4 mr-1" />
        <span>Home</span>
      </button>
      
      <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
      
      <button 
        className="hover:text-blue-600"
        onClick={() => {
          // Find another module in the same category to navigate to
          const moduleInSameCategory = Object.entries(moduleMetadata)
            .find(([id, meta]) => meta.category === metadata.category && id !== activeModule);
          
          if (moduleInSameCategory) {
            onModuleChange(moduleInSameCategory[0]);
          }
        }}
      >
        {metadata.category}
      </button>
      
      <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
      
      <span className="font-medium text-gray-900">{metadata.name}</span>
    </div>
  );
};