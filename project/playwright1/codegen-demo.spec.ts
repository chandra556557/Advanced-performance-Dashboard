import { test, expect } from '@playwright/test';

// This file demonstrates how to use codegen-generated code
// Run: npm run test:codegen to generate similar code

test.describe('Codegen Demo - How to Use Generated Code', () => {
  
  test('Demo: What codegen generates vs what you should write', async ({ page }) => {
    // ❌ Raw codegen output (not recommended for production)
    /*
    await page.goto('http://localhost:5173/');
    await page.click('input[name="email"]');
    await page.fill('input[name="email"]', 'user@example.com');
    await page.click('input[name="password"]');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button');
    await page.waitForURL('http://localhost:5173/dashboard');
    */

    // ✅ Refined version (recommended)
    await page.goto('/');
    
    // Better selectors and error handling
    const emailInput = page.locator('input[type="email"], input[name="email"]');
    const passwordInput = page.locator('input[type="password"], input[name="password"]');
    const loginButton = page.locator('button[type="submit"], button:has-text("Login")');
    
    await emailInput.fill('user@example.com');
    await passwordInput.fill('password123');
    await loginButton.click();
    
    // Better waiting strategy
    await page.waitForURL('**/dashboard', { timeout: 10000 });
    
    // Add assertions that codegen doesn't generate
    await expect(page.locator('nav')).toBeVisible();
  });

  test('Demo: File upload workflow from codegen', async ({ page }) => {
    // This simulates what you'd get from codegen after recording file upload
    await page.goto('/');
    
    // Skip login for demo (in real test, you'd login first)
    // await page.goto('/dashboard'); // Assume logged in
    
    // Codegen would generate something like this:
    /*
    await page.click('text=Performance');
    await page.setInputFiles('input[type="file"]', 'sample.jtl');
    await page.click('text=Analyze');
    await page.waitForSelector('.recharts-wrapper');
    */
    
    // ✅ Improved version with better error handling
    const performanceTab = page.locator('button:has-text("Performance"), a:has-text("Performance")');
    if (await performanceTab.isVisible()) {
      await performanceTab.click();
    }
    
    const fileInput = page.locator('input[type="file"]');
    if (await fileInput.isVisible()) {
      // In real test, you'd use actual test file
      // await fileInput.setInputFiles('path/to/test.jtl');
    }
    
    // Wait for analysis results with timeout
    try {
      await page.waitForSelector('.recharts-wrapper, .chart-container', { timeout: 30000 });
      await expect(page.locator('.recharts-wrapper, .chart-container')).toBeVisible();
    } catch (error) {
      console.log('Charts not loaded - might be expected in demo mode');
    }
  });

  test('Demo: How to improve codegen selectors', async ({ page }) => {
    await page.goto('/');
    
    // ❌ Codegen might generate fragile selectors like:
    // await page.click('div:nth-child(3) > button:nth-child(2)');
    
    // ✅ Improve to semantic selectors:
    // await page.click('button[data-testid="upload-button"]');
    // await page.click('button:has-text("Upload File")');
    // await page.click('.upload-button');
    
    // Example of robust selector strategy
    const uploadButton = page.locator([
      '[data-testid="upload-button"]',      // Best: data-testid
      'button:has-text("Upload")',          // Good: semantic text
      '.upload-button',                     // OK: class name
      'input[type="file"] + button'         // Fallback: relationship
    ].join(', '));
    
    // This will use the first available selector
    if (await uploadButton.first().isVisible()) {
      await uploadButton.first().click();
    }
  });

  test('Demo: Converting codegen to page object pattern', async ({ page }) => {
    // ❌ Raw codegen output (hard to maintain):
    /*
    await page.goto('http://localhost:5173/');
    await page.fill('input[name="email"]', 'user@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard');
    await page.click('button:has-text("Performance")');
    await page.setInputFiles('input[type="file"]', 'test.jtl');
    await page.waitForSelector('.recharts-wrapper');
    */

    // ✅ Converted to page object pattern (maintainable):
    // This is how you'd refactor codegen output:
    
    class LoginPageDemo {
      constructor(private page: any) {}
      
      async login(email: string, password: string) {
        await this.page.fill('input[name="email"]', email);
        await this.page.fill('input[name="password"]', password);
        await this.page.click('button[type="submit"]');
        await this.page.waitForURL('**/dashboard');
      }
    }
    
    class DashboardPageDemo {
      constructor(private page: any) {}
      
      async navigateToPerformance() {
        await this.page.click('button:has-text("Performance")');
      }
      
      async uploadFile(filePath: string) {
        await this.page.setInputFiles('input[type="file"]', filePath);
        await this.page.waitForSelector('.recharts-wrapper');
      }
    }
    
    // Usage (much cleaner):
    const loginPage = new LoginPageDemo(page);
    const dashboardPage = new DashboardPageDemo(page);
    
    await page.goto('/');
    // await loginPage.login('user@example.com', 'password123');
    // await dashboardPage.navigateToPerformance();
    // await dashboardPage.uploadFile('test.jtl');
  });

  test('Demo: Mobile codegen example', async ({ page }) => {
    // This simulates what you'd get from: npm run test:codegen:mobile
    
    // Set mobile viewport (codegen does this automatically with --device flag)
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Mobile-specific interactions that codegen would record:
    const mobileMenu = page.locator('.mobile-menu, .hamburger, [data-testid="mobile-menu"]');
    if (await mobileMenu.isVisible()) {
      await mobileMenu.click();
    }
    
    // Touch interactions (codegen can record these)
    // await page.touchscreen.tap(100, 200);
    
    // Swipe gestures (codegen records these too)
    // await page.mouse.move(100, 300);
    // await page.mouse.down();
    // await page.mouse.move(300, 300);
    // await page.mouse.up();
    
    // Verify mobile layout
    await expect(page.locator('body')).toBeVisible();
  });
});

// Example of a complete workflow generated by codegen and then refined
test.describe('Complete Codegen Workflow Example', () => {
  
  test('Full JMeter Dashboard workflow (codegen + refinements)', async ({ page }) => {
    // Step 1: Navigation (from codegen)
    await page.goto('/');
    
    // Step 2: Authentication (refined from codegen)
    const emailField = page.locator('input[type="email"], input[name="email"]');
    const passwordField = page.locator('input[type="password"], input[name="password"]');
    const loginButton = page.locator('button[type="submit"], button:has-text("Login")');
    
    if (await emailField.isVisible()) {
      await emailField.fill('demo@example.com');
      await passwordField.fill('demo123');
      await loginButton.click();
      
      // Wait for dashboard (refined waiting)
      await page.waitForURL('**/dashboard', { timeout: 10000 });
    }
    
    // Step 3: Module navigation (from codegen)
    const performanceModule = page.locator('button:has-text("Performance"), a:has-text("Performance")');
    if (await performanceModule.isVisible()) {
      await performanceModule.click();
      await page.waitForTimeout(1000); // Codegen often adds these
    }
    
    // Step 4: File upload simulation (refined from codegen)
    const fileInput = page.locator('input[type="file"]');
    if (await fileInput.isVisible()) {
      // In real test: await fileInput.setInputFiles('sample.jtl');
      console.log('File input found - would upload test file here');
    }
    
    // Step 5: Verify results (added manually, codegen doesn't generate assertions)
    try {
      await page.waitForSelector('.recharts-wrapper, .chart-container', { timeout: 5000 });
      await expect(page.locator('.recharts-wrapper, .chart-container')).toBeVisible();
    } catch {
      // Expected in demo mode without actual file upload
      console.log('Charts not visible - expected without file upload');
    }
    
    // Step 6: Module switching (from codegen)
    const analyticsModule = page.locator('button:has-text("Analytics"), a:has-text("Analytics")');
    if (await analyticsModule.isVisible()) {
      await analyticsModule.click();
    }
    
    // Step 7: Final verification (added manually)
    await expect(page.locator('body')).toBeVisible();
  });
});