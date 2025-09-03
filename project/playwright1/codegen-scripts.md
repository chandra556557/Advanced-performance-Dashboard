# 🎭 Playwright Codegen Scripts for JMeter Dashboard

## 🚀 **Quick Start Commands**

Copy and paste these commands to start using codegen with your JMeter Dashboard:

### **1. Basic Recording**
```bash
# Start your app first
npm run dev

# Then in another terminal, start recording
npx playwright codegen http://localhost:5173
```

### **2. Record Login and Save Authentication**
```bash
# Record login flow and save authentication state
npx playwright codegen --save-storage=jmeter-auth.json http://localhost:5173

# Actions to perform:
# 1. Fill email field
# 2. Fill password field  
# 3. Click login button
# 4. Wait for dashboard to load
# 5. Close browser (auth state is saved)
```

### **3. Record Main Features (Using Saved Auth)**
```bash
# Use saved authentication to record main features
npx playwright codegen --load-storage=jmeter-auth.json http://localhost:5173

# Actions to record:
# 1. Navigate to Performance module
# 2. Upload JTL file
# 3. Wait for analysis
# 4. Check different charts
# 5. Navigate to other modules
```

### **4. Mobile Testing**
```bash
# Record mobile interactions
npx playwright codegen --device="iPhone 12" http://localhost:5173

# Record tablet interactions
npx playwright codegen --device="iPad Pro" http://localhost:5173
```

### **5. Slow Motion Recording (Better for Learning)**
```bash
# Record with slow motion to see what's happening
npx playwright codegen --headed --slowmo=1000 http://localhost:5173
```

## 🎯 **Specific Scenarios for Your JMeter Dashboard**

### **Scenario 1: Complete User Journey**
```bash
npx playwright codegen --headed --slowmo=500 http://localhost:5173
```
**Record this workflow:**
1. Login with credentials
2. Navigate to Performance module
3. Upload a JTL file
4. Wait for analysis to complete
5. View different charts (response time, throughput, errors)
6. Navigate to Analytics module
7. Check advanced metrics
8. Navigate to Comparison module
9. Add test for comparison
10. Export results

### **Scenario 2: Error Handling**
```bash
npx playwright codegen http://localhost:5173
```
**Record error scenarios:**
1. Try login with wrong credentials
2. Try uploading invalid file
3. Test network error handling
4. Test empty state handling

### **Scenario 3: Admin Features**
```bash
npx playwright codegen --save-storage=admin-auth.json http://localhost:5173
```
**Record admin-specific actions:**
1. Login as admin user
2. Access admin panel
3. Manage users
4. Configure settings
5. View system metrics

## 🛠️ **Advanced Codegen Techniques**

### **1. Generate Different Test Formats**
```bash
# Generate standard Playwright test
npx playwright codegen --target=test http://localhost:5173

# Generate with custom test framework
npx playwright codegen --target=jest http://localhost:5173
```

### **2. Custom Viewport Recording**
```bash
# Record with specific screen size
npx playwright codegen --viewport-size=1920,1080 http://localhost:5173

# Record with small screen
npx playwright codegen --viewport-size=800,600 http://localhost:5173
```

### **3. Record with Browser Context Options**
```bash
# Record with specific browser settings
npx playwright codegen --browser-option="--disable-web-security" http://localhost:5173
```

## 📝 **Step-by-Step Codegen Workflow**

### **Step 1: Prepare Environment**
```bash
# Terminal 1: Start your JMeter Dashboard
cd "c:\Users\Chandra.Nannapaneni\Downloads\project-bolt-sb1-9m3eldky (8)\project"
npm run dev
```

### **Step 2: Start Recording**
```bash
# Terminal 2: Start codegen
npx playwright codegen http://localhost:5173
```

### **Step 3: Record Actions**
1. **Browser Window**: Interact with your app normally
2. **Inspector Window**: Watch code being generated
3. **Record Button**: Toggle recording on/off
4. **Selector Tool**: Pick elements to get selectors

### **Step 4: Copy and Refactor**
1. Copy generated code from inspector
2. Create new test file or add to existing
3. Refactor into page object methods
4. Add proper assertions and error handling

## 🎨 **Converting Codegen Output**

### **Raw Codegen Output:**
```typescript
await page.goto('http://localhost:5173/');
await page.fill('input[name="email"]', 'user@example.com');
await page.fill('input[name="password"]', 'password123');
await page.click('button[type="submit"]');
await page.waitForURL('**/dashboard');
await page.click('button:has-text("Performance")');
await page.setInputFiles('input[type="file"]', 'sample.jtl');
await page.waitForSelector('.recharts-wrapper');
```

### **Refactored into Page Objects:**
```typescript
// In your test file
test('Complete workflow', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);
  
  await loginPage.goto();
  await loginPage.login('user@example.com', 'password123');
  await dashboardPage.navigateToModule('performance');
  await dashboardPage.uploadFile('sample.jtl');
  await dashboardPage.expectAnalysisResults();
});
```

## 🔍 **Codegen Inspector Features**

### **1. Locator Playground**
- Click "Pick locator" button
- Click any element in your app
- Get the best selector for that element
- Test and modify selectors in real-time

### **2. Recording Controls**
- **Record**: Start/stop recording interactions
- **Clear**: Clear all generated code
- **Copy**: Copy code to clipboard
- **Preserve log**: Keep previous recordings

### **3. Assertion Generation**
- Right-click elements to generate assertions
- Choose from various assertion types
- Automatically generate expect statements

## 💡 **Pro Tips for JMeter Dashboard**

### **1. Record in Logical Chunks**
Don't record everything in one session. Break it down:
- **Session 1**: Login flow
- **Session 2**: File upload and analysis
- **Session 3**: Module navigation
- **Session 4**: Chart interactions
- **Session 5**: Export functionality

### **2. Use Saved Authentication**
```bash
# First session: Record and save login
npx playwright codegen --save-storage=auth.json http://localhost:5173

# Subsequent sessions: Use saved auth
npx playwright codegen --load-storage=auth.json http://localhost:5173
```

### **3. Generate Selectors for Complex Elements**
Use codegen to find selectors for:
- Dynamic chart elements
- Complex form controls
- Modal dialogs
- Dropdown menus
- File upload areas

### **4. Record Different User Roles**
```bash
# Admin user
npx playwright codegen --save-storage=admin.json http://localhost:5173

# Regular user
npx playwright codegen --save-storage=user.json http://localhost:5173

# Viewer role
npx playwright codegen --save-storage=viewer.json http://localhost:5173
```

## 🚀 **Quick Commands Reference**

```bash
# Basic recording
npx playwright codegen http://localhost:5173

# With authentication
npx playwright codegen --load-storage=auth.json http://localhost:5173

# Mobile device
npx playwright codegen --device="iPhone 12" http://localhost:5173

# Slow motion
npx playwright codegen --slowmo=1000 http://localhost:5173

# Headed mode
npx playwright codegen --headed http://localhost:5173

# Generate test format
npx playwright codegen --target=test http://localhost:5173

# Custom viewport
npx playwright codegen --viewport-size=1280,720 http://localhost:5173
```

## 🎯 **Next Steps**

1. **Start Your App**: `npm run dev`
2. **Try Basic Codegen**: `npx playwright codegen http://localhost:5173`
3. **Record Login**: Save authentication state
4. **Record Main Features**: File upload, analysis, navigation
5. **Copy Generated Code**: Add to your test files
6. **Refactor to Page Objects**: Organize into maintainable structure
7. **Add Assertions**: Enhance with proper validations

Codegen is your best friend for quickly creating test foundations that you can then enhance and organize!