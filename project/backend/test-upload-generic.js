import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';
import path from 'path';

async function testUpload() {
  try {
    const filePath = path.join(process.cwd(), 'test-generic-headers.csv');
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      console.error('Test file not found:', filePath);
      return;
    }
    
    console.log('Testing upload with generic headers CSV file...');
    console.log('File path:', filePath);
    
    const form = new FormData();
    form.append('jtlFile', fs.createReadStream(filePath), {
      filename: 'test-generic-headers.csv',
      contentType: 'text/csv'
    });
    
    const response = await fetch('http://localhost:3002/api/jtl/upload', {
      method: 'POST',
      body: form
    });
    
    const result = await response.text();
    console.log('Response status:', response.status);
    console.log('Response:', result);
    
    if (response.ok) {
      console.log('✅ Upload successful!');
    } else {
      console.log('❌ Upload failed');
    }
    
  } catch (error) {
    console.error('Test error:', error.message);
  }
}

testUpload();