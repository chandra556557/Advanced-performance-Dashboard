# 🧪 Running Login Tests with Playwright

## Quick Start

### 1. Start the Development Server
```bash
# In the project root
npm run dev
```

### 2. Run All Login Tests
```bash
# Run all authentication tests
npm run test:e2e auth.spec.ts

# Run with UI mode (see browser actions)
npm run test:e2e:ui auth.spec.ts

# Run with headed mode (see browser window)
npm run test:e2e:headed auth.spec.ts
```

## Test Categories

### 🔍 **Login Form Display Tests**
- Form elements visibility
- Labels and placeholders
- Demo credentials display

### ✅ **Valid Login Scenarios**
- Admin login
- User login
- Loading states
- Helper methods

### ❌ **Invalid Login Scenarios**
- Invalid email
- Invalid password
- Empty fields
- Malformed email

### 👁️ **Password Visibility Toggle**
- Toggle functionality
- State persistence

### 🔗 **Navigation and Links**
- Register page navigation
- Form state management

### 📱 **Responsive Design**
- Mobile viewport
- Tablet viewport

### ♿ **Accessibility**
- Form labels
- Keyboard navigation

## Running Specific Test Categories

### Run Only Valid Login Tests
```bash
npx playwright test auth.spec.ts --grep "Valid Login"
```

### Run Only Error Handling Tests
```bash
npx playwright test auth.spec.ts --grep "Invalid Login"
```

### Run Only UI Tests
```bash
npx playwright test auth.spec.ts --grep "Form Display"
```

### Run Only Mobile Tests
```bash
npx playwright test auth.spec.ts --grep "mobile"
```

## Debugging Tests

### Debug Mode
```bash
# Run in debug mode with browser open
npx playwright test auth.spec.ts --debug
```

### Step by Step Debugging
```bash
# Run with headed mode and slow down
npx playwright test auth.spec.ts --headed --slowmo=1000
```

### View Test Report
```bash
# Generate and view HTML report
npm run test:e2e:report
```

## Test Data

### Valid Credentials
- **Admin**: `admin@example.com` / `password123`
- **User**: `user@example.com` / `password123`

### Invalid Credentials
- **Invalid**: `invalid@example.com` / `wrongpassword`

## Common Issues and Solutions

### 1. Port Already in Use
```bash
# Kill process using port 3001 (backend)
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Kill process using port 5173 (frontend)
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### 2. Tests Failing Due to Network Issues
```bash
# Increase timeout for slow connections
npx playwright test auth.spec.ts --timeout=30000
```

### 3. Browser Not Found
```bash
# Install browsers
npx playwright install
```

### 4. Visual Regression Issues
```bash
# Update screenshots
npx playwright test auth.spec.ts --update-snapshots
```

## Continuous Integration

### GitHub Actions Example
```yaml
name: Login Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - run: npm run test:e2e auth.spec.ts
```

## Performance Testing

### Run Tests in Parallel
```bash
# Run tests in parallel (default)
npx playwright test auth.spec.ts --workers=4
```

### Run Tests Sequentially
```bash
# Run tests one by one
npx playwright test auth.spec.ts --workers=1
```

## Custom Test Scenarios

### Add New Test User
1. Update `fixtures/test-data.ts`
2. Add new user credentials
3. Create test case in `auth.spec.ts`

### Test Different Browsers
```bash
# Test on different browsers
npx playwright test auth.spec.ts --project=chromium
npx playwright test auth.spec.ts --project=firefox
npx playwright test auth.spec.ts --project=webkit
```

## Best Practices

1. **Always start with a clean state** - Use `beforeEach` to navigate to login page
2. **Use descriptive test names** - Make it clear what each test validates
3. **Test both positive and negative scenarios** - Valid and invalid credentials
4. **Test accessibility** - Keyboard navigation and screen readers
5. **Test responsive design** - Different viewport sizes
6. **Use page objects** - Keep selectors in LoginPage class
7. **Handle async operations** - Wait for loading states and navigation
8. **Clean up after tests** - Logout if needed

## Troubleshooting

### Test Hangs
- Check if development server is running
- Verify ports are not in use
- Check browser console for errors

### Selector Issues
- Use browser dev tools to verify selectors
- Update LoginPage class if UI changes
- Use `data-testid` attributes for stable selectors

### Timing Issues
- Increase timeouts for slow environments
- Add explicit waits for dynamic content
- Use `waitFor` instead of `waitForTimeout`
