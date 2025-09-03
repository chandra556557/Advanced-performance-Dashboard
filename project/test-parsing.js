// Simple test to verify the parsing logic
const testData = `Label # Samples Average Median 90% Line 95% Line 99% Line Min Max Error % Throughput Received KB/sec Sent KB/sec
ingesturl 24 5281 2344 12949 13168 15311 294 15311 29.17% 0.51242 0.19 1.21
Transaction Controller 24 5281 2344 12949 13168 15311 294 15311 29.17% 0.51118 0.19 1.21
TOTAL 72 5281 2344 12949 13168 15311 294 15311 29.17% 1.53355 0.57 3.62`;

console.log('Test data:');
console.log(testData);

// Test delimiter detection
const lines = testData.trim().split('\n');
const firstLine = lines[0];

const commaCount = (firstLine.match(/,/g) || []).length;
const spaceFields = firstLine.trim().split(/\s+/);

console.log('\nDelimiter detection:');
console.log('Comma count:', commaCount);
console.log('Space field count:', spaceFields.length);
console.log('Space fields:', spaceFields);

// Test space parsing
function parseSpaceSeparatedLine(line, isHeader = false) {
    const trimmed = line.trim();
    const parts = trimmed.split(/\s+/);
    
    console.log(`\nParsing line: "${line}" (isHeader: ${isHeader})`);
    console.log('Parts:', parts);
    console.log('Parts count:', parts.length);
    
    // Handle header line specially
    if (isHeader) {
        const reconstructedHeaders = [
            'Label',
            '# Samples', 
            'Average',
            'Median',
            '90% Line',
            '95% Line', 
            '99% Line',
            'Min',
            'Max',
            'Error %',
            'Throughput',
            'Received KB/sec',
            'Sent KB/sec'
        ];
        console.log('Reconstructed headers:', reconstructedHeaders);
        return reconstructedHeaders;
    }
    
    if (parts.length > 13) {
        // Find the first numeric value (should be # Samples)
        let firstNumericIndex = -1;
        for (let i = 1; i < parts.length; i++) {
            if (/^\d+$/.test(parts[i])) {
                firstNumericIndex = i;
                break;
            }
        }
        
        console.log('First numeric index:', firstNumericIndex);
        
        if (firstNumericIndex > 0) {
            const label = parts.slice(0, firstNumericIndex).join(' ');
            const remainingParts = parts.slice(firstNumericIndex);
            console.log('Label:', label);
            console.log('Remaining parts:', remainingParts);
            return [label, ...remainingParts];
        }
    }
    
    return parts;
}

// Test header line
console.log('\n=== Testing Header Line ===');
const headerParsed = parseSpaceSeparatedLine(lines[0], true);
console.log('Header result:', headerParsed);

// Test each data line
lines.slice(1).forEach((line, index) => {
    console.log(`\n=== Testing line ${index + 1} ===`);
    const parsed = parseSpaceSeparatedLine(line, false);
    console.log('Final parsed result:', parsed);
    console.log('Sample count (index 1):', parsed[1]);
    
    // Test header mapping
    console.log('\nTesting header mapping:');
    const sampleHeader = headerParsed.find(h => h.toLowerCase().replace(/[^a-z0-9]/g, '') === 'samples');
    const sampleIndex = headerParsed.indexOf(sampleHeader);
    console.log('Sample header found:', sampleHeader, 'at index:', sampleIndex);
    console.log('Sample value:', parsed[sampleIndex]);
});