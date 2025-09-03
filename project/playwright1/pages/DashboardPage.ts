import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  // Navigation elements
  readonly navbar: Locator;
  readonly sidebar: Locator;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;

  // Module navigation
  readonly performanceTab: Locator;
  readonly realtimeTab: Locator;
  readonly analyticsTab: Locator;
  readonly comparisonTab: Locator;
  readonly aiInsightsTab: Locator;

  // File upload
  readonly fileUploadArea: Locator;
  readonly fileInput: Locator;
  readonly uploadButton: Locator;
  readonly uploadProgress: Locator;

  // Main content areas
  readonly mainContent: Locator;
  readonly chartsContainer: Locator;
  readonly metricsCards: Locator;

  constructor(page: Page) {
    super(page);
    
    // Navigation
    this.navbar = page.locator('nav, .navbar');
    this.sidebar = page.locator('.sidebar, aside');
    this.userMenu = page.locator('.user-menu, .profile-menu');
    this.logoutButton = page.locator('button:has-text("Logout"), a:has-text("Logout")');

    // Module tabs - based on your activeModule state
    this.performanceTab = page.locator('button:has-text("Performance"), a:has-text("Performance")');
    this.realtimeTab = page.locator('button:has-text("Real-time"), a:has-text("Real-time")');
    this.analyticsTab = page.locator('button:has-text("Analytics"), a:has-text("Analytics")');
    this.comparisonTab = page.locator('button:has-text("Comparison"), a:has-text("Comparison")');
    this.aiInsightsTab = page.locator('button:has-text("AI Insights"), a:has-text("AI Insights")');

    // File upload (EnhancedFileUpload component)
    this.fileUploadArea = page.locator('.upload-area, .file-upload, [data-testid="file-upload"]');
    this.fileInput = page.locator('input[type="file"]');
    this.uploadButton = page.locator('button:has-text("Upload"), button:has-text("Analyze")');
    this.uploadProgress = page.locator('.progress, .upload-progress');

    // Content areas
    this.mainContent = page.locator('main, .main-content');
    this.chartsContainer = page.locator('.recharts-wrapper');
    this.metricsCards = page.locator('.metric-card, .stats-card');
  }

  async navigateToModule(module: 'performance' | 'realtime' | 'analytics' | 'comparison' | 'ai-insights') {
    const moduleMap = {
      'performance': this.performanceTab,
      'realtime': this.realtimeTab,
      'analytics': this.analyticsTab,
      'comparison': this.comparisonTab,
      'ai-insights': this.aiInsightsTab
    };

    await moduleMap[module].click();
    await this.waitForLoadingComplete();
  }

  async uploadJTLFile(filePath: string) {
    await this.fileInput.setInputFiles(filePath);
    
    // Wait for upload to complete
    if (await this.uploadButton.isVisible()) {
      await this.uploadButton.click();
    }
    
    // Wait for analysis to complete
    await this.waitForLoadingComplete();
    await this.waitForCharts();
  }

  async expectDashboardLoaded() {
    await this.expectElementVisible('nav, .navbar');
    await this.expectElementVisible('main, .main-content');
  }

  async expectChartsVisible() {
    await this.expectElementVisible('.recharts-wrapper');
  }

  async expectMetricsVisible() {
    await this.expectElementVisible('.metric-card, .stats-card');
  }

  async logout() {
    await this.userMenu.click();
    await this.logoutButton.click();
  }

  async expectFileUploadArea() {
    await this.expectElementVisible('.upload-area, .file-upload, input[type="file"]');
  }

  async expectAnalysisResults() {
    // Wait for analysis results to be displayed
    await this.waitForCharts();
    await this.expectElementVisible('.recharts-wrapper');
  }

  async getMetricValue(metricName: string): Promise<string> {
    const metricElement = this.page.locator(`.metric-card:has-text("${metricName}") .metric-value`);
    return await metricElement.textContent() || '';
  }

  async expectModuleActive(module: string) {
    await this.expectElementVisible(`button:has-text("${module}").active, a:has-text("${module}").active`);
  }
}