import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Clock, FileText, BarChart3, TrendingUp } from 'lucide-react';

interface SearchResult {
  id: string;
  title: string;
  description: string;
  type: 'endpoint' | 'report' | 'insight' | 'action';
  icon: React.ReactNode;
  action: () => void;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  jmeterAnalysis?: any; // Replace with proper type
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose, jmeterAnalysis }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Sample search data - in real app, this would come from your data
  const searchData: SearchResult[] = [
    {
      id: '1',
      title: 'Export PDF Report',
      description: 'Generate a comprehensive PDF report',
      type: 'action',
      icon: <FileText className="w-4 h-4" />,
      action: () => console.log('Export PDF')
    },
    {
      id: '2',
      title: 'Performance Insights',
      description: 'View AI-powered performance analysis',
      type: 'insight',
      icon: <TrendingUp className="w-4 h-4" />,
      action: () => console.log('Show insights')
    },
    {
      id: '3',
      title: 'Response Time Analysis',
      description: 'Detailed response time metrics and charts',
      type: 'report',
      icon: <BarChart3 className="w-4 h-4" />,
      action: () => console.log('Show response time analysis')
    },
  ];

  // Add endpoints from JMeter analysis if available
  useEffect(() => {
    if (jmeterAnalysis?.stats) {
      const endpointResults: SearchResult[] = jmeterAnalysis.stats.slice(0, 10).map((stat: any, index: number) => ({
        id: `endpoint-${index}`,
        title: stat.label,
        description: `Avg: ${Math.round(stat.average)}ms | Error: ${stat.errorRate.toFixed(2)}%`,
        type: 'endpoint' as const,
        icon: <Clock className="w-4 h-4" />,
        action: () => console.log('Navigate to endpoint', stat.label)
      }));
      
      setResults([...searchData, ...endpointResults]);
    } else {
      setResults(searchData);
    }
  }, [jmeterAnalysis]);

  // Filter results based on query
  const filteredResults = results.filter(result =>
    result.title.toLowerCase().includes(query.toLowerCase()) ||
    result.description.toLowerCase().includes(query.toLowerCase())
  );

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, filteredResults.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredResults[selectedIndex]) {
            filteredResults[selectedIndex].action();
            onClose();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredResults, selectedIndex, onClose]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const getTypeColor = (type: SearchResult['type']) => {
    switch (type) {
      case 'endpoint':
        return 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/20';
      case 'report':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20';
      case 'insight':
        return 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/20';
      case 'action':
        return 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/20';
      default:
        return 'text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={onClose}
      />
      
      {/* Search Modal */}
      <div className="fixed top-20 left-1/2 transform -translate-x-1/2 w-full max-w-2xl mx-4 z-50">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Search Input */}
          <div className="flex items-center p-4 border-b border-gray-200 dark:border-gray-700">
            <Search className="w-5 h-5 text-gray-400 mr-3" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search endpoints, reports, actions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 outline-none text-lg"
            />
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          </div>

          {/* Results */}
          <div ref={resultsRef} className="max-h-96 overflow-y-auto">
            {filteredResults.length === 0 ? (
              <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                {query ? 'No results found' : 'Start typing to search...'}
              </div>
            ) : (
              <div className="py-2">
                {filteredResults.map((result, index) => (
                  <button
                    key={result.id}
                    onClick={() => {
                      result.action();
                      onClose();
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                      index === selectedIndex ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <div className={`p-2 rounded-lg ${getTypeColor(result.type)}`}>
                      {result.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 dark:text-white truncate">
                        {result.title}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {result.description}
                      </div>
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 capitalize">
                      {result.type}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {filteredResults.length > 0 && (
            <div className="p-3 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs">↑↓</kbd>
                    Navigate
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs">Enter</kbd>
                    Select
                  </span>
                  <span className="flex items-center gap-1">
                    <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-600 rounded text-xs">Esc</kbd>
                    Close
                  </span>
                </div>
                <span>{filteredResults.length} results</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default GlobalSearch;