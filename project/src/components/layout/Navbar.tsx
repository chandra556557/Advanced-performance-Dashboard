import React, { useState } from 'react';
import { LogOut, User, Settings, Shield, ChevronDown, BarChart3, Search, HelpCircle, Menu } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import ThemeToggle from '../ThemeToggle';
import KeyboardShortcutsHelp from '../KeyboardShortcutsHelp';
import GlobalSearch from '../GlobalSearch';
// import { DatabaseStatus } from '../DatabaseStatus'; // Commented out for now - will be implemented in backend
import { useKeyboardShortcuts, createCommonShortcuts } from '../../hooks/useKeyboardShortcuts';

interface NavbarProps {
  activeModule?: string;
  onModuleChange?: (module: string) => void;
  onOpenNavigationMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeModule, onModuleChange, onOpenNavigationMenu }) => {
  const { user, logout } = useAuth();
  const { toggleTheme } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Keyboard shortcuts
  const shortcuts = createCommonShortcuts({
    toggleTheme,
    focusSearch: () => setShowSearch(true),
    showHelp: () => {}, // Will be handled by KeyboardShortcutsHelp component
  });

  useKeyboardShortcuts({ shortcuts });

  const handleLogout = () => {
    logout();
    setShowDropdown(false);
  };

  const getModuleName = (moduleId: string) => {
    const moduleNames: { [key: string]: string } = {
      'performance': 'Performance Analysis',
      'classic-dashboard': 'Classic Dashboard',
      'csv-dashboard': 'CSV Dashboard',
      'realtime': 'Real-Time Monitoring',
      'realtime-monitor': 'Real-Time Monitor',
      'analytics': 'Advanced Analytics',
      'performance-insights': 'Performance Insights',
      'ai-insights': 'AI Insights',
      'enhanced-ai-insights': 'Enhanced AI Insights',
      'comparison': 'Performance Comparison',
      'test-comparison': 'Test Comparison',
      'alerts': 'Alert System',
      'logs': 'Log Analysis',
      'users': 'User Management',
      'admin': 'Admin Panel',
    };
    return moduleNames[moduleId] || moduleId;
  };

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            {onOpenNavigationMenu && (
              <button
                onClick={onOpenNavigationMenu}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 mr-2"
                title="Open Navigation Menu"
              >
                <Menu className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </button>
            )}
            <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Performance Dashboard
              </h1>
            </div>
          </div>

          {/* Actions & User Menu */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <button
              onClick={() => setShowSearch(true)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
              title="Search (Ctrl + K)"
            >
              <Search className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>

            {/* Keyboard Shortcuts Help */}
            <KeyboardShortcutsHelp shortcuts={shortcuts} />

            {/* Database Status - will be implemented when backend is ready */}
            {/* <DatabaseStatus /> */}

            {/* Theme Toggle */}
            <ThemeToggle variant="compact" />

            {/* User Menu */}
            <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors duration-200"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      user?.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                        : 'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}>
                      {user?.role === 'admin' && <Shield className="w-3 h-3 mr-1" />}
                      {user?.role}
                    </span>
                  </div>
                </div>
              </div>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
                showDropdown ? 'rotate-180' : ''
              }`} />
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
                
                <div className="py-2">
                  <button
                    onClick={() => setShowDropdown(false)}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                  
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
            </div>
          </div>
        </div>
      </div>

      {/* Global Search Modal */}
      <GlobalSearch 
        isOpen={showSearch} 
        onClose={() => setShowSearch(false)}
        // jmeterAnalysis={jmeterAnalysis} // Pass this if available
      />
    </nav>
  );
};