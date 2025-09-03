# JMeter CSV Parser - Fixed and Enhanced

## Overview
The CSV parser has been completely rewritten to handle both JMeter CSV export formats:

1. **Aggregate Report CSV** - Summary statistics per label
2. **Raw Sample Data CSV** - Individual test results

## Supported CSV Formats

### 1. Aggregate Report Format
Headers like: `Label, # Samples, Average, Median, 90% Line, 95% Line, 99% Line, Min, Max, Error %, Throughput, Received KB/sec, Sent KB/sec`

Example:
```csv
Label,# Samples,Average,Median,90% Line,95% Line,99% Line,Min,Max,Error %,Throughput,Received KB/sec,Sent KB/sec
HTTP Request,1000,250.5,200,450,500,800,50,1200,2.5,4.2,15.8,3.2
Login API,500,180.2,150,320,380,600,30,900,1.0,2.8,12.4,2.1
```

### 2. Raw Sample Data Format
Headers like: `timeStamp, elapsed, label, responseCode, responseMessage, threadName, success, bytes, latency`

Example:
```csv
timeStamp,elapsed,label,responseCode,responseMessage,threadName,success,bytes,latency
1640995200000,250,HTTP Request,200,OK,Thread Group 1-1,true,1024,200
1640995201000,180,Login API,200,OK,Thread Group 1-2,true,512,150
```

## Key Improvements

### 1. Robust CSV Parsing
- Handles quoted values with commas: `"HTTP Request, Complex"`
- Handles escaped quotes: `"Login API ""Special"""`
- Proper CSV line parsing instead of simple comma splitting

### 2. Flexible Header Matching
- **Case-insensitive**: `Label` matches `label` or `LABEL`
- **Alternative names**: `# Samples` also matches `Samples`, `Count`
- **Special characters**: `90% Line` matches `90%`, `P90`

### 3. Better Error Handling
- Detailed error messages showing found headers
- Graceful fallback between formats
- Warns about skipped lines with column count mismatches

### 4. Enhanced Type Support
- Proper number parsing with comma/percentage removal
- Boolean parsing for success fields
- Support for all JMeter CSV field variations

## Usage

### Basic File Parsing
```typescript
import { parseCSVFile, parseJTLFile } from './utils/jtlParser';

// Auto-detect format and parse
const result = await parseCSVFile(file);
if (result.type === 'aggregate') {
    console.log('Aggregate stats:', result.aggregateStats);
} else {
    console.log('Raw results:', result.rawResults);
}

// Or use the unified parser (converts aggregate to raw for compatibility)
const rawResults = await parseJTLFile(file);
```

### Direct Format Parsing
```typescript
import { parseAggregateCSVFile } from './utils/jtlParser';

// Parse aggregate report directly
const aggregateStats = await parseAggregateCSVFile(file);
```

## Supported Header Variations

### Aggregate Report Headers
| Standard | Alternatives |
|----------|-------------|
| Label | label, Sample |
| # Samples | Samples, Count, samples |
| Average | Avg, Mean, average |
| Median | median, 50% |
| 90% Line | 90%, P90, 90th Percentile |
| 95% Line | 95%, P95, 95th Percentile |
| 99% Line | 99%, P99, 99th Percentile |
| Error % | Error Rate, Error, Errors %, error% |
| Throughput | TPS, Req/Sec, throughput |
| Received KB/sec | KB/sec, Bandwidth, Received KB/s |

### Raw Sample Headers
| Standard | Alternatives |
|----------|-------------|
| timeStamp | timestamp |
| threadName | tn |
| success | s |
| bytes | by |
| latency | Latency, lt |
| grpThreads | na |
| allThreads | ng |
| connect | Connect, ct |
| sentBytes | sc |
| receivedBytes | rc |
| URL | url, lb |

## Testing
Use the built-in test function to validate parsing:

```typescript
import { testCSVParsing } from './utils/jtlParser';

// Run tests in browser console
testCSVParsing();
```

## Common Issues Fixed

1. **"Missing required headers" error** - Now handles case variations and alternative names
2. **Quoted values breaking parsing** - Proper CSV parsing handles quotes
3. **Number parsing errors** - Removes commas and percentages before parsing
4. **Type mismatches** - All interfaces now properly aligned
5. **Import path errors** - Fixed import paths for types

## Browser Console Testing
Open browser dev tools and run:
```javascript
// Test with your actual CSV data
const testData = `Label,# Samples,Average,Median,90% Line,95% Line,99% Line,Min,Max,Error %,Throughput,Received KB/sec,Sent KB/sec
Your API,1000,250.5,200,450,500,800,50,1200,2.5,4.2,15.8,3.2`;

// This should now work without errors
console.log('Testing your data...');
```