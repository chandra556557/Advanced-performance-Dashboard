import { Sequelize, DataTypes } from 'sequelize';
import path from 'path';
import { fileURLToPath } from 'url';
import winston from 'winston';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.simple(),
  transports: [new winston.transports.Console()]
});

// Initialize PostgreSQL database
const sequelize = new Sequelize({
  dialect: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'ai_jtl_analyzer',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  logging: (msg) => logger.debug(msg),
  define: {
    timestamps: true,
    underscored: true
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// JTL Analysis Model
const JTLAnalysis = sequelize.define('JTLAnalysis', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  filename: {
    type: DataTypes.STRING,
    allowNull: false
  },
  originalFilename: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'original_filename'
  },
  fileSize: {
    type: DataTypes.BIGINT,
    allowNull: false,
    field: 'file_size'
  },
  fileHash: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'file_hash'
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'processing'
  },
  uploadTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'upload_time'
  },
  processingStartTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'processing_start_time'
  },
  processingEndTime: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'processing_end_time'
  },
  errorMessage: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'error_message'
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: true,
    field: 'user_id'
  },
  createdAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'created_at'
  },
  updatedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'updated_at'
  }
}, {
  tableName: 'analysis_sessions',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

// Performance Metrics Model
const PerformanceMetric = sequelize.define('PerformanceMetric', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  sessionId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'session_id',
    references: {
      model: JTLAnalysis,
      key: 'id'
    }
  },
  totalRequests: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'total_requests'
  },
  successfulRequests: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'successful_requests'
  },
  failedRequests: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'failed_requests'
  },
  errorRate: {
    type: DataTypes.DECIMAL(5,2),
    allowNull: false,
    field: 'error_rate'
  },
  avgResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false,
    field: 'avg_response_time'
  },
  minResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false,
    field: 'min_response_time'
  },
  maxResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false,
    field: 'max_response_time'
  },
  p50ResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: true,
    field: 'p50_response_time'
  },
  p90ResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: true,
    field: 'p90_response_time'
  },
  p95ResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: true,
    field: 'p95_response_time'
  },
  p99ResponseTime: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: true,
    field: 'p99_response_time'
  },
  throughput: {
    type: DataTypes.DECIMAL(10,2),
    allowNull: false
  },
  totalBytesSent: {
    type: DataTypes.BIGINT,
    allowNull: true,
    field: 'total_bytes_sent'
  },
  totalBytesReceived: {
    type: DataTypes.BIGINT,
    allowNull: true,
    field: 'total_bytes_received'
  },
  testDuration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'test_duration'
  }
}, {
  tableName: 'performance_metrics',
  timestamps: true,
  underscored: true
});

// AI Anomaly Model
const AIAnomaly = sequelize.define('AIAnomaly', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  analysisId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'analysis_id',
    references: {
      model: JTLAnalysis,
      key: 'id'
    }
  },
  type: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  severity: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  confidence: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 1
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  affectedSamples: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  timeRange: {
    type: DataTypes.JSON,
    allowNull: true
  },
  metrics: {
    type: DataTypes.JSON,
    allowNull: true
  },
  recommendations: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'ai_anomalies',
  timestamps: true,
  underscored: true
});

// AI Insights Model
const AIInsight = sequelize.define('AIInsight', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  analysisId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'analysis_id',
    references: {
      model: JTLAnalysis,
      key: 'id'
    }
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  impact: {
    type: DataTypes.STRING(20),
    allowNull: false
  },
  confidence: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: {
      min: 0,
      max: 1
    }
  },
  data: {
    type: DataTypes.JSON,
    allowNull: true
  },
  actionItems: {
    type: DataTypes.JSON,
    allowNull: true
  }
}, {
  tableName: 'ai_insights',
  timestamps: true,
  underscored: true
});

// Define associations
JTLAnalysis.hasMany(PerformanceMetric, { foreignKey: 'analysisId', as: 'metrics' });
JTLAnalysis.hasMany(AIAnomaly, { foreignKey: 'analysisId', as: 'anomalies' });
JTLAnalysis.hasMany(AIInsight, { foreignKey: 'analysisId', as: 'insights' });

PerformanceMetric.belongsTo(JTLAnalysis, { foreignKey: 'analysisId', as: 'analysis' });
AIAnomaly.belongsTo(JTLAnalysis, { foreignKey: 'analysisId', as: 'analysis' });
AIInsight.belongsTo(JTLAnalysis, { foreignKey: 'analysisId', as: 'analysis' });

// Initialize database
export async function initDatabase() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    logger.info('Database models synchronized successfully.');
    
    return sequelize;
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
    throw error;
  }
}

// Export models and sequelize instance
export {
  sequelize,
  JTLAnalysis,
  PerformanceMetric,
  AIAnomaly,
  AIInsight
};