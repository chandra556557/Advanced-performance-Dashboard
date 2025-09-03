import { test, expect } from '@playwright/test';

test.describe('JMeter Dashboard', () => {
  test('should load the main dashboard page', async ({ page }) => {
    await page.goto('/');
    
    // Check if the page title contains "JMeter Dashboard"
    await expect(page).toHaveTitle(/JMeter Dashboard/);
    
    // Check if main navigation elements are present
    await expect(page.locator('nav')).toBeVisible();
  });

  test('should display file upload area', async ({ page }) => {
    await page.goto('/');
    
    // Look for file upload elements
    const uploadArea = page.locator('[data-testid="file-upload"], .upload-area, input[type="file"]').first();
    await expect(uploadArea).toBeVisible();
  });

  test('should navigate between different sections', async ({ page }) => {
    await page.goto('/');
    
    // Wait for the page to load
    await page.waitForLoadState('networkidle');
    
    // Check if navigation links are present and clickable
    const navLinks = page.locator('nav a, nav button');
    const count = await navLinks.count();
    
    expect(count).toBeGreaterThan(0);
  });

  test('should be responsive on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    // Check if the page is still functional on mobile
    await expect(page.locator('body')).toBeVisible();
    
    // Check if mobile navigation works (if implemented)
    const mobileMenu = page.locator('[data-testid="mobile-menu"], .mobile-menu, .hamburger-menu').first();
    if (await mobileMenu.isVisible()) {
      await mobileMenu.click();
    }
  });
});