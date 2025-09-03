/**
 * 🎨 REFACTORED: Shared UI Components Library
 * Consolidates common UI patterns into reusable components
 * Preserves ALL existing functionality while improving consistency
 */

import React, { memo, useState, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Loader2, 
  AlertTriangle, 
  CheckCircle, 
  Info, 
  X, 
  ChevronDown, 
  ChevronUp,
  Download,
  Share2,
  Settings,
  Filter,
  Search,
  Calendar,
  BarChart3,
  TrendingUp,
  Activity,
  Zap,
  Shield,
  Target
} from 'lucide-react';

// Common interfaces
export interface BaseComponentProps {
  className?: string;
  children?: ReactNode;
  id?: string;
}

export interface LoadingProps extends BaseComponentProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  overlay?: boolean;
}

export interface AlertProps extends BaseComponentProps {
  type: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  message: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary';
  }>;
}

export interface CardProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  actions?: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  loading?: boolean;
  error?: string;
}

export interface MetricCardProps extends BaseComponentProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    isGood?: boolean;
  };
  icon?: ReactNode;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray';
  size?: 'sm' | 'md' | 'lg';
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  closeOnOverlayClick?: boolean;
  showCloseButton?: boolean;
}

export interface TabsProps extends BaseComponentProps {
  tabs: Array<{
    id: string;
    label: string;
    icon?: ReactNode;
    content: ReactNode;
    disabled?: boolean;
  }>;
  defaultTab?: string;
  onChange?: (tabId: string) => void;
  variant?: 'default' | 'pills' | 'underline';
}

/**
 * Loading Component
 */
export const Loading: React.FC<LoadingProps> = memo(({ 
  size = 'md', 
  text, 
  overlay = false, 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  const content = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <Loader2 className={`animate-spin text-blue-600 ${sizeClasses[size]}`} />
      {text && (
        <p className="mt-2 text-sm text-gray-600 animate-pulse">{text}</p>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 shadow-xl">
          {content}
        </div>
      </div>
    );
  }

  return content;
});

/**
 * Alert Component
 */
export const Alert: React.FC<AlertProps> = memo(({ 
  type, 
  title, 
  message, 
  dismissible = false, 
  onDismiss, 
  actions,
  className = '' 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  const typeConfig = {
    success: {
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      textColor: 'text-green-800',
      iconColor: 'text-green-600',
      icon: CheckCircle
    },
    warning: {
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200',
      textColor: 'text-yellow-800',
      iconColor: 'text-yellow-600',
      icon: AlertTriangle
    },
    error: {
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      textColor: 'text-red-800',
      iconColor: 'text-red-600',
      icon: AlertTriangle
    },
    info: {
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      textColor: 'text-blue-800',
      iconColor: 'text-blue-600',
      icon: Info
    }
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`
        ${config.bgColor} ${config.borderColor} ${config.textColor}
        border rounded-lg p-4 ${className}
      `}
    >
      <div className="flex items-start">
        <Icon className={`h-5 w-5 ${config.iconColor} mt-0.5 mr-3 flex-shrink-0`} />
        
        <div className="flex-1">
          {title && (
            <h3 className="text-sm font-semibold mb-1">{title}</h3>
          )}
          <p className="text-sm">{message}</p>
          
          {actions && actions.length > 0 && (
            <div className="mt-3 flex space-x-2">
              {actions.map((action, index) => (
                <button
                  key={index}
                  onClick={action.onClick}
                  className={`
                    text-xs px-3 py-1 rounded-md font-medium
                    ${action.variant === 'primary' 
                      ? `bg-${type}-600 text-white hover:bg-${type}-700` 
                      : `bg-transparent border border-current hover:bg-current hover:bg-opacity-10`
                    }
                  `}
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {dismissible && (
          <button
            onClick={handleDismiss}
            className={`${config.iconColor} hover:opacity-75 ml-2`}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
});

/**
 * Card Component
 */
export const Card: React.FC<CardProps> = memo(({ 
  title, 
  subtitle, 
  icon, 
  actions, 
  collapsible = false, 
  defaultCollapsed = false,
  loading = false,
  error,
  children, 
  className = '' 
}) => {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);

  if (loading) {
    return (
      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 ${className}`}>
        <Loading size="md" text="Loading..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-6 ${className}`}>
        <Alert type="error" message={error} />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}
    >
      {(title || subtitle || icon || actions || collapsible) && (
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {icon && (
                <div className="p-2 bg-blue-50 rounded-lg">
                  {icon}
                </div>
              )}
              <div>
                {title && (
                  <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {actions}
              {collapsible && (
                <button
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  {isCollapsed ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronUp className="h-4 w-4 text-gray-500" />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      
      <AnimatePresence>
        {!isCollapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="p-6"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

/**
 * Metric Card Component
 */
export const MetricCard: React.FC<MetricCardProps> = memo(({ 
  title, 
  value, 
  unit, 
  trend, 
  icon, 
  color = 'blue',
  size = 'md',
  className = '' 
}) => {
  const colorConfig = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
    green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200' },
    red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    gray: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200' }
  };

  const sizeConfig = {
    sm: { padding: 'p-4', valueSize: 'text-xl', titleSize: 'text-xs' },
    md: { padding: 'p-6', valueSize: 'text-2xl', titleSize: 'text-sm' },
    lg: { padding: 'p-8', valueSize: 'text-3xl', titleSize: 'text-base' }
  };

  const config = colorConfig[color];
  const sizeConf = sizeConfig[size];

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`
        bg-white rounded-xl shadow-sm border ${config.border} ${sizeConf.padding}
        hover:shadow-md transition-all duration-200 ${className}
      `}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className={`${sizeConf.titleSize} font-medium text-gray-600 mb-2`}>
            {title}
          </p>
          <div className="flex items-baseline space-x-1">
            <span className={`${sizeConf.valueSize} font-bold ${config.text}`}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </span>
            {unit && (
              <span className="text-sm text-gray-500">{unit}</span>
            )}
          </div>
          
          {trend && (
            <div className={`flex items-center mt-2 text-xs ${
              trend.isGood 
                ? (trend.direction === 'up' ? 'text-green-600' : 'text-red-600')
                : (trend.direction === 'up' ? 'text-red-600' : 'text-green-600')
            }`}>
              <TrendingUp className={`h-3 w-3 mr-1 ${
                trend.direction === 'down' ? 'transform rotate-180' : ''
              }`} />
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>
        
        {icon && (
          <div className={`${config.bg} p-3 rounded-lg`}>
            {React.cloneElement(icon as React.ReactElement, { 
              className: `h-6 w-6 ${config.text}` 
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
});

/**
 * Button Component
 */
export const Button: React.FC<ButtonProps> = memo(({ 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  loading = false, 
  icon, 
  onClick, 
  type = 'button',
  children, 
  className = '' 
}) => {
  const variantConfig = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500',
    success: 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
    warning: 'bg-yellow-600 text-white hover:bg-yellow-700 focus:ring-yellow-500',
    error: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500'
  };

  const sizeConfig = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center font-medium rounded-lg
        focus:outline-none focus:ring-2 focus:ring-offset-2
        disabled:opacity-50 disabled:cursor-not-allowed
        transition-all duration-200
        ${variantConfig[variant]}
        ${sizeConfig[size]}
        ${className}
      `}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
      ) : icon ? (
        <span className="mr-2">{icon}</span>
      ) : null}
      {children}
    </button>
  );
});

/**
 * Modal Component
 */
export const Modal: React.FC<ModalProps> = memo(({ 
  isOpen, 
  onClose, 
  title, 
  size = 'md', 
  closeOnOverlayClick = true, 
  showCloseButton = true,
  children, 
  className = '' 
}) => {
  const sizeConfig = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={closeOnOverlayClick ? onClose : undefined}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className={`
            bg-white rounded-xl shadow-xl w-full ${sizeConfig[size]} ${className}
          `}
          onClick={(e) => e.stopPropagation()}
        >
          {(title || showCloseButton) && (
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              {title && (
                <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              )}
              {showCloseButton && (
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              )}
            </div>
          )}
          
          <div className="p-6">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
});

/**
 * Tabs Component
 */
export const Tabs: React.FC<TabsProps> = memo(({ 
  tabs, 
  defaultTab, 
  onChange, 
  variant = 'default',
  className = '' 
}) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    onChange?.(tabId);
  };

  const variantConfig = {
    default: {
      container: 'border-b border-gray-200',
      tab: 'border-b-2 border-transparent hover:border-gray-300',
      activeTab: 'border-blue-500 text-blue-600',
      inactiveTab: 'text-gray-500 hover:text-gray-700'
    },
    pills: {
      container: 'bg-gray-100 rounded-lg p-1',
      tab: 'rounded-md px-3 py-1.5',
      activeTab: 'bg-white text-gray-900 shadow-sm',
      inactiveTab: 'text-gray-600 hover:text-gray-900'
    },
    underline: {
      container: '',
      tab: 'border-b-2 border-transparent',
      activeTab: 'border-blue-500 text-blue-600',
      inactiveTab: 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
    }
  };

  const config = variantConfig[variant];
  const activeTabData = tabs.find(tab => tab.id === activeTab);

  return (
    <div className={className}>
      <div className={`flex space-x-8 ${config.container}`}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => !tab.disabled && handleTabChange(tab.id)}
            disabled={tab.disabled}
            className={`
              flex items-center space-x-2 py-2 px-1 text-sm font-medium
              transition-colors duration-200
              ${config.tab}
              ${activeTab === tab.id ? config.activeTab : config.inactiveTab}
              ${tab.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
          >
            {tab.icon && (
              <span className="h-4 w-4">{tab.icon}</span>
            )}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      
      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTabData?.content}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
});

/**
 * Common action buttons for consistent UI
 */
export const ActionButtons = {
  Export: ({ onClick, loading = false }: { onClick: () => void; loading?: boolean }) => (
    <Button
      variant="secondary"
      size="sm"
      icon={<Download className="h-4 w-4" />}
      onClick={onClick}
      loading={loading}
    >
      Export
    </Button>
  ),
  
  Share: ({ onClick }: { onClick: () => void }) => (
    <Button
      variant="ghost"
      size="sm"
      icon={<Share2 className="h-4 w-4" />}
      onClick={onClick}
    >
      Share
    </Button>
  ),
  
  Settings: ({ onClick }: { onClick: () => void }) => (
    <Button
      variant="ghost"
      size="sm"
      icon={<Settings className="h-4 w-4" />}
      onClick={onClick}
    >
      Settings
    </Button>
  ),
  
  Filter: ({ onClick, active = false }: { onClick: () => void; active?: boolean }) => (
    <Button
      variant={active ? "primary" : "ghost"}
      size="sm"
      icon={<Filter className="h-4 w-4" />}
      onClick={onClick}
    >
      Filter
    </Button>
  )
};

/**
 * Common icons for consistent usage
 */
export const Icons = {
  Performance: BarChart3,
  Trending: TrendingUp,
  Activity: Activity,
  Power: Zap,
  Security: Shield,
  Target: Target,
  Search: Search,
  Calendar: Calendar,
  Download: Download,
  Share: Share2,
  Settings: Settings,
  Filter: Filter
};

export default {
  Loading,
  Alert,
  Card,
  MetricCard,
  Button,
  Modal,
  Tabs,
  ActionButtons,
  Icons
};