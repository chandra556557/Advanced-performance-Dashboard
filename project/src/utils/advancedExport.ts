import { JMeterAnalysis } from '../types';
import { calculatePerformanceScore, detectBottlenecks } from './performanceScoring';

export interface ExportOptions {
  format: 'json' | 'csv' | 'excel' | 'xml' | 'html';
  includeRawData: boolean;
  includeCharts: boolean;
  includeRecommendations: boolean;
  dateRange?: { start: Date; end: Date };
  selectedMetrics?: string[];
}

// Export data in JSON format
export const exportToJSON = (analysis: JMeterAnalysis, options: ExportOptions): string => {
  const performanceScore = calculatePerformanceScore(analysis);
  const bottlenecks = detectBottlenecks(analysis);
  
  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      testDuration: analysis.testDuration,
      totalSamples: analysis.totalSamples,
      testStartTime: new Date(analysis.testStartTime).toISOString(),
      testEndTime: new Date(analysis.testEndTime).toISOString()
    },
    performanceScore: options.includeRecommendations ? performanceScore : {
      overall: performanceScore.overall,
      grade: performanceScore.grade,
      responseTime: performanceScore.responseTime,
      throughput: performanceScore.throughput,
      errorRate: performanceScore.errorRate,
      stability: performanceScore.stability,
      scalability: performanceScore.scalability
    },
    summary: {
      totalSamples: analysis.totalSamples,
      totalErrors: analysis.totalErrors,
      averageResponseTime: analysis.averageResponseTime,
      maxConcurrentUsers: analysis.maxConcurrentUsers,
      errorRate: (analysis.totalErrors / analysis.totalSamples * 100).toFixed(2) + '%'
    },
    statistics: analysis.stats,
    bottlenecks: options.includeRecommendations ? bottlenecks : [],
    timeSeriesData: analysis.timeSeriesData,
    responseTimeData: analysis.responseTimeData,
    throughputData: analysis.throughputData,
    errorAnalysis: analysis.errorAnalysis,
    rawData: options.includeRawData ? analysis.results : []
  };
  
  return JSON.stringify(exportData, null, 2);
};

// Export data in CSV format
export const exportToCSV = (analysis: JMeterAnalysis, options: ExportOptions): string => {
  const lines: string[] = [];
  
  // Summary section
  lines.push('PERFORMANCE SUMMARY');
  lines.push('Metric,Value');
  lines.push(`Total Samples,${analysis.totalSamples}`);
  lines.push(`Total Errors,${analysis.totalErrors}`);
  lines.push(`Error Rate,${(analysis.totalErrors / analysis.totalSamples * 100).toFixed(2)}%`);
  lines.push(`Average Response Time,${Math.round(analysis.averageResponseTime)}ms`);
  lines.push(`Max Concurrent Users,${analysis.maxConcurrentUsers}`);
  lines.push(`Test Duration,${Math.round(analysis.testDuration / 1000)}s`);
  lines.push('');
  
  // Performance Score
  const performanceScore = calculatePerformanceScore(analysis);
  lines.push('PERFORMANCE SCORES');
  lines.push('Category,Score');
  lines.push(`Overall,${performanceScore.overall}`);
  lines.push(`Response Time,${performanceScore.responseTime}`);
  lines.push(`Throughput,${performanceScore.throughput}`);
  lines.push(`Error Rate,${performanceScore.errorRate}`);
  lines.push(`Stability,${performanceScore.stability}`);
  lines.push(`Scalability,${performanceScore.scalability}`);
  lines.push(`Grade,${performanceScore.grade}`);
  lines.push('');
  
  // Request Statistics
  lines.push('REQUEST STATISTICS');
  lines.push('Label,Samples,Average,Median,90%,95%,99%,Min,Max,Error%,Throughput');
  analysis.stats.forEach(stat => {
    lines.push([
      stat.label,
      stat.samples,
      Math.round(stat.average),
      Math.round(stat.median),
      Math.round(stat.percentile90),
      Math.round(stat.percentile95),
      Math.round(stat.percentile99),
      Math.round(stat.min),
      Math.round(stat.max),
      stat.errorRate.toFixed(2) + '%',
      stat.throughput.toFixed(2)
    ].join(','));
  });
  lines.push('');
  
  // Bottlenecks
  if (options.includeRecommendations) {
    const bottlenecks = detectBottlenecks(analysis);
    if (bottlenecks.length > 0) {
      lines.push('PERFORMANCE BOTTLENECKS');
      lines.push('Type,Severity,Description,Recommendation');
      bottlenecks.forEach(bottleneck => {
        lines.push([
          bottleneck.type,
          bottleneck.severity,
          `"${bottleneck.description}"`,
          `"${bottleneck.recommendation}"`
        ].join(','));
      });
      lines.push('');
    }
  }
  
  // Time Series Data
  if (analysis.timeSeriesData.length > 0) {
    lines.push('TIME SERIES DATA');
    lines.push('Timestamp,Active Threads,Response Time,Sample Count,Error Count');
    analysis.timeSeriesData.forEach(data => {
      lines.push([
        new Date(data.timestamp).toISOString(),
        data.activeThreads,
        Math.round(data.responseTime),
        data.sampleCount,
        data.errorCount
      ].join(','));
    });
  }
  
  return lines.join('\n');
};

// Export data in XML format
export const exportToXML = (analysis: JMeterAnalysis, options: ExportOptions): string => {
  const performanceScore = calculatePerformanceScore(analysis);
  const bottlenecks = detectBottlenecks(analysis);
  
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<jmeter-analysis>\n';
  
  // Metadata
  xml += '  <metadata>\n';
  xml += `    <exportDate>${new Date().toISOString()}</exportDate>\n`;
  xml += `    <testDuration>${analysis.testDuration}</testDuration>\n`;
  xml += `    <totalSamples>${analysis.totalSamples}</totalSamples>\n`;
  xml += `    <testStartTime>${new Date(analysis.testStartTime).toISOString()}</testStartTime>\n`;
  xml += `    <testEndTime>${new Date(analysis.testEndTime).toISOString()}</testEndTime>\n`;
  xml += '  </metadata>\n';
  
  // Performance Score
  xml += '  <performanceScore>\n';
  xml += `    <overall>${performanceScore.overall}</overall>\n`;
  xml += `    <grade>${performanceScore.grade}</grade>\n`;
  xml += `    <responseTime>${performanceScore.responseTime}</responseTime>\n`;
  xml += `    <throughput>${performanceScore.throughput}</throughput>\n`;
  xml += `    <errorRate>${performanceScore.errorRate}</errorRate>\n`;
  xml += `    <stability>${performanceScore.stability}</stability>\n`;
  xml += `    <scalability>${performanceScore.scalability}</scalability>\n`;
  xml += '  </performanceScore>\n';
  
  // Summary
  xml += '  <summary>\n';
  xml += `    <totalSamples>${analysis.totalSamples}</totalSamples>\n`;
  xml += `    <totalErrors>${analysis.totalErrors}</totalErrors>\n`;
  xml += `    <averageResponseTime>${analysis.averageResponseTime}</averageResponseTime>\n`;
  xml += `    <maxConcurrentUsers>${analysis.maxConcurrentUsers}</maxConcurrentUsers>\n`;
  xml += '  </summary>\n';
  
  // Statistics
  xml += '  <statistics>\n';
  analysis.stats.forEach(stat => {
    xml += '    <request>\n';
    xml += `      <label><![CDATA[${stat.label}]]></label>\n`;
    xml += `      <samples>${stat.samples}</samples>\n`;
    xml += `      <average>${stat.average}</average>\n`;
    xml += `      <median>${stat.median}</median>\n`;
    xml += `      <percentile90>${stat.percentile90}</percentile90>\n`;
    xml += `      <percentile95>${stat.percentile95}</percentile95>\n`;
    xml += `      <percentile99>${stat.percentile99}</percentile99>\n`;
    xml += `      <min>${stat.min}</min>\n`;
    xml += `      <max>${stat.max}</max>\n`;
    xml += `      <errorRate>${stat.errorRate}</errorRate>\n`;
    xml += `      <throughput>${stat.throughput}</throughput>\n`;
    xml += '    </request>\n';
  });
  xml += '  </statistics>\n';
  
  // Bottlenecks
  if (options.includeRecommendations && bottlenecks.length > 0) {
    xml += '  <bottlenecks>\n';
    bottlenecks.forEach(bottleneck => {
      xml += '    <bottleneck>\n';
      xml += `      <type>${bottleneck.type}</type>\n`;
      xml += `      <severity>${bottleneck.severity}</severity>\n`;
      xml += `      <description><![CDATA[${bottleneck.description}]]></description>\n`;
      xml += `      <impact><![CDATA[${bottleneck.impact}]]></impact>\n`;
      xml += `      <recommendation><![CDATA[${bottleneck.recommendation}]]></recommendation>\n`;
      xml += '    </bottleneck>\n';
    });
    xml += '  </bottlenecks>\n';
  }
  
  xml += '</jmeter-analysis>';
  return xml;
};

// Main export function
export const exportAnalysis = (analysis: JMeterAnalysis, options: ExportOptions): void => {
  let content: string;
  let filename: string;
  let mimeType: string;
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  
  switch (options.format) {
    case 'json':
      content = exportToJSON(analysis, options);
      filename = `jmeter-analysis-${timestamp}.json`;
      mimeType = 'application/json';
      break;
    case 'csv':
      content = exportToCSV(analysis, options);
      filename = `jmeter-analysis-${timestamp}.csv`;
      mimeType = 'text/csv';
      break;
    case 'xml':
      content = exportToXML(analysis, options);
      filename = `jmeter-analysis-${timestamp}.xml`;
      mimeType = 'application/xml';
      break;
    case 'html':
      // HTML export is handled separately by enhancedHtmlExport
      throw new Error('HTML export should be handled by exportToEnhancedHTML function');
    default:
      throw new Error(`Unsupported export format: ${options.format}`);
  }
  
  // Create and download file
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Generate executive summary
export const generateExecutiveSummary = (analysis: JMeterAnalysis): string => {
  const performanceScore = calculatePerformanceScore(analysis);
  const bottlenecks = detectBottlenecks(analysis);
  const errorRate = (analysis.totalErrors / analysis.totalSamples * 100);
  
  let summary = `# Performance Test Executive Summary\n\n`;
  summary += `**Test Date:** ${new Date().toLocaleDateString()}\n`;
  summary += `**Test Duration:** ${Math.round(analysis.testDuration / 1000)} seconds\n`;
  summary += `**Total Samples:** ${analysis.totalSamples.toLocaleString()}\n\n`;
  
  summary += `## Overall Performance Grade: ${performanceScore.grade} (${performanceScore.overall}/100)\n\n`;
  
  summary += `### Key Metrics:\n`;
  summary += `- **Average Response Time:** ${Math.round(analysis.averageResponseTime)}ms\n`;
  summary += `- **Error Rate:** ${errorRate.toFixed(2)}%\n`;
  summary += `- **Peak Concurrent Users:** ${analysis.maxConcurrentUsers}\n`;
  summary += `- **Peak Throughput:** ${Math.max(...analysis.throughputData.map(d => d.throughput)).toFixed(2)} req/sec\n\n`;
  
  if (bottlenecks.length > 0) {
    summary += `### Critical Issues (${bottlenecks.filter(b => b.severity === 'critical').length}):\n`;
    bottlenecks.filter(b => b.severity === 'critical').forEach(bottleneck => {
      summary += `- ${bottleneck.description}\n`;
    });
    summary += `\n`;
  }
  
  summary += `### Recommendations:\n`;
  performanceScore.recommendations.slice(0, 5).forEach(rec => {
    summary += `- ${rec}\n`;
  });
  
  return summary;
};