import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;
  readonly errorMessage: Locator;
  readonly showPasswordButton: Locator;
  readonly loadingSpinner: Locator;
  readonly demoCredentials: Locator;

  constructor(page: Page) {
    super(page);
    
    // Selectors based on the actual LoginForm component
    this.emailInput = page.locator('input[name="email"]');
    this.passwordInput = page.locator('input[name="password"]');
    this.loginButton = page.locator('button[type="submit"]');
    this.registerLink = page.locator('button:has-text("Sign up")');
    this.errorMessage = page.locator('.bg-red-50 .text-red-700');
    this.showPasswordButton = page.locator('button[type="button"]:has(.w-5.h-5)');
    this.loadingSpinner = page.locator('.animate-spin');
    this.demoCredentials = page.locator('.bg-gray-50');
  }

  async goto(url: string = '/') {
    await this.page.goto(url);
    // Wait for login form to be visible
    await this.emailInput.waitFor({ state: 'visible' });
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    
    // Wait for either navigation to dashboard or error message
    try {
      await this.page.waitForURL('**/dashboard', { timeout: 5000 });
    } catch {
      // If navigation doesn't happen, wait for error message or loading to complete
      await this.page.waitForTimeout(2000);
    }
  }

  async loginWithValidCredentials() {
    // Use the demo credentials from the form
    await this.login('admin@example.com', 'password123');
  }

  async loginAsUser(userType: 'admin' | 'user' = 'user') {
    const credentials = {
      admin: { email: 'admin@example.com', password: 'password123' },
      user: { email: 'user@example.com', password: 'password123' }
    };
    
    await this.login(credentials[userType].email, credentials[userType].password);
  }

  async expectLoginError() {
    await this.errorMessage.waitFor({ state: 'visible' });
  }

  async expectLoginSuccess() {
    // Wait for navigation to dashboard or dashboard elements to appear
    await this.page.waitForURL('**/dashboard', { timeout: 10000 });
  }

  async goToRegister() {
    await this.registerLink.click();
  }

  async isLoginFormVisible() {
    return await this.emailInput.isVisible() && 
           await this.passwordInput.isVisible() && 
           await this.loginButton.isVisible();
  }

  async togglePasswordVisibility() {
    await this.showPasswordButton.click();
  }

  async isPasswordVisible() {
    const inputType = await this.passwordInput.getAttribute('type');
    return inputType === 'text';
  }

  async waitForLoadingToComplete() {
    await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10000 });
  }

  async getErrorMessage() {
    await this.errorMessage.waitFor({ state: 'visible' });
    return await this.errorMessage.textContent();
  }

  async isDemoCredentialsVisible() {
    return await this.demoCredentials.isVisible();
  }

  async getDemoCredentials() {
    const text = await this.demoCredentials.textContent();
    return text;
  }
}