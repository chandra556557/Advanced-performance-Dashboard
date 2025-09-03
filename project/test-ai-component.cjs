// Simple test to check if AI components can be imported
console.log('Testing AI Component Imports...');

try {
  // Test if the files exist
  const fs = require('fs');
  const path = require('path');
  
  const projectRoot = 'c:\\Users\\Chandra.Nannapaneni\\Downloads\\project-bolt-sb1-9m3eldky (8)\\project\\src';
  
  const filesToCheck = [
    'components/AIDashboard.tsx',
    'services/aiApi.ts',
    'services/modernAIService.ts',
    'utils/enterpriseAIEngine.ts',
    'types/aiAnalysis.ts'
  ];
  
  console.log('📁 Checking AI component files...');
  
  filesToCheck.forEach(file => {
    const fullPath = path.join(projectRoot, file);
    if (fs.existsSync(fullPath)) {
      console.log(`✅ ${file} - EXISTS`);
    } else {
      console.log(`❌ ${file} - MISSING`);
    }
  });
  
  // Check if MainDashboard has the AI import
  const mainDashboardPath = path.join(projectRoot, 'components/MainDashboard.tsx');
  const mainDashboardContent = fs.readFileSync(mainDashboardPath, 'utf8');
  
  if (mainDashboardContent.includes('import AIDashboard')) {
    console.log('✅ MainDashboard.tsx - AIDashboard import found');
  } else {
    console.log('❌ MainDashboard.tsx - AIDashboard import missing');
  }
  
  if (mainDashboardContent.includes("case 'ai-dashboard'")) {
    console.log('✅ MainDashboard.tsx - AI Dashboard case found');
  } else {
    console.log('❌ MainDashboard.tsx - AI Dashboard case missing');
  }
  
  if (mainDashboardContent.includes('ai-dashboard')) {
    console.log('✅ MainDashboard.tsx - AI Dashboard tab configuration found');
  } else {
    console.log('❌ MainDashboard.tsx - AI Dashboard tab configuration missing');
  }
  
  console.log('\n🔍 Checking for potential issues...');
  
  // Check if there are any obvious syntax errors in AIDashboard
  const aiDashboardPath = path.join(projectRoot, 'components/AIDashboard.tsx');
  const aiDashboardContent = fs.readFileSync(aiDashboardPath, 'utf8');
  
  // Basic syntax checks
  const openBraces = (aiDashboardContent.match(/{/g) || []).length;
  const closeBraces = (aiDashboardContent.match(/}/g) || []).length;
  const openParens = (aiDashboardContent.match(/\(/g) || []).length;
  const closeParens = (aiDashboardContent.match(/\)/g) || []).length;
  
  console.log(`📊 AIDashboard.tsx syntax check:`);
  console.log(`   Braces: ${openBraces} open, ${closeBraces} close ${openBraces === closeBraces ? '✅' : '❌'}`);
  console.log(`   Parentheses: ${openParens} open, ${closeParens} close ${openParens === closeParens ? '✅' : '❌'}`);
  
  if (aiDashboardContent.includes('export default AIDashboard')) {
    console.log('✅ AIDashboard.tsx - Default export found');
  } else {
    console.log('❌ AIDashboard.tsx - Default export missing');
  }
  
} catch (error) {
  console.error('❌ Test failed:', error.message);
}