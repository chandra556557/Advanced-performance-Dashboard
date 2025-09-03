import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar, 
  User, 
  Tag, 
  Globe, 
  Lock,
  BarChart3,
  Clock,
  AlertCircle,
  Users,
  Plus,
  FileText,
  GitCompare,
  X
} from 'lucide-react';
import { useReports } from '../contexts/ReportContext';
import { ReportFilter } from '../types/reports';
import { useAuth } from '../contexts/AuthContext';
import { getReportsFromAPI, deleteReportFromAPI, getReportByIdFromAPI } from '../api/reportsApi';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

interface SavedReportsProps {
  onSelectReport?: (reportId: string) => void;
  onCompareReports?: (reportIds: string[]) => void;
}

export const SavedReports: React.FC<SavedReportsProps> = ({ 
  onSelectReport, 
  onCompareReports 
}) => {
  const { 
    reports, 
    isLoading, 
    error, 
    loadReports, 
    deleteReport, 
    exportReport,
    tags: availableTags,
    clearError 
  } = useReports();
  const { user } = useAuth();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showPublicOnly, setShowPublicOnly] = useState(false);
  const [showMyReportsOnly, setShowMyReportsOnly] = useState(false);
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const filter: ReportFilter = {};
    
    if (searchTerm) {
      filter.searchTerm = searchTerm;
    }
    
    if (selectedTags.length > 0) {
      filter.tags = selectedTags;
    }
    
    if (showPublicOnly) {
      filter.isPublic = true;
    }
    
    if (showMyReportsOnly && user) {
      filter.createdBy = user.id;
    }

    loadReports(filter);
  }, [searchTerm, selectedTags, showPublicOnly, showMyReportsOnly, user]);

  const handleExport = async (reportId: string, format: 'json' | 'csv') => {
    try {
      const data = await exportReport(reportId, format);
      const report = reports.find(r => r.id === reportId);
      const filename = `${report?.name || 'report'}.${format}`;
      
      const blob = new Blob([data], { 
        type: format === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      // Error is handled by the context
    }
  };

  const handleDelete = async (reportId: string) => {
    if (window.confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      try {
        await deleteReport(reportId);
        setSelectedReports(prev => prev.filter(id => id !== reportId));
      } catch (error) {
        // Error is handled by the context
      }
    }
  };

  const toggleReportSelection = (reportId: string) => {
    setSelectedReports(prev => 
      prev.includes(reportId) 
        ? prev.filter(id => id !== reportId)
        : [...prev, reportId]
    );
  };

  const handleCompare = () => {
    if (selectedReports.length < 2) {
      toast.error('Please select at least 2 reports to compare');
      return;
    }
    if (selectedReports.length > 5) {
      toast.error('You can compare up to 5 reports at a time');
      return;
    }
    onCompareReports?.(selectedReports);
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Saved Reports</h2>
          <p className="text-gray-600 mt-1">
            Manage and view your performance test reports
          </p>
        </div>
        
        {selectedReports.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">
              {selectedReports.length} selected
            </span>
            <button
              onClick={handleCompare}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
            >
              <GitCompare className="w-4 h-4" />
              Compare
            </button>
          </div>
        )}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search reports by name, description, or tags..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors duration-200 ${
              showFilters 
                ? 'bg-blue-50 border-blue-200 text-blue-700' 
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
            {/* Quick Filters */}
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showMyReportsOnly}
                  onChange={(e) => setShowMyReportsOnly(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">My Reports Only</span>
              </label>
              
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPublicOnly}
                  onChange={(e) => setShowPublicOnly(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">Public Reports Only</span>
              </label>
            </div>

            {/* Tag Filters */}
            {availableTags.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Filter by Tags:</p>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`px-3 py-1 text-sm rounded-full transition-colors duration-200 ${
                        selectedTags.includes(tag)
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-red-700">{error}</p>
            </div>
            <button
              onClick={clearError}
              className="text-red-500 hover:text-red-700 transition-colors duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">Loading reports...</span>
        </div>
      )}

      {/* Reports Grid */}
      {!isLoading && reports.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No reports found</h3>
          <p className="text-gray-600">
            {searchTerm || selectedTags.length > 0 || showPublicOnly || showMyReportsOnly
              ? 'Try adjusting your filters to see more results.'
              : 'Start by uploading and analyzing JMeter test results.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map(report => (
            <div
              key={report.id}
              className={`bg-white rounded-xl shadow-sm border transition-all duration-200 hover:shadow-md ${
                selectedReports.includes(report.id) 
                  ? 'border-blue-300 ring-2 ring-blue-100' 
                  : 'border-gray-200'
              }`}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900 truncate">{report.name}</h3>
                      {report.isPublic ? (
                        <Globe className="w-4 h-4 text-green-500" title="Public" />
                      ) : (
                        <Lock className="w-4 h-4 text-gray-400" title="Private" />
                      )}
                    </div>
                    {report.description && (
                      <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
                    )}
                  </div>
                  
                  <input
                    type="checkbox"
                    checked={selectedReports.includes(report.id)}
                    onChange={() => toggleReportSelection(report.id)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>

                {/* Metadata */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <BarChart3 className="w-4 h-4" />
                      <span>{report.metadata.totalSamples.toLocaleString()} samples</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{Math.round(report.metadata.testDuration / 1000)}s</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>Avg: {report.metadata.averageResponseTime.toFixed(0)}ms</span>
                    <span className={`${
                      (report.metadata.totalErrors / report.metadata.totalSamples) * 100 > 5 
                        ? 'text-red-600' 
                        : 'text-green-600'
                    }`}>
                      Errors: {((report.metadata.totalErrors / report.metadata.totalSamples) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Tags */}
                {report.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {report.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="inline-flex items-center px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-md"
                      >
                        {tag}
                      </span>
                    ))}
                    {report.tags.length > 3 && (
                      <span className="text-xs text-gray-500">+{report.tags.length - 3} more</span>
                    )}
                  </div>
                )}

                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(report.createdAt), 'MMM d, yyyy')}
                    </div>
                    {user?.id !== report.createdBy && (
                      <div className="flex items-center gap-1 mt-1">
                        <User className="w-3 h-3" />
                        {report.createdBy}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onSelectReport?.(report.id)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                      title="View Report"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    
                    <div className="relative group">
                      <button className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200">
                        <Download className="w-4 h-4" />
                      </button>
                      <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                        <button
                          onClick={() => handleExport(report.id, 'json')}
                          className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                        >
                          Export as JSON
                        </button>
                        <button
                          onClick={() => handleExport(report.id, 'csv')}
                          className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                        >
                          Export as CSV
                        </button>
                      </div>
                    </div>

                    {user?.id === report.createdBy && (
                      <button
                        onClick={() => handleDelete(report.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
                        title="Delete Report"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};