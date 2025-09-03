# MongoDB to PostgreSQL Migration Guide

This guide explains how to migrate data from MongoDB to PostgreSQL for the JMeter Dashboard application.

## Overview

The migration script (`migrate-mongo-to-postgres.js`) transfers data from MongoDB collections to PostgreSQL tables while preserving data integrity and relationships.

## Prerequisites

1. **Node.js Dependencies**: Ensure all required packages are installed
   ```bash
   npm install
   ```

2. **MongoDB Access**: Have access to your existing MongoDB instance with JMeter data

3. **PostgreSQL Setup**: Ensure PostgreSQL is running with the schema already created
   ```bash
   # Start PostgreSQL with Docker
   docker-compose up -d postgres
   ```

## Configuration

### Environment Variables

Create or update your `.env` file with both MongoDB and PostgreSQL connection details:

```env
# MongoDB Configuration (source)
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=jmeter_dashboard

# PostgreSQL Configuration (destination)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jmeter_dashboard
DB_USER=postgres
DB_PASSWORD=your_password_here
```

### Migration Configuration

Customize migration settings in `migration-config.json`:

```json
{
  "migration": {
    "batchSize": 100,
    "logLevel": "info",
    "dryRun": false,
    "skipExisting": true,
    "validateAfterMigration": true
  }
}
```

## Data Mapping

The migration script handles the following collections and their corresponding PostgreSQL tables:

### Test Results
- **MongoDB Collection**: `testResults`
- **PostgreSQL Table**: `test_results`
- **Key Fields**: test_name, timestamp, total_samples, error_count, response_times, throughput

### Error Analysis
- **MongoDB Collection**: `errorAnalysis`
- **PostgreSQL Table**: `error_analysis`
- **Key Fields**: error_type, error_message, error_count, occurrences

### Performance Metrics
- **MongoDB Collection**: `performanceMetrics`
- **PostgreSQL Table**: `performance_metrics`
- **Key Fields**: metric_name, metric_value, metric_unit, timestamp

## Running the Migration

### 1. Dry Run (Recommended First)

Test the migration without making changes:

```bash
# Edit migration-config.json and set "dryRun": true
node migrate-mongo-to-postgres.js
```

### 2. Full Migration

Run the actual migration:

```bash
node migrate-mongo-to-postgres.js
```

### 3. Monitor Progress

The script provides real-time progress updates:

```
🚀 Starting MongoDB to PostgreSQL migration...
🔌 Connecting to databases...
✅ Connected to MongoDB
✅ Connected to PostgreSQL
📝 Found 150 test results in MongoDB
📝 Migrated 150 test results
📝 Found 45 error analysis records in MongoDB
📝 Migrated 45 error analysis records
🔍 Validating migration...
✅ Migration completed successfully!
```

## Migration Features

### Data Transformation
- **Field Mapping**: Automatically maps MongoDB field names to PostgreSQL column names
- **Data Type Conversion**: Handles type conversions (ObjectId to UUID, etc.)
- **JSON Preservation**: Complex objects stored as JSON in PostgreSQL
- **Timestamp Handling**: Proper date/time conversion

### Error Handling
- **Connection Resilience**: Graceful handling of connection failures
- **Data Validation**: Validates data before insertion
- **Conflict Resolution**: Uses UPSERT operations to handle duplicates
- **Comprehensive Logging**: Detailed logs for troubleshooting

### Safety Features
- **Dry Run Mode**: Test migrations without making changes
- **Backup Recommendations**: Always backup before migration
- **Rollback Support**: PostgreSQL transactions for data integrity
- **Validation**: Post-migration data validation

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   ```
   ⚠️ MongoDB connection failed (this is expected if no MongoDB data exists)
   ```
   - This is normal if you don't have existing MongoDB data
   - The script will continue and create empty PostgreSQL tables

2. **PostgreSQL Connection Failed**
   ```
   ❌ PostgreSQL connection failed: connection refused
   ```
   - Ensure PostgreSQL is running: `docker-compose up -d postgres`
   - Check connection parameters in `.env` file
   - Verify network connectivity

3. **Schema Errors**
   ```
   ERROR: relation "test_results" does not exist
   ```
   - Run the schema creation script first
   - Ensure PostgreSQL database is properly initialized

4. **Data Type Errors**
   ```
   ERROR: invalid input syntax for type numeric
   ```
   - Check data quality in MongoDB
   - Review field mappings in migration script

### Migration Logs

Detailed logs are saved to `migration-log.json`:

```json
{
  "migration_date": "2025-01-15T10:30:00.000Z",
  "mongo_config": { "url": "[REDACTED]", "dbName": "jmeter_dashboard" },
  "postgres_config": { "host": "localhost", "port": 5432 },
  "log_entries": [
    {
      "timestamp": "2025-01-15T10:30:01.000Z",
      "message": "Found 150 test results in MongoDB",
      "data": null
    }
  ]
}
```

## Post-Migration Steps

### 1. Verify Data Integrity

```sql
-- Check record counts
SELECT 'test_results' as table_name, COUNT(*) as count FROM test_results
UNION ALL
SELECT 'error_analysis' as table_name, COUNT(*) as count FROM error_analysis
UNION ALL
SELECT 'performance_metrics' as table_name, COUNT(*) as count FROM performance_metrics;

-- Sample data verification
SELECT * FROM test_results LIMIT 5;
SELECT * FROM error_analysis LIMIT 5;
SELECT * FROM performance_metrics LIMIT 5;
```

### 2. Update Application Configuration

Ensure your application is configured to use PostgreSQL:

```env
# Remove MongoDB configuration
# MONGODB_URI=...

# Keep PostgreSQL configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jmeter_dashboard
DB_USER=postgres
```

### 3. Test Application Functionality

- Start the backend server
- Verify dashboard loads correctly
- Test data visualization
- Confirm all features work as expected

## Rollback Plan

If you need to rollback:

1. **Stop the application**
2. **Restore MongoDB configuration**
3. **Clear PostgreSQL data** (if needed)
   ```sql
   TRUNCATE test_results, error_analysis, performance_metrics CASCADE;
   ```
4. **Restart with MongoDB**

## Best Practices

1. **Always backup** your MongoDB data before migration
2. **Test in development** environment first
3. **Run dry-run** before actual migration
4. **Monitor logs** during migration
5. **Validate data** after migration
6. **Keep migration logs** for audit purposes

## Support

If you encounter issues:

1. Check the migration logs (`migration-log.json`)
2. Review PostgreSQL logs
3. Verify MongoDB connectivity
4. Ensure schema is properly created
5. Check environment variables

For additional help, refer to the application documentation or contact your system administrator.