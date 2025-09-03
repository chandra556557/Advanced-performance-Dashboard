# Local PostgreSQL Setup Guide

This guide will help you convert from Docker-based PostgreSQL to a local PostgreSQL installation on Windows.

## Prerequisites

1. **Uninstall Docker Setup** (if you want to completely remove Docker):
   - Stop Docker containers: `docker-compose down`
   - Remove Docker volumes: `docker volume prune`

## Step 1: Install PostgreSQL Locally

### Option A: PostgreSQL Official Installer (Recommended)
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Choose version 15.x (matches Docker version)
3. Run the installer with these settings:
   - **Port**: 5432 (default)
   - **Superuser password**: `secure_password_123` (or your preferred password)
   - **Locale**: Default
   - Install **pgAdmin** (optional but recommended for GUI management)

### Option B: Using Chocolatey
```powershell
# Install Chocolatey if not already installed
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install PostgreSQL
choco install postgresql15 --params '/Password:secure_password_123'
```

## Step 2: Create Database and User

1. **Open Command Prompt as Administrator**
2. **Connect to PostgreSQL**:
   ```cmd
   psql -U postgres
   ```
3. **Create the database**:
   ```sql
   CREATE DATABASE jmeter_dashboard;
   ```
4. **Create user (optional - you can use postgres user)**:
   ```sql
   CREATE USER jmeter_user WITH PASSWORD 'secure_password_123';
   GRANT ALL PRIVILEGES ON DATABASE jmeter_dashboard TO jmeter_user;
   ```
5. **Exit psql**:
   ```sql
   \q
   ```

## Step 3: Initialize Database Schema

1. **Navigate to your project backend directory**:
   ```cmd
   cd "c:\Users\Chandra.Nannapaneni\Downloads\project-bolt-sb1-9m3eldky (8)\project\backend"
   ```

2. **Run the initialization scripts**:
   ```cmd
   psql -U postgres -d jmeter_dashboard -f database/init/01-init-schema.sql
   psql -U postgres -d jmeter_dashboard -f database/init/02-migration-tables.sql
   ```

## Step 4: Update Environment Configuration

Create a `.env` file in your backend directory with:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=jmeter_dashboard
DB_USER=postgres
DB_PASSWORD=secure_password_123

# Application Configuration
NODE_ENV=development
WS_PORT=8127
STATSD_PORT=8128

# API Keys
GEMINI_API_KEY=your_gemini_api_key_here
```

## Step 5: Verify Connection

1. **Test database connection**:
   ```cmd
   node test-db-connection.js
   ```

2. **Start the application**:
   ```cmd
   npm start
   ```

## Step 6: Optional - Install Redis Locally (if needed)

If your application uses Redis for caching:

### Using Chocolatey:
```powershell
choco install redis-64
```

### Manual Installation:
1. Download Redis for Windows from: https://github.com/microsoftarchive/redis/releases
2. Extract and run `redis-server.exe`
3. Default port: 6379

## Troubleshooting

### Common Issues:

1. **Connection refused**:
   - Ensure PostgreSQL service is running: `services.msc` → PostgreSQL
   - Check if port 5432 is available: `netstat -an | findstr 5432`

2. **Authentication failed**:
   - Verify password in `.env` file
   - Check `pg_hba.conf` file (usually in `C:\Program Files\PostgreSQL\15\data\`)

3. **Database doesn't exist**:
   - Recreate database: `createdb -U postgres jmeter_dashboard`

4. **Permission denied**:
   - Run Command Prompt as Administrator
   - Grant proper permissions to database user

### Useful Commands:

```cmd
# Check PostgreSQL status
sc query postgresql-x64-15

# Start PostgreSQL service
net start postgresql-x64-15

# Stop PostgreSQL service  
net stop postgresql-x64-15

# Connect to database
psql -U postgres -d jmeter_dashboard

# List databases
psql -U postgres -l

# Backup database
pg_dump -U postgres jmeter_dashboard > backup.sql

# Restore database
psql -U postgres -d jmeter_dashboard < backup.sql
```

## Performance Optimization

1. **Increase shared_buffers** in `postgresql.conf`:
   ```
   shared_buffers = 256MB
   ```

2. **Increase work_mem**:
   ```
   work_mem = 4MB
   ```

3. **Enable logging** for debugging:
   ```
   log_statement = 'all'
   log_min_duration_statement = 1000
   ```

## Next Steps

1. Update your application startup scripts
2. Remove Docker-related files if no longer needed
3. Set up automated backups
4. Configure monitoring and logging

Your application should now run with a local PostgreSQL database instead of Docker!
