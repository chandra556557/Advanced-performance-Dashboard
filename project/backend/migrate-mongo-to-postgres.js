#!/usr/bin/env node

/**
 * MongoDB to PostgreSQL Data Migration Script
 * 
 * This script migrates data from MongoDB collections to PostgreSQL tables
 * for the JMeter Dashboard application.
 * 
 * Usage: node migrate-mongo-to-postgres.js
 */

const { MongoClient } = require('mongodb');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Configuration
const MONGO_CONFIG = {
    url: process.env.MONGODB_URI || 'mongodb://localhost:27017',
    dbName: process.env.MONGODB_DB_NAME || 'jmeter_dashboard'
};

const POSTGRES_CONFIG = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'jmeter_dashboard',
    user: process.env.DB_USER || 'postgres'
};

// Only add password if it's defined and not empty
if (process.env.DB_PASSWORD && process.env.DB_PASSWORD.trim() !== '') {
    POSTGRES_CONFIG.password = process.env.DB_PASSWORD;
}

class DataMigrator {
    constructor() {
        this.mongoClient = null;
        this.pgPool = null;
        this.migrationLog = [];
    }

    async connect() {
        console.log('🔌 Connecting to databases...');
        
        // Connect to MongoDB
        try {
            this.mongoClient = new MongoClient(MONGO_CONFIG.url);
            await this.mongoClient.connect();
            console.log('✅ Connected to MongoDB');
        } catch (error) {
            console.log('⚠️  MongoDB connection failed (this is expected if no MongoDB data exists):', error.message);
        }

        // Connect to PostgreSQL
        try {
            this.pgPool = new Pool(POSTGRES_CONFIG);
            await this.pgPool.query('SELECT NOW()');
            console.log('✅ Connected to PostgreSQL');
        } catch (error) {
            console.error('❌ PostgreSQL connection failed:', error.message);
            throw error;
        }
    }

    async disconnect() {
        if (this.mongoClient) {
            await this.mongoClient.close();
            console.log('🔌 Disconnected from MongoDB');
        }
        if (this.pgPool) {
            await this.pgPool.end();
            console.log('🔌 Disconnected from PostgreSQL');
        }
    }

    log(message, data = null) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            message,
            data
        };
        this.migrationLog.push(logEntry);
        console.log(`📝 ${message}`);
        if (data) {
            console.log('   Data:', JSON.stringify(data, null, 2));
        }
    }

    async migrateTestResults() {
        if (!this.mongoClient) {
            this.log('Skipping test results migration - no MongoDB connection');
            return;
        }

        try {
            const db = this.mongoClient.db(MONGO_CONFIG.dbName);
            const collection = db.collection('testResults');
            const documents = await collection.find({}).toArray();

            this.log(`Found ${documents.length} test results in MongoDB`);

            for (const doc of documents) {
                const transformedData = this.transformTestResult(doc);
                await this.insertTestResult(transformedData);
            }

            this.log(`Migrated ${documents.length} test results`);
        } catch (error) {
            this.log('Error migrating test results', { error: error.message });
        }
    }

    transformTestResult(mongoDoc) {
        return {
            id: mongoDoc._id?.toString() || this.generateUUID(),
            test_name: mongoDoc.testName || mongoDoc.test_name || 'Unknown Test',
            timestamp: mongoDoc.timestamp || mongoDoc.createdAt || new Date(),
            total_samples: parseInt(mongoDoc.totalSamples || mongoDoc.total_samples || 0),
            error_count: parseInt(mongoDoc.errorCount || mongoDoc.error_count || 0),
            error_percentage: parseFloat(mongoDoc.errorPercentage || mongoDoc.error_percentage || 0),
            average_response_time: parseFloat(mongoDoc.averageResponseTime || mongoDoc.average_response_time || 0),
            min_response_time: parseFloat(mongoDoc.minResponseTime || mongoDoc.min_response_time || 0),
            max_response_time: parseFloat(mongoDoc.maxResponseTime || mongoDoc.max_response_time || 0),
            throughput: parseFloat(mongoDoc.throughput || 0),
            received_kb_per_sec: parseFloat(mongoDoc.receivedKBPerSec || mongoDoc.received_kb_per_sec || 0),
            sent_kb_per_sec: parseFloat(mongoDoc.sentKBPerSec || mongoDoc.sent_kb_per_sec || 0),
            raw_data: JSON.stringify(mongoDoc.rawData || mongoDoc.raw_data || {}),
            created_at: mongoDoc.createdAt || mongoDoc.timestamp || new Date(),
            updated_at: mongoDoc.updatedAt || new Date()
        };
    }

    async insertTestResult(data) {
        const query = `
            INSERT INTO test_results (
                id, test_name, timestamp, total_samples, error_count, error_percentage,
                average_response_time, min_response_time, max_response_time, throughput,
                received_kb_per_sec, sent_kb_per_sec, raw_data, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            ON CONFLICT (id) DO UPDATE SET
                test_name = EXCLUDED.test_name,
                timestamp = EXCLUDED.timestamp,
                total_samples = EXCLUDED.total_samples,
                error_count = EXCLUDED.error_count,
                error_percentage = EXCLUDED.error_percentage,
                average_response_time = EXCLUDED.average_response_time,
                min_response_time = EXCLUDED.min_response_time,
                max_response_time = EXCLUDED.max_response_time,
                throughput = EXCLUDED.throughput,
                received_kb_per_sec = EXCLUDED.received_kb_per_sec,
                sent_kb_per_sec = EXCLUDED.sent_kb_per_sec,
                raw_data = EXCLUDED.raw_data,
                updated_at = EXCLUDED.updated_at
        `;

        const values = [
            data.id, data.test_name, data.timestamp, data.total_samples, data.error_count,
            data.error_percentage, data.average_response_time, data.min_response_time,
            data.max_response_time, data.throughput, data.received_kb_per_sec,
            data.sent_kb_per_sec, data.raw_data, data.created_at, data.updated_at
        ];

        await this.pgPool.query(query, values);
    }

    async migrateErrorAnalysis() {
        if (!this.mongoClient) {
            this.log('Skipping error analysis migration - no MongoDB connection');
            return;
        }

        try {
            const db = this.mongoClient.db(MONGO_CONFIG.dbName);
            const collection = db.collection('errorAnalysis');
            const documents = await collection.find({}).toArray();

            this.log(`Found ${documents.length} error analysis records in MongoDB`);

            for (const doc of documents) {
                const transformedData = this.transformErrorAnalysis(doc);
                await this.insertErrorAnalysis(transformedData);
            }

            this.log(`Migrated ${documents.length} error analysis records`);
        } catch (error) {
            this.log('Error migrating error analysis', { error: error.message });
        }
    }

    transformErrorAnalysis(mongoDoc) {
        return {
            id: mongoDoc._id?.toString() || this.generateUUID(),
            test_result_id: mongoDoc.testResultId || mongoDoc.test_result_id,
            error_type: mongoDoc.errorType || mongoDoc.error_type || 'Unknown',
            error_message: mongoDoc.errorMessage || mongoDoc.error_message || '',
            error_count: parseInt(mongoDoc.errorCount || mongoDoc.error_count || 0),
            error_percentage: parseFloat(mongoDoc.errorPercentage || mongoDoc.error_percentage || 0),
            first_occurrence: mongoDoc.firstOccurrence || mongoDoc.first_occurrence || new Date(),
            last_occurrence: mongoDoc.lastOccurrence || mongoDoc.last_occurrence || new Date(),
            affected_samples: JSON.stringify(mongoDoc.affectedSamples || mongoDoc.affected_samples || []),
            created_at: mongoDoc.createdAt || new Date(),
            updated_at: mongoDoc.updatedAt || new Date()
        };
    }

    async insertErrorAnalysis(data) {
        const query = `
            INSERT INTO error_analysis (
                id, test_result_id, error_type, error_message, error_count,
                error_percentage, first_occurrence, last_occurrence, affected_samples,
                created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
            ON CONFLICT (id) DO UPDATE SET
                test_result_id = EXCLUDED.test_result_id,
                error_type = EXCLUDED.error_type,
                error_message = EXCLUDED.error_message,
                error_count = EXCLUDED.error_count,
                error_percentage = EXCLUDED.error_percentage,
                first_occurrence = EXCLUDED.first_occurrence,
                last_occurrence = EXCLUDED.last_occurrence,
                affected_samples = EXCLUDED.affected_samples,
                updated_at = EXCLUDED.updated_at
        `;

        const values = [
            data.id, data.test_result_id, data.error_type, data.error_message,
            data.error_count, data.error_percentage, data.first_occurrence,
            data.last_occurrence, data.affected_samples, data.created_at, data.updated_at
        ];

        await this.pgPool.query(query, values);
    }

    async migratePerformanceMetrics() {
        if (!this.mongoClient) {
            this.log('Skipping performance metrics migration - no MongoDB connection');
            return;
        }

        try {
            const db = this.mongoClient.db(MONGO_CONFIG.dbName);
            const collection = db.collection('performanceMetrics');
            const documents = await collection.find({}).toArray();

            this.log(`Found ${documents.length} performance metrics in MongoDB`);

            for (const doc of documents) {
                const transformedData = this.transformPerformanceMetrics(doc);
                await this.insertPerformanceMetrics(transformedData);
            }

            this.log(`Migrated ${documents.length} performance metrics`);
        } catch (error) {
            this.log('Error migrating performance metrics', { error: error.message });
        }
    }

    transformPerformanceMetrics(mongoDoc) {
        return {
            id: mongoDoc._id?.toString() || this.generateUUID(),
            test_result_id: mongoDoc.testResultId || mongoDoc.test_result_id,
            metric_name: mongoDoc.metricName || mongoDoc.metric_name || 'Unknown',
            metric_value: parseFloat(mongoDoc.metricValue || mongoDoc.metric_value || 0),
            metric_unit: mongoDoc.metricUnit || mongoDoc.metric_unit || '',
            timestamp: mongoDoc.timestamp || new Date(),
            metadata: JSON.stringify(mongoDoc.metadata || {}),
            created_at: mongoDoc.createdAt || new Date(),
            updated_at: mongoDoc.updatedAt || new Date()
        };
    }

    async insertPerformanceMetrics(data) {
        const query = `
            INSERT INTO performance_metrics (
                id, test_result_id, metric_name, metric_value, metric_unit,
                timestamp, metadata, created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (id) DO UPDATE SET
                test_result_id = EXCLUDED.test_result_id,
                metric_name = EXCLUDED.metric_name,
                metric_value = EXCLUDED.metric_value,
                metric_unit = EXCLUDED.metric_unit,
                timestamp = EXCLUDED.timestamp,
                metadata = EXCLUDED.metadata,
                updated_at = EXCLUDED.updated_at
        `;

        const values = [
            data.id, data.test_result_id, data.metric_name, data.metric_value,
            data.metric_unit, data.timestamp, data.metadata, data.created_at, data.updated_at
        ];

        await this.pgPool.query(query, values);
    }

    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    async validateMigration() {
        this.log('🔍 Validating migration...');

        try {
            // Count records in PostgreSQL
            const testResultsCount = await this.pgPool.query('SELECT COUNT(*) FROM test_results');
            const errorAnalysisCount = await this.pgPool.query('SELECT COUNT(*) FROM error_analysis');
            const performanceMetricsCount = await this.pgPool.query('SELECT COUNT(*) FROM performance_metrics');

            this.log('Migration validation results:', {
                test_results: parseInt(testResultsCount.rows[0].count),
                error_analysis: parseInt(errorAnalysisCount.rows[0].count),
                performance_metrics: parseInt(performanceMetricsCount.rows[0].count)
            });

            return true;
        } catch (error) {
            this.log('Validation failed', { error: error.message });
            return false;
        }
    }

    async saveMigrationLog() {
        const logFile = path.join(__dirname, 'migration-log.json');
        const logData = {
            migration_date: new Date().toISOString(),
            mongo_config: { ...MONGO_CONFIG, url: '[REDACTED]' },
            postgres_config: { ...POSTGRES_CONFIG, password: '[REDACTED]' },
            log_entries: this.migrationLog
        };

        fs.writeFileSync(logFile, JSON.stringify(logData, null, 2));
        this.log(`Migration log saved to ${logFile}`);
    }

    async run() {
        console.log('🚀 Starting MongoDB to PostgreSQL migration...');
        console.log('=' .repeat(50));

        try {
            await this.connect();

            // Run migrations
            await this.migrateTestResults();
            await this.migrateErrorAnalysis();
            await this.migratePerformanceMetrics();

            // Validate migration
            const isValid = await this.validateMigration();

            if (isValid) {
                console.log('\n✅ Migration completed successfully!');
            } else {
                console.log('\n⚠️  Migration completed with warnings. Check the logs.');
            }

            await this.saveMigrationLog();

        } catch (error) {
            console.error('\n❌ Migration failed:', error.message);
            this.log('Migration failed', { error: error.message, stack: error.stack });
            await this.saveMigrationLog();
            process.exit(1);
        } finally {
            await this.disconnect();
        }

        console.log('=' .repeat(50));
        console.log('🎉 Migration process completed!');
    }
}

// Run migration if this file is executed directly
if (require.main === module) {
    const migrator = new DataMigrator();
    migrator.run().catch(console.error);
}

module.exports = DataMigrator;