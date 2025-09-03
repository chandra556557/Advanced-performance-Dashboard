/**
 * 🧪 Simple Test Runner for Number Formatter
 * Direct testing without Jest complexity
 */

import { 
  formatToTwoDecimals,
  formatResponseTime,
  formatPercentage,
  formatThroughput,
  PerformanceFormatter,
  formatPerformanceSummary
} from './src/utils/numberFormatter.js';

console.log('🧪 Testing Number Formatter...\n');

// Test the main issue: decimal formatting
console.log('🎯 Testing Original Problem Values:');
console.log(`formatResponseTime(381.0396981672886) = ${formatResponseTime(381.0396981672886)}`);
console.log(`formatResponseTime(9034.581855539043) = ${formatResponseTime(9034.581855539043)}`);
console.log('Expected: 381.04ms and 9034.58ms\n');

// Test PerformanceFormatter
console.log('🔧 Testing PerformanceFormatter:');
console.log(`PerformanceFormatter.responseTime(381.0396981672886) = ${PerformanceFormatter.responseTime(381.0396981672886)}`);
console.log(`PerformanceFormatter.responseTime(9034.581855539043) = ${PerformanceFormatter.responseTime(9034.581855539043)}`);
console.log(`PerformanceFormatter.percentage(2.5678) = ${PerformanceFormatter.percentage(2.5678)}`);
console.log(`PerformanceFormatter.throughput(15.789123) = ${PerformanceFormatter.throughput(15.789123)}`);
console.log('');

// Test formatPerformanceSummary
console.log('📊 Testing Performance Summary:');
const mockStats = [
  { average: 381.0396981672886, throughput: 15.789, errorRate: 2.5678 },
  { average: 9034.581855539043, throughput: 8.123, errorRate: 0.123 },
  { average: 500.25, throughput: 25.456, errorRate: 5.789 }
];

console.log(`Best Response Time: ${formatPerformanceSummary.bestResponseTime(mockStats)}`);
console.log(`Worst Response Time: ${formatPerformanceSummary.worstResponseTime(mockStats)}`);
console.log(`Total Throughput: ${formatPerformanceSummary.totalThroughput(mockStats)}`);
console.log(`Overall Error Rate: ${formatPerformanceSummary.overallErrorRate(125, 50000)}`);
console.log('');

// Test edge cases
console.log('🔍 Testing Edge Cases:');
console.log(`formatToTwoDecimals(null) = ${formatToTwoDecimals(null)}`);
console.log(`formatToTwoDecimals(undefined) = ${formatToTwoDecimals(undefined)}`);
console.log(`formatToTwoDecimals(NaN) = ${formatToTwoDecimals(NaN)}`);
console.log(`formatResponseTime(0) = ${formatResponseTime(0)}`);
console.log('');

// Validation
console.log('✅ Validation:');
const result1 = formatResponseTime(381.0396981672886);
const result2 = formatResponseTime(9034.581855539043);

const isValid1 = result1 === '381.04ms';
const isValid2 = result2 === '9034.58ms';

console.log(`✅ 381.0396981672886 → ${result1} ${isValid1 ? '✓' : '✗'}`);
console.log(`✅ 9034.581855539043 → ${result2} ${isValid2 ? '✓' : '✗'}`);

if (isValid1 && isValid2) {
  console.log('\n🎉 ALL TESTS PASSED! Decimal formatting is working correctly.');
} else {
  console.log('\n❌ TESTS FAILED! Check the formatting logic.');
}

console.log('\n🔢 Number Formatter Test Complete!');