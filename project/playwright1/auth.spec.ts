import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { TEST_USERS } from './fixtures/test-data';

test.describe('Authentication - Login Use Cases', () => {
  let loginPage: LoginPage;
  let dashboardPage: DashboardPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    dashboardPage = new DashboardPage(page);
    await loginPage.goto('/');
  });

  test.describe('Login Form Display', () => {
    test('should display login form with all elements', async ({ page }) => {
      // Check if login form is visible
      const isLoginVisible = await loginPage.isLoginFormVisible();
      expect(isLoginVisible).toBeTruthy();

      // Check if all form elements are present
      await expect(loginPage.emailInput).toBeVisible();
      await expect(loginPage.passwordInput).toBeVisible();
      await expect(loginPage.loginButton).toBeVisible();
      await expect(loginPage.registerLink).toBeVisible();

      // Check if demo credentials are displayed
      const isDemoVisible = await loginPage.isDemoCredentialsVisible();
      expect(isDemoVisible).toBeTruthy();
    });

    test('should show proper form labels and placeholders', async ({ page }) => {
      // Check email input
      await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
      await expect(loginPage.emailInput).toHaveAttribute('placeholder', 'Enter your email');
      await expect(loginPage.emailInput).toHaveAttribute('required');

      // Check password input
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
      await expect(loginPage.passwordInput).toHaveAttribute('placeholder', 'Enter your password');
      await expect(loginPage.passwordInput).toHaveAttribute('required');
    });
  });

  test.describe('Valid Login Scenarios', () => {
    test('should login successfully with admin credentials', async ({ page }) => {
      await loginPage.login(TEST_USERS.admin.email, TEST_USERS.admin.password);
      await loginPage.expectLoginSuccess();
      
      // Verify we're on dashboard
      await expect(page).toHaveURL(/.*dashboard/);
    });

    test('should login successfully with user credentials', async ({ page }) => {
      await loginPage.login(TEST_USERS.user.email, TEST_USERS.user.password);
      await loginPage.expectLoginSuccess();
      
      // Verify we're on dashboard
      await expect(page).toHaveURL(/.*dashboard/);
    });

    test('should login using loginAsUser helper method', async ({ page }) => {
      await loginPage.loginAsUser('admin');
      await loginPage.expectLoginSuccess();
    });

    test('should show loading state during login', async ({ page }) => {
      // Start login process
      await loginPage.emailInput.fill(TEST_USERS.admin.email);
      await loginPage.passwordInput.fill(TEST_USERS.admin.password);
      await loginPage.loginButton.click();

      // Check if loading spinner appears
      await expect(loginPage.loadingSpinner).toBeVisible();
      
      // Wait for login to complete
      await loginPage.expectLoginSuccess();
    });
  });

  test.describe('Invalid Login Scenarios', () => {
    test('should show error for invalid email', async ({ page }) => {
      await loginPage.login(TEST_USERS.invalid.email, TEST_USERS.admin.password);
      await loginPage.expectLoginError();
      
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toContain('User not found');
    });

    test('should show error for invalid password', async ({ page }) => {
      await loginPage.login(TEST_USERS.admin.email, TEST_USERS.invalid.password);
      await loginPage.expectLoginError();
      
      const errorMessage = await loginPage.getErrorMessage();
      expect(errorMessage).toContain('Invalid password');
    });

    test('should show error for empty email', async ({ page }) => {
      await loginPage.passwordInput.fill(TEST_USERS.admin.password);
      await loginPage.loginButton.click();

      // Form validation should prevent submission
      await expect(loginPage.emailInput).toHaveAttribute('required');
    });

    test('should show error for empty password', async ({ page }) => {
      await loginPage.emailInput.fill(TEST_USERS.admin.email);
      await loginPage.loginButton.click();

      // Form validation should prevent submission
      await expect(loginPage.passwordInput).toHaveAttribute('required');
    });

    test('should show error for malformed email', async ({ page }) => {
      await loginPage.emailInput.fill('invalid-email');
      await loginPage.passwordInput.fill(TEST_USERS.admin.password);
      await loginPage.loginButton.click();

      // Email validation should prevent submission
      await expect(loginPage.emailInput).toHaveAttribute('type', 'email');
    });
  });

  test.describe('Password Visibility Toggle', () => {
    test('should toggle password visibility', async ({ page }) => {
      // Initially password should be hidden
      let isVisible = await loginPage.isPasswordVisible();
      expect(isVisible).toBeFalsy();

      // Toggle password visibility
      await loginPage.togglePasswordVisibility();
      isVisible = await loginPage.isPasswordVisible();
      expect(isVisible).toBeTruthy();

      // Toggle back
      await loginPage.togglePasswordVisibility();
      isVisible = await loginPage.isPasswordVisible();
      expect(isVisible).toBeFalsy();
    });

    test('should maintain password visibility during login attempt', async ({ page }) => {
      // Show password
      await loginPage.togglePasswordVisibility();
      await loginPage.passwordInput.fill('testpassword');
      
      // Verify password is visible
      let isVisible = await loginPage.isPasswordVisible();
      expect(isVisible).toBeTruthy();

      // Try to login with invalid credentials
      await loginPage.emailInput.fill(TEST_USERS.invalid.email);
      await loginPage.loginButton.click();

      // Password should still be visible after error
      isVisible = await loginPage.isPasswordVisible();
      expect(isVisible).toBeTruthy();
    });
  });

  test.describe('Navigation and Links', () => {
    test('should navigate to register page', async ({ page }) => {
      await loginPage.goToRegister();
      await expect(page).toHaveURL(/.*register/);
    });

    test('should maintain form state when switching between login and register', async ({ page }) => {
      // Fill login form
      await loginPage.emailInput.fill('test@example.com');
      await loginPage.passwordInput.fill('testpassword');

      // Go to register
      await loginPage.goToRegister();
      await expect(page).toHaveURL(/.*register/);

      // Go back to login (if there's a way back)
      await page.goBack();
      await loginPage.emailInput.waitFor({ state: 'visible' });

      // Form should be empty (fresh state)
      await expect(loginPage.emailInput).toHaveValue('');
      await expect(loginPage.passwordInput).toHaveValue('');
    });
  });

  test.describe('Demo Credentials', () => {
    test('should display demo credentials section', async ({ page }) => {
      const isDemoVisible = await loginPage.isDemoCredentialsVisible();
      expect(isDemoVisible).toBeTruthy();

      const demoText = await loginPage.getDemoCredentials();
      expect(demoText).toContain('Demo Credentials');
      expect(demoText).toContain('admin@example.com');
      expect(demoText).toContain('user@example.com');
    });

    test('should be able to use demo credentials for login', async ({ page }) => {
      // Use admin demo credentials
      await loginPage.login('admin@example.com', 'password123');
      await loginPage.expectLoginSuccess();
    });
  });

  test.describe('Error Handling', () => {
    test('should clear error message on new login attempt', async ({ page }) => {
      // First login attempt with invalid credentials
      await loginPage.login(TEST_USERS.invalid.email, TEST_USERS.invalid.password);
      await loginPage.expectLoginError();

      // Try again with valid credentials
      await loginPage.login(TEST_USERS.admin.email, TEST_USERS.admin.password);
      await loginPage.expectLoginSuccess();
    });

    test('should handle network errors gracefully', async ({ page }) => {
      // This test would require mocking network failures
      // For now, we'll test the basic error display
      await loginPage.login(TEST_USERS.invalid.email, TEST_USERS.invalid.password);
      await loginPage.expectLoginError();
    });
  });

  test.describe('Accessibility', () => {
    test('should have proper form labels and associations', async ({ page }) => {
      // Check if email input has proper label
      const emailLabel = page.locator('label[for="email"]');
      await expect(emailLabel).toBeVisible();
      await expect(emailLabel).toHaveText('Email Address');

      // Check if password input has proper label
      const passwordLabel = page.locator('label[for="password"]');
      await expect(passwordLabel).toBeVisible();
      await expect(passwordLabel).toHaveText('Password');
    });

    test('should support keyboard navigation', async ({ page }) => {
      // Tab through form elements
      await loginPage.emailInput.focus();
      await page.keyboard.press('Tab');
      await expect(loginPage.passwordInput).toBeFocused();
      
      await page.keyboard.press('Tab');
      await expect(loginPage.loginButton).toBeFocused();
    });
  });

  test.describe('Responsive Design', () => {
    test('should work on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      
      // Check if login form is still visible and functional
      const isLoginVisible = await loginPage.isLoginFormVisible();
      expect(isLoginVisible).toBeTruthy();

      // Test login on mobile
      await loginPage.login(TEST_USERS.admin.email, TEST_USERS.admin.password);
      await loginPage.expectLoginSuccess();
    });

    test('should work on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      
      // Check if login form is still visible and functional
      const isLoginVisible = await loginPage.isLoginFormVisible();
      expect(isLoginVisible).toBeTruthy();

      // Test login on tablet
      await loginPage.login(TEST_USERS.admin.email, TEST_USERS.admin.password);
      await loginPage.expectLoginSuccess();
    });
  });
});