import React, { useState, useEffect } from 'react';
import { 
  Menu, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Filter, 
  Search,
  Bell,
  Settings,
  Download,
  Share,
  MoreVertical,
  TrendingUp,
  AlertTriangle,
  Activity,
  Eye
} from 'lucide-react';

interface MobileOptimizedDashboardProps {
  analysisData: any;
  onRefresh?: () => void;
}

// Helper Functions
function calculateErrorRate(analysisData: any): string {
  if (!analysisData || !analysisData.totalSamples) return '0%';
  const errorRate = (analysisData.totalErrors / analysisData.totalSamples) * 100;
  return errorRate.toFixed(2) + '%';
}

function formatTimeRange(timeRange: any): string {
  return timeRange ? `${timeRange.start} - ${timeRange.end}` : 'N/A';
}

function formatTimestamp(timestamp: string): string {
  return new Date(timestamp).toLocaleString();
}

function getLevelColor(level: string): string {
  switch (level.toLowerCase()) {
    case 'high':
      return 'bg-red-100 text-red-800';
    case 'medium':
      return 'bg-yellow-100 text-yellow-800';
    case 'low':
      return 'bg-green-100 text-green-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
}

// Mobile Card Component
const MobileCard: React.FC<{
  title: string;
  children: React.ReactNode;
  expanded: boolean;
  onToggle: () => void;
}> = ({ title, children, expanded, onToggle }) => (
  <div className="bg-white rounded-lg shadow p-4 mb-4">
    <div 
      className="flex justify-between items-center cursor-pointer"
      onClick={onToggle}
    >
      <h3 className="font-medium text-gray-900">{title}</h3>
      {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
    </div>
    {expanded && (
      <div className="mt-2">
        {children}
      </div>
    )}
  </div>
);

// Mobile Sidebar
const MobileSidebar: React.FC<{
  onClose: () => void;
  onRefresh: () => void;
}> = ({ onClose, onRefresh }) => (
  <div className="fixed inset-0 z-50 bg-white">
    <div className="flex items-center justify-between p-4 border-b">
      <h2 className="text-xl font-semibold">Menu</h2>
      <button onClick={onClose} className="p-1">
        <X size={24} />
      </button>
    </div>
    <nav className="p-4">
      <button 
        onClick={onRefresh}
        className="w-full flex items-center p-2 text-gray-700 hover:bg-gray-100 rounded-md"
      >
        <TrendingUp className="mr-2 h-5 w-5" />
        Refresh Data
      </button>
      {/* Add more menu items as needed */}
    </nav>
  </div>
);

// Desktop Dashboard (fallback)
const DesktopDashboard: React.FC<{ analysisData: any; onRefresh: () => void }> = ({ 
  analysisData, 
  onRefresh 
}) => (
  <div className="p-4">
    <h2 className="text-2xl font-bold mb-4">Performance Dashboard</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Add your desktop metrics here */}
    </div>
  </div>
);

// Tab Components
const MobileOverviewTab: React.FC<{ 
  analysisData: any; 
  expandedCards: Set<string>; 
  onToggleCard: (id: string) => void;
}> = ({ analysisData, expandedCards, onToggleCard }) => (
  <div className="p-2">
    <MobileCard 
      title="Performance Summary" 
      expanded={expandedCards.has('performance')}
      onToggle={() => onToggleCard('performance')}
    >
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-600">Total Samples:</span>
          <span className="font-medium">{analysisData?.totalSamples || 0}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Error Rate:</span>
          <span className="font-medium">{calculateErrorRate(analysisData)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Test Duration:</span>
          <span className="font-medium">
            {analysisData?.testDuration ? `${analysisData.testDuration}s` : 'N/A'}
          </span>
        </div>
      </div>
    </MobileCard>
    
    <MobileCard 
      title="Response Times" 
      expanded={expandedCards.has('response-times')}
      onToggle={() => onToggleCard('response-times')}
    >
      {/* Response time metrics */}
    </MobileCard>
  </div>
);

const MobileAnalyticsTab: React.FC<{ 
  analysisData: any; 
  expandedCards: Set<string>; 
  onToggleCard: (id: string) => void;
}> = ({ analysisData, expandedCards, onToggleCard }) => (
  <div className="p-2">
    <MobileCard 
      title="Response Times Over Time" 
      expanded={expandedCards.has('response-times-chart')}
      onToggle={() => onToggleCard('response-times-chart')}
    >
      {/* Response time chart */}
    </MobileCard>
    
    <MobileCard 
      title="Error Distribution" 
      expanded={expandedCards.has('error-distribution')}
      onToggle={() => onToggleCard('error-distribution')}
    >
      {/* Error distribution chart */}
    </MobileCard>
  </div>
);

const MobileAlertsTab: React.FC<{ 
  analysisData: any; 
  expandedCards: Set<string>; 
  onToggleCard: (id: string) => void;
}> = ({ analysisData, expandedCards, onToggleCard }) => (
  <div className="p-2">
    <MobileCard 
      title="Active Alerts" 
      expanded={expandedCards.has('active-alerts')}
      onToggle={() => onToggleCard('active-alerts')}
    >
      {/* Alerts list */}
    </MobileCard>
  </div>
);

const MobileInsightsTab: React.FC<{ 
  analysisData: any; 
  expandedCards: Set<string>; 
  onToggleCard: (id: string) => void;
}> = ({ analysisData, expandedCards, onToggleCard }) => (
  <div className="p-2">
    <MobileCard 
      title="Performance Insights" 
      expanded={expandedCards.has('performance-insights')}
      onToggle={() => onToggleCard('performance-insights')}
    >
      {/* Performance insights */}
    </MobileCard>
  </div>
);

// Main Component
export const MobileOptimizedDashboard: React.FC<MobileOptimizedDashboardProps> = ({ 
  analysisData, 
  onRefresh = () => {} 
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);  

  const toggleCard = (cardId: string) => {
    const newExpanded = new Set(expandedCards);
    if (newExpanded.has(cardId)) {
      newExpanded.delete(cardId);
    } else {
      newExpanded.add(cardId);
    }
    setExpandedCards(newExpanded);
  };

  if (!isMobile) {
    return <DesktopDashboard analysisData={analysisData} onRefresh={onRefresh} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-1 rounded-md text-gray-700 hover:bg-gray-100"
          >
            <Menu size={24} />
          </button>
          <h1 className="text-lg font-semibold">Performance Dashboard</h1>
          <div className="w-8">
            {/* Spacer for alignment */}
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex border-b">
          {[
            { id: 'overview', icon: Activity, label: 'Overview' },
            { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
            { id: 'alerts', icon: AlertTriangle, label: 'Alerts' },
            { id: 'insights', icon: Eye, label: 'Insights' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-3 flex items-center justify-center space-x-1 text-sm font-medium ${
                activeTab === tab.id 
                  ? 'text-blue-600 border-b-2 border-blue-600' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        {activeTab === 'overview' && (
          <MobileOverviewTab 
            analysisData={analysisData} 
            expandedCards={expandedCards}
            onToggleCard={toggleCard}
          />
        )}
        {activeTab === 'analytics' && (
          <MobileAnalyticsTab 
            analysisData={analysisData} 
            expandedCards={expandedCards}
            onToggleCard={toggleCard}
          />
        )}
        {activeTab === 'alerts' && (
          <MobileAlertsTab 
            analysisData={analysisData} 
            expandedCards={expandedCards}
            onToggleCard={toggleCard}
          />
        )}
        {activeTab === 'insights' && (
          <MobileInsightsTab 
            analysisData={analysisData} 
            expandedCards={expandedCards}
            onToggleCard={toggleCard}
          />
        )}
      </main>

      {/* Mobile Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-2">
        {[
          { id: 'overview', icon: Activity, label: 'Overview' },
          { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
          { id: 'alerts', icon: AlertTriangle, label: 'Alerts' },
          { id: 'insights', icon: Eye, label: 'Insights' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center p-2 ${
              activeTab === tab.id ? 'text-blue-600' : 'text-gray-500'
            }`}
          >
            <tab.icon size={20} />
            <span className="text-xs mt-1">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Sidebar */}
      {sidebarOpen && (
        <MobileSidebar 
          onClose={() => setSidebarOpen(false)}
          onRefresh={onRefresh}
        />
      )}
    </div>
  );
};