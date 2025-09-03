# Chart Visibility Debug Guide - Custom PDF Export

## 🔍 **Debugging Chart Visibility Issues**

The improved custom PDF export now includes extensive debugging to help identify why charts might not appear in the PDF. Here's how to troubleshoot:

## 📋 **Step 1: Enable Browser Console Logging**

1. **Open Developer Tools**: Press `F12` in your browser
2. **Go to Console Tab**: Click on "Console" 
3. **Clear Console**: Click the clear button (🗑️) to start fresh
4. **Export PDF**: Click the "Custom PDF" button
5. **Watch Console Messages**: Look for detailed logging

## 🔍 **Expected Console Output**

When the export works correctly, you should see:

```
Found 4 clickable headers
Expanded section: Response Time Over Time
Expanded section: Throughput & Active Threads  
Expanded section: Request Statistics
Expanded section: Error Analysis
Expanded 4 sections
✓ Found Overview section
  - Contains 0 chart/table elements
✓ Found Response Time section
  - Contains 1 chart/table elements
  - Section visible: true
✓ Found Throughput section
  - Contains 1 chart/table elements
  - Section visible: true
✓ Found Statistics section
  - Contains 1 chart/table elements
  - Section visible: true
✓ Found Errors section
  - Contains 1 chart/table elements
  - Section visible: true
Capturing Response Time section...
Found 1 charts in Response Time section
Response Time section visible: true, height: 456
Response Time canvas size: 1200x456
Capturing Throughput section...
Found 1 charts in Throughput section
Throughput section visible: true, height: 456
Throughput canvas size: 1200x456
Capturing Statistics section...
Found 1 tables in Statistics section
Statistics section visible: true, height: 400
Statistics canvas size: 1200x400
Capturing Error Analysis section...
Found 1 charts in Error Analysis section
Error Analysis section visible: true, height: 350
Error Analysis canvas size: 1200x350
```

## 🚨 **Common Issues & Solutions**

### **Issue 1: "Found 0 clickable headers" or "Expanded 0 sections"**

**Symptoms**: Console shows no sections were expanded
**Cause**: Section headers not found or different structure

**Solutions**:
1. **Manual Expansion**: Before clicking "Custom PDF", manually expand all sections by clicking their headers
2. **Check Section Structure**: Run this in console to verify sections exist:
   ```javascript
   console.log('Clickable headers:', document.querySelectorAll('.cursor-pointer').length);
   document.querySelectorAll('.cursor-pointer').forEach((header, i) => {
     console.log(`Header ${i}:`, header.textContent?.trim());
   });
   ```

### **Issue 2: "Section visible: false" or "height: 0"**

**Symptoms**: Sections found but not visible
**Cause**: Sections are collapsed or hidden

**Solutions**:
1. **Wait for Load**: Ensure dashboard is fully loaded before export
2. **Manual Check**: Run this to verify section visibility:
   ```javascript
   const sections = ['overview', 'response-time', 'throughput', 'statistics', 'errors'];
   sections.forEach(name => {
     const el = document.querySelector(`[data-section="${name}"]`);
     if (el) {
       console.log(`${name}: visible=${el.offsetHeight > 0}, height=${el.offsetHeight}`);
     }
   });
   ```

### **Issue 3: "Found 0 charts in [Section] section"**

**Symptoms**: Section found but no charts detected
**Cause**: Charts not rendered or different structure

**Solutions**:
1. **Check Chart Elements**: Run this to find charts:
   ```javascript
   document.querySelectorAll('[data-section="response-time"]').forEach(section => {
     const charts = section.querySelectorAll('.recharts-wrapper');
     console.log('Charts found:', charts.length);
     charts.forEach((chart, i) => console.log(`Chart ${i}:`, chart));
   });
   ```

2. **Wait for Rendering**: Refresh page and wait longer before export

### **Issue 4: "Canvas size: 0x0" or Very Small Canvas**

**Symptoms**: Canvas created but with no/minimal content
**Cause**: Element not properly rendered when captured

**Solutions**:
1. **Increase Wait Time**: The export now waits 5 seconds + 1 second per section
2. **Check Element Size**: Verify elements have content:
   ```javascript
   const el = document.querySelector('[data-section="response-time"]');
   console.log('Element size:', el.offsetWidth, 'x', el.offsetHeight);
   console.log('Scroll size:', el.scrollWidth, 'x', el.scrollHeight);
   ```

## 🛠️ **Manual Testing Steps**

### **Test 1: Verify Data Attributes**
```javascript
// Check if all sections have correct data attributes
const sections = ['overview', 'response-time', 'throughput', 'statistics', 'errors'];
sections.forEach(name => {
  const el = document.querySelector(`[data-section="${name}"]`);
  console.log(`${name}:`, el ? '✓ Found' : '✗ Missing');
});
```

### **Test 2: Manual Section Expansion**
```javascript
// Manually expand all sections
document.querySelectorAll('.cursor-pointer').forEach(header => {
  const chevronDown = header.querySelector('[data-lucide="chevron-down"]');
  if (chevronDown) {
    header.click();
    console.log('Expanded:', header.textContent?.trim());
  }
});
```

### **Test 3: Chart Detection**
```javascript
// Check for charts in each section
const sections = ['response-time', 'throughput', 'errors'];
sections.forEach(name => {
  const section = document.querySelector(`[data-section="${name}"]`);
  if (section) {
    const charts = section.querySelectorAll('.recharts-wrapper');
    console.log(`${name}: ${charts.length} charts found`);
  }
});
```

### **Test 4: Table Detection**
```javascript
// Check for tables in statistics section
const statsSection = document.querySelector('[data-section="statistics"]');
if (statsSection) {
  const tables = statsSection.querySelectorAll('table');
  console.log(`Statistics: ${tables.length} tables found`);
}
```

## 🎯 **Success Indicators**

### **✅ Export Working When You See:**
- `Found X clickable headers` (where X > 0)
- `Expanded X sections` (where X > 0)
- `✓ Found [Section] section` for all 5 sections
- `Contains X chart/table elements` (where X > 0 for chart sections)
- `Section visible: true` for all sections
- `Canvas size: XXXXxYYY` with reasonable dimensions
- PDF downloads with charts visible on each page

### **❌ Export Needs Fixing When You See:**
- `Found 0 clickable headers`
- `Expanded 0 sections`
- `✗ Missing [Section] section`
- `Contains 0 chart/table elements` for chart sections
- `Section visible: false`
- `Canvas size: 0x0` or very small dimensions

## 🔄 **Alternative Solutions**

### **If Automatic Expansion Fails:**
1. **Manual Pre-Expansion**: 
   - Manually click to expand all sections
   - Then click "Custom PDF"

2. **Use Complete PDF**: 
   - Click "Complete PDF" (blue button) instead
   - This captures the dashboard as-is

3. **Browser Compatibility**:
   - Use Chrome browser for best results
   - Ensure browser zoom is at 100%
   - Close other tabs to free memory

## 📞 **Reporting Issues**

### **When Reporting Chart Visibility Issues, Include:**

1. **Console Output**: Copy all console messages during export
2. **Browser Info**: Chrome/Firefox version
3. **Data Size**: Number of samples in your test data
4. **Manual Test Results**: Results from the manual testing steps above
5. **Screenshots**: Show dashboard before export (with sections expanded)

### **Quick Debug Command**
Run this complete diagnostic in console:
```javascript
// Complete diagnostic
console.log('=== PDF Export Diagnostic ===');
console.log('Clickable headers:', document.querySelectorAll('.cursor-pointer').length);
console.log('Data sections:');
['overview', 'response-time', 'throughput', 'statistics', 'errors'].forEach(name => {
  const el = document.querySelector(`[data-section="${name}"]`);
  if (el) {
    const charts = el.querySelectorAll('.recharts-wrapper, table');
    console.log(`  ${name}: visible=${el.offsetHeight > 0}, charts=${charts.length}, size=${el.offsetWidth}x${el.offsetHeight}`);
  } else {
    console.log(`  ${name}: MISSING`);
  }
});
```

---

## 🎯 **Summary**

The improved custom PDF export now provides extensive debugging information to help identify and resolve chart visibility issues. Use the console logging and manual testing steps above to diagnose problems and ensure all charts appear correctly in your PDF reports.

**Most Common Fix**: Ensure all dashboard sections are fully loaded and expanded before clicking "Custom PDF".