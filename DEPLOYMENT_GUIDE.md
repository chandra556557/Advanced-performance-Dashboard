# JMeter Dashboard - Deployment Guide

## Overview
This is a comprehensive performance testing dashboard with AI-powered insights, built with React frontend and Node.js backend using PostgreSQL database.

## Architecture
- **Frontend**: React.js with TypeScript
- **Backend**: Node.js with Express
- **Database**: PostgreSQL 15+
- **AI Services**: Google Gemini API integration
- **PDF Generation**: Puppeteer-based service
- **Real-time**: WebSocket connections

## System Requirements

### Hardware Requirements
- **CPU**: 4+ cores recommended
- **RAM**: 8GB minimum, 16GB recommended
- **Storage**: 50GB minimum for application and logs
- **Network**: Stable internet connection for AI services

### Software Requirements
- **Node.js**: v18.x or higher
- **PostgreSQL**: v15.x or higher
- **OS**: Linux (Ubuntu 20.04+), Windows Server 2019+, or macOS
- **Browser Support**: Chrome 90+, Firefox 88+, Safari 14+

## Pre-Deployment Setup

### 1. Database Setup
```sql
-- Create database and user
CREATE DATABASE jmeter_dashboard;
CREATE USER jmeter_user WITH PASSWORD 'secure_production_password';
GRANT ALL PRIVILEGES ON DATABASE jmeter_dashboard TO jmeter_user;

-- Run initialization scripts (in order)
\i database/init/01-init-schema.sql
\i database/init/02-migration-tables.sql
```

### 2. Environment Configuration
Create production `.env` file based on `.env.production.template`:

```env
# Production Environment Configuration
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

# Database Configuration
DB_HOST=your-postgres-host
DB_PORT=5432
DB_NAME=jmeter_dashboard
DB_USER=jmeter_user
DB_PASSWORD=secure_production_password
DB_MAX_POOL_SIZE=20
DB_IDLE_TIMEOUT=30000
DB_CONNECTION_TIMEOUT=5000

# Security
SESSION_SECRET=your-secure-session-secret-min-32-chars
JWT_SECRET=your-secure-jwt-secret-min-32-chars

# API Keys
GEMINI_API_KEY=your-production-gemini-api-key

# Monitoring
LOG_LEVEL=info
LOG_DIR=./logs

# Performance
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=1000

# WebSocket & Metrics
WS_PORT=8127
STATSD_PORT=8128
```

## Deployment Steps

### 1. Backend Deployment

#### Install Dependencies
```bash
cd backend
npm ci --only=production
```

#### Database Migration
```bash
# Test database connection
npm run db:test

# Initialize database schema (first time only)
npm run db:init
```

#### Start Backend Service
```bash
# Production start
npm start

# Or with PM2 (recommended)
pm2 start ecosystem.config.js --env production
```

### 2. Frontend Deployment

#### Build Frontend
```bash
cd frontend
npm ci
npm run build
```

#### Serve Static Files
- Copy `build/` directory to web server
- Configure nginx/Apache to serve static files
- Set up reverse proxy to backend API

### 3. Nginx Configuration Example
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # Frontend static files
    location / {
        root /path/to/frontend/build;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # WebSocket proxy
    location /ws {
        proxy_pass http://localhost:8127;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
```

## Process Management (PM2)

### PM2 Ecosystem Configuration
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'jmeter-dashboard-backend',
    script: 'server.js',
    cwd: './backend',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max-old-space-size=4096'
  }]
};
```

### PM2 Commands
```bash
# Start application
pm2 start ecosystem.config.js --env production

# Monitor
pm2 monit

# Logs
pm2 logs jmeter-dashboard-backend

# Restart
pm2 restart jmeter-dashboard-backend

# Stop
pm2 stop jmeter-dashboard-backend
```

## Health Checks

### Backend Health Endpoints
- `GET /api/health` - Application health
- `GET /api/pdf/health` - PDF service health
- `GET /api/database/health` - Database connectivity

### Monitoring Commands
```bash
# Check application status
curl http://localhost:3001/api/health

# Check database connection
curl http://localhost:3001/api/database/health

# Check PDF service
curl http://localhost:3001/api/pdf/health
```

## Security Considerations

### 1. Environment Variables
- Never commit `.env` files to version control
- Use secure secrets management (AWS Secrets Manager, Azure Key Vault, etc.)
- Rotate API keys and database passwords regularly

### 2. Network Security
- Use HTTPS in production
- Configure firewall rules
- Implement rate limiting
- Use VPN for database access

### 3. Database Security
- Use strong passwords
- Enable SSL connections
- Regular backups
- Limit database user permissions

## Backup & Recovery

### Database Backup
```bash
# Daily backup
pg_dump -h $DB_HOST -U $DB_USER -d $DB_NAME > backup_$(date +%Y%m%d).sql

# Restore
psql -h $DB_HOST -U $DB_USER -d $DB_NAME < backup_20250827.sql
```

### Application Logs
- Configure log rotation
- Monitor disk space
- Set up log aggregation (ELK stack, Splunk, etc.)

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check PostgreSQL service status
   - Verify connection parameters
   - Check firewall rules

2. **PDF Generation Errors**
   - Ensure Puppeteer dependencies installed
   - Check memory limits
   - Verify Chrome/Chromium installation

3. **High Memory Usage**
   - Monitor Node.js heap size
   - Check for memory leaks
   - Adjust PM2 memory restart limits

4. **WebSocket Connection Issues**
   - Check proxy configuration
   - Verify WebSocket port accessibility
   - Review CORS settings

### Log Locations
- Application logs: `./logs/`
- PM2 logs: `~/.pm2/logs/`
- Nginx logs: `/var/log/nginx/`
- PostgreSQL logs: `/var/log/postgresql/`

## Performance Optimization

### Database
- Regular VACUUM and ANALYZE
- Monitor query performance
- Optimize indexes
- Connection pooling configuration

### Application
- Enable gzip compression
- Configure caching headers
- Monitor memory usage
- Use CDN for static assets

## Support & Maintenance

### Regular Tasks
- Database maintenance (weekly)
- Log cleanup (daily)
- Security updates (monthly)
- Performance monitoring (continuous)

### Contact Information
- **Development Team**: [team-email]
- **Database Admin**: [dba-email]
- **DevOps Lead**: [devops-email]

## Deployment Checklist
- [ ] Database setup completed
- [ ] Environment variables configured
- [ ] SSL certificates installed
- [ ] Backup strategy implemented
- [ ] Monitoring configured
- [ ] Health checks verified
- [ ] Performance testing completed
- [ ] Security review passed
- [ ] Documentation updated
