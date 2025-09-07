import express from 'express';
import cors from 'cors';
import analyticsRoutes from './src/routes/analyticsRoutes.js';
import jtlRoutes from './src/routes/jtlRoutes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware - CORS disabled temporarily
app.use(cors({
  origin: '*', // Allow all origins temporarily
  credentials: false
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/analytics', analyticsRoutes);
app.use('/api/jtl', jtlRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.originalUrl} not found`
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Analytics API available at http://localhost:${PORT}/api/analytics`);
  console.log(`❤️  Health check at http://localhost:${PORT}/api/health`);
});