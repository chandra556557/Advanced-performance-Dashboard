// Simple test to verify backend components
import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

// Basic middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'AI JTL Backend Service is running',
    timestamp: new Date().toISOString()
  });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend API is working!',
    endpoints: [
      'GET /health - Health check',
      'POST /api/jtl/upload - Upload JTL file',
      'GET /api/analytics/dashboard - Get dashboard data',
      'POST /api/ai/analyze - AI analysis'
    ]
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 AI JTL Backend Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test`);
});

export default app;