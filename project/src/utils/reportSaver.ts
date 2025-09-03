import { JMeterAnalysis } from '../types';
import { saveReportToAPI } from '../api/reportsApi';

/**
 * Utility functions for saving reports to database
 */

export interface SaveReportOptions {
  name: string;
  description?: string;
  tags?: string[];
  type?: 'performance_summary' | 'comparison' | 'ai_insights' | 'custom';
  isPublic?: boolean;
  testEnvironment?: string;
  testType?: string;
}

/**
 * Save a performance report to the database
 */
export const savePerformanceReport = async (
  userId: string,
  analysis: JMeterAnalysis,
  options: SaveReportOptions
): Promise<string> => {
  const metadata = {
    testEnvironment: options.testEnvironment || 'production',
    testType: options.testType || 'load_test',
    userCount: analysis.maxActiveThreads || 0,
    duration: analysis.testDuration || 0,
    totalSamples: analysis.totalSamples,
    averageResponseTime: analysis.averageResponseTime,
    totalErrors: analysis.totalErrors,
    errorRate: (analysis.totalErrors / analysis.totalSamples) * 100,
    throughput: analysis.aggregateStats?.throughputPerSecond || 0,
    generatedBy: 'user',
    generatedAt: new Date().toISOString()
  };

  const reportOptions = {
    description: options.description || `Performance analysis report: ${options.name}`,
    tags: options.tags || ['performance', 'manual-save'],
    type: options.type || 'performance_summary',
    isPublic: options.isPublic || false
  };

  console.log('Saving performance report:', {
    name: options.name,
    userId,
    metadata: metadata,
    options: reportOptions
  });

  try {
    const reportId = await saveReportToAPI(
      userId,
      options.name,
      analysis,
      metadata,
      reportOptions
    );
    
    console.log('✅ Report saved successfully:', reportId);
    return reportId;
  } catch (error) {
    console.error('❌ Failed to save report:', error);
    throw error;
  }
};

/**
 * Save a comparison report to the database
 */
export const saveComparisonReport = async (
  userId: string,
  baselineAnalysis: JMeterAnalysis,
  currentAnalysis: JMeterAnalysis,
  options: Omit<SaveReportOptions, 'type'>
): Promise<string> => {
  // Create a combined analysis for comparison
  const comparisonData = {
    baseline: {
      totalSamples: baselineAnalysis.totalSamples,
      averageResponseTime: baselineAnalysis.averageResponseTime,
      totalErrors: baselineAnalysis.totalErrors,
      throughput: baselineAnalysis.aggregateStats?.throughputPerSecond || 0
    },
    current: {
      totalSamples: currentAnalysis.totalSamples,
      averageResponseTime: currentAnalysis.averageResponseTime,
      totalErrors: currentAnalysis.totalErrors,
      throughput: currentAnalysis.aggregateStats?.throughputPerSecond || 0
    },
    improvements: {
      responseTimeChange: ((currentAnalysis.averageResponseTime - baselineAnalysis.averageResponseTime) / baselineAnalysis.averageResponseTime) * 100,
      errorRateChange: (((currentAnalysis.totalErrors / currentAnalysis.totalSamples) - (baselineAnalysis.totalErrors / baselineAnalysis.totalSamples)) / (baselineAnalysis.totalErrors / baselineAnalysis.totalSamples)) * 100,
      throughputChange: (((currentAnalysis.aggregateStats?.throughputPerSecond || 0) - (baselineAnalysis.aggregateStats?.throughputPerSecond || 0)) / (baselineAnalysis.aggregateStats?.throughputPerSecond || 1)) * 100
    }
  };

  const metadata = {
    testEnvironment: options.testEnvironment || 'production',
    testType: 'comparison',
    comparisonData,
    generatedBy: 'user',
    generatedAt: new Date().toISOString()
  };

  return savePerformanceReport(userId, currentAnalysis, {
    ...options,
    type: 'comparison',
    tags: [...(options.tags || []), 'comparison']
  });
};

/**
 * Quick save current analysis with default settings
 */
export const quickSaveReport = async (
  userId: string,
  analysis: JMeterAnalysis,
  fileName?: string
): Promise<string> => {
  const reportName = fileName 
    ? `Quick Report - ${fileName} - ${new Date().toLocaleDateString()}`
    : `Quick Report - ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`;

  return savePerformanceReport(userId, analysis, {
    name: reportName,
    description: `Quick save of performance analysis`,
    tags: ['quick-save', 'auto-generated'],
    type: 'performance_summary'
  });
};

/**
 * Save report with custom insights/recommendations
 */
export const saveReportWithInsights = async (
  userId: string,
  analysis: JMeterAnalysis,
  insights: {
    recommendations: string[];
    bottlenecks: string[];
    strengths: string[];
    notes?: string;
  },
  options: SaveReportOptions
): Promise<string> => {
  const enhancedOptions = {
    ...options,
    description: `${options.description || options.name}\n\nInsights:\n${insights.notes || ''}`,
    tags: [...(options.tags || []), 'insights', 'recommendations']
  };

  // Add insights to metadata
  const metadata = {
    testEnvironment: options.testEnvironment || 'production',
    testType: options.testType || 'load_test',
    insights: insights,
    hasCustomInsights: true,
    generatedBy: 'user',
    generatedAt: new Date().toISOString()
  };

  console.log('Saving report with insights:', {
    name: options.name,
    insights,
    metadata
  });

  const reportId = await saveReportToAPI(
    userId,
    options.name,
    analysis,
    metadata,
    enhancedOptions
  );

  console.log('✅ Report with insights saved:', reportId);
  return reportId;
};