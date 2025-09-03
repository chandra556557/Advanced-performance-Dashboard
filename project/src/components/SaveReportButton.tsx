import React, { useState } from 'react';
import { Save, Loader } from 'lucide-react';
import { JMeterAnalysis } from '../types';
import { savePerformanceReport, quickSaveReport } from '../utils/reportSaver';
import { useAuth } from '../contexts/AuthContext';

interface SaveReportButtonProps {
  analysis: JMeterAnalysis;
  fileName?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'quick';
  onSaved?: (reportId: string) => void;
}

export const SaveReportButton: React.FC<SaveReportButtonProps> = ({
  analysis,
  fileName,
  className = '',
  variant = 'primary',
  onSaved
}) => {
  const { user } = useAuth();
  const [isSaving, setIsSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [reportName, setReportName] = useState(
    fileName ? `Report - ${fileName}` : `Performance Report - ${new Date().toLocaleDateString()}`
  );
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('performance,analysis');

  const handleQuickSave = async () => {
    if (!user) {
      alert('Please log in to save reports');
      return;
    }

    setIsSaving(true);
    try {
      const reportId = await quickSaveReport(user.id, analysis, fileName);
      onSaved?.(reportId);
      alert('Report saved successfully!');
    } catch (error) {
      console.error('Failed to save report:', error);
      alert('Failed to save report. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCustomSave = async () => {
    if (!user) {
      alert('Please log in to save reports');
      return;
    }

    setIsSaving(true);
    try {
      const reportId = await savePerformanceReport(user.id, analysis, {
        name: reportName,
        description: description || undefined,
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        type: 'performance_summary',
        testEnvironment: 'production',
        testType: 'load_test'
      });
      
      onSaved?.(reportId);
      setShowForm(false);
      alert('Report saved successfully!');
    } catch (error) {
      console.error('Failed to save report:', error);
      alert('Failed to save report. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (variant === 'quick') {
    return (
      <button
        onClick={handleQuickSave}
        disabled={isSaving}
        className={`inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors ${className}`}
      >
        {isSaving ? <Loader className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {isSaving ? 'Saving...' : 'Quick Save'}
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowForm(true)}
        className={`inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors ${className}`}
      >
        <Save className="h-4 w-4" />
        Save Report
      </button>

      {/* Custom Save Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Save Performance Report</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Report Name *
                </label>
                <input
                  type="text"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter report name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Optional description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="performance, analysis, load-test"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCustomSave}
                disabled={isSaving || !reportName.trim()}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {isSaving ? <Loader className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {isSaving ? 'Saving...' : 'Save Report'}
              </button>
              
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};