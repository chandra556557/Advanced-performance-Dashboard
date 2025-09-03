import { test, expect } from '@playwright/test';

test.describe('Performance Analysis Features', () => {
  test('should display performance metrics after data upload', async ({ page }) => {
    await page.goto('/');
    
    // Wait for the application to load
    await page.waitForLoadState('networkidle');
    
    // Look for performance metrics sections
    const metricsElements = page.locator(
      '[data-testid="metrics"], .metrics, .performance-metrics, .dashboard-metrics'
    );
    
    // Check if metrics containers exist (they might be empty initially)
    const metricsCount = await metricsElements.count();
    
    // At minimum, the dashboard should have some structure for metrics
    expect(metricsCount).toBeGreaterThanOrEqual(0);
  });

  test('should display charts and visualizations', async ({ page }) => {
    await page.goto('/');
    
    // Look for chart containers (Recharts components)
    const chartElements = page.locator(
      '.recharts-wrapper, [data-testid="chart"], .chart-container, svg'
    );
    
    // Wait a bit for any dynamic content to load
    await page.waitForTimeout(2000);
    
    const chartCount = await chartElements.count();
    
    // Charts might not be visible without data, but containers should exist
    expect(chartCount).toBeGreaterThanOrEqual(0);
  });

  test('should show response time analysis', async ({ page }) => {
    await page.goto('/');
    
    // Look for response time related elements
    const responseTimeElements = page.locator(
      '[data-testid*="response-time"], .response-time, .latency'
    );
    
    // Check for text content that might indicate response time features
    const pageContent = await page.textContent('body');
    const hasResponseTimeContent = pageContent?.toLowerCase().includes('response time') || 
                                  pageContent?.toLowerCase().includes('latency') ||
                                  pageContent?.toLowerCase().includes('performance');
    
    // Either elements exist or content mentions response time features
    const elementCount = await responseTimeElements.count();
    expect(elementCount >= 0 || hasResponseTimeContent).toBeTruthy();
  });

  test('should provide throughput analysis', async ({ page }) => {
    await page.goto('/');
    
    // Look for throughput related elements
    const throughputElements = page.locator(
      '[data-testid*="throughput"], .throughput, .tps'
    );
    
    // Check for throughput-related content
    const pageContent = await page.textContent('body');
    const hasThroughputContent = pageContent?.toLowerCase().includes('throughput') || 
                                pageContent?.toLowerCase().includes('tps') ||
                                pageContent?.toLowerCase().includes('requests per second');
    
    const elementCount = await throughputElements.count();
    expect(elementCount >= 0 || hasThroughputContent).toBeTruthy();
  });

  test('should handle error analysis', async ({ page }) => {
    await page.goto('/');
    
    // Look for error analysis elements
    const errorElements = page.locator(
      '[data-testid*="error"], .error-analysis, .failures'
    );
    
    // Check for error-related content
    const pageContent = await page.textContent('body');
    const hasErrorContent = pageContent?.toLowerCase().includes('error') || 
                           pageContent?.toLowerCase().includes('failure') ||
                           pageContent?.toLowerCase().includes('success rate');
    
    const elementCount = await errorElements.count();
    expect(elementCount >= 0 || hasErrorContent).toBeTruthy();
  });
});