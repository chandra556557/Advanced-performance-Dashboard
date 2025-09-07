# Backend Setup Guide

## Prerequisites
- Node.js (version 16 or higher)
- npm (version 8 or higher)
- **PostgreSQL (version 12 or higher)** - See [PostgreSQL Setup Guide](./POSTGRESQL_SETUP.md)

## Steps to Start the Backend

### 1. Setup PostgreSQL Database
**IMPORTANT**: You must set up PostgreSQL first before starting the backend.

📖 **Follow the detailed guide**: [PostgreSQL Setup Guide](./POSTGRESQL_SETUP.md)

**Quick Setup Summary**:
1. Install PostgreSQL from https://www.postgresql.org/download/windows/
2. Create database: `CREATE DATABASE ml_log_analyzer;`
3. Copy `.env.example` to `.env` and configure your database settings

### 2. Install Dependencies
```bash
npm install
```

### 2. Start the Backend Server

#### Option A: Start Backend Only
```bash
npm run backend
```

#### Option B: Start Backend with Auto-restart (Development)
```bash
npm run backend:dev
```

#### Option C: Start Both Frontend and Backend Together
```bash
npm run start:all
```

### 3. Verify Backend is Running

Once started, you should see:
```
🚀 ML Log Analyzer Server running on port 3001
📊 Dashboard: http://localhost:3001
🔗 API Health: http://localhost:3001/api/health
📡 WebSocket: ws://localhost:3001
```

### 4. Test the Backend

Open your browser and visit:
- **Health Check**: http://localhost:3001/api/health
- **API Documentation**: http://localhost:3001

**Expected Output on Startup**:
```
✓ PostgreSQL connected successfully
✓ Database schema initialized
✓ Database service initialized
✓ ML Analyzer initialized
🚀 ML Log Analyzer Server running on port 3001
```

## Available API Endpoints

- `POST /api/analyze` - Analyze log files
- `GET /api/history` - Get analysis history
- `GET /api/stats` - Get statistics
- `POST /api/train` - Train ML model
- `GET /api/health` - Health check

## Database Features

With PostgreSQL integration, you get:
- **Persistent Storage**: All log analyses are saved permanently
- **Advanced Queries**: Complex filtering and searching capabilities
- **Scalability**: Handle large volumes of log data efficiently
- **Data Integrity**: ACID compliance and referential integrity
- **Performance**: Optimized indexes for fast queries

## Database Schema

The application automatically creates these tables:
- `analyses` - Main analysis records with metadata
- `log_entries` - Individual log entries with full-text search

## Troubleshooting

### PostgreSQL Connection Issues
If you see database connection errors:
1. **Check PostgreSQL Service**: Ensure PostgreSQL is running
   ```cmd
   net start postgresql-x64-15
   ```
2. **Verify Database Exists**: 
   ```sql
   psql -U postgres
   \l
   ```
3. **Check Environment Variables**: Verify your `.env` file settings
4. **Test Connection**: 
   ```cmd
   psql -U postgres -h localhost -d ml_log_analyzer
   ```

📖 **For detailed troubleshooting**: See [PostgreSQL Setup Guide](./POSTGRESQL_SETUP.md)

### Port Already in Use
If port 3001 is already in use, you can change it by setting the PORT environment variable:
```bash
PORT=3002 npm run backend
```

### Missing Dependencies
If you get dependency errors, try:
```bash
npm install --force
```

### Permission Issues
On Windows, you might need to run the terminal as Administrator.

## Development Notes

- The backend uses Express.js with Socket.IO for real-time communication
- ML models are initialized on startup
- Database service uses in-memory storage by default
- WebSocket connections are available for real-time log analysis updates