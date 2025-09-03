const { MongoClient } = require('mongodb');

let client = null;
let db = null;

// Database configuration
const config = {
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
  databaseName: process.env.DB_NAME || 'jmeter_dashboard',
  options: {
    maxPoolSize: parseInt(process.env.DB_MAX_POOL_SIZE) || 10,
    serverSelectionTimeoutMS: parseInt(process.env.DB_SERVER_SELECTION_TIMEOUT) || 5000,
    socketTimeoutMS: parseInt(process.env.DB_SOCKET_TIMEOUT) || 45000,
    connectTimeoutMS: 10000,
    maxIdleTimeMS: 30000,
  }
};

/**
 * Connect to MongoDB
 */
async function connectToDatabase() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    
    client = new MongoClient(config.mongoUri, config.options);
    await client.connect();
    
    db = client.db(config.databaseName);
    
    // Test the connection
    await db.admin().ping();
    console.log('✅ Successfully connected to MongoDB Atlas');
    
    // Create indexes for better performance
    await createIndexes();
    
    return db;
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB:', error);
    throw new Error(`Database connection failed: ${error.message}`);
  }
}

/**
 * Create database indexes for optimal performance
 */
async function createIndexes() {
  try {
    console.log('📂 Creating database indexes...');
    
    // Reports collection indexes
    const reportsCollection = db.collection('reports');
    await reportsCollection.createIndex({ userId: 1, createdAt: -1 });
    await reportsCollection.createIndex({ name: 1 });
    await reportsCollection.createIndex({ type: 1 });
    await reportsCollection.createIndex({ tags: 1 });
    await reportsCollection.createIndex({ isPublic: 1 });
    await reportsCollection.createIndex({ 'metadata.testEnvironment': 1 });
    await reportsCollection.createIndex({ 'metadata.testType': 1 });
    
    // Test results collection indexes
    const testResultsCollection = db.collection('test_results');
    await testResultsCollection.createIndex({ userId: 1, timestamp: -1 });
    await testResultsCollection.createIndex({ testName: 1 });
    await testResultsCollection.createIndex({ 'metadata.testEnvironment': 1 });
    await testResultsCollection.createIndex({ 'metadata.testType': 1 });
    await testResultsCollection.createIndex({ timestamp: -1 });

    // Users collection indexes
    const usersCollection = db.collection('users');
    await usersCollection.createIndex({ email: 1 }, { unique: true });
    await usersCollection.createIndex({ username: 1 }, { unique: true });

    // Sessions collection indexes (TTL for auto-cleanup)
    const sessionsCollection = db.collection('sessions');
    await sessionsCollection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    await sessionsCollection.createIndex({ userId: 1 });

    console.log('✅ Database indexes created successfully');
  } catch (error) {
    console.warn('⚠️ Failed to create some indexes:', error.message);
  }
}

/**
 * Get database instance
 */
function getDatabase() {
  if (!db) {
    throw new Error('Database not connected. Call connectToDatabase() first.');
  }
  return db;
}

/**
 * Get a specific collection
 */
function getCollection(name) {
  return getDatabase().collection(name);
}

/**
 * Check if database is connected
 */
function isConnected() {
  return client !== null && db !== null;
}

/**
 * Disconnect from MongoDB
 */
async function disconnect() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    console.log('📤 Disconnected from MongoDB');
  }
}

/**
 * Health check
 */
async function healthCheck() {
  try {
    if (!isConnected()) {
      return { status: 'error', message: 'Database not connected' };
    }

    const adminDb = db.admin();
    const result = await adminDb.ping();
    
    const stats = await db.stats();
    
    return {
      status: 'healthy',
      message: 'Database connection is healthy',
      details: {
        ping: result,
        database: config.databaseName,
        collections: stats.collections,
        dataSize: stats.dataSize,
        storageSize: stats.storageSize
      }
    };
  } catch (error) {
    return {
      status: 'error',
      message: `Database health check failed: ${error.message}`
    };
  }
}

module.exports = {
  connectToDatabase,
  getDatabase,
  getCollection,
  isConnected,
  disconnect,
  healthCheck
};