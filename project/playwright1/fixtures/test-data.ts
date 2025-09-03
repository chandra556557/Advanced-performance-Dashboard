export const TEST_USERS = {
  admin: {
    email: 'admin@example.com',
    password: 'password123',
    role: 'admin'
  },
  user: {
    email: 'user@example.com',
    password: 'password123',
    role: 'user'
  },
  viewer: {
    email: 'viewer@example.com',
    password: 'password123',
    role: 'viewer'
  },
  invalid: {
    email: 'invalid@example.com',
    password: 'wrongpassword',
    role: 'none'
  }
};

export const SAMPLE_JTL_CONTENT = `timeStamp,elapsed,label,responseCode,responseMessage,threadName,dataType,success,failureMessage,bytes,sentBytes,grpThreads,allThreads,URL,Filename,latency,encoding,SampleCount,ErrorCount,hostname,idleTime
1640995200000,100,HTTP Request,200,OK,Thread Group 1-1,text,true,,1024,512,1,1,https://example.com/api/users,sample.jtl,50,UTF-8,1,0,localhost,0
1640995201000,150,HTTP Request,200,OK,Thread Group 1-1,text,true,,2048,512,1,1,https://example.com/api/products,sample.jtl,75,UTF-8,1,0,localhost,0
1640995202000,200,HTTP Request,500,Internal Server Error,Thread Group 1-1,text,false,Server Error,0,512,1,1,https://example.com/api/orders,sample.jtl,100,UTF-8,1,1,localhost,0
1640995203000,120,HTTP Request,200,OK,Thread Group 1-2,text,true,,1536,512,2,2,https://example.com/api/users,sample.jtl,60,UTF-8,1,0,localhost,0
1640995204000,180,HTTP Request,404,Not Found,Thread Group 1-2,text,false,Page not found,0,512,2,2,https://example.com/api/missing,sample.jtl,90,UTF-8,1,1,localhost,0
1640995205000,110,HTTP Request,200,OK,Thread Group 1-3,text,true,,1280,512,3,3,https://example.com/api/products,sample.jtl,55,UTF-8,1,0,localhost,0
1640995206000,160,HTTP Request,200,OK,Thread Group 1-3,text,true,,1792,512,3,3,https://example.com/api/orders,sample.jtl,80,UTF-8,1,0,localhost,0
1640995207000,140,HTTP Request,200,OK,Thread Group 1-1,text,true,,1408,512,3,3,https://example.com/api/users,sample.jtl,70,UTF-8,1,0,localhost,0
1640995208000,190,HTTP Request,503,Service Unavailable,Thread Group 1-2,text,false,Service down,0,512,3,3,https://example.com/api/service,sample.jtl,95,UTF-8,1,1,localhost,0
1640995209000,130,HTTP Request,200,OK,Thread Group 1-3,text,true,,1664,512,3,3,https://example.com/api/products,sample.jtl,65,UTF-8,1,0,localhost,0`;

export const SAMPLE_CSV_CONTENT = `timestamp,elapsed,label,responseCode,responseMessage,threadName,dataType,success,failureMessage,bytes,sentBytes,grpThreads,allThreads,URL,Filename,latency,encoding,SampleCount,ErrorCount,hostname,idleTime
1640995200000,100,"Login Request",200,"OK","Thread Group 1-1","text","true","",1024,512,1,1,"https://app.example.com/login","test.csv",50,"UTF-8",1,0,"localhost",0
1640995201000,150,"Dashboard Load",200,"OK","Thread Group 1-1","text","true","",2048,512,1,1,"https://app.example.com/dashboard","test.csv",75,"UTF-8",1,0,"localhost",0
1640995202000,200,"Data Export",500,"Internal Server Error","Thread Group 1-1","text","false","Export failed",0,512,1,1,"https://app.example.com/export","test.csv",100,"UTF-8",1,1,"localhost",0`;

export const TEST_FILES = {
  validJTL: 'sample-test.jtl',
  validCSV: 'sample-test.csv',
  invalidFile: 'invalid-file.txt',
  largeFile: 'large-test.jtl'
};

export const EXPECTED_METRICS = {
  minSamples: 5,
  maxErrorRate: 30, // 30%
  minThroughput: 0.1, // requests per second
  maxResponseTime: 5000 // milliseconds
};

export const TEST_SCENARIOS = {
  lightLoad: {
    name: 'Light Load Test',
    expectedSamples: 100,
    expectedThroughput: 10,
    expectedErrorRate: 5
  },
  heavyLoad: {
    name: 'Heavy Load Test',
    expectedSamples: 1000,
    expectedThroughput: 100,
    expectedErrorRate: 15
  },
  stressTest: {
    name: 'Stress Test',
    expectedSamples: 5000,
    expectedThroughput: 500,
    expectedErrorRate: 25
  }
};

export const CHART_TYPES = {
  responseTime: 'line',
  throughput: 'bar',
  errorRate: 'pie',
  latency: 'area'
};

export const MODULE_NAMES = [
  'performance',
  'realtime',
  'analytics',
  'comparison',
  'ai-insights',
  'enhanced-ai-insights',
  'realtime-monitor',
  'saved-reports'
] as const;

export type ModuleName = typeof MODULE_NAMES[number];