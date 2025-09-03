-- PostgreSQL Database Schema for JMeter Dashboard
-- This script initializes the database schema for migrating from MongoDB

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (for authentication and user management)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    role VARCHAR(50) NOT NULL DEFAULT 'user',
    permissions JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true
);

-- Test results table (equivalent to MongoDB test_results collection)
CREATE TABLE IF NOT EXISTS test_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    test_name VARCHAR(255) NOT NULL,
    description TEXT,
    analysis JSONB NOT NULL, -- Complete JMeter analysis data
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    performance JSONB NOT NULL DEFAULT '{}'::jsonb, -- Performance scores and grades
    file_info JSONB DEFAULT '{}'::jsonb, -- Original file information
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reports table (equivalent to MongoDB reports collection)
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    report_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(100) NOT NULL DEFAULT 'performance_summary',
    data JSONB NOT NULL, -- Report data with charts and insights
    test_result_id UUID REFERENCES test_results(id) ON DELETE CASCADE,
    is_public BOOLEAN DEFAULT false,
    tags TEXT[] DEFAULT ARRAY[]::TEXT[],
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    access_count INTEGER DEFAULT 0
);

-- ML models table (for machine learning model metadata)
CREATE TABLE IF NOT EXISTS ml_models (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    model_id VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'clustering', 'prediction', 'classification'
    version VARCHAR(50) NOT NULL DEFAULT '1.0.0',
    parameters JSONB DEFAULT '{}'::jsonb,
    metrics JSONB DEFAULT '{}'::jsonb, -- Accuracy, precision, recall, etc.
    training_data_info JSONB DEFAULT '{}'::jsonb,
    model_data JSONB, -- Serialized model data (for small models)
    file_path TEXT, -- Path to model file (for large models)
    status VARCHAR(50) DEFAULT 'active', -- 'training', 'active', 'deprecated'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Predictions table (for storing ML predictions)
CREATE TABLE IF NOT EXISTS predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prediction_id VARCHAR(255) UNIQUE NOT NULL,
    model_id UUID REFERENCES ml_models(id) ON DELETE CASCADE,
    test_result_id UUID REFERENCES test_results(id) ON DELETE CASCADE,
    prediction_type VARCHAR(100) NOT NULL, -- 'performance', 'anomaly', 'forecast'
    input_data JSONB NOT NULL,
    predictions JSONB NOT NULL,
    confidence DECIMAL(5,4), -- Confidence score (0.0000 to 1.0000)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table (for user session management)
CREATE TABLE IF NOT EXISTS sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    data JSONB DEFAULT '{}'::jsonb,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit log table (for tracking changes and access)
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL, -- 'create', 'read', 'update', 'delete'
    resource_type VARCHAR(100) NOT NULL, -- 'report', 'test_result', 'user'
    resource_id UUID,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE INDEX IF NOT EXISTS idx_test_results_user_id ON test_results(user_id);
CREATE INDEX IF NOT EXISTS idx_test_results_test_id ON test_results(test_id);
CREATE INDEX IF NOT EXISTS idx_test_results_created_at ON test_results(created_at);
CREATE INDEX IF NOT EXISTS idx_test_results_test_name ON test_results(test_name);

CREATE INDEX IF NOT EXISTS idx_reports_user_id ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_report_id ON reports(report_id);
CREATE INDEX IF NOT EXISTS idx_reports_type ON reports(type);
CREATE INDEX IF NOT EXISTS idx_reports_is_public ON reports(is_public);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON reports(created_at);
CREATE INDEX IF NOT EXISTS idx_reports_tags ON reports USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_reports_name_search ON reports USING GIN(to_tsvector('english', name));

CREATE INDEX IF NOT EXISTS idx_ml_models_model_id ON ml_models(model_id);
CREATE INDEX IF NOT EXISTS idx_ml_models_type ON ml_models(type);
CREATE INDEX IF NOT EXISTS idx_ml_models_status ON ml_models(status);

CREATE INDEX IF NOT EXISTS idx_predictions_model_id ON predictions(model_id);
CREATE INDEX IF NOT EXISTS idx_predictions_test_result_id ON predictions(test_result_id);
CREATE INDEX IF NOT EXISTS idx_predictions_type ON predictions(prediction_type);
CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions(created_at);

CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- Create a function to automatically update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at columns
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_test_results_updated_at BEFORE UPDATE ON test_results
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ml_models_updated_at BEFORE UPDATE ON ml_models
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert default admin user (password should be hashed in production)
INSERT INTO users (username, email, role, permissions) 
VALUES (
    'admin', 
    'admin@jmeter-dashboard.com', 
    'admin', 
    '["all"]'::jsonb
) ON CONFLICT (username) DO NOTHING;

-- Insert sample ML models
INSERT INTO ml_models (model_id, name, type, version, parameters, metrics, status)
VALUES 
    ('kmeans-v1', 'K-Means Clustering Model', 'clustering', '1.0.0', '{"k": 3, "max_iterations": 100}'::jsonb, '{"silhouette_score": 0.75}'::jsonb, 'active'),
    ('performance-predictor-v1', 'Performance Prediction Model', 'prediction', '1.0.0', '{"algorithm": "random_forest", "n_estimators": 100}'::jsonb, '{"accuracy": 0.85, "rmse": 0.12}'::jsonb, 'active'),
    ('anomaly-detector-v1', 'Anomaly Detection Model', 'classification', '1.0.0', '{"algorithm": "isolation_forest", "contamination": 0.1}'::jsonb, '{"precision": 0.82, "recall": 0.78}'::jsonb, 'active')
ON CONFLICT (model_id) DO NOTHING;

-- Create a view for report summaries
CREATE OR REPLACE VIEW report_summaries AS
SELECT 
    r.id,
    r.report_id,
    r.name,
    r.description,
    r.type,
    r.is_public,
    r.tags,
    r.created_at,
    r.updated_at,
    r.access_count,
    u.username as created_by,
    tr.test_name,
    tr.performance->>'overallScore' as performance_score,
    tr.performance->>'grade' as performance_grade
FROM reports r
LEFT JOIN users u ON r.user_id = u.id
LEFT JOIN test_results tr ON r.test_result_id = tr.id;

-- Create a view for user statistics
CREATE OR REPLACE VIEW user_statistics AS
SELECT 
    u.id,
    u.username,
    u.email,
    u.role,
    u.created_at,
    u.last_login,
    COUNT(DISTINCT tr.id) as total_tests,
    COUNT(DISTINCT r.id) as total_reports,
    COUNT(DISTINCT CASE WHEN r.is_public = true THEN r.id END) as public_reports
FROM users u
LEFT JOIN test_results tr ON u.id = tr.user_id
LEFT JOIN reports r ON u.id = r.user_id
GROUP BY u.id, u.username, u.email, u.role, u.created_at, u.last_login;

COMMIT;