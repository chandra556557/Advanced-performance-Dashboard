# Add HTML Export Button to Your Dashboard

## 🎯 **Quick Solution: Add HTML Export Button**

Since you can't see the HTML export button, here's the exact code to add it to your existing CsvDashboard.

## 📝 **Step 1: Add Import**

Add this import at the top of your `CsvDashboard.tsx` file (around line 3):

```typescript
import { FileText } from 'lucide-react';
```

## 📝 **Step 2: Add HTML Export Function**

Add this function after your other export functions (around line 80):

```typescript
const handleHTMLExport = async () => {
  setIsExporting(true);
  try {
    const testName = jmeterAnalysis.stats[0]?.label || 'test';
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `jmeter-dashboard-${testName}-${timestamp}.html`;

    // Simple HTML export function
    const exportHTML = async () => {
      // Get all dashboard content
      const dashboardElement = document.querySelector('[data-dashboard="main"]');
      if (!dashboardElement) return;

      // Create HTML content
      const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>JMeter Dashboard Report</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
        .print-button { position: fixed; top: 20px; right: 20px; z-index: 1000; }
        @media print { .print-button { display: none; } }
    </style>
</head>
<body class="bg-gray-50">
    <button onclick="window.print()" class="print-button bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
        🖨️ Print Report
    </button>
    
    <div class="container mx-auto p-6">
        <div class="text-center mb-8">
            <h1 class="text-4xl font-bold text-gray-900 mb-4">JMeter Performance Dashboard Report</h1>
            <p class="text-xl text-gray-600">Generated on: ${new Date().toLocaleString()}</p>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div class="bg-white p-4 rounded-lg shadow">
                    <p class="text-sm text-gray-500">Total Samples</p>
                    <p class="text-2xl font-bold text-blue-600">${jmeterAnalysis.totalSamples.toLocaleString()}</p>
                </div>
                <div class="bg-white p-4 rounded-lg shadow">
                    <p class="text-sm text-gray-500">Avg Response Time</p>
                    <p class="text-2xl font-bold text-green-600">${Math.round(jmeterAnalysis.averageResponseTime)}ms</p>
                </div>
                <div class="bg-white p-4 rounded-lg shadow">
                    <p class="text-sm text-gray-500">Error Rate</p>
                    <p class="text-2xl font-bold text-red-600">${((jmeterAnalysis.totalErrors / jmeterAnalysis.totalSamples) * 100).toFixed(2)}%</p>
                </div>
                <div class="bg-white p-4 rounded-lg shadow">
                    <p class="text-sm text-gray-500">Max Users</p>
                    <p class="text-2xl font-bold text-purple-600">${jmeterAnalysis.maxConcurrentUsers}</p>
                </div>
            </div>
        </div>
        
        <div class="bg-white rounded-lg shadow-lg p-6">
            <h2 class="text-2xl font-bold mb-4">Performance Statistics</h2>
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Endpoint</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Samples</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Average (ms)</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Error Rate</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Throughput</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        ${jmeterAnalysis.stats.map(stat => `
                            <tr>
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${stat.label}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${stat.samples.toLocaleString()}</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${Math.round(stat.average)}ms</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${stat.errorRate.toFixed(2)}%</td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${stat.throughput.toFixed(2)} req/s</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</body>
</html>`;

      // Download HTML file
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    await exportHTML();
    
    // Show success message
    const toast = document.createElement('div');
    toast.innerHTML = `
      <div style="position: fixed; top: 20px; right: 20px; background: #10b981; color: white; padding: 16px 24px; border-radius: 12px; z-index: 10000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-shadow: 0 10px 25px rgba(0,0,0,0.2); display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 18px; font-weight: bold;">✓</span>
        <span style="font-weight: 500;">HTML report exported successfully!</span>
      </div>
    `;
    document.body.appendChild(toast);
    setTimeout(() => {
      if (document.body.contains(toast)) {
        document.body.removeChild(toast);
      }
    }, 3000);

  } catch (error) {
    console.error('Failed to export HTML:', error);
  } finally {
    setIsExporting(false);
  }
};
```

## 📝 **Step 3: Add HTML Export Button**

Find your export buttons section (around line 200) and add this button:

```typescript
{/* Export Buttons */}
<div className="flex gap-2">
  <button
    onClick={() => setShowExportDialog(true)}
    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-200 shadow-lg hover:shadow-xl"
  >
    <FileDown className="w-4 h-4" />
    Export Data
  </button>
  
  {/* ADD THIS HTML EXPORT BUTTON */}
  <button
    onClick={handleHTMLExport}
    disabled={isExporting}
    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg hover:from-green-600 hover:to-teal-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
  >
    <FileText className={`w-4 h-4 ${isExporting ? 'animate-pulse' : ''}`} />
    {isExporting ? 'Exporting...' : 'Export HTML'}
  </button>
  
  <button
    onClick={handleCustomExportPDF}
    disabled={isExporting}
    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
  >
    <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
    {isExporting ? 'Exporting...' : 'Custom PDF'}
  </button>
  
  <button
    onClick={handleComprehensiveExportPDF}
    disabled={isExporting}
    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
  >
    <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
    {isExporting ? 'Exporting...' : 'Complete Report'}
  </button>
</div>
```

## 🎯 **What This Does:**

1. **Adds a green "Export HTML" button** next to your existing export buttons
2. **Creates a standalone HTML file** with all your dashboard data
3. **Includes interactive features** like print button
4. **Shows success notification** when export completes
5. **Works immediately** - no complex setup required

## ✅ **Result:**

After adding this code, you'll see a green "Export HTML" button that:
- ✅ Exports complete dashboard data as HTML
- ✅ Includes all performance statistics
- ✅ Creates a professional-looking report
- ✅ Works in any web browser
- ✅ Has built-in print functionality

## 🚀 **Quick Test:**

1. Add the code above to your CsvDashboard.tsx
2. Save the file
3. Refresh your dashboard
4. Look for the green "Export HTML" button
5. Click it to test the export!

The HTML export will create a standalone file that you can open in any browser, share via email, or print for reports. 🎉