# 🎭 Playwright Codegen Complete Guide

## What is Codegen?

Playwright Codegen is an interactive tool that records your browser actions and generates test code automatically. It opens two windows:
1. **Browser Window** - Where you perform actions
2. **Code Window** - Shows the generated test code in real-time

## 🚀 Quick Start

### 1. Basic Codegen
```bash
# Start codegen with your app
npm run test:codegen

# Or directly with playwright
npx playwright codegen http://localhost:5173
```

### 2. Codegen with Authentication
```bash
# Record with saved authentication state
npm run test:codegen:auth

# This saves login state to auth.json for reuse
```

### 3. Mobile Codegen
```bash
# Record on mobile viewport
npm run test:codegen:mobile

# Records interactions on iPhone 12 viewport
```

### 4. Slow Motion Codegen
```bash
# Record with slow motion for better visibility
npm run test:codegen:slow

# Useful for debugging and learning
```

## 📁 Where Codegen Files Are Saved

### **Generated Test Files**
By default, codegen creates files in your project root:
- `tests/example.spec.ts` - Basic test file
- `auth.json` - Saved authentication state
- `playwright-report/` - Test reports and traces

### **Custom Output Location**
```bash
# Save to specific file
npx playwright codegen --output=playwright1/my-recorded-test.spec.ts http://localhost:5173

# Save to specific directory
npx playwright codegen --output=playwright1/recorded/ http://localhost:5173
```

## 🎯 Step-by-Step Codegen Process

### **Step 1: Start Codegen**
```bash
npm run test:codegen
```

### **Step 2: Perform Actions**
In the browser window:
1. Navigate to your login page
2. Fill in credentials
3. Click login button
4. Navigate through dashboard
5. Perform any actions you want to test

### **Step 3: Copy Generated Code**
The code window shows real-time generated code:
```typescript
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('textbox', { name: 'Email Address' }).fill('admin@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.getByRole('link', { name: 'Performance' }).click();
});
```

### **Step 4: Save and Refactor**
1. Copy the generated code
2. Paste into your test file
3. Refactor for better structure
4. Add assertions and error handling

## 🔧 Advanced Codegen Options

### **Codegen with Different Browsers**
```bash
# Chrome
npx playwright codegen --browser=chromium http://localhost:5173

# Firefox
npx playwright codegen --browser=firefox http://localhost:5173

# Safari
npx playwright codegen --browser=webkit http://localhost:5173
```

### **Codegen with Custom Viewport**
```bash
# Desktop
npx playwright codegen --viewport-size=1920,1080 http://localhost:5173

# Mobile
npx playwright codegen --viewport-size=375,667 http://localhost:5173

# Tablet
npx playwright codegen --viewport-size=768,1024 http://localhost:5173
```

### **Codegen with Authentication State**
```bash
# First, login manually and save state
npx playwright codegen --save-storage=auth.json http://localhost:5173

# Later, use saved state
npx playwright codegen --load-storage=auth.json http://localhost:5173
```

### **Codegen with Custom Language**
```bash
# Generate Python code
npx playwright codegen --lang=python http://localhost:5173

# Generate Java code
npx playwright codegen --lang=java http://localhost:5173

# Generate C# code
npx playwright codegen --lang=csharp http://localhost:5173
```

## 📝 Codegen Best Practices

### **1. Plan Your Test Flow**
Before starting codegen:
- Know what user journey you want to test
- Identify key interactions and assertions
- Plan error scenarios to test

### **2. Use Descriptive Actions**
- Click on specific elements, not generic areas
- Use meaningful test data
- Navigate through realistic user paths

### **3. Add Assertions**
After recording, add assertions:
```typescript
// Generated code
await page.getByRole('button', { name: 'Sign In' }).click();

// Add assertions
await expect(page).toHaveURL(/.*dashboard/);
await expect(page.getByText('Welcome')).toBeVisible();
```

### **4. Refactor for Maintainability**
```typescript
// Before (generated)
await page.getByRole('textbox', { name: 'Email Address' }).fill('admin@example.com');

// After (refactored)
await loginPage.emailInput.fill(TEST_USERS.admin.email);
```

## 🎨 Codegen Examples

### **Example 1: Login Flow**
```bash
# Start codegen
npm run test:codegen

# In browser:
# 1. Go to login page
# 2. Enter email: admin@example.com
# 3. Enter password: password123
# 4. Click Sign In
# 5. Verify dashboard loads
```

**Generated Code:**
```typescript
test('login flow', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  await page.getByRole('textbox', { name: 'Email Address' }).fill('admin@example.com');
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: 'Sign In' }).click();
  
  // Add assertions
  await expect(page).toHaveURL(/.*dashboard/);
  await expect(page.getByText('Dashboard')).toBeVisible();
});
```

### **Example 2: File Upload Flow**
```bash
# Start codegen
npm run test:codegen

# In browser:
# 1. Login
# 2. Navigate to file upload
# 3. Select JTL file
# 4. Click upload
# 5. Wait for analysis
```

**Generated Code:**
```typescript
test('file upload flow', async ({ page }) => {
  await page.goto('http://localhost:5173/');
  // ... login steps ...
  
  await page.getByRole('link', { name: 'File Upload' }).click();
  await page.setInputFiles('input[type="file"]', 'path/to/test.jtl');
  await page.getByRole('button', { name: 'Upload' }).click();
  
  // Add assertions
  await expect(page.getByText('Analysis Complete')).toBeVisible();
});
```

## 🔍 Troubleshooting Codegen

### **Common Issues**

#### **1. Codegen Not Starting**
```bash
# Check if development server is running
npm run dev

# Check if port is available
netstat -ano | findstr :5173
```

#### **2. Generated Selectors Are Fragile**
```typescript
// Bad (fragile)
await page.locator('div:nth-child(3) > button').click();

// Good (stable)
await page.getByRole('button', { name: 'Sign In' }).click();
```

#### **3. Missing Assertions**
Always add assertions after recording:
```typescript
// Add these after generated code
await expect(page).toHaveURL(/.*dashboard/);
await expect(page.getByText('Welcome')).toBeVisible();
```

### **Debugging Codegen**
```bash
# Run with headed mode for debugging
npx playwright codegen --headed http://localhost:5173

# Run with slow motion
npx playwright codegen --slowmo=1000 http://localhost:5173
```

## 📊 Codegen Workflow

### **Complete Workflow Example**

1. **Plan Test Scenario**
   ```bash
   # Plan: Test login with invalid credentials
   ```

2. **Start Codegen**
   ```bash
   npm run test:codegen
   ```

3. **Record Actions**
   ```bash
   # In browser:
   # - Enter invalid email
   # - Enter wrong password
   # - Click login
   # - Verify error message
   ```

4. **Copy Generated Code**
   ```typescript
   test('invalid login', async ({ page }) => {
     await page.goto('http://localhost:5173/');
     await page.getByRole('textbox', { name: 'Email Address' }).fill('invalid@example.com');
     await page.getByLabel('Password').fill('wrongpassword');
     await page.getByRole('button', { name: 'Sign In' }).click();
   });
   ```

5. **Add Assertions and Refactor**
   ```typescript
   test('invalid login', async ({ page }) => {
     await page.goto('http://localhost:5173/');
     await page.getByRole('textbox', { name: 'Email Address' }).fill('invalid@example.com');
     await page.getByLabel('Password').fill('wrongpassword');
     await page.getByRole('button', { name: 'Sign In' }).click();
     
     // Add assertions
     await expect(page.getByText('User not found')).toBeVisible();
     await expect(page).toHaveURL('http://localhost:5173/');
   });
   ```

6. **Save to Test File**
   ```bash
   # Save to playwright1/invalid-login.spec.ts
   ```

## 🎯 Tips for Better Codegen

1. **Use Stable Selectors**: Prefer `getByRole`, `getByLabel`, `getByText` over CSS selectors
2. **Add Wait Conditions**: Codegen doesn't always add proper waits
3. **Test Error Scenarios**: Record both success and failure paths
4. **Use Realistic Data**: Use test data that matches your application
5. **Record Complete Flows**: Don't stop mid-flow, complete the user journey
6. **Add Assertions**: Always add assertions after recording
7. **Refactor for Reusability**: Convert to page objects for maintainability

## 📁 File Locations Summary

| File Type | Default Location | Custom Location |
|-----------|------------------|-----------------|
| Generated Tests | `tests/example.spec.ts` | `--output=path/to/file.spec.ts` |
| Auth State | `auth.json` | `--save-storage=path/to/auth.json` |
| Test Reports | `playwright-report/` | `--reporter=html:path/to/report` |
| Screenshots | `test-results/` | `--screenshot=path/to/screenshots` |
| Videos | `test-results/` | `--video=path/to/videos` |

This guide should help you master Playwright codegen for efficient test creation! 🚀