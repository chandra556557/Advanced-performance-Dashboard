-- PostgreSQL Database Schema for JTL Analysis System

-- Create database (run this manually)
-- CREATE DATABASE jtl_analysis_db;

-- Connect to the database and run the following:

-- Extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (for future authentication)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- JTL Analysis Sessions table
CREATE TABLE IF NOT EXISTS analysis_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    file_hash VARCHAR(64) NOT NULL, -- SHA-256 hash for deduplication
    status VARCHAR(50) NOT NULL DEFAULT 'processing', -- processing, completed, error
    upload_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processing_start_time TIMESTAMP WITH TIME ZONE,
    processing_end_time TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance Metrics table
CREATE TABLE IF NOT EXISTS performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    total_requests INTEGER NOT NULL,
    successful_requests INTEGER NOT NULL,
    failed_requests INTEGER NOT NULL,
    error_rate DECIMAL(5,2) NOT NULL,
    avg_response_time DECIMAL(10,2) NOT NULL,
    min_response_time DECIMAL(10,2) NOT NULL,
    max_response_time DECIMAL(10,2) NOT NULL,
    p50_response_time DECIMAL(10,2),
    p90_response_time DECIMAL(10,2),
    p95_response_time DECIMAL(10,2),
    p99_response_time DECIMAL(10,2),
    throughput DECIMAL(10,2) NOT NULL, -- requests per second
    total_bytes_sent BIGINT DEFAULT 0,
    total_bytes_received BIGINT DEFAULT 0,
    test_duration INTEGER NOT NULL, -- in seconds
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Individual Request Records table (for detailed analysis)
CREATE TABLE IF NOT EXISTS request_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    timestamp_ms BIGINT NOT NULL,
    elapsed_time INTEGER NOT NULL, -- response time in ms
    label VARCHAR(255) NOT NULL, -- endpoint/request name
    response_code VARCHAR(10) NOT NULL,
    response_message TEXT,
    thread_name VARCHAR(255),
    data_type VARCHAR(50),
    success BOOLEAN NOT NULL,
    failure_message TEXT,
    bytes_sent INTEGER DEFAULT 0,
    bytes_received INTEGER DEFAULT 0,
    sent_bytes INTEGER DEFAULT 0,
    all_threads INTEGER DEFAULT 0,
    url TEXT,
    latency INTEGER DEFAULT 0,
    idle_time INTEGER DEFAULT 0,
    connect_time INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Analysis Results table
CREATE TABLE IF NOT EXISTS ai_analysis_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    performance_trend VARCHAR(50), -- improving, degrading, stable
    risk_level VARCHAR(20), -- low, medium, high
    performance_score DECIMAL(5,2), -- 0-100 score
    bottlenecks JSONB, -- array of bottleneck descriptions
    recommendations JSONB, -- array of recommendations
    anomalies JSONB, -- array of anomaly objects
    insights JSONB, -- additional AI insights
    model_version VARCHAR(50),
    confidence_score DECIMAL(5,2), -- AI confidence in analysis
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Insights table (for Sequelize model)
CREATE TABLE IF NOT EXISTS ai_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    category VARCHAR(50) NOT NULL, -- performance_trend, bottleneck, optimization, capacity_planning, error_analysis
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    impact VARCHAR(20) NOT NULL, -- low, medium, high, critical
    confidence DECIMAL(3,2) NOT NULL, -- 0.00-1.00
    data JSONB,
    action_items JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Anomalies table (for Sequelize model)
CREATE TABLE IF NOT EXISTS ai_anomalies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    analysis_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- performance, error_rate, throughput, response_time, pattern
    severity VARCHAR(20) NOT NULL, -- low, medium, high, critical
    confidence DECIMAL(3,2) NOT NULL, -- 0.00-1.00
    description TEXT NOT NULL,
    affected_samples INTEGER NOT NULL,
    time_range JSONB,
    metrics JSONB,
    recommendations JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Error Analysis table
CREATE TABLE IF NOT EXISTS error_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    error_type VARCHAR(100) NOT NULL,
    error_code VARCHAR(20),
    error_message TEXT,
    occurrence_count INTEGER NOT NULL DEFAULT 1,
    first_occurrence TIMESTAMP WITH TIME ZONE,
    last_occurrence TIMESTAMP WITH TIME ZONE,
    affected_endpoints JSONB, -- array of affected endpoint names
    severity VARCHAR(20), -- low, medium, high, critical
    pattern_detected BOOLEAN DEFAULT FALSE,
    resolution_suggestion TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance Trends table (for historical comparison)
CREATE TABLE IF NOT EXISTS performance_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES analysis_sessions(id) ON DELETE CASCADE,
    metric_name VARCHAR(100) NOT NULL,
    metric_value DECIMAL(15,4) NOT NULL,
    trend_direction VARCHAR(20), -- increasing, decreasing, stable
    change_percentage DECIMAL(8,4),
    comparison_period VARCHAR(50), -- daily, weekly, monthly
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_analysis_sessions_user_id ON analysis_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_analysis_sessions_status ON analysis_sessions(status);
CREATE INDEX IF NOT EXISTS idx_analysis_sessions_upload_time ON analysis_sessions(upload_time);
CREATE INDEX IF NOT EXISTS idx_analysis_sessions_file_hash ON analysis_sessions(file_hash);

CREATE INDEX IF NOT EXISTS idx_performance_metrics_session_id ON performance_metrics(session_id);
CREATE INDEX IF NOT EXISTS idx_request_records_session_id ON request_records(session_id);
CREATE INDEX IF NOT EXISTS idx_request_records_timestamp ON request_records(timestamp_ms);
CREATE INDEX IF NOT EXISTS idx_request_records_label ON request_records(label);
CREATE INDEX IF NOT EXISTS idx_request_records_success ON request_records(success);

CREATE INDEX IF NOT EXISTS idx_ai_analysis_session_id ON ai_analysis_results(session_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_analysis_id ON ai_insights(analysis_id);
CREATE INDEX IF NOT EXISTS idx_ai_insights_category ON ai_insights(category);
CREATE INDEX IF NOT EXISTS idx_ai_anomalies_analysis_id ON ai_anomalies(analysis_id);
CREATE INDEX IF NOT EXISTS idx_ai_anomalies_type ON ai_anomalies(type);
CREATE INDEX IF NOT EXISTS idx_ai_anomalies_severity ON ai_anomalies(severity);
CREATE INDEX IF NOT EXISTS idx_error_analysis_session_id ON error_analysis(session_id);
CREATE INDEX IF NOT EXISTS idx_error_analysis_type ON error_analysis(error_type);
CREATE INDEX IF NOT EXISTS idx_performance_trends_session_id ON performance_trends(session_id);

-- Triggers for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_analysis_sessions_updated_at BEFORE UPDATE ON analysis_sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data insertion (optional, for testing)
-- INSERT INTO users (username, email, password_hash) VALUES 
-- ('admin', 'admin@example.com', '$2b$10$example_hash_here');

-- Views for common queries
CREATE OR REPLACE VIEW analysis_summary AS
SELECT 
    s.id,
    s.filename,
    s.original_filename,
    s.status,
    s.upload_time,
    s.processing_end_time,
    pm.total_requests,
    pm.error_rate,
    pm.avg_response_time,
    pm.throughput,
    ai.performance_trend,
    ai.risk_level,
    ai.performance_score
FROM analysis_sessions s
LEFT JOIN performance_metrics pm ON s.id = pm.session_id
LEFT JOIN ai_analysis_results ai ON s.id = ai.session_id
ORDER BY s.upload_time DESC;

CREATE OR REPLACE VIEW recent_analyses AS
SELECT *
FROM analysis_summary
WHERE upload_time >= CURRENT_DATE - INTERVAL '30 days'
ORDER BY upload_time DESC
LIMIT 50;