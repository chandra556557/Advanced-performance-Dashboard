# 🗄️ MongoDB Integration Setup Guide

## 📋 **Overview**
This guide explains how to set up MongoDB for the JMeter Dashboard application. The application now supports persistent data storage with advanced querying, user management, and historical performance tracking.

## 🎯 **Features Implemented**

### ✅ **Database Integration**
- **MongoDB Connection**: Production-ready connection management with pooling
- **Auto-Reconnection**: Handles connection failures gracefully
- **Health Monitoring**: Real-time database status monitoring
- **Fallback Mode**: LocalStorage fallback when database unavailable

### ✅ **Data Models**
- **Test Results**: Full JMeter analysis storage with metadata
- **Users**: Authentication and authorization management
- **Sessions**: Secure session management
- **Projects**: Multi-tenant project organization

### ✅ **Advanced Features**
- **Performance Scoring**: AI-powered analysis stored with each test
- **Historical Comparison**: Query and compare test results over time
- **Statistical Analytics**: Aggregated performance metrics
- **Full-Text Search**: Find tests by name, environment, type
- **Date Range Filtering**: Time-based performance analysis

## 🛠️ **Setup Instructions**

### **Option 1: Local MongoDB Installation**

1. **Install MongoDB Community Edition:**
   ```bash
   # Windows (using Chocolatey)
   choco install mongodb

   # macOS (using Homebrew)
   brew tap mongodb/brew
   brew install mongodb-community

   # Ubuntu/Debian
   sudo apt-get install mongodb
   ```

2. **Start MongoDB Service:**
   ```bash
   # Windows
   net start MongoDB

   # macOS/Linux
   brew services start mongodb/brew/mongodb-community
   # or
   sudo systemctl start mongod
   ```

3. **Verify Installation:**
   ```bash
   mongosh
   # Should connect to MongoDB shell
   ```

### **Option 2: MongoDB Atlas (Cloud)**

1. **Create Atlas Account:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for free tier (512MB storage)

2. **Create Cluster:**
   - Choose cloud provider (AWS/Google/Azure)
   - Select region closest to your users
   - Choose M0 Sandbox (free tier)

3. **Configure Access:**
   - **Network Access**: Add your IP address (or 0.0.0.0/0 for development)
   - **Database Access**: Create database user with read/write permissions

4. **Get Connection String:**
   - Click "Connect" → "Connect your application"
   - Copy connection string (MongoDB Driver format)

### **Option 3: Docker MongoDB**

1. **Create Docker Compose File:**
   ```yaml
   version: '3.8'
   services:
     mongodb:
       image: mongo:7.0
       container_name: jmeter-dashboard-db
       ports:
         - "27017:27017"
       environment:
         MONGO_INITDB_ROOT_USERNAME: admin
         MONGO_INITDB_ROOT_PASSWORD: password123
         MONGO_INITDB_DATABASE: jmeter_dashboard
       volumes:
         - mongodb_data:/data/db
         - ./init-scripts:/docker-entrypoint-initdb.d/
       restart: unless-stopped

   volumes:
     mongodb_data:
   ```

2. **Start Container:**
   ```bash
   docker-compose up -d
   ```

## ⚙️ **Application Configuration**

### **Environment Variables**

Create a `.env` file in the project root:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017
# For Atlas: mongodb+srv://username:password@cluster.mongodb.net
DB_NAME=jmeter_dashboard

# API Configuration
REACT_APP_API_URL=http://localhost:3001/api

# Authentication
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# Optional: Database Connection Options
DB_MAX_POOL_SIZE=10
DB_SERVER_SELECTION_TIMEOUT=5000
DB_SOCKET_TIMEOUT=45000
```

### **For Production:**
```env
MONGODB_URI=mongodb+srv://username:password@your-cluster.mongodb.net
DB_NAME=jmeter_dashboard_prod
REACT_APP_API_URL=https://your-api-domain.com/api
JWT_SECRET=your-production-secret-key
NODE_ENV=production
```

## 🚀 **Backend API Server** (Optional)

The frontend can work with MongoDB through a REST API. Here's a simple Express.js setup:

### **Create Backend Server:**

1. **Install Dependencies:**
   ```bash
   npm install express cors dotenv helmet morgan
   npm install -D nodemon @types/express
   ```

2. **Create `server/index.js`:**
   ```javascript
   const express = require('express');
   const cors = require('cors');
   require('dotenv').config();

   const app = express();
   const PORT = process.env.PORT || 3001;

   // Middleware
   app.use(cors());
   app.use(express.json({ limit: '50mb' }));
   app.use(express.urlencoded({ extended: true }));

   // Routes
   app.use('/api/test-results', require('./routes/testResults'));
   app.use('/api/users', require('./routes/users'));
   app.use('/api/health', require('./routes/health'));

   // Start server
   app.listen(PORT, () => {
     console.log(`🚀 Server running on port ${PORT}`);
   });
   ```

3. **Add Scripts to package.json:**
   ```json
   {
     "scripts": {
       "server": "nodemon server/index.js",
       "dev": "concurrently \"npm run server\" \"npm run dev:client\""
     }
   }
   ```

## 📊 **Database Schema**

### **Test Results Collection:**
```javascript
{
  _id: ObjectId,
  id: "test_12345_abc",
  userId: "user_67890_xyz",
  testName: "API Load Test - Production",
  fileName: "results.jtl",
  timestamp: ISODate("2024-01-15T10:30:00Z"),
  analysis: {
    // Complete JMeter analysis object
    totalSamples: 15000,
    averageResponseTime: 245,
    // ... full analysis data
  },
  metadata: {
    testEnvironment: "production",
    testType: "load_test",
    userCount: 100,
    duration: 300,
    buildVersion: "v2.1.5"
  },
  performance: {
    overallScore: 85,
    grade: "B+",
    responseTimeScore: 78,
    throughputScore: 92,
    errorRateScore: 88,
    stabilityScore: 85,
    scalabilityScore: 80,
    bottleneckCount: 2,
    criticalIssues: 0,
    recommendations: ["Optimize database queries", "Add caching layer"]
  },
  tags: ["api", "production", "v2.1"],
  isPublic: false,
  createdAt: ISODate,
  updatedAt: ISODate
}
```

### **Users Collection:**
```javascript
{
  _id: ObjectId,
  id: "user_67890_xyz",
  username: "john.doe",
  email: "john@company.com",
  password: "$2b$12$...", // hashed
  role: "user", // or "admin"
  permissions: ["perf-view", "perf-create"],
  profile: {
    firstName: "John",
    lastName: "Doe",
    company: "Tech Corp",
    department: "QA"
  },
  preferences: {
    theme: "light",
    notifications: true,
    defaultTestEnvironment: "staging"
  },
  isActive: true,
  lastLogin: ISODate,
  createdAt: ISODate,
  updatedAt: ISODate
}
```

## 🔧 **Usage in Application**

### **Automatic Features:**
- ✅ **Auto-Save**: Every uploaded test is automatically saved to MongoDB
- ✅ **Historical Comparison**: Compare against previous test results
- ✅ **Performance Trends**: Track performance changes over time
- ✅ **User Management**: Multi-user support with role-based access
- ✅ **Search & Filter**: Find tests by name, environment, date range
- ✅ **Export/Import**: Backup and restore test data

### **AI Features with MongoDB:**
- ✅ **Performance Scoring**: Stored with each test for trend analysis
- ✅ **Bottleneck Detection**: Historical bottleneck pattern analysis
- ✅ **Smart Recommendations**: Context-aware suggestions based on history
- ✅ **Regression Detection**: Automatic performance regression alerts

## 🔍 **Monitoring & Maintenance**

### **Database Health:**
- Real-time connection status in application header
- Automatic fallback to localStorage if database unavailable
- Connection retry logic with exponential backoff

### **Performance Optimization:**
- Indexes on frequently queried fields (userId, timestamp, testName)
- Automatic data cleanup (configurable retention periods)
- Aggregation pipelines for statistical analysis
- Connection pooling for efficient resource usage

### **Backup Strategy:**
```bash
# Manual backup
mongodump --db jmeter_dashboard --out backup/

# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db jmeter_dashboard --out backup/backup_$DATE/
```

## 🛡️ **Security Best Practices**

1. **Authentication**: JWT-based authentication with secure tokens
2. **Authorization**: Role-based access control (RBAC)
3. **Data Validation**: Input validation and sanitization
4. **Connection Security**: TLS/SSL for database connections
5. **Environment Variables**: Secure credential management
6. **Rate Limiting**: API rate limiting to prevent abuse

## 🎯 **Benefits of MongoDB Integration**

### **Performance:**
- **Fast Queries**: Indexed searches and aggregations
- **Scalability**: Horizontal scaling with sharding
- **Real-time Analytics**: Live performance dashboards

### **Collaboration:**
- **Multi-user Support**: Team-based performance testing
- **Data Sharing**: Public/private test result sharing
- **Project Organization**: Group tests by projects/teams

### **Advanced Analytics:**
- **Historical Trends**: Long-term performance analysis
- **Comparative Studies**: A/B testing performance comparison
- **Predictive Analytics**: Performance forecasting with ML

The MongoDB integration transforms the JMeter Dashboard from a simple analysis tool into a comprehensive performance testing platform with enterprise-grade data management capabilities! 🚀