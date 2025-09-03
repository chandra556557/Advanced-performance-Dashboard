import { MongoClient, Db, Collection } from 'mongodb';

// Database configuration
interface DatabaseConfig {
  mongoUri: string;
  databaseName: string;
  options: {
    maxPoolSize: number;
    serverSelectionTimeoutMS: number;
    socketTimeoutMS: number;
    connectTimeoutMS: number;
    maxIdleTimeMS: number;
  };
}

// Default configuration - configured for MongoDB Atlas
const defaultConfig: DatabaseConfig = {
  mongoUri: import.meta.env.VITE_MONGODB_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017',
  databaseName: import.meta.env.VITE_DB_NAME || process.env.DB_NAME || 'jmeter_dashboard',
  options: {
    maxPoolSize: Number(import.meta.env.VITE_DB_MAX_POOL_SIZE) || 10,
    serverSelectionTimeoutMS: Number(import.meta.env.VITE_DB_SERVER_SELECTION_TIMEOUT) || 5000,
    socketTimeoutMS: Number(import.meta.env.VITE_DB_SOCKET_TIMEOUT) || 45000,
    connectTimeoutMS: 10000,
    maxIdleTimeMS: 30000,
  }
};

class DatabaseManager {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private isConnecting = false;
  private connectionPromise: Promise<void> | null = null;

  constructor(private config: DatabaseConfig = defaultConfig) {}

  /**
   * Connect to MongoDB
   */
  async connect(): Promise<void> {
    if (this.isConnecting && this.connectionPromise) {
      return this.connectionPromise;
    }

    if (this.client && this.db) {
      return Promise.resolve();
    }

    this.isConnecting = true;
    this.connectionPromise = this._connect();
    
    try {
      await this.connectionPromise;
    } finally {
      this.isConnecting = false;
      this.connectionPromise = null;
    }
  }

  private async _connect(): Promise<void> {
    try {
      console.log('Connecting to MongoDB...');
      this.client = new MongoClient(this.config.mongoUri, this.config.options);
      
      await this.client.connect();
      this.db = this.client.db(this.config.databaseName);
      
      // Test the connection
      await this.db.admin().ping();
      console.log('Successfully connected to MongoDB');
      
      // Create indexes for better performance
      await this.createIndexes();
      
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      throw new Error(`Database connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create database indexes for optimal performance
   */
  private async createIndexes(): Promise<void> {
    if (!this.db) return;

    try {
      // Test results collection indexes
      const testResultsCollection = this.db.collection('test_results');
      await testResultsCollection.createIndex({ userId: 1, timestamp: -1 });
      await testResultsCollection.createIndex({ testName: 1 });
      await testResultsCollection.createIndex({ 'metadata.testEnvironment': 1 });
      await testResultsCollection.createIndex({ 'metadata.testType': 1 });
      await testResultsCollection.createIndex({ timestamp: -1 });

      // Users collection indexes
      const usersCollection = this.db.collection('users');
      await usersCollection.createIndex({ email: 1 }, { unique: true });
      await usersCollection.createIndex({ username: 1 }, { unique: true });

      // Sessions collection indexes (TTL for auto-cleanup)
      const sessionsCollection = this.db.collection('sessions');
      await sessionsCollection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
      await sessionsCollection.createIndex({ userId: 1 });

      console.log('Database indexes created successfully');
    } catch (error) {
      console.warn('Failed to create some indexes:', error);
    }
  }

  /**
   * Get database instance
   */
  getDatabase(): Db {
    if (!this.db) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.db;
  }

  /**
   * Get a specific collection
   */
  getCollection<T = any>(name: string): Collection<T> {
    return this.getDatabase().collection<T>(name);
  }

  /**
   * Check if database is connected
   */
  isConnected(): boolean {
    return this.client !== null && this.db !== null;
  }

  /**
   * Disconnect from MongoDB
   */
  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
      console.log('Disconnected from MongoDB');
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string; message: string; details?: any }> {
    try {
      if (!this.isConnected()) {
        return { status: 'error', message: 'Database not connected' };
      }

      const adminDb = this.db!.admin();
      const result = await adminDb.ping();
      
      const stats = await this.db!.stats();
      
      return {
        status: 'healthy',
        message: 'Database connection is healthy',
        details: {
          ping: result,
          database: this.config.databaseName,
          collections: stats.collections,
          dataSize: stats.dataSize,
          storageSize: stats.storageSize
        }
      };
    } catch (error) {
      return {
        status: 'error',
        message: `Database health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<DatabaseConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// Export singleton instance
export const databaseManager = new DatabaseManager();

// Helper functions for easy access
export const connectToDatabase = () => databaseManager.connect();
export const getDatabase = () => databaseManager.getDatabase();
export const getCollection = <T = any>(name: string) => databaseManager.getCollection<T>(name);
export const disconnectFromDatabase = () => databaseManager.disconnect();
export const isDatabaseConnected = () => databaseManager.isConnected();
export const databaseHealthCheck = () => databaseManager.healthCheck();

// Types
export type { DatabaseConfig };
export { DatabaseManager };