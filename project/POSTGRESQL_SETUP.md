# PostgreSQL Setup Guide for ML Log Analyzer

This guide will help you set up PostgreSQL locally for the ML Log Analyzer backend.

## Prerequisites
- Windows 10/11
- Administrator privileges
- Internet connection

## Step 1: Install PostgreSQL

### Option A: Download from Official Website (Recommended)

1. **Download PostgreSQL**:
   - Visit https://www.postgresql.org/download/windows/
   - Click "Download the installer"
   - Download the latest version (15.x or 16.x recommended)

2. **Run the Installer**:
   - Run the downloaded `.exe` file as Administrator
   - Follow the installation wizard:
     - Choose installation directory (default is fine)
     - Select components: PostgreSQL Server, pgAdmin 4, Command Line Tools
     - Choose data directory (default is fine)
     - **Set superuser password** (remember this - you'll need it!)
     - Set port: `5432` (default)
     - Choose locale (default is fine)
   - Complete the installation

### Option B: Using Chocolatey (Alternative)

```powershell
# Install Chocolatey first if you don't have it
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Install PostgreSQL
choco install postgresql
```

## Step 2: Verify Installation

1. **Check if PostgreSQL is running**:
   - Open Services (Win + R, type `services.msc`)
   - Look for "postgresql-x64-xx" service
   - It should be "Running"

2. **Test connection using Command Line**:
   ```cmd
   # Open Command Prompt as Administrator
   psql -U postgres -h localhost
   # Enter the password you set during installation
   ```

3. **Test using pgAdmin** (GUI tool):
   - Open pgAdmin 4 from Start Menu
   - Connect to the default server
   - Enter your password

## Step 3: Create Database for ML Log Analyzer

### Using Command Line (psql)

```sql
# Connect to PostgreSQL
psql -U postgres -h localhost

# Create database
CREATE DATABASE ml_log_analyzer;

# Create user (optional, for better security)
CREATE USER ml_user WITH PASSWORD 'your_secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE ml_log_analyzer TO ml_user;

# Connect to the new database
\c ml_log_analyzer

# Verify connection
SELECT current_database();

# Exit
\q
```

### Using pgAdmin (GUI)

1. **Open pgAdmin 4**
2. **Connect to PostgreSQL server**
3. **Create Database**:
   - Right-click "Databases" → "Create" → "Database"
   - Name: `ml_log_analyzer`
   - Owner: `postgres` (or create a new user)
   - Click "Save"

## Step 4: Configure Environment Variables

1. **Copy environment template**:
   ```cmd
   copy .env.example .env
   ```

2. **Edit `.env` file** with your PostgreSQL settings:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=ml_log_analyzer
   DB_USER=postgres
   DB_PASSWORD=your_password_here
   ```

## Step 5: Install Node.js Dependencies

```cmd
# Install all dependencies including PostgreSQL driver
npm install
```

## Step 6: Start the Application

```cmd
# Start the backend (it will automatically create tables)
npm run backend
```

You should see:
```
✓ PostgreSQL connected successfully
✓ Database schema initialized
✓ Database service initialized
🚀 ML Log Analyzer Server running on port 3001
```

## Troubleshooting

### Common Issues

#### 1. "Connection refused" Error
**Problem**: PostgreSQL service is not running
**Solution**:
```cmd
# Start PostgreSQL service
net start postgresql-x64-15
# (replace 15 with your version number)
```

#### 2. "Authentication failed" Error
**Problem**: Wrong username/password
**Solution**:
- Check your `.env` file
- Verify password in pgAdmin
- Reset password if needed:
  ```cmd
  # As Administrator
  psql -U postgres
  ALTER USER postgres PASSWORD 'new_password';
  ```

#### 3. "Database does not exist" Error
**Problem**: Database not created
**Solution**:
```sql
psql -U postgres
CREATE DATABASE ml_log_analyzer;
```

#### 4. Port 5432 Already in Use
**Problem**: Another service using the port
**Solution**:
- Change port in PostgreSQL config
- Or stop conflicting service
- Update `.env` file with new port

#### 5. Permission Denied
**Problem**: User doesn't have database privileges
**Solution**:
```sql
psql -U postgres
GRANT ALL PRIVILEGES ON DATABASE ml_log_analyzer TO your_user;
```

### Useful Commands

```sql
-- List all databases
\l

-- Connect to database
\c ml_log_analyzer

-- List all tables
\dt

-- Describe table structure
\d analyses

-- Check current user
SELECT current_user;

-- Check database size
SELECT pg_size_pretty(pg_database_size('ml_log_analyzer'));
```

### Performance Optimization

For better performance with large datasets:

```sql
-- Connect to your database
\c ml_log_analyzer

-- Create additional indexes
CREATE INDEX CONCURRENTLY idx_analyses_filename ON analyses(filename);
CREATE INDEX CONCURRENTLY idx_log_entries_level_timestamp ON log_entries(level, timestamp);
CREATE INDEX CONCURRENTLY idx_log_entries_message_gin ON log_entries USING gin(to_tsvector('english', message));

-- Update statistics
ANALYZE;
```

## Security Best Practices

1. **Change default passwords**
2. **Create dedicated user** instead of using `postgres`
3. **Limit network access** (localhost only for development)
4. **Regular backups**:
   ```cmd
   pg_dump -U postgres ml_log_analyzer > backup.sql
   ```
5. **Keep PostgreSQL updated**

## Backup and Restore

### Create Backup
```cmd
pg_dump -U postgres -h localhost ml_log_analyzer > ml_log_analyzer_backup.sql
```

### Restore Backup
```cmd
psql -U postgres -h localhost ml_log_analyzer < ml_log_analyzer_backup.sql
```

## Next Steps

Once PostgreSQL is set up:
1. Start the backend: `npm run backend`
2. Start the frontend: `npm run dev`
3. Visit http://localhost:3001 to verify the API
4. Visit http://localhost:5173 for the dashboard

## Support

If you encounter issues:
1. Check PostgreSQL logs: `C:\Program Files\PostgreSQL\15\data\log\`
2. Check application logs in the console
3. Verify all environment variables in `.env`
4. Ensure PostgreSQL service is running

For additional help, consult:
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [pgAdmin Documentation](https://www.pgadmin.org/docs/)