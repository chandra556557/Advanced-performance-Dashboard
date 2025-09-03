import { EnhancedLogAnalysisService } from '../services/enhancedLogAnalysisService';

// Sample Apache log line for testing
const sampleLogLine = '192.168.1.100 - - [28/Aug/2024:10:15:30 +0000] "GET /api/users HTTP/1.1" 200 1234 "https://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"';

export function testLogParsing() {
  console.log('Testing log parsing...');
  
  // Test single line parsing
  const entry = EnhancedLogAnalysisService.parseLogFile(sampleLogLine, 'apache');
  console.log('Parsed entry:', entry);
  
  // Test with multiple lines
  const multiLineLog = `
192.168.1.100 - - [28/Aug/2024:10:15:30 +0000] "GET /api/users HTTP/1.1" 200 1234 "https://example.com" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
192.168.1.101 - - [28/Aug/2024:10:15:31 +0000] "POST /api/login HTTP/1.1" 401 567 "https://example.com/login" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
192.168.1.102 - - [28/Aug/2024:10:15:32 +0000] "GET /api/products HTTP/1.1" 200 2345 "https://example.com/products" "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"
  `.trim();
  
  const entries = EnhancedLogAnalysisService.parseLogFile(multiLineLog, 'apache');
  console.log('Parsed entries:', entries.length);
  
  if (entries.length > 0) {
    console.log('First entry:', entries[0]);
    console.log('Statistics:', EnhancedLogAnalysisService.generateStatistics(entries));
  }
  
  return entries.length > 0;
}
