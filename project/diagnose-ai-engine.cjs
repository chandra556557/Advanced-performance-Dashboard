const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function diagnoseAIEngine() {
  console.log('🔍 DIAGNOSING AI ENGINE ISSUES\n');
  
  const issues = [];
  const successes = [];
  
  // 1. Check file structure
  console.log('1. 📁 Checking AI Component Files...');
  const requiredFiles = [
    'src/components/AIDashboard.tsx',
    'src/services/aiApi.ts',
    'src/services/modernAIService.ts',
    'src/utils/enterpriseAIEngine.ts',
    'src/types/aiAnalysis.ts',
    'src/components/MainDashboard.tsx'
  ];
  
  requiredFiles.forEach(file => {
    const fullPath = path.join(__dirname, file);
    if (fs.existsSync(fullPath)) {
      successes.push(`✅ ${file} exists`);
    } else {
      issues.push(`❌ ${file} missing`);
    }
  });
  
  // 2. Check MainDashboard integration
  console.log('\n2. 🔗 Checking MainDashboard Integration...');
  try {
    const mainDashboardPath = path.join(__dirname, 'src/components/MainDashboard.tsx');
    const content = fs.readFileSync(mainDashboardPath, 'utf8');
    
    if (content.includes('import AIDashboard')) {
      successes.push('✅ AIDashboard import found in MainDashboard');
    } else {
      issues.push('❌ AIDashboard import missing in MainDashboard');
    }
    
    if (content.includes("'ai-dashboard'")) {
      successes.push('✅ AI Dashboard tab type defined');
    } else {
      issues.push('❌ AI Dashboard tab type missing');
    }
    
    if (content.includes("case 'ai-dashboard'")) {
      successes.push('✅ AI Dashboard case handler found');
    } else {
      issues.push('❌ AI Dashboard case handler missing');
    }
    
    if (content.includes('name: \'AI Analysis\'')) {
      successes.push('✅ AI Analysis tab configuration found');
    } else {
      issues.push('❌ AI Analysis tab configuration missing');
    }
  } catch (error) {
    issues.push(`❌ Error reading MainDashboard: ${error.message}`);
  }
  
  // 3. Check backend connectivity
  console.log('\n3. 🌐 Checking Backend Connectivity...');
  try {
    const healthResponse = await axios.get('http://localhost:3001/api/health');
    successes.push('✅ Backend health check passed');
    
    // Test AI endpoints
    const testData = {
      analysisData: {
        results: [{ elapsed: 100, success: true, timeStamp: Date.now() }],
        stats: [{ label: 'Test', samples: 1, average: 100 }]
      },
      options: {}
    };
    
    try {
      const aiResponse = await axios.post('http://localhost:3001/api/ai/insights', testData);
      successes.push('✅ AI insights endpoint working');
    } catch (error) {
      issues.push(`❌ AI insights endpoint failed: ${error.response?.data?.message || error.message}`);
    }
    
  } catch (error) {
    issues.push(`❌ Backend not accessible: ${error.message}`);
  }
  
  // 4. Check frontend accessibility
  console.log('\n4. 🖥️ Checking Frontend Accessibility...');
  try {
    const frontendResponse = await axios.get('http://localhost:5173');
    successes.push('✅ Frontend accessible');
  } catch (error) {
    issues.push(`❌ Frontend not accessible: ${error.message}`);
  }
  
  // 5. Check for TypeScript compilation issues
  console.log('\n5. 📝 Checking TypeScript Issues...');
  try {
    const aiDashboardPath = path.join(__dirname, 'src/components/AIDashboard.tsx');
    const aiDashboardContent = fs.readFileSync(aiDashboardPath, 'utf8');
    
    // Check for common issues
    if (aiDashboardContent.includes('export default AIDashboard')) {
      successes.push('✅ AIDashboard has default export');
    } else {
      issues.push('❌ AIDashboard missing default export');
    }
    
    // Check for import issues
    const imports = [
      'import { JMeterAnalysis }',
      'import aiApi',
      'import { getModernAIService }',
      'import { EnterpriseAIEngine }',
      'import { AIConfiguration }'
    ];
    
    imports.forEach(importStatement => {
      if (aiDashboardContent.includes(importStatement)) {
        successes.push(`✅ ${importStatement} found`);
      } else {
        issues.push(`❌ ${importStatement} missing`);
      }
    });
    
  } catch (error) {
    issues.push(`❌ Error checking AIDashboard: ${error.message}`);
  }
  
  // 6. Generate diagnosis report
  console.log('\n' + '='.repeat(60));
  console.log('📋 DIAGNOSIS REPORT');
  console.log('='.repeat(60));
  
  console.log(`\n✅ SUCCESSES (${successes.length}):`);
  successes.forEach(success => console.log(`   ${success}`));
  
  console.log(`\n❌ ISSUES FOUND (${issues.length}):`);
  issues.forEach(issue => console.log(`   ${issue}`));
  
  // 7. Provide solutions
  console.log('\n💡 SOLUTIONS:');
  
  if (issues.length === 0) {
    console.log('   🎉 No issues found! AI Engine should be working.');
    console.log('   📍 Access: http://localhost:5173 → AI Analysis tab');
  } else {
    console.log('   🔧 Issues detected. Here\'s how to fix them:');
    
    if (issues.some(issue => issue.includes('missing'))) {
      console.log('   1. Restart the development server: npm run dev');
    }
    
    if (issues.some(issue => issue.includes('Backend'))) {
      console.log('   2. Ensure backend is running: cd backend && npm start');
    }
    
    if (issues.some(issue => issue.includes('import'))) {
      console.log('   3. Check TypeScript compilation: npx tsc --noEmit');
    }
    
    console.log('   4. Clear browser cache and refresh');
    console.log('   5. Check browser console (F12) for runtime errors');
  }
  
  // 8. Quick access instructions
  console.log('\n🚀 QUICK ACCESS GUIDE:');
  console.log('   1. Open: http://localhost:5173');
  console.log('   2. Look for "AI Analysis" tab (with brain icon 🧠)');
  console.log('   3. If tab is missing, check browser console for errors');
  console.log('   4. Upload JMeter data or use demo data');
  console.log('   5. Select AI engine and click "Run AI Analysis"');
  
  return { issues, successes };
}

// Run diagnosis
diagnoseAIEngine().then(({ issues, successes }) => {
  console.log(`\n🏁 Diagnosis complete: ${successes.length} successes, ${issues.length} issues`);
  process.exit(issues.length > 0 ? 1 : 0);
}).catch(error => {
  console.error('💥 Diagnosis failed:', error);
  process.exit(1);
});