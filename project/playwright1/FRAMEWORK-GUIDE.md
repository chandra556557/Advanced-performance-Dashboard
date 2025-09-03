# 🎭 Playwright Testing Framework for JMeter Dashboard

## 🏗️ **Recommended Framework Architecture**

### **Page Object Model (POM) + Component Testing Hybrid**

This framework is specifically designed for your JMeter Dashboard application with its complex UI, authentication system, and data visualization components.

## 📁 **Framework Structure**

```
playwright1/
├── pages/                    # Page Object Models
│   ├── BasePage.ts          # Base class with common methods
│   ├── LoginPage.ts         # Authentication pages
│   ├── DashboardPage.ts     # Main dashboard navigation
│   └── PerformanceAnalysisPage.ts  # Performance analysis specific
├── fixtures/                # Test data and configurations
│   └── test-data.ts         # Sample data, users, expected values
├── utils/                   # Helper utilities
│   └── test-helpers.ts      # Common test operations
├── test-files/              # Generated test files (auto-created)
├── screenshots/             # Test screenshots (auto-created)
├── *.spec.ts               # Test files
└── README.md               # Documentation
```

## 🎯 **Why This Framework is Perfect for Your Project**

### ✅ **Matches Your Application Architecture**

1. **Multi-Module Design**: Your app has performance, real-time, analytics, AI insights modules
2. **Authentication System**: Built-in user management with roles and permissions
3. **Complex Data Visualization**: Recharts integration with dynamic content
4. **File Upload Processing**: JTL/CSV file analysis workflow
5. **Progressive Web App**: Modern web application with offline capabilities

### ✅ **Framework Benefits**

1. **Maintainable**: Page objects separate UI logic from test logic
2. **Reusable**: Common operations in helper classes
3. **Scalable**: Easy to add new pages and components
4. **Reliable**: Robust waiting strategies for dynamic content
5. **Comprehensive**: Covers authentication, navigation, file upload, data analysis

## 🚀 **Getting Started**

### **1. Run Example Tests**

```bash
# Run the working example test
npm run test:e2e example.spec.ts

# Run authentication tests
npm run test:e2e auth.spec.ts

# Run all tests with UI mode
npm run test:e2e:ui
```

### **2. Customize for Your Application**

1. **Update Selectors**: Modify page objects to match your actual UI elements
2. **Add Test Data**: Update `fixtures/test-data.ts` with your test users
3. **Configure Authentication**: Adjust login flow in `LoginPage.ts`
4. **Add Data Attributes**: Add `data-testid` attributes to your React components

## 📝 **Test File Examples**

### **Authentication Tests** (`auth.spec.ts`)
```typescript
test('should login with valid credentials', async ({ page }) => {
  await loginPage.login(TEST_USERS.user.email, TEST_USERS.user.password);
  await dashboardPage.expectDashboardLoaded();
});
```

### **File Upload Tests** (`file-upload-pom.spec.ts`)
```typescript
test('should upload and analyze JTL file', async ({ page }) => {
  const jtlFile = await TestHelpers.createSampleJTLFile();
  await dashboardPage.uploadJTLFile(jtlFile);
  await dashboardPage.expectAnalysisResults();
});
```

### **Navigation Tests** (`dashboard-navigation.spec.ts`)
```typescript
test('should navigate between modules', async ({ page }) => {
  const modules = ['performance', 'analytics', 'comparison'];
  for (const module of modules) {
    await dashboardPage.navigateToModule(module);
    await TestHelpers.expectModuleLoaded(page, module);
  }
});
```

## 🔧 **Customization Guide**

### **1. Update Page Objects**

Modify selectors in page objects to match your actual UI:

```typescript
// In DashboardPage.ts
this.performanceTab = page.locator('[data-testid="performance-tab"]');
this.fileUploadArea = page.locator('[data-testid="file-upload-area"]');
```

### **2. Add Data Test IDs**

Add to your React components:

```jsx
// In your React components
<button data-testid="upload-button">Upload File</button>
<div data-testid="performance-metrics">...</div>
<nav data-testid="main-navigation">...</nav>
```

### **3. Configure Test Users**

Update `fixtures/test-data.ts`:

```typescript
export const TEST_USERS = {
  admin: {
    email: 'your-admin@company.com',
    password: 'your-admin-password',
    role: 'admin'
  }
};
```

### **4. Add New Page Objects**

Create new page objects for additional modules:

```typescript
// ComparisonPage.ts
export class ComparisonPage extends BasePage {
  readonly addTestButton: Locator;
  readonly comparisonChart: Locator;
  
  constructor(page: Page) {
    super(page);
    this.addTestButton = page.locator('[data-testid="add-test"]');
    this.comparisonChart = page.locator('.comparison-chart');
  }
}
```

## 🎨 **Advanced Features**

### **1. Visual Testing**
```typescript
await TestHelpers.takeFullPageScreenshot(page, 'dashboard-loaded');
```

### **2. Performance Monitoring**
```typescript
await TestHelpers.expectNoConsoleErrors(page);
await TestHelpers.expectNetworkRequests(page, ['/api/analyze']);
```

### **3. Mobile Testing**
```typescript
await page.setViewportSize({ width: 375, height: 667 });
await dashboardPage.expectDashboardLoaded();
```

### **4. File Upload Testing**
```typescript
const jtlFile = await TestHelpers.createSampleJTLFile();
await TestHelpers.simulateFileUpload(page, jtlFile);
```

## 🔍 **Test Scenarios Covered**

1. **Authentication Flow**
   - Login/logout
   - Role-based access
   - Session management

2. **File Upload & Analysis**
   - JTL file processing
   - CSV file processing
   - Large file handling
   - Error handling

3. **Dashboard Navigation**
   - Module switching
   - State persistence
   - Mobile responsiveness

4. **Data Visualization**
   - Chart rendering
   - Metric calculations
   - Filter functionality

5. **Performance Analysis**
   - Response time analysis
   - Throughput calculations
   - Error rate validation

## 🚀 **Running Tests**

```bash
# Development
npm run test:e2e:headed    # See browser actions
npm run test:e2e:debug     # Debug mode
npm run test:e2e:ui        # Interactive UI mode

# CI/CD
npm run test:e2e           # Headless mode
npm run test:e2e:report    # View HTML report

# Specific tests
npx playwright test auth.spec.ts
npx playwright test --grep "file upload"
```

## 📊 **Reports & Debugging**

- **HTML Report**: `playwright-report/index.html`
- **Screenshots**: `test-results/` directory
- **Videos**: `test-results/` directory
- **Traces**: Use `npx playwright show-trace` for detailed debugging

## 🎯 **Next Steps**

1. **Start Development Server**: `npm run dev`
2. **Run Basic Tests**: `npm run test:e2e auth.spec.ts`
3. **Customize Selectors**: Update page objects to match your UI
4. **Add Test Data**: Configure your test users and sample files
5. **Expand Coverage**: Add tests for specific features

This framework provides a solid foundation for testing your JMeter Dashboard application with maintainable, scalable, and reliable test automation.