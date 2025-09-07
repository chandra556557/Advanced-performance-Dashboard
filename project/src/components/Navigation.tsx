import React from 'react';
import { 
  ArrowLeft, 
  Settings, 
  User, 
  Bell, 
  Search,
  Menu,
  X
} from 'lucide-react';
import { StatusIndicator } from './StatusIndicator';
import { ExportButton } from './ExportButton';
import { JMeterResult, AggregateStats, LogAnalysis } from '../types';

interface NavigationProps {
  activeModule: string;
  onBackToUpload: () => void;
  hasData: boolean;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  dataType?: 'jtl' | 'log' | null;
  recordCount?: number;
  results: JMeterResult[];
  stats: AggregateStats[];
  logAnalysis: LogAnalysis | null;
}

export const Navigation: React.FC<NavigationProps> = ({ 
  activeModule, 
  onBackToUpload, 
  hasData,
  sidebarOpen,
  onToggleSidebar,
  dataType,
  recordCount,
  results,
  stats,
  logAnalysis
}) => {
  const getModuleTitle = (module: string) => {
    if (module === 'overview') return 'Overview Dashboard';
    if (module.startsWith('performance-response-times')) return 'Response Times Analysis';
    if (module.startsWith('performance-throughput')) return 'Throughput Analysis';
    if (module.startsWith('performance-bandwidth')) return 'Bandwidth Usage';
    if (module.startsWith('performance')) return 'Performance Analysis';
    if (module.startsWith('settings-general')) return 'General Settings';
    if (module.startsWith('settings-display')) return 'Display Settings';
    if (module.startsWith('settings-data')) return 'Data Settings';
    if (module.startsWith('settings')) return 'Settings';
    return 'Dashboard';
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left section */}
          <div className="flex items-center space-x-4">
            {/* Mobile menu button */}
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
            >
              {sidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            {/* Desktop sidebar toggle button */}
            <button
              onClick={onToggleSidebar}
              className="hidden lg:block p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
              title={sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
            >
              {sidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            
            {/* Sidebar status indicator */}
            <div className="hidden lg:block text-xs text-gray-500 px-2 py-1 bg-gray-100 rounded">
              Sidebar: {sidebarOpen ? 'Open' : 'Closed'}
            </div>

            {/* Logo/Brand */}
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">PA</span>
                </div>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-semibold text-gray-900">
                  Performance Analyzer
                </h1>
              </div>
            </div>

            {/* Breadcrumb & Status */}
            <div className="hidden md:flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>/</span>
                <span className="text-gray-900 font-medium">
                  {getModuleTitle(activeModule)}
                </span>
              </div>
              <StatusIndicator 
                hasData={hasData} 
                dataType={dataType} 
                recordCount={recordCount} 
              />
            </div>
          </div>

          {/* Center section - Search (optional) */}
          <div className="hidden lg:flex flex-1 justify-center px-6">
            <div className="w-full max-w-lg">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Search metrics, logs..."
                />
              </div>
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-4">
            {/* Export button */}
            <div className="hidden sm:block">
              <ExportButton
                results={results}
                stats={stats}
                logAnalysis={logAnalysis}
                hasData={hasData}
              />
            </div>

            {/* Notifications */}
            <button className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <Bell className="h-5 w-5" />
            </button>

            {/* Settings */}
            <button className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              <Settings className="h-5 w-5" />
            </button>

            {/* User menu */}
            <div className="relative">
              <button className="flex items-center space-x-2 p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <User className="h-5 w-5" />
              </button>
            </div>

            {/* Back to upload */}
            <button
              onClick={onBackToUpload}
              className="flex items-center space-x-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back to Upload</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};