# MongoDB Database Setup

## Why MongoDB?
- ✅ **Document-based**: Perfect for storing complex JMeter analysis objects
- ✅ **Flexible Schema**: Easy to evolve data structure
- ✅ **JSON Native**: Natural fit for JavaScript/TypeScript applications
- ✅ **Powerful Queries**: Rich query language with aggregation pipeline
- ✅ **Horizontal Scaling**: Built for distributed systems
- ✅ **Full-text Search**: Built-in text search capabilities

## Installation

```bash
# Install MongoDB
# Ubuntu/Debian
sudo apt-get install mongodb

# macOS
brew install mongodb-community

# Start MongoDB service
sudo systemctl start mongod
# or
brew services start mongodb-community

# Connect to MongoDB
mongo
```

## Database Schema (Collections)

```javascript
// Users collection
{
  _id: ObjectId,
  email: String,
  name: String,
  role: String,
  permissions: [String],
  createdAt: Date,
  updatedAt: Date
}

// Reports collection
{
  _id: ObjectId,
  name: String,
  description: String,
  analysis: Object, // Full JMeter analysis data
  createdAt: Date,
  updatedAt: Date,
  createdBy: ObjectId, // Reference to user
  tags: [String],
  isPublic: Boolean,
  fileInfo: {
    originalFileName: String,
    fileSize: Number,
    fileType: String
  },
  metadata: {
    testDuration: Number,
    totalSamples: Number,
    totalErrors: Number,
    averageResponseTime: Number,
    maxConcurrentUsers: Number,
    testStartTime: Number,
    testEndTime: Number
  }
}

// Report comparisons collection
{
  _id: ObjectId,
  name: String,
  description: String,
  reportIds: [ObjectId],
  comparisonData: Object,
  createdAt: Date,
  createdBy: ObjectId
}
```

## Indexes for Performance

```javascript
// Create indexes
db.reports.createIndex({ "createdBy": 1 })
db.reports.createIndex({ "createdAt": -1 })
db.reports.createIndex({ "isPublic": 1 })
db.reports.createIndex({ "tags": 1 })
db.reports.createIndex({ "name": "text", "description": "text" })
db.reports.createIndex({ "metadata.averageResponseTime": 1 })
db.reports.createIndex({ "metadata.totalSamples": 1 })

// Compound indexes
db.reports.createIndex({ "createdBy": 1, "createdAt": -1 })
db.reports.createIndex({ "isPublic": 1, "createdAt": -1 })
```

## Node.js Dependencies

```bash
npm install mongodb @types/mongodb
# or
npm install mongoose @types/mongoose  # For ODM approach
```

## Connection Configuration

```typescript
// config/mongodb.ts
export const mongoConfig = {
  url: process.env.MONGODB_URL || 'mongodb://localhost:27017/jmeter_dashboard',
  options: {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    bufferMaxEntries: 0,
    useNewUrlParser: true,
    useUnifiedTopology: true,
  }
};
```