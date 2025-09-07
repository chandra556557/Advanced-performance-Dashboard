import FormData from 'form-data';
import fs from 'fs';
import axios from 'axios';

async function testCSVUpload() {
  try {
    const form = new FormData();
    form.append('jtlFile', fs.createReadStream('./test-csv.jtl'));
    
    console.log('Uploading CSV JTL file...');
    const response = await axios.post('http://localhost:3001/api/jtl/upload', form, {
      headers: {
        ...form.getHeaders(),
      },
    });
    
    console.log('Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Upload failed:', error.response?.data || error.message);
  }
}

testCSVUpload();