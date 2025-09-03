import { Page, Locator, expect } from '@playwright/test';

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Common navigation methods
  async goto(url: string = '/') {
    await this.page.goto(url);
    await this.page.waitForLoadState('networkidle');
  }

  // Common wait methods
  async waitForElement(selector: string, timeout: number = 10000) {
    return await this.page.waitForSelector(selector, { timeout });
  }

  async waitForText(text: string, timeout: number = 10000) {
    return await this.page.waitForSelector(`text=${text}`, { timeout });
  }

  // Common assertion helpers
  async expectElementVisible(selector: string) {
    await expect(this.page.locator(selector)).toBeVisible();
  }

  async expectElementHidden(selector: string) {
    await expect(this.page.locator(selector)).toBeHidden();
  }

  async expectTextPresent(text: string) {
    await expect(this.page.locator(`text=${text}`)).toBeVisible();
  }

  // Screenshot helper
  async takeScreenshot(name: string) {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }

  // Common form helpers
  async fillInput(selector: string, value: string) {
    await this.page.fill(selector, value);
  }

  async clickButton(selector: string) {
    await this.page.click(selector);
  }

  async selectOption(selector: string, value: string) {
    await this.page.selectOption(selector, value);
  }

  // File upload helper
  async uploadFile(selector: string, filePath: string) {
    await this.page.setInputFiles(selector, filePath);
  }

  // Wait for charts/visualizations to load
  async waitForCharts() {
    // Wait for Recharts to render
    await this.page.waitForSelector('.recharts-wrapper', { timeout: 15000 });
    // Additional wait for animations
    await this.page.waitForTimeout(2000);
  }

  // Wait for loading spinners to disappear
  async waitForLoadingComplete() {
    await this.page.waitForSelector('.loading, .spinner', { state: 'hidden', timeout: 30000 });
  }
}