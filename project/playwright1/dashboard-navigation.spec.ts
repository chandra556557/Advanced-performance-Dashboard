import { test, expect } from '@playwright/test';
import { DashboardPage } from './pages/DashboardPage';
import { TestHelpers } from './utils/test-helpers';
import { MODULE_NAMES } from './fixtures/test-data';

test.describe('Dashboard Navigation', () => {
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    dashboardPage = new DashboardPage(page);
    await TestHelpers.loginAsUser(page, 'user');
  });

  test('should load dashboard with all navigation elements', async ({ page }) => {
    await dashboardPage.expectDashboardLoaded();
    await expect(dashboardPage.navbar).toBeVisible();
    await expect(dashboardPage.mainContent).toBeVisible();
  });

  test('should navigate between modules', async ({ page }) => {
    // Test navigation to different modules
    const modulesToTest = ['performance', 'analytics', 'comparison'] as const;
    
    for (const module of modulesToTest) {
      await dashboardPage.navigateToModule(module);
      await TestHelpers.expectModuleLoaded(page, module);
    }
  });

  test('should show file upload area in performance module', async ({ page }) => {
    await dashboardPage.navigateToModule('performance');
    await dashboardPage.expectFileUploadArea();
  });

  test('should handle module switching without errors', async ({ page }) => {
    // Switch between modules rapidly
    await dashboardPage.navigateToModule('performance');
    await dashboardPage.navigateToModule('analytics');
    await dashboardPage.navigateToModule('performance');
    
    // Should still work properly
    await dashboardPage.expectDashboardLoaded();
    await TestHelpers.expectNoConsoleErrors(page);
  });

  test('should be responsive on mobile viewport', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await dashboardPage.expectDashboardLoaded();
    
    // Check if mobile navigation works
    const mobileMenu = page.locator('.mobile-menu, .hamburger-menu, [data-testid="mobile-menu"]');
    if (await mobileMenu.isVisible()) {
      await mobileMenu.click();
    }
    
    // Take screenshot for visual verification
    await TestHelpers.takeFullPageScreenshot(page, 'mobile-dashboard');
  });

  test('should maintain state when navigating between modules', async ({ page }) => {
    // Upload a file in performance module
    const jtlFile = await TestHelpers.createSampleJTLFile();
    
    await dashboardPage.navigateToModule('performance');
    await TestHelpers.simulateFileUpload(page, jtlFile);
    
    // Navigate to analytics
    await dashboardPage.navigateToModule('analytics');
    
    // Should show analysis data
    await TestHelpers.expectPerformanceMetrics(page);
    
    // Cleanup
    await TestHelpers.cleanupTestFiles();
  });
});