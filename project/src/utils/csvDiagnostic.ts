import { parseJMeterCSV } from './csvParser';
import { parseCSVFile, performAdvancedAnalysis } from './jtlParser';
import { JMeterResult, CSVParseResult } from '../types';

export interface CSVDiagnosticResult {
  fileInfo: {
    name: string;
    size: number;
    type: string;
    lastModified: Date;
  };
  parsingResults: {
    rawResults: JMeterResult[];
    aggregateStats: any[];
    parseType: 'raw' | 'aggregate' | 'unknown';
    totalRows: number;
    validRows: number;
    skippedRows: number;
  };
  analysisResults: {
    totalSamples: number;
    totalErrors: number;
    averageResponseTime: number;
    maxConcurrentUsers: number;
    testDuration: number;
    statsCount: number;
  };
  issues: string[];
  recommendations: string[];
}

export async function diagnoseCSVFile(file: File): Promise<CSVDiagnosticResult> {
  const result: CSVDiagnosticResult = {
    fileInfo: {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: new Date(file.lastModified)
    },
    parsingResults: {
      rawResults: [],
      aggregateStats: [],
      parseType: 'unknown',
      totalRows: 0,
      validRows: 0,
      skippedRows: 0
    },
    analysisResults: {
      totalSamples: 0,
      totalErrors: 0,
      averageResponseTime: 0,
      maxConcurrentUsers: 0,
      testDuration: 0,
      statsCount: 0
    },
    issues: [],
    recommendations: []
  };

  try {
    console.log('🔍 Starting CSV Diagnostic...');
    console.log('📁 File:', file.name, 'Size:', (file.size / 1024).toFixed(2), 'KB');

    // Step 1: Read file content for inspection
    const fileContent = await readFileContent(file);
    const lines = fileContent.split('\n');
    const firstFewLines = lines.slice(0, 5);
    
    console.log('📄 First few lines:', firstFewLines);
    result.parsingResults.totalRows = lines.length - 1; // Exclude header

    // Step 2: Try parsing with JTL parser first
    try {
      console.log('🔄 Attempting JTL parser...');
      const jtlResult = await parseCSVFile(file);
      result.parsingResults.parseType = jtlResult.type;
      
      if (jtlResult.type === 'raw' && jtlResult.rawResults) {
        result.parsingResults.rawResults = jtlResult.rawResults;
        result.parsingResults.validRows = jtlResult.rawResults.length;
        console.log('✅ JTL parser - Raw format detected:', jtlResult.rawResults.length, 'results');
      } else if (jtlResult.type === 'aggregate' && jtlResult.aggregateStats) {
        result.parsingResults.aggregateStats = jtlResult.aggregateStats;
        result.parsingResults.validRows = jtlResult.aggregateStats.length;
        console.log('✅ JTL parser - Aggregate format detected:', jtlResult.aggregateStats.length, 'stats');
      }
    } catch (error) {
      console.warn('⚠️ JTL parser failed:', error);
      result.issues.push(`JTL parser failed: ${error}`);
    }

    // Step 3: Try parsing with CSV parser as fallback
    if (result.parsingResults.validRows === 0) {
      try {
        console.log('🔄 Attempting CSV parser fallback...');
        const csvResults = await parseJMeterCSV(file);
        result.parsingResults.rawResults = csvResults;
        result.parsingResults.validRows = csvResults.length;
        result.parsingResults.parseType = 'raw';
        console.log('✅ CSV parser fallback:', csvResults.length, 'results');
      } catch (error) {
        console.warn('⚠️ CSV parser fallback failed:', error);
        result.issues.push(`CSV parser fallback failed: ${error}`);
      }
    }

    // Step 4: Perform analysis if we have data
    if (result.parsingResults.validRows > 0) {
      try {
        console.log('📊 Performing analysis...');
        const analysis = performAdvancedAnalysis(result.parsingResults.rawResults);
        
        result.analysisResults = {
          totalSamples: analysis.totalSamples,
          totalErrors: analysis.totalErrors,
          averageResponseTime: analysis.averageResponseTime,
          maxConcurrentUsers: analysis.maxConcurrentUsers,
          testDuration: analysis.testDuration,
          statsCount: analysis.stats.length
        };
        
        console.log('✅ Analysis completed:', result.analysisResults);
      } catch (error) {
        console.error('❌ Analysis failed:', error);
        result.issues.push(`Analysis failed: ${error}`);
      }
    }

    // Step 5: Generate recommendations
    generateRecommendations(result);

    console.log('🎯 Diagnostic completed:', result);
    return result;

  } catch (error) {
    console.error('❌ Diagnostic failed:', error);
    result.issues.push(`Diagnostic failed: ${error}`);
    return result;
  }
}

async function readFileContent(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}

function generateRecommendations(result: CSVDiagnosticResult): void {
  const { fileInfo, parsingResults, analysisResults, issues } = result;

  // Check file size
  if (fileInfo.size < 100) {
    result.recommendations.push('File is very small - may be empty or corrupted');
  }

  // Check parsing results
  if (parsingResults.validRows === 0) {
    result.recommendations.push('No valid data found - check file format and headers');
  }

  if (parsingResults.validRows < parsingResults.totalRows) {
    result.recommendations.push(`${parsingResults.skippedRows} rows were skipped - check data format`);
  }

  // Check analysis results
  if (analysisResults.totalSamples < 10) {
    result.recommendations.push('Very few samples detected - consider running longer tests');
  }

  if (analysisResults.averageResponseTime === 0) {
    result.recommendations.push('Zero response time detected - check elapsed field in CSV');
  }

  if (analysisResults.testDuration === 0) {
    result.recommendations.push('Zero test duration - check timestamp fields');
  }

  // Format-specific recommendations
  if (parsingResults.parseType === 'aggregate') {
    result.recommendations.push('Aggregate format detected - ensure you want summary data, not raw samples');
  }

  // General recommendations
  if (result.issues.length === 0 && analysisResults.totalSamples > 0) {
    result.recommendations.push('File parsed successfully - no issues detected');
  }
}

// Export a simple diagnostic function for browser console use
export function quickDiagnostic(file: File): Promise<void> {
  return diagnoseCSVFile(file).then(result => {
    console.log('🔍 CSV Diagnostic Results:');
    console.log('📁 File:', result.fileInfo.name, `(${(result.fileInfo.size / 1024).toFixed(2)} KB)`);
    console.log('📊 Parse Type:', result.parsingResults.parseType);
    console.log('📈 Valid Rows:', result.parsingResults.validRows, '/', result.parsingResults.totalRows);
    console.log('📊 Analysis Results:');
    console.log('  - Total Samples:', result.analysisResults.totalSamples);
    console.log('  - Total Errors:', result.analysisResults.totalErrors);
    console.log('  - Avg Response Time:', result.analysisResults.averageResponseTime.toFixed(2), 'ms');
    console.log('  - Max Users:', result.analysisResults.maxConcurrentUsers);
    console.log('  - Test Duration:', result.analysisResults.testDuration, 'ms');
    
    if (result.issues.length > 0) {
      console.log('❌ Issues:', result.issues);
    }
    
    if (result.recommendations.length > 0) {
      console.log('💡 Recommendations:', result.recommendations);
    }
  });
}
