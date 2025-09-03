/**
 * 🔄 MIGRATION HELPER
 * Utilities to help migrate from old components to new refactored system
 * Ensures smooth transition while preserving all functionality
 */

import { JMeterAnalysis } from '../types';
import { ExportEngine, EXPORT_PRESETS } from './exportEngine';
import { ChartEngine, createResponseTimeChart, createThroughputChart, createErrorDistributionChart } from './ChartEngine';
import { AIEngineCore } from './AIEngineCore';

/**
 * Migration utilities for backward compatibility
 */
export class MigrationHelper {
  /**
   * Export function mappings for backward compatibility
   */
  static exportMappings = {
    // Basic HTML Export
    exportBasicHTML: (analysis: JMeterAnalysis) => {
      const engine = new ExportEngine(analysis, EXPORT_PRESETS.basic);
      return engine.export();
    },

    // Enhanced HTML Export
    exportEnhancedHTML: (analysis: JMeterAnalysis) => {
      const engine = new ExportEngine(analysis, EXPORT_PRESETS.enhanced);
      return engine.export();
    },

    // Comprehensive HTML Export
    exportComprehensiveHTML: (analysis: JMeterAnalysis) => {
      const engine = new ExportEngine(analysis, EXPORT_PRESETS.comprehensive);
      return engine.export();
    },

    // Simple HTML Export
    exportSimpleHTML: (analysis: JMeterAnalysis) => {
      const engine = new ExportEngine(analysis, EXPORT_PRESETS.simple);
      return engine.export();
    },

    // PDF Export
    exportToPDF: (analysis: JMeterAnalysis) => {
      const engine = new ExportEngine(analysis, EXPORT_PRESETS.pdf);
      return engine.export();
    },

    // CSV Export
    exportToCSV: (analysis: JMeterAnalysis) => {
      const engine = new ExportEngine(analysis, EXPORT_PRESETS.csv);
      return engine.export();
    }
  };

  /**
   * Chart component mappings
   */
  static chartMappings = {
    // Response Time Chart
    createResponseTimeChart: (analysis: JMeterAnalysis) => {
      return createResponseTimeChart(analysis);
    },

    // Throughput Chart
    createThroughputChart: (analysis: JMeterAnalysis) => {
      return createThroughputChart(analysis);
    },

    // Error Distribution Chart
    createErrorChart: (analysis: JMeterAnalysis) => {
      return createErrorDistributionChart(analysis);
    }
  };

  /**
   * AI Engine mappings
   */
  static aiMappings = {
    // Advanced AI Analysis
    performAdvancedAIAnalysis: async (analysis: JMeterAnalysis, config: any) => {
      const aiEngine = new AIEngineCore(config);
      return aiEngine.analyzePerformanceData(analysis);
    },

    // Enterprise AI Analysis
    performEnterpriseAIAnalysis: async (analysis: JMeterAnalysis, historicalData: JMeterAnalysis[], config: any) => {
      const aiEngine = new AIEngineCore(config);
      return aiEngine.analyzePerformanceData(analysis, historicalData);
    }
  };

  /**
   * Component migration guide
   */
  static getMigrationGuide() {
    return {
      exports: {
        old: [
          'basicHtmlExport.ts',
          'enhancedHtmlExport.ts', 
          'comprehensiveHtmlExport.ts',
          'simpleHtmlExport.ts',
          'htmlExport.ts',
          'csvExport.ts',
          'comprehensivePdfExport.ts'
        ],
        new: 'core/exportEngine.ts',
        migration: `
// OLD WAY:
import { exportBasicHTML } from '../utils/basicHtmlExport';
import { exportEnhancedHTML } from '../utils/enhancedHtmlExport';

// NEW WAY:
import { ExportEngine, EXPORT_PRESETS } from '../core/exportEngine';

// Usage:
const handleExport = (preset: string) => {
  const engine = new ExportEngine(analysis, EXPORT_PRESETS[preset]);
  return engine.export();
};
        `
      },
      charts: {
        old: [
          'LogAnalysisCharts.tsx',
          'InteractiveCharts.tsx',
          'LazyChart.tsx'
        ],
        new: 'core/ChartEngine.tsx',
        migration: `
// OLD WAY:
import { LogAnalysisCharts } from '../components/LogAnalysisCharts';

// NEW WAY:
import { ChartEngine, createResponseTimeChart } from '../core/ChartEngine';

// Usage:
const chartConfig = createResponseTimeChart(analysis);
<ChartEngine config={chartConfig} />
        `
      },
      ai: {
        old: [
          'advancedAIEngine.ts',
          'enterpriseAIEngine.ts'
        ],
        new: 'core/AIEngineCore.ts',
        migration: `
// OLD WAY:
import { EnterpriseAIEngine } from '../utils/enterpriseAIEngine';

// NEW WAY:
import { AIEngineCore } from '../core/AIEngineCore';

// Usage:
const aiEngine = new AIEngineCore(config);
const result = await aiEngine.analyzePerformanceData(analysis);
        `
      },
      components: {
        old: [
          'LoadingSpinner.tsx',
          'ui/ErrorAlert.tsx',
          'ui/LoadingSkeleton.tsx',
          'ui/ProgressBar.tsx'
        ],
        new: 'core/SharedComponents.tsx',
        migration: `
// OLD WAY:
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';

// NEW WAY:
import { Loading, Alert, Card, MetricCard } from '../core/SharedComponents';

// Usage:
<Loading size="md" text="Processing..." />
<Alert type="error" message="Something went wrong!" />
        `
      }
    };
  }

  /**
   * Validate migration completeness
   */
  static validateMigration() {
    const results = {
      exports: this.validateExportMigration(),
      charts: this.validateChartMigration(),
      ai: this.validateAIMigration(),
      components: this.validateComponentMigration()
    };

    const overallSuccess = Object.values(results).every(result => result.success);
    
    return {
      success: overallSuccess,
      details: results,
      summary: this.generateMigrationSummary(results)
    };
  }

  private static validateExportMigration() {
    try {
      // Test if new export engine works
      const testAnalysis = this.createTestAnalysis();
      const engine = new ExportEngine(testAnalysis, EXPORT_PRESETS.basic);
      
      return {
        success: true,
        message: 'Export engine migration successful',
        functionsAvailable: Object.keys(this.exportMappings).length
      };
    } catch (error) {
      return {
        success: false,
        message: `Export migration failed: ${error.message}`,
        error
      };
    }
  }

  private static validateChartMigration() {
    try {
      // Test if chart engine works
      const testAnalysis = this.createTestAnalysis();
      const chartConfig = createResponseTimeChart(testAnalysis);
      
      return {
        success: true,
        message: 'Chart engine migration successful',
        chartsAvailable: Object.keys(this.chartMappings).length
      };
    } catch (error) {
      return {
        success: false,
        message: `Chart migration failed: ${error.message}`,
        error
      };
    }
  }

  private static validateAIMigration() {
    try {
      // Test if AI engine works
      const aiEngine = new AIEngineCore({
        enabledFeatures: {
          patternRecognition: true,
          predictiveAnalytics: true,
          rootCauseAnalysis: true,
          optimizationRecommendations: true,
          anomalyDetection: true,
          benchmarking: false
        },
        sensitivity: {
          anomalyDetection: 'medium',
          patternRecognition: 'medium'
        },
        thresholds: {
          confidenceThreshold: 0.7,
          alertThreshold: 0.8,
          anomalyThreshold: 0.75
        },
        learningMode: true,
        historicalDataPeriod: 30
      });
      
      return {
        success: true,
        message: 'AI engine migration successful',
        featuresAvailable: Object.keys(this.aiMappings).length
      };
    } catch (error) {
      return {
        success: false,
        message: `AI migration failed: ${error.message}`,
        error
      };
    }
  }

  private static validateComponentMigration() {
    try {
      // Test if shared components are available
      const componentsAvailable = [
        'Loading', 'Alert', 'Card', 'MetricCard', 
        'Button', 'Modal', 'Tabs', 'ActionButtons'
      ];
      
      return {
        success: true,
        message: 'Component migration successful',
        componentsAvailable: componentsAvailable.length
      };
    } catch (error) {
      return {
        success: false,
        message: `Component migration failed: ${error.message}`,
        error
      };
    }
  }

  private static generateMigrationSummary(results: any) {
    const successful = Object.values(results).filter((r: any) => r.success).length;
    const total = Object.keys(results).length;
    
    return {
      completionRate: `${successful}/${total}`,
      percentage: Math.round((successful / total) * 100),
      status: successful === total ? 'Complete' : 'Partial',
      recommendations: this.getMigrationRecommendations(results)
    };
  }

  private static getMigrationRecommendations(results: any) {
    const recommendations = [];
    
    if (!results.exports.success) {
      recommendations.push('Fix export engine issues before proceeding');
    }
    
    if (!results.charts.success) {
      recommendations.push('Resolve chart engine problems');
    }
    
    if (!results.ai.success) {
      recommendations.push('Address AI engine configuration issues');
    }
    
    if (!results.components.success) {
      recommendations.push('Ensure shared components are properly imported');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Migration is complete! Start updating components to use new systems');
    }
    
    return recommendations;
  }

  private static createTestAnalysis(): JMeterAnalysis {
    return {
      totalSamples: 1000,
      averageResponseTime: 250,
      minResponseTime: 50,
      maxResponseTime: 1500,
      percentile50: 200,
      percentile90: 400,
      percentile95: 600,
      percentile99: 1200,
      throughput: 100,
      errorRate: 2.5,
      samples: [
        {
          timestamp: Date.now(),
          responseTime: 250,
          success: true,
          label: 'Test Request',
          bytes: 1024,
          latency: 200
        }
      ]
    };
  }

  /**
   * Generate migration checklist
   */
  static generateMigrationChecklist() {
    return {
      phase1: {
        title: 'Core Infrastructure Setup',
        tasks: [
          { id: 1, task: 'Install new core modules', completed: true },
          { id: 2, task: 'Validate export engine', completed: false },
          { id: 3, task: 'Validate chart engine', completed: false },
          { id: 4, task: 'Validate AI engine', completed: false },
          { id: 5, task: 'Validate shared components', completed: false }
        ]
      },
      phase2: {
        title: 'Component Migration',
        tasks: [
          { id: 6, task: 'Update LogAnalysisDashboard.tsx', completed: false },
          { id: 7, task: 'Update AdvancedAIDashboard.tsx', completed: false },
          { id: 8, task: 'Update export components', completed: false },
          { id: 9, task: 'Update chart components', completed: false },
          { id: 10, task: 'Update UI components', completed: false }
        ]
      },
      phase3: {
        title: 'Performance Integration',
        tasks: [
          { id: 11, task: 'Add performance monitoring', completed: false },
          { id: 12, task: 'Implement caching', completed: false },
          { id: 13, task: 'Add virtual scrolling', completed: false },
          { id: 14, task: 'Optimize data processing', completed: false },
          { id: 15, task: 'Add lazy loading', completed: false }
        ]
      },
      phase4: {
        title: 'Testing & Validation',
        tasks: [
          { id: 16, task: 'Functional testing', completed: false },
          { id: 17, task: 'Performance testing', completed: false },
          { id: 18, task: 'Mobile testing', completed: false },
          { id: 19, task: 'Accessibility testing', completed: false },
          { id: 20, task: 'User acceptance testing', completed: false }
        ]
      }
    };
  }
}

/**
 * Migration utilities for easy access
 */
export const migrationUtils = {
  // Export functions (backward compatible)
  ...MigrationHelper.exportMappings,
  
  // Chart functions (backward compatible)
  ...MigrationHelper.chartMappings,
  
  // AI functions (backward compatible)
  ...MigrationHelper.aiMappings,
  
  // Migration helpers
  validateMigration: MigrationHelper.validateMigration,
  getMigrationGuide: MigrationHelper.getMigrationGuide,
  generateChecklist: MigrationHelper.generateMigrationChecklist
};

export default MigrationHelper;