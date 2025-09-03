/**
 * Sample log generator for testing the log analysis functionality
 */

export const generateSampleApacheLog = (lines: number = 100): string => {
  const ips = ['192.168.1.1', '10.0.0.1', '172.16.0.1', '203.0.113.1', '198.51.100.1'];
  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'];
  const urls = [
    '/',
    '/index.html',
    '/api/users',
    '/api/products',
    '/login',
    '/dashboard',
    '/static/css/style.css',
    '/static/js/app.js',
    '/images/logo.png',
    '/api/orders'
  ];
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X)',
    'Mozilla/5.0 (Android 11; Mobile; rv:68.0) Gecko/68.0'
  ];
  const referers = [
    'https://www.google.com/',
    'https://www.example.com/',
    'https://github.com/',
    '-',
    'https://stackoverflow.com/'
  ];

  const logLines: string[] = [];
  const startTime = Date.now() - (lines * 1000); // Start from 'lines' seconds ago

  for (let i = 0; i < lines; i++) {
    const timestamp = new Date(startTime + (i * 1000));
    const ip = ips[Math.floor(Math.random() * ips.length)];
    const method = methods[Math.floor(Math.random() * methods.length)];
    const url = urls[Math.floor(Math.random() * urls.length)];
    const responseCode = Math.random() > 0.9 ? (Math.random() > 0.5 ? 404 : 500) : 200;
    const responseSize = Math.floor(Math.random() * 10000) + 100;
    const referer = referers[Math.floor(Math.random() * referers.length)];
    const userAgent = userAgents[Math.floor(Math.random() * userAgents.length)];

    // Format: Apache Combined Log Format
    const formattedTime = timestamp.toISOString().replace('T', ':').replace(/\.\d{3}Z$/, '').replace(/-/g, '/').replace(':', '/').replace(':', ' ');
    const apacheTime = `[${timestamp.getDate().toString().padStart(2, '0')}/${getMonthName(timestamp.getMonth())}/${timestamp.getFullYear()}:${timestamp.getHours().toString().padStart(2, '0')}:${timestamp.getMinutes().toString().padStart(2, '0')}:${timestamp.getSeconds().toString().padStart(2, '0')} +0000]`;
    
    const logLine = `${ip} - - ${apacheTime} "${method} ${url} HTTP/1.1" ${responseCode} ${responseSize} "${referer}" "${userAgent}"`;
    logLines.push(logLine);
  }

  return logLines.join('\n');
};

export const generateSampleNginxLog = (lines: number = 100): string => {
  // Similar to Apache but with slight format differences
  return generateSampleApacheLog(lines);
};

export const generateSampleIISLog = (lines: number = 100): string => {
  const ips = ['192.168.1.1', '10.0.0.1', '172.16.0.1', '203.0.113.1', '198.51.100.1'];
  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'];
  const urls = [
    '/',
    '/default.aspx',
    '/api/users',
    '/api/products',
    '/login.aspx',
    '/dashboard.aspx'
  ];

  const logLines: string[] = [];
  const startTime = Date.now() - (lines * 1000);

  // IIS header
  logLines.push('#Software: Microsoft Internet Information Services 10.0');
  logLines.push('#Version: 1.0');
  logLines.push('#Date: ' + new Date().toISOString().split('T')[0]);
  logLines.push('#Fields: date time s-ip cs-method cs-uri-stem cs-uri-query s-port cs-username c-ip cs(User-Agent) sc-status sc-substatus sc-win32-status time-taken');

  for (let i = 0; i < lines; i++) {
    const timestamp = new Date(startTime + (i * 1000));
    const ip = ips[Math.floor(Math.random() * ips.length)];
    const method = methods[Math.floor(Math.random() * methods.length)];
    const url = urls[Math.floor(Math.random() * urls.length)];
    const responseCode = Math.random() > 0.9 ? (Math.random() > 0.5 ? 404 : 500) : 200;
    const timeTaken = Math.floor(Math.random() * 1000) + 10;

    const date = timestamp.toISOString().split('T')[0];
    const time = timestamp.toISOString().split('T')[1].split('.')[0];

    const logLine = `${date} ${time} 192.168.1.100 ${method} ${url} - 80 - ${ip} Mozilla/5.0 ${responseCode} 0 0 ${timeTaken}`;
    logLines.push(logLine);
  }

  return logLines.join('\n');
};

const getMonthName = (month: number): string => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[month];
};

export const downloadSampleLog = (format: 'apache' | 'nginx' | 'iis', lines: number = 100) => {
  let content: string;
  let filename: string;

  switch (format) {
    case 'apache':
      content = generateSampleApacheLog(lines);
      filename = 'sample-apache.log';
      break;
    case 'nginx':
      content = generateSampleNginxLog(lines);
      filename = 'sample-nginx.log';
      break;
    case 'iis':
      content = generateSampleIISLog(lines);
      filename = 'sample-iis.log';
      break;
    default:
      content = generateSampleApacheLog(lines);
      filename = 'sample.log';
  }

  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};