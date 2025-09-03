import { useCallback } from 'react';
import { JMeterAnalysis } from '../types';
import { saveTestResultApi } from '../api/testResultsApi';
import { saveReportToAPI } from '../api/reportsApi';
import { useAuth } from '../contexts/AuthContext';

export interface DataPersistenceOptions {
  saveTestResults?: boolean;
  saveReports?: boolean;
  testEnvironment?: string;
  testType?: string;
  reportDescription?: string;
  reportTags?: string[];
}

export interface DataPersistenceResult {
  testResultId?: string;
  reportId?: string;
  success: boolean;
  errors: string[];
}

export const useDataPersistence = () => {
  const { user } = useAuth();

  const saveAnalysisData = useCallback(async (
    analysis: JMeterAnalysis,
    file: File,
    options: DataPersistenceOptions = {}
  ): Promise<DataPersistenceResult> => {
    const {
      saveTestResults = true,
      saveReports = true,
      testEnvironment = 'production',
      testType = 'load_test',
      reportDescription = '',
      reportTags = ['auto-generated', 'upload']
    } = options;

    const result: DataPersistenceResult = {
      success: true,
      errors: []
    };

    const testName = `${file.name} - ${new Date().toLocaleString()}`;
    const metadata = {
      testEnvironment,
      testType,
      userCount: analysis.maxActiveThreads,
      duration: analysis.testDuration,
      fileSize: file.size,
      fileName: file.name,
      uploadedAt: new Date().toISOString()
    };

    // Save test result for analytics
    if (saveTestResults) {
      try {
        console.log('Saving test result to database...');
        const testResult = await saveTestResultApi(testName, file.name, analysis, metadata);
        
        if (testResult.success) {
          result.testResultId = testResult.data?.id;
          console.log('Test result saved successfully:', result.testResultId);
        } else {
          throw new Error(testResult.error || 'Failed to save test result');
        }
      } catch (error) {
        const errorMessage = `Failed to save test result: ${error instanceof Error ? error.message : 'Unknown error'}`;
        console.error(errorMessage);
        result.errors.push(errorMessage);
      }
    }

    // Save as report for user access
    if (saveReports) {
      try {
        console.log('Saving report to database...');
        const userId = user?.id || 'anonymous';
        const reportId = await saveReportToAPI(
          userId,
          `Performance Report - ${file.name}`,
          analysis,
          metadata,
          {
            description: reportDescription || `Automated performance report generated from ${file.name}`,
            tags: [...reportTags, testType],
            type: 'performance_summary'
          }
        );
        
        result.reportId = reportId;
        console.log('Report saved successfully:', reportId);
      } catch (error) {
        const errorMessage = `Failed to save report: ${error instanceof Error ? error.message : 'Unknown error'}`;
        console.error(errorMessage);
        result.errors.push(errorMessage);
      }
    }

    // Update success status based on errors
    if (result.errors.length > 0) {
      result.success = false;
      console.warn('Data persistence completed with errors:', result.errors);
    } else {
      console.log('Data persistence completed successfully');
    }

    return result;
  }, [user]);

  return {
    saveAnalysisData
  };
};