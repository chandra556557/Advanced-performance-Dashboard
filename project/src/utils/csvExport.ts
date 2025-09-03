import { JMeterAnalysis, AggregateStats } from '../types';

export const exportAggregateStatsToCSV = (stats: AggregateStats[], filename?: string) => {
  const headers = [
    'Label',
    '# Samples',
    'Average',
    'Median',
    '90% Line',
    '95% Line',
    '99% Line',
    'Min',
    'Max',
    'Error %',
    'Throughput',
    'Received KB/sec',
    'Std Dev'
  ];

  const csvContent = [
    headers.join(','),
    ...stats.map(stat => [
      `"${stat.label}"`,
      stat.samples,
      Math.round(stat.average),
      Math.round(stat.median),
      Math.round(stat.percentile90),
      Math.round(stat.percentile95),
      Math.round(stat.percentile99),
      Math.round(stat.min),
      Math.round(stat.max),
      stat.errorRate.toFixed(2),
      stat.throughput.toFixed(3),
      stat.bandwidth.toFixed(3),
      stat.stdDev.toFixed(2)
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `jmeter-aggregate-stats-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportDetailedAnalysisToCSV = (analysis: JMeterAnalysis, filename?: string) => {
  const headers = [
    'Label',
    'Samples',
    'Average (ms)',
    'Median (ms)',
    '90th Percentile (ms)',
    '95th Percentile (ms)',
    '99th Percentile (ms)',
    'Min (ms)',
    'Max (ms)',
    'Error Rate (%)',
    'Throughput (req/s)',
    'Bandwidth (KB/s)',
    'Standard Deviation',
    'Performance Status',
    'Recommendations'
  ];

  const csvContent = [
    headers.join(','),
    ...analysis.stats.map(stat => {
      const performanceStatus = stat.errorRate > 5 ? 'Critical' : 
                               stat.errorRate > 1 ? 'Warning' : 
                               stat.average > 2000 ? 'Warning' : 'Good';
      
      const recommendations = [];
      if (stat.errorRate > 5) recommendations.push('High error rate - investigate server issues');
      if (stat.average > 2000) recommendations.push('Slow response time - optimize performance');
      if (stat.throughput < 1) recommendations.push('Low throughput - consider scaling');
      
      return [
        `"${stat.label}"`,
        stat.samples,
        Math.round(stat.average),
        Math.round(stat.median),
        Math.round(stat.percentile90),
        Math.round(stat.percentile95),
        Math.round(stat.percentile99),
        Math.round(stat.min),
        Math.round(stat.max),
        stat.errorRate.toFixed(2),
        stat.throughput.toFixed(3),
        stat.bandwidth.toFixed(3),
        stat.stdDev.toFixed(2),
        performanceStatus,
        `"${recommendations.join('; ')}"`
      ].join(',');
    })
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `jmeter-detailed-analysis-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportSummaryReportToCSV = (analysis: JMeterAnalysis, filename?: string) => {
  const summary = [
    ['Metric', 'Value'],
    ['Total Samples', analysis.totalSamples.toLocaleString()],
    ['Total Errors', analysis.totalErrors.toLocaleString()],
    ['Overall Error Rate (%)', ((analysis.totalErrors / analysis.totalSamples) * 100).toFixed(2)],
    ['Average Response Time (ms)', Math.round(analysis.averageResponseTime)],
    ['Max Concurrent Users', analysis.maxConcurrentUsers],
    ['Test Duration (ms)', analysis.testDuration],
    ['Test Start Time', new Date(analysis.testStartTime).toISOString()],
    ['Test End Time', new Date(analysis.testEndTime).toISOString()],
    ['Total Endpoints', analysis.stats.length],
    ['Best Response Time (ms)', Math.min(...analysis.stats.map(s => s.average))],
    ['Worst Response Time (ms)', Math.max(...analysis.stats.map(s => s.average))],
    ['Total Throughput (req/s)', analysis.stats.reduce((sum, s) => sum + s.throughput, 0).toFixed(2)],
    ['Endpoints with Errors', analysis.stats.filter(s => s.errorRate > 0).length],
    ['Critical Endpoints (>5% error)', analysis.stats.filter(s => s.errorRate > 5).length],
    ['Slow Endpoints (>2s response)', analysis.stats.filter(s => s.average > 2000).length]
  ];

  const csvContent = summary.map(row => row.join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `jmeter-summary-report-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};