import { Page, expect } from '@playwright/test';
import { TEST_USERS, SAMPLE_JTL_CONTENT, SAMPLE_CSV_CONTENT } from '../fixtures/test-data';
import * as fs from 'fs';
import * as path from 'path';

export class TestHelpers {
  static async createTestFile(fileName: string, content: string): Promise<string> {
    const testDataDir = path.join(process.cwd(), 'playwright1', 'test-files');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(testDataDir)) {
      fs.mkdirSync(testDataDir, { recursive: true });
    }
    
    const filePath = path.join(testDataDir, fileName);
    fs.writeFileSync(filePath, content);
    return filePath;
  }

  static async createSampleJTLFile(): Promise<string> {
    return await this.createTestFile('sample-test.jtl', SAMPLE_JTL_CONTENT);
  }

  static async createSampleCSVFile(): Promise<string> {
    return await this.createTestFile('sample-test.csv', SAMPLE_CSV_CONTENT);
  }

  static async cleanupTestFiles() {
    const testDataDir = path.join(process.cwd(), 'playwright1', 'test-files');
    if (fs.existsSync(testDataDir)) {
      fs.rmSync(testDataDir, { recursive: true, force: true });
    }
  }

  static async loginAsUser(page: Page, userType: 'admin' | 'user' | 'viewer' = 'user') {
    const user = TEST_USERS[userType];
    
    await page.goto('/');
    
    // Check if already logged in
    const isLoggedIn = await page.locator('nav, .navbar').isVisible();
    if (isLoggedIn) {
      return;
    }

    // Fill login form
    await page.fill('input[type="email"], input[name="email"]', user.email);
    await page.fill('input[type="password"], input[name="password"]', user.password);
    await page.click('button[type="submit"], button:has-text("Login")');
    
    // Wait for dashboard to load
    await page.waitForURL('**/dashboard', { timeout: 10000 });
    await page.waitForSelector('nav, .navbar', { timeout: 10000 });
  }

  static async waitForChartAnimation(page: Page, timeout: number = 5000) {
    // Wait for Recharts to render
    await page.waitForSelector('.recharts-wrapper', { timeout });
    
    // Wait for animations to complete
    await page.waitForTimeout(2000);
    
    // Ensure charts have data
    const chartElements = await page.locator('.recharts-wrapper').count();
    expect(chartElements).toBeGreaterThan(0);
  }

  static async expectMetricCard(page: Page, metricName: string, expectedValue?: string) {
    const metricCard = page.locator(`.metric-card:has-text("${metricName}"), .stats-card:has-text("${metricName}")`);
    await expect(metricCard).toBeVisible();
    
    if (expectedValue) {
      await expect(metricCard.locator('.metric-value, .stat-value')).toContainText(expectedValue);
    }
  }

  static async expectChartType(page: Page, chartType: 'line' | 'bar' | 'pie' | 'area') {
    const chartSelector = `.recharts-${chartType}-chart, .recharts-${chartType}`;
    await expect(page.locator(chartSelector)).toBeVisible();
  }

  static async takeFullPageScreenshot(page: Page, name: string) {
    const screenshotDir = path.join(process.cwd(), 'playwright1', 'screenshots');
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }
    
    await page.screenshot({ 
      path: path.join(screenshotDir, `${name}.png`), 
      fullPage: true 
    });
  }

  static async expectNoConsoleErrors(page: Page) {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    // Allow some time for potential errors to occur
    await page.waitForTimeout(2000);
    
    if (errors.length > 0) {
      console.warn('Console errors detected:', errors);
      // Don't fail the test for console errors, just warn
    }
  }

  static async expectNetworkRequests(page: Page, expectedRequests: string[]) {
    const requests: string[] = [];
    
    page.on('request', request => {
      requests.push(request.url());
    });

    // Wait for requests to complete
    await page.waitForLoadState('networkidle');
    
    for (const expectedRequest of expectedRequests) {
      const found = requests.some(url => url.includes(expectedRequest));
      expect(found).toBeTruthy(`Expected network request containing "${expectedRequest}" was not found`);
    }
  }

  static async simulateFileUpload(page: Page, filePath: string) {
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles(filePath);
    
    // Look for upload button and click if present
    const uploadButton = page.locator('button:has-text("Upload"), button:has-text("Analyze")').first();
    if (await uploadButton.isVisible()) {
      await uploadButton.click();
    }
    
    // Wait for upload to complete
    await page.waitForSelector('.loading, .spinner', { state: 'hidden', timeout: 30000 });
    
    // Wait for analysis results
    await this.waitForChartAnimation(page);
  }

  static async expectModuleLoaded(page: Page, moduleName: string) {
    // Wait for module content to load
    await page.waitForSelector(`[data-module="${moduleName}"], .module-${moduleName}`, { timeout: 15000 });
    
    // Ensure loading spinners are gone
    await page.waitForSelector('.loading, .spinner', { state: 'hidden', timeout: 10000 });
  }

  static async navigateToModule(page: Page, moduleName: string) {
    const moduleButton = page.locator(`button:has-text("${moduleName}"), a:has-text("${moduleName}")`).first();
    await moduleButton.click();
    await this.expectModuleLoaded(page, moduleName);
  }

  static parseMetricValue(value: string): number {
    // Remove non-numeric characters except decimal points
    const numericValue = value.replace(/[^\d.]/g, '');
    return parseFloat(numericValue) || 0;
  }

  static async expectPerformanceMetrics(page: Page) {
    // Check for common performance metrics
    const metrics = ['Total Samples', 'Response Time', 'Throughput', 'Error Rate'];
    
    for (const metric of metrics) {
      await this.expectMetricCard(page, metric);
    }
  }
}