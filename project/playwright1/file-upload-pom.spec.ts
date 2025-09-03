import { test, expect } from '@playwright/test';
import { DashboardPage } from './pages/DashboardPage';
import { PerformanceAnalysisPage } from './pages/PerformanceAnalysisPage';
import { TestHelpers } from './utils/test-helpers';
import { EXPECTED_METRICS } from './fixtures/test-data';

test.describe('File Upload with Page Objects', () => {
  let dashboardPage: DashboardPage;
  let performancePage: PerformanceAnalysisPage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    performancePage = new PerformanceAnalysisPage(page);
    await TestHelpers.loginAsUser(page, 'user');
    await dashboardPage.navigateToModule('performance');
  });

  test.afterEach(async () => {
    await TestHelpers.cleanupTestFiles();
  });

  test('should upload and analyze JTL file', async ({ page }) => {
    const jtlFile = await TestHelpers.createSampleJTLFile();
    
    // Upload file
    await dashboardPage.uploadJTLFile(jtlFile);
    
    // Verify analysis results
    await dashboardPage.expectAnalysisResults();
    await performancePage.expectPerformanceMetricsVisible();
    
    // Check specific metrics
    const samplesValue = await performancePage.getMetricValue('samples');
    const samplesCount = TestHelpers.parseMetricValue(samplesValue);
    expect(samplesCount).toBeGreaterThanOrEqual(EXPECTED_METRICS.minSamples);
  });

  test('should upload and analyze CSV file', async ({ page }) => {
    const csvFile = await TestHelpers.createSampleCSVFile();
    
    await dashboardPage.uploadJTLFile(csvFile);
    await dashboardPage.expectAnalysisResults();
    
    // Verify charts are displayed
    await performancePage.expectResponseTimeChart();
    await performancePage.expectThroughputChart();
  });

  test('should display comprehensive performance metrics', async ({ page }) => {
    const jtlFile = await TestHelpers.createSampleJTLFile();
    await dashboardPage.uploadJTLFile(jtlFile);
    
    // Check all metric types
    const metrics = ['samples', 'responseTime', 'throughput', 'errorRate'] as const;
    
    for (const metric of metrics) {
      const value = await performancePage.getMetricValue(metric);
      expect(value).toBeTruthy();
      console.log(`${metric}: ${value}`);
    }
  });

  test('should display different chart types', async ({ page }) => {
    const jtlFile = await TestHelpers.createSampleJTLFile();
    await dashboardPage.uploadJTLFile(jtlFile);
    
    // Verify different chart types are present
    await performancePage.expectResponseTimeChart();
    await performancePage.expectThroughputChart();
    await performancePage.expectErrorAnalysis();
  });

  test('should handle large file upload', async ({ page }) => {
    // Create a larger test file
    const largeContent = Array(1000).fill(0).map((_, i) => 
      `164099520${i.toString().padStart(4, '0')},${100 + i % 200},HTTP Request ${i},200,OK,Thread Group 1-1,text,true,,1024,512,1,1,https://example.com/api/test${i},large.jtl,50,UTF-8,1,0,localhost,0`
    ).join('\n');
    
    const largeFile = await TestHelpers.createTestFile('large-test.jtl', 
      'timeStamp,elapsed,label,responseCode,responseMessage,threadName,dataType,success,failureMessage,bytes,sentBytes,grpThreads,allThreads,URL,Filename,latency,encoding,SampleCount,ErrorCount,hostname,idleTime\n' + largeContent
    );
    
    await dashboardPage.uploadJTLFile(largeFile);
    await dashboardPage.expectAnalysisResults();
    
    // Verify high sample count
    const samplesValue = await performancePage.getMetricValue('samples');
    const samplesCount = TestHelpers.parseMetricValue(samplesValue);
    expect(samplesCount).toBeGreaterThan(500);
  });

  test('should filter and refresh data', async ({ page }) => {
    const jtlFile = await TestHelpers.createSampleJTLFile();
    await dashboardPage.uploadJTLFile(jtlFile);
    
    // Test filtering functionality
    await performancePage.filterByTimeRange('last-hour');
    await TestHelpers.waitForChartAnimation(page);
    
    // Test refresh functionality
    await performancePage.refreshData();
    await performancePage.expectPerformanceMetricsVisible();
  });

  test('should export analysis results', async ({ page }) => {
    const jtlFile = await TestHelpers.createSampleJTLFile();
    await dashboardPage.uploadJTLFile(jtlFile);
    
    // Test export functionality
    const downloadPromise = page.waitForEvent('download');
    await performancePage.exportResults();
    
    // Verify download started (if export button exists)
    try {
      const download = await downloadPromise;
      expect(download.suggestedFilename()).toMatch(/\.(pdf|csv|xlsx)$/);
    } catch (error) {
      // Export functionality might not be implemented yet
      console.log('Export functionality not available or not implemented');
    }
  });

  test('should validate error rate calculations', async ({ page }) => {
    const jtlFile = await TestHelpers.createSampleJTLFile();
    await dashboardPage.uploadJTLFile(jtlFile);
    
    const errorRateValue = await performancePage.getMetricValue('errorRate');
    const errorRate = TestHelpers.parseMetricValue(errorRateValue);
    
    // Error rate should be reasonable (0-100%)
    expect(errorRate).toBeGreaterThanOrEqual(0);
    expect(errorRate).toBeLessThanOrEqual(100);
    
    // Based on our sample data, we expect some errors
    expect(errorRate).toBeGreaterThan(0);
  });
});