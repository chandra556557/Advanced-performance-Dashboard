# PostgreSQL Database Setup

## Why PostgreSQL?
- ✅ **Robust & Reliable**: ACID compliance, mature database
- ✅ **JSON Support**: Native JSON/JSONB for storing JMeter analysis data
- ✅ **Scalable**: Handles large datasets efficiently
- ✅ **Full-text Search**: Built-in search capabilities
- ✅ **Concurrent Access**: Multi-user support
- ✅ **Backup & Recovery**: Enterprise-grade backup solutions

## Database Schema

```sql
-- Users table (if not using external auth)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Reports table
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    analysis JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE,
    is_public BOOLEAN DEFAULT FALSE,
    file_info JSONB,
    metadata JSONB NOT NULL,
    
    -- Indexes for performance
    CONSTRAINT reports_name_check CHECK (length(name) > 0)
);

-- Tags table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Report tags junction table
CREATE TABLE report_tags (
    report_id UUID REFERENCES reports(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (report_id, tag_id)
);

-- Report comparisons table
CREATE TABLE report_comparisons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    report_ids UUID[] NOT NULL,
    comparison_data JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_reports_created_by ON reports(created_by);
CREATE INDEX idx_reports_created_at ON reports(created_at);
CREATE INDEX idx_reports_is_public ON reports(is_public);
CREATE INDEX idx_reports_metadata ON reports USING GIN(metadata);
CREATE INDEX idx_reports_analysis ON reports USING GIN(analysis);
CREATE INDEX idx_reports_name_search ON reports USING GIN(to_tsvector('english', name));
CREATE INDEX idx_reports_description_search ON reports USING GIN(to_tsvector('english', description));

-- Full-text search index
CREATE INDEX idx_reports_full_text ON reports USING GIN(
    to_tsvector('english', name || ' ' || COALESCE(description, ''))
);
```

## Environment Setup

```bash
# Install PostgreSQL
# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib

# macOS
brew install postgresql

# Start PostgreSQL service
sudo systemctl start postgresql
# or
brew services start postgresql

# Create database
sudo -u postgres createdb jmeter_dashboard

# Create user
sudo -u postgres psql
CREATE USER jmeter_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE jmeter_dashboard TO jmeter_user;
```

## Node.js Dependencies

```bash
npm install pg @types/pg
# or
npm install prisma @prisma/client  # For ORM approach
```

## Connection Configuration

```typescript
// config/database.ts
export const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'jmeter_dashboard',
  user: process.env.DB_USER || 'jmeter_user',
  password: process.env.DB_PASSWORD || 'your_secure_password',
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};
```