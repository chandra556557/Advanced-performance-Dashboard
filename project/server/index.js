const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { connectToDatabase } = require('./config/database');
const reportRoutes = require('./routes/reports');
const testResultRoutes = require('./routes/testResults');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// CORS middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ extended: true, limit: '500mb' }));

// Logging middleware
app.use(morgan('combined'));

// Routes
app.use('/api/reports', reportRoutes);
app.use('/api/test-results', testResultRoutes);
app.use('/api/health', healthRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'JMeter Dashboard API Server',
    version: '1.0.0',
    status: 'running',
    endpoints: [
      '/api/health',
      '/api/reports',
      '/api/test-results'
    ]
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('Server Error:', error);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Connect to database and start server
async function startServer() {
  try {
    // Try to connect to MongoDB, but don't fail if it's not available
    try {
      await connectToDatabase();
      console.log('✅ Connected to MongoDB Atlas');
    } catch (dbError) {
      console.warn('⚠️ MongoDB connection failed, running in localStorage mode:', dbError.message);
      console.log('💡 To enable database features, update MONGODB_URI in .env file');
    }
    
    // Start the server regardless of database connection
    app.listen(PORT, () => {
      console.log(`🚀 JMeter Dashboard API Server running on port ${PORT}`);
      console.log(`📊 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
      console.log(`🔗 API Health: http://localhost:${PORT}/api/health`);
      console.log(`📝 API Docs: http://localhost:${PORT}`);
      console.log('');
      console.log('🎯 Next Steps:');
      console.log('  1. Update MONGODB_URI in .env file with your Atlas connection string');
      console.log('  2. Upload JMeter files in the frontend - they will be saved locally for now');
      console.log('  3. Restart server after configuring MongoDB for persistent storage');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

startServer();