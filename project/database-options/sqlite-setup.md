# SQLite Database Setup

## Why SQLite?
- ✅ **Zero Configuration**: No server setup required
- ✅ **Lightweight**: Single file database
- ✅ **Fast**: Excellent performance for small to medium datasets
- ✅ **ACID Compliant**: Full transaction support
- ✅ **Cross-platform**: Works everywhere
- ✅ **Perfect for Development**: Easy to get started

## Installation

```bash
# SQLite is usually pre-installed on most systems
# For Node.js
npm install sqlite3 @types/sqlite3
# or better-sqlite3 for better performance
npm install better-sqlite3 @types/better-sqlite3
```

## Database Schema

```sql
-- Create tables
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    analysis TEXT NOT NULL, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT NOT NULL,
    is_public BOOLEAN DEFAULT FALSE,
    file_info TEXT, -- JSON string
    metadata TEXT NOT NULL, -- JSON string
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tags (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS report_tags (
    report_id TEXT NOT NULL,
    tag_id TEXT NOT NULL,
    PRIMARY KEY (report_id, tag_id),
    FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
    FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS report_comparisons (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    report_ids TEXT NOT NULL, -- JSON array
    comparison_data TEXT NOT NULL, -- JSON string
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by TEXT NOT NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_reports_created_by ON reports(created_by);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at);
CREATE INDEX IF NOT EXISTS idx_reports_is_public ON reports(is_public);
CREATE INDEX IF NOT EXISTS idx_reports_name ON reports(name);
CREATE INDEX IF NOT EXISTS idx_report_tags_report_id ON report_tags(report_id);
CREATE INDEX IF NOT EXISTS idx_report_tags_tag_id ON report_tags(tag_id);

-- Full-text search virtual table
CREATE VIRTUAL TABLE IF NOT EXISTS reports_fts USING fts5(
    id UNINDEXED,
    name,
    description,
    content='reports',
    content_rowid='rowid'
);

-- Triggers to keep FTS table in sync
CREATE TRIGGER IF NOT EXISTS reports_fts_insert AFTER INSERT ON reports BEGIN
    INSERT INTO reports_fts(id, name, description) VALUES (new.id, new.name, new.description);
END;

CREATE TRIGGER IF NOT EXISTS reports_fts_delete AFTER DELETE ON reports BEGIN
    DELETE FROM reports_fts WHERE id = old.id;
END;

CREATE TRIGGER IF NOT EXISTS reports_fts_update AFTER UPDATE ON reports BEGIN
    DELETE FROM reports_fts WHERE id = old.id;
    INSERT INTO reports_fts(id, name, description) VALUES (new.id, new.name, new.description);
END;
```

## Configuration

```typescript
// config/sqlite.ts
export const sqliteConfig = {
  filename: process.env.SQLITE_DB_PATH || './data/jmeter_dashboard.db',
  options: {
    verbose: process.env.NODE_ENV === 'development' ? console.log : undefined,
  }
};
```