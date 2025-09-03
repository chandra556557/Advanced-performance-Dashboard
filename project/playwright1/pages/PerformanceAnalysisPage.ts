import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class PerformanceAnalysisPage extends BasePage {
  // Chart elements
  readonly responseTimeChart: Locator;
  readonly throughputChart: Locator;
  readonly errorRateChart: Locator;
  readonly latencyChart: Locator;

  // Metric cards
  readonly totalSamplesCard: Locator;
  readonly averageResponseTimeCard: Locator;
  readonly throughputCard: Locator;
  readonly errorRateCard: Locator;

  // Filters and controls
  readonly timeRangeFilter: Locator;
  readonly labelFilter: Locator;
  readonly refreshButton: Locator;
  readonly exportButton: Locator;

  // Tables
  readonly samplesTable: Locator;
  readonly errorsTable: Locator;

  constructor(page: Page) {
    super(page);
    
    // Charts - based on Recharts components
    this.responseTimeChart = page.locator('.recharts-wrapper:has(.recharts-line-chart)').first();
    this.throughputChart = page.locator('.recharts-wrapper:has(.recharts-bar-chart)').first();
    this.errorRateChart = page.locator('.recharts-wrapper:has(.recharts-pie-chart)').first();
    this.latencyChart = page.locator('.recharts-wrapper').nth(3);

    // Metric cards
    this.totalSamplesCard = page.locator('.metric-card:has-text("Total Samples"), .stats-card:has-text("Samples")');
    this.averageResponseTimeCard = page.locator('.metric-card:has-text("Response Time"), .stats-card:has-text("Response Time")');
    this.throughputCard = page.locator('.metric-card:has-text("Throughput"), .stats-card:has-text("TPS")');
    this.errorRateCard = page.locator('.metric-card:has-text("Error Rate"), .stats-card:has-text("Errors")');

    // Controls
    this.timeRangeFilter = page.locator('select[name="timeRange"], .time-range-selector');
    this.labelFilter = page.locator('select[name="label"], .label-filter');
    this.refreshButton = page.locator('button:has-text("Refresh")');
    this.exportButton = page.locator('button:has-text("Export")');

    // Tables
    this.samplesTable = page.locator('table, .data-table').first();
    this.errorsTable = page.locator('table:has-text("Error"), .error-table');
  }

  async expectPerformanceMetricsVisible() {
    await this.expectElementVisible('.metric-card, .stats-card');
    await this.expectElementVisible('.recharts-wrapper');
  }

  async expectResponseTimeChart() {
    await this.expectElementVisible('.recharts-wrapper:has(.recharts-line-chart)');
  }

  async expectThroughputChart() {
    await this.expectElementVisible('.recharts-wrapper:has(.recharts-bar-chart)');
  }

  async expectErrorAnalysis() {
    await this.expectElementVisible('.recharts-wrapper:has(.recharts-pie-chart)');
  }

  async getMetricValue(metricType: 'samples' | 'responseTime' | 'throughput' | 'errorRate'): Promise<string> {
    const metricMap = {
      'samples': this.totalSamplesCard,
      'responseTime': this.averageResponseTimeCard,
      'throughput': this.throughputCard,
      'errorRate': this.errorRateCard
    };

    const metricCard = metricMap[metricType];
    const valueElement = metricCard.locator('.metric-value, .stat-value').first();
    return await valueElement.textContent() || '';
  }

  async filterByTimeRange(range: string) {
    if (await this.timeRangeFilter.isVisible()) {
      await this.timeRangeFilter.selectOption(range);
      await this.waitForCharts();
    }
  }

  async filterByLabel(label: string) {
    if (await this.labelFilter.isVisible()) {
      await this.labelFilter.selectOption(label);
      await this.waitForCharts();
    }
  }

  async refreshData() {
    if (await this.refreshButton.isVisible()) {
      await this.refreshButton.click();
      await this.waitForLoadingComplete();
      await this.waitForCharts();
    }
  }

  async exportResults() {
    if (await this.exportButton.isVisible()) {
      await this.exportButton.click();
    }
  }

  async expectTableData() {
    await this.expectElementVisible('table, .data-table');
  }

  async expectErrorTable() {
    await this.expectElementVisible('table:has-text("Error"), .error-table');
  }

  async getTableRowCount(): Promise<number> {
    const rows = await this.samplesTable.locator('tbody tr').count();
    return rows;
  }

  async expectMinimumSamples(minCount: number) {
    const samplesText = await this.getMetricValue('samples');
    const samplesCount = parseInt(samplesText.replace(/[^\d]/g, ''));
    if (samplesCount < minCount) {
      throw new Error(`Expected at least ${minCount} samples, but got ${samplesCount}`);
    }
  }
}