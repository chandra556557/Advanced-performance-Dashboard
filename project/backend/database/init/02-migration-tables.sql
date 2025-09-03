-- Additional tables for MongoDB to PostgreSQL migration
-- These tables match the structure expected by the migration script

-- Error Analysis table (equivalent to MongoDB errorAnalysis collection)
CREATE TABLE IF NOT EXISTS error_analysis (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_result_id UUID REFERENCES test_results(id) ON DELETE CASCADE,
    error_type VARCHAR(255) NOT NULL,
    error_message TEXT,
    error_count INTEGER DEFAULT 0,
    error_percentage DECIMAL(5,2),
    sample_size INTEGER,
    first_occurrence TIMESTAMP WITH TIME ZONE,
    last_occurrence TIMESTAMP WITH TIME ZONE,
    response_codes JSONB DEFAULT '{}'::jsonb,
    error_details JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance Metrics table (equivalent to MongoDB performanceMetrics collection)
CREATE TABLE IF NOT EXISTS performance_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    test_result_id UUID REFERENCES test_results(id) ON DELETE CASCADE,
    metric_name VARCHAR(255) NOT NULL,
    metric_value DECIMAL(15,4),
    metric_unit VARCHAR(50),
    metric_type VARCHAR(100), -- 'response_time', 'throughput', 'error_rate', etc.
    aggregation_type VARCHAR(50), -- 'avg', 'min', 'max', 'p95', 'p99', etc.
    sample_count INTEGER,
    time_window INTERVAL,
    timestamp_start TIMESTAMP WITH TIME ZONE,
    timestamp_end TIMESTAMP WITH TIME ZONE,
    additional_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_error_analysis_test_result_id ON error_analysis(test_result_id);
CREATE INDEX IF NOT EXISTS idx_error_analysis_error_type ON error_analysis(error_type);
CREATE INDEX IF NOT EXISTS idx_error_analysis_created_at ON error_analysis(created_at);

CREATE INDEX IF NOT EXISTS idx_performance_metrics_test_result_id ON performance_metrics(test_result_id);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_metric_name ON performance_metrics(metric_name);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_metric_type ON performance_metrics(metric_type);
CREATE INDEX IF NOT EXISTS idx_performance_metrics_created_at ON performance_metrics(created_at);

-- Create triggers to automatically update updated_at columns
CREATE TRIGGER update_error_analysis_updated_at BEFORE UPDATE ON error_analysis
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_performance_metrics_updated_at BEFORE UPDATE ON performance_metrics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create views for migration compatibility
CREATE OR REPLACE VIEW migration_error_analysis AS
SELECT 
    ea.id,
    ea.test_result_id,
    ea.error_type,
    ea.error_message,
    ea.error_count,
    ea.error_percentage,
    ea.sample_size,
    ea.first_occurrence,
    ea.last_occurrence,
    ea.response_codes,
    ea.error_details,
    ea.created_at,
    ea.updated_at,
    tr.test_id,
    tr.test_name
FROM error_analysis ea
LEFT JOIN test_results tr ON ea.test_result_id = tr.id;

CREATE OR REPLACE VIEW migration_performance_metrics AS
SELECT 
    pm.id,
    pm.test_result_id,
    pm.metric_name,
    pm.metric_value,
    pm.metric_unit,
    pm.metric_type,
    pm.aggregation_type,
    pm.sample_count,
    pm.time_window,
    pm.timestamp_start,
    pm.timestamp_end,
    pm.additional_data,
    pm.created_at,
    pm.updated_at,
    tr.test_id,
    tr.test_name
FROM performance_metrics pm
LEFT JOIN test_results tr ON pm.test_result_id = tr.id;

COMMIT;