-- Production Database Setup Script for JMeter Dashboard
-- Run this script as PostgreSQL superuser (postgres)

-- Create production database
CREATE DATABASE jmeter_dashboard
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Create application user with limited privileges
CREATE USER jmeter_user WITH
    LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    INHERIT
    NOREPLICATION
    CONNECTION LIMIT -1
    PASSWORD 'CHANGE_THIS_PASSWORD_IN_PRODUCTION';

-- Grant necessary privileges to application user
GRANT CONNECT ON DATABASE jmeter_dashboard TO jmeter_user;

-- Connect to the application database
\c jmeter_dashboard;

-- Grant schema privileges
GRANT USAGE ON SCHEMA public TO jmeter_user;
GRANT CREATE ON SCHEMA public TO jmeter_user;

-- Grant table privileges (will apply to future tables)
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO jmeter_user;

-- Grant sequence privileges (will apply to future sequences)
ALTER DEFAULT PRIVILEGES IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO jmeter_user;

-- Create necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";

-- Performance optimizations
-- Adjust these based on your server specifications
-- ALTER SYSTEM SET shared_buffers = '256MB';
-- ALTER SYSTEM SET effective_cache_size = '1GB';
-- ALTER SYSTEM SET maintenance_work_mem = '64MB';
-- ALTER SYSTEM SET checkpoint_completion_target = 0.9;
-- ALTER SYSTEM SET wal_buffers = '16MB';
-- ALTER SYSTEM SET default_statistics_target = 100;

-- Security settings
-- ALTER SYSTEM SET log_connections = 'on';
-- ALTER SYSTEM SET log_disconnections = 'on';
-- ALTER SYSTEM SET log_statement = 'mod';

-- Reload configuration (uncomment if you modified system settings)
-- SELECT pg_reload_conf();

-- Verify setup
SELECT 
    datname as database_name,
    datcollate as collation,
    datctype as character_type
FROM pg_database 
WHERE datname = 'jmeter_dashboard';

SELECT 
    usename as username,
    usesuper as is_superuser,
    usecreatedb as can_create_db,
    usecreaterole as can_create_role
FROM pg_user 
WHERE usename = 'jmeter_user';

-- Display connection info
\conninfo

COMMENT ON DATABASE jmeter_dashboard IS 'JMeter Performance Testing Dashboard - Production Database';
COMMENT ON ROLE jmeter_user IS 'Application user for JMeter Dashboard with limited privileges';
