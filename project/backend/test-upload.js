import fs from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

async function testUpload() {
  try {
    const form = new FormData();
    form.append('jtlFile', fs.createReadStream('../test-sample.jtl'), {
      filename: 'test-sample.jtl',
      contentType: 'application/xml'
    });

    const response = await fetch('http://localhost:3001/api/jtl/upload', {
      method: 'POST',
      body: form
    });

    const result = await response.text();
    console.log('Status:', response.status);
    console.log('Response:', result);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testUpload();