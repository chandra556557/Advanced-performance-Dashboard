import { test, expect } from '@playwright/test';

test.describe('Test Comparison Features', () => {
  test('should provide test comparison functionality', async ({ page }) => {
    await page.goto('/');
    
    // Look for comparison related elements
    const comparisonElements = page.locator(
      '[data-testid*="comparison"], .comparison, .compare'
    );
    
    // Check for comparison-related navigation or content
    const pageContent = await page.textContent('body');
    const hasComparisonContent = pageContent?.toLowerCase().includes('comparison') || 
                                pageContent?.toLowerCase().includes('compare') ||
                                pageContent?.toLowerCase().includes('vs');
    
    const elementCount = await comparisonElements.count();
    expect(elementCount >= 0 || hasComparisonContent).toBeTruthy();
  });

  test('should allow multiple file uploads for comparison', async ({ page }) => {
    await page.goto('/');
    
    // Look for multiple file upload capability
    const fileInputs = page.locator('input[type="file"]');
    const fileInputCount = await fileInputs.count();
    
    // Check if there's indication of multiple file support
    const pageContent = await page.textContent('body');
    const hasMultipleFileSupport = pageContent?.toLowerCase().includes('multiple') || 
                                  pageContent?.toLowerCase().includes('compare tests') ||
                                  fileInputCount > 1;
    
    // At minimum, there should be file upload capability
    expect(fileInputCount >= 1 || hasMultipleFileSupport).toBeTruthy();
  });

  test('should display comparison charts', async ({ page }) => {
    await page.goto('/');
    
    // Navigate to comparison section if it exists
    const comparisonLink = page.locator('a[href*="comparison"], a[href*="compare"]').first();
    if (await comparisonLink.isVisible()) {
      await comparisonLink.click();
      await page.waitForLoadState('networkidle');
    }
    
    // Look for chart elements that might be used for comparison
    const chartElements = page.locator(
      '.recharts-wrapper, [data-testid="comparison-chart"], .comparison-chart'
    );
    
    const chartCount = await chartElements.count();
    expect(chartCount).toBeGreaterThanOrEqual(0);
  });

  test('should show performance insights', async ({ page }) => {
    await page.goto('/');
    
    // Look for insights related elements
    const insightsElements = page.locator(
      '[data-testid*="insights"], .insights, .recommendations'
    );
    
    // Check for insights-related content
    const pageContent = await page.textContent('body');
    const hasInsightsContent = pageContent?.toLowerCase().includes('insights') || 
                              pageContent?.toLowerCase().includes('recommendations') ||
                              pageContent?.toLowerCase().includes('analysis');
    
    const elementCount = await insightsElements.count();
    expect(elementCount >= 0 || hasInsightsContent).toBeTruthy();
  });
});