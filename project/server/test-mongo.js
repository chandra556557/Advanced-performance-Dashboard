const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testConnection() {
  console.log('🔍 Testing MongoDB connection...');
  console.log('📋 Connection string:', process.env.MONGODB_URI.replace(/:[^:]*@/, ':****@'));
  
  try {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 10000,
    });
    
    console.log('🔌 Attempting to connect...');
    await client.connect();
    
    console.log('✅ Connected successfully!');
    
    // Test database access
    const db = client.db(process.env.DB_NAME || 'jmeter_dashboard');
    await db.admin().ping();
    
    console.log('✅ Database ping successful!');
    console.log('📂 Database name:', db.databaseName);
    
    // List collections (if any)
    const collections = await db.listCollections().toArray();
    console.log('📑 Collections found:', collections.map(c => c.name));
    
    await client.close();
    console.log('🎉 MongoDB connection test completed successfully!');
    
  } catch (error) {
    console.error('❌ Connection failed:');
    console.error('   Error:', error.message);
    console.error('   Code:', error.code);
    console.error('   CodeName:', error.codeName);
    
    if (error.code === 8000) {
      console.log('\n🔧 Authentication Error - Possible solutions:');
      console.log('   1. Check username and password in MongoDB Atlas');
      console.log('   2. Ensure user has "readWrite" permissions');
      console.log('   3. Check if user exists in Database Access settings');
      console.log('   4. Verify the database name is correct');
    }
    
    if (error.code === 'ENOTFOUND') {
      console.log('\n🔧 Network Error - Possible solutions:');
      console.log('   1. Check your internet connection');
      console.log('   2. Verify cluster hostname in connection string');
      console.log('   3. Check Network Access whitelist in MongoDB Atlas');
    }
  }
}

testConnection();