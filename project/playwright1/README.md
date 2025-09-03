# Playwright E2E Tests for JMeter Dashboard

This directory contains end-to-end tests for the JMeter Dashboard application using Playwright.

## Test Structure

- `dashboard.spec.ts` - Tests for main dashboard functionality
- `file-upload.spec.ts` - Tests for JTL/CSV file upload features
- `performance-analysis.spec.ts` - Tests for performance metrics and analysis
- `test-comparison.spec.ts` - Tests for test comparison features
- `example.spec.ts` - Basic example tests (can be removed in production)

## Running Tests

### Prerequisites
Make sure you have installed Playwright and its browsers:
```bash
npm install
npx playwright install
```

### Available Test Commands

```bash
# Run all tests
npm run test:e2e

# Run tests with UI mode (interactive)
npm run test:e2e:ui

# Run tests in headed mode (see browser)
npm run test:e2e:headed

# Debug tests
npm run test:e2e:debug

# Show test report
npm run test:e2e:report

# Run specific test file
npx playwright test dashboard.spec.ts

# Run tests in specific browser
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

### Test Configuration

The tests are configured in `playwright.config.ts` with the following settings:

- **Base URL**: http://localhost:5173 (Vite dev server)
- **Browsers**: Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari
- **Test Directory**: `./playwright1`
- **Reports**: HTML reports generated in `playwright-report/`
- **Screenshots**: Taken on failure
- **Videos**: Recorded on failure
- **Traces**: Collected on retry

### Writing New Tests

1. Create a new `.spec.ts` file in the `playwright1` directory
2. Import the test utilities:
   ```typescript
   import { test, expect } from '@playwright/test';
   ```
3. Write your tests using the Playwright API
4. Use descriptive test names and group related tests with `test.describe()`

### Test Data

For tests that require JTL files, you can:
1. Create mock data within the test
2. Use fixture files (create a `fixtures/` subdirectory)
3. Generate test data programmatically

### Best Practices

1. **Page Object Model**: Consider creating page objects for complex interactions
2. **Test Isolation**: Each test should be independent
3. **Selectors**: Use data-testid attributes for reliable element selection
4. **Assertions**: Use Playwright's built-in assertions for better error messages
5. **Waiting**: Use `page.waitForLoadState()` and other wait methods appropriately

### Debugging

- Use `--debug` flag to step through tests
- Add `await page.pause()` to pause execution
- Use browser dev tools with `--headed` mode
- Check screenshots and videos in `test-results/` directory

### CI/CD Integration

The tests are configured to work in CI environments:
- Retries are enabled on CI
- Parallel execution is disabled on CI for stability
- HTML reports are generated for test results