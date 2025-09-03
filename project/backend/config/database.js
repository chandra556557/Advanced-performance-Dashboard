const { Pool } = require('pg');
const winston = require('winston');

// Database configuration
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || 'jmeter_dashboard',
  user: process.env.DB_USER || 'postgres',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: parseInt(process.env.DB_MAX_POOL_SIZE) || 20,
  idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT) || 30000,
  connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 2000,
};

// Only add password if it's defined in environment
if (process.env.DB_PASSWORD) {
  config.password = process.env.DB_PASSWORD;
}

// Create connection pool
const pool = new Pool(config);

// Database connection state
let isConnected = false;
let connectionError = null;

// Logger for database operations
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'database' },
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'logs/database.log' })
  ]
});

/**
 * Initialize database connection
 */
async function connectToDatabase() {
  try {
    // Test the connection
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    
    isConnected = true;
    connectionError = null;
    logger.info('Successfully connected to PostgreSQL database', {
      host: config.host,
      port: config.port,
      database: config.database
    });
    
    return { success: true, message: 'Database connected successfully' };
  } catch (error) {
    isConnected = false;
    connectionError = error;
    logger.error('Failed to connect to PostgreSQL database', {
      error: error.message,
      host: config.host,
      port: config.port,
      database: config.database
    });
    
    return { success: false, error: error.message };
  }
}

/**
 * Get database connection status
 */
function getConnectionStatus() {
  return {
    connected: isConnected,
    error: connectionError ? connectionError.message : null,
    config: {
      host: config.host,
      port: config.port,
      database: config.database,
      user: config.user
    }
  };
}

/**
 * Execute a query with error handling
 */
async function query(text, params = []) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    
    logger.debug('Executed query', {
      query: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
      duration: `${duration}ms`,
      rows: result.rowCount
    });
    
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    logger.error('Query execution failed', {
      query: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
      duration: `${duration}ms`,
      error: error.message
    });
    throw error;
  }
}

/**
 * Execute a transaction
 */
async function transaction(callback) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * Get a client from the pool for complex operations
 */
async function getClient() {
  return await pool.connect();
}

/**
 * Close all database connections
 */
async function closeConnections() {
  try {
    await pool.end();
    isConnected = false;
    logger.info('Database connections closed successfully');
  } catch (error) {
    logger.error('Error closing database connections', { error: error.message });
    throw error;
  }
}

/**
 * Health check for the database
 */
async function healthCheck() {
  try {
    const result = await query('SELECT NOW() as current_time, version() as version');
    return {
      status: 'healthy',
      timestamp: result.rows[0].current_time,
      version: result.rows[0].version,
      connections: {
        total: pool.totalCount,
        idle: pool.idleCount,
        waiting: pool.waitingCount
      }
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    };
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, closing database connections...');
  await closeConnections();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, closing database connections...');
  await closeConnections();
  process.exit(0);
});

// Handle pool errors
pool.on('error', (err) => {
  logger.error('Unexpected error on idle client', { error: err.message });
  isConnected = false;
  connectionError = err;
});

pool.on('connect', (client) => {
  logger.debug('New client connected to database');
});

pool.on('remove', (client) => {
  logger.debug('Client removed from pool');
});

module.exports = {
  pool,
  query,
  transaction,
  getClient,
  connectToDatabase,
  closeConnections,
  getConnectionStatus,
  healthCheck,
  config
};