# JMeter Dashboard - RHEL Deployment Guide

## Overview
This guide provides specific instructions for deploying the JMeter Dashboard on Red Hat Enterprise Linux (RHEL) 8/9.

## RHEL System Requirements

### Supported Versions
- **RHEL 8.x** (recommended: 8.6+)
- **RHEL 9.x** (recommended: 9.1+)
- **CentOS Stream 8/9**
- **Rocky Linux 8/9**
- **AlmaLinux 8/9**

### Hardware Requirements
- **CPU**: 4+ cores
- **RAM**: 16GB recommended (8GB minimum)
- **Storage**: 50GB+ available space
- **Network**: Internet access for package installation

## Pre-Installation Setup

### 1. System Updates
```bash
# Update system packages
sudo dnf update -y

# Install EPEL repository (if not already installed)
sudo dnf install -y epel-release

# Install development tools
sudo dnf groupinstall -y "Development Tools"
```

### 2. Install Required Packages
```bash
# Install essential packages
sudo dnf install -y curl wget git unzip tar gzip

# Install system dependencies for Puppeteer
sudo dnf install -y \
    chromium \
    liberation-fonts \
    liberation-fonts-common \
    liberation-mono-fonts \
    liberation-narrow-fonts \
    liberation-sans-fonts \
    liberation-serif-fonts
```

## Node.js Installation

### Option 1: Using NodeSource Repository (Recommended)
```bash
# Add NodeSource repository for Node.js 18.x
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -

# Install Node.js
sudo dnf install -y nodejs

# Verify installation
node --version  # Should show v18.x+
npm --version   # Should show v9.x+
```

### Option 2: Using DNF Module
```bash
# List available Node.js versions
dnf module list nodejs

# Install Node.js 18 (if available)
sudo dnf module install -y nodejs:18/common

# Verify installation
node --version
npm --version
```

### Option 3: Using NVM (Alternative)
```bash
# Install NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# Install and use Node.js 18
nvm install 18
nvm use 18
nvm alias default 18
```

## PostgreSQL Installation

### Install PostgreSQL 15
```bash
# Install PostgreSQL repository
sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-$(rpm -E %{rhel})-x86_64/pgdg-redhat-repo-latest.noarch.rpm

# Install PostgreSQL 15
sudo dnf install -y postgresql15-server postgresql15

# Initialize database
sudo /usr/pgsql-15/bin/postgresql-15-setup initdb

# Enable and start PostgreSQL
sudo systemctl enable postgresql-15
sudo systemctl start postgresql-15

# Verify installation
sudo systemctl status postgresql-15
```

### Configure PostgreSQL
```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL shell, create database and user
CREATE DATABASE jmeter_dashboard;
CREATE USER jmeter_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE jmeter_dashboard TO jmeter_user;
\q

# Configure PostgreSQL for local connections
sudo vi /var/lib/pgsql/15/data/pg_hba.conf
```

Add/modify these lines in `pg_hba.conf`:
```
# Local connections
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
host    all             all             ::1/128                 md5
```

```bash
# Restart PostgreSQL
sudo systemctl restart postgresql-15
```

## PM2 Installation
```bash
# Install PM2 globally
sudo npm install -g pm2

# Setup PM2 startup script
pm2 startup
# Follow the instructions provided by the command

# Save PM2 configuration
pm2 save
```

## Firewall Configuration
```bash
# Check firewall status
sudo firewall-cmd --state

# Open required ports
sudo firewall-cmd --permanent --add-port=3001/tcp  # Backend API
sudo firewall-cmd --permanent --add-port=8127/tcp  # WebSocket
sudo firewall-cmd --permanent --add-port=80/tcp    # HTTP (if using Nginx)
sudo firewall-cmd --permanent --add-port=443/tcp   # HTTPS (if using SSL)

# Reload firewall
sudo firewall-cmd --reload

# Verify open ports
sudo firewall-cmd --list-ports
```

## SELinux Configuration
```bash
# Check SELinux status
getenforce

# If SELinux is enforcing, configure policies
sudo setsebool -P httpd_can_network_connect 1
sudo setsebool -P httpd_can_network_relay 1

# Allow Node.js to bind to network ports
sudo semanage port -a -t http_port_t -p tcp 3001
sudo semanage port -a -t http_port_t -p tcp 8127
```

## Application Deployment

### 1. Create Application User
```bash
# Create dedicated user for the application
sudo useradd -m -s /bin/bash jmeter-app
sudo usermod -aG wheel jmeter-app  # Optional: add to sudo group

# Switch to application user
sudo su - jmeter-app
```

### 2. Deploy Application
```bash
# Create application directory
mkdir -p /home/jmeter-app/jmeter-dashboard
cd /home/jmeter-app/jmeter-dashboard

# Upload and extract your deployment package
# (Transfer your jmeter-dashboard-vXXXXXXXX_XXXXXX.zip here)
unzip jmeter-dashboard-v*.zip
cd jmeter-dashboard-v*/

# Set up environment
cp .env.production.template .env
vi .env  # Configure with your production values
```

### 3. Install Application Dependencies
```bash
# Install backend dependencies
cd backend
npm ci --only=production

# Test database connection
npm run db:test

# Go back to application root
cd ..
```

### 4. Initialize Database
```bash
# Run database setup (as postgres user)
sudo -u postgres psql -f database/production-setup.sql

# Initialize schema
psql -h localhost -U jmeter_user -d jmeter_dashboard -f database/init/01-init-schema.sql
psql -h localhost -U jmeter_user -d jmeter_dashboard -f database/init/02-migration-tables.sql
```

### 5. Start Application with PM2
```bash
# Start application
pm2 start ecosystem.config.js --env production

# Check status
pm2 status
pm2 logs jmeter-dashboard-backend

# Save PM2 configuration
pm2 save
```

## Nginx Setup (Optional)

### Install Nginx
```bash
sudo dnf install -y nginx

# Enable and start Nginx
sudo systemctl enable nginx
sudo systemctl start nginx
```

### Configure Nginx
```bash
# Create Nginx configuration
sudo vi /etc/nginx/conf.d/jmeter-dashboard.conf
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # Replace with your domain
    
    # Frontend static files
    location / {
        root /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/frontend;
        try_files $uri $uri/ /index.html;
        
        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header X-Content-Type-Options "nosniff" always;
    }
    
    # Backend API proxy
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
    
    # WebSocket proxy
    location /ws {
        proxy_pass http://127.0.0.1:8127;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
```

```bash
# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

## SSL/TLS Setup with Let's Encrypt

### Install Certbot
```bash
# Install certbot
sudo dnf install -y certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

## System Service Setup (Alternative to PM2)

### Create Systemd Service
```bash
sudo vi /etc/systemd/system/jmeter-dashboard.service
```

Add this configuration:
```ini
[Unit]
Description=JMeter Dashboard Backend
After=network.target postgresql-15.service

[Service]
Type=simple
User=jmeter-app
WorkingDirectory=/home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/backend
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3001

# Security settings
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/home/jmeter-app/jmeter-dashboard

[Install]
WantedBy=multi-user.target
```

```bash
# Reload systemd and start service
sudo systemctl daemon-reload
sudo systemctl enable jmeter-dashboard
sudo systemctl start jmeter-dashboard

# Check status
sudo systemctl status jmeter-dashboard
```

## Monitoring and Logging

### Log Management
```bash
# Create log directory
sudo mkdir -p /var/log/jmeter-dashboard
sudo chown jmeter-app:jmeter-app /var/log/jmeter-dashboard

# Configure logrotate
sudo vi /etc/logrotate.d/jmeter-dashboard
```

Add logrotate configuration:
```
/var/log/jmeter-dashboard/*.log {
    daily
    missingok
    rotate 30
    compress
    delaycompress
    notifempty
    create 644 jmeter-app jmeter-app
    postrotate
        pm2 reload jmeter-dashboard-backend
    endscript
}
```

### System Monitoring
```bash
# Install system monitoring tools
sudo dnf install -y htop iotop nethogs

# Monitor application
pm2 monit  # If using PM2
sudo systemctl status jmeter-dashboard  # If using systemd
```

## Backup Configuration

### Database Backup Script
```bash
# Make backup script executable
chmod +x /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/database/backup-restore.sh

# Create backup directory
mkdir -p /home/jmeter-app/backups

# Set up daily backup cron job
crontab -e
```

Add this line to crontab:
```
0 2 * * * /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/database/backup-restore.sh backup
```

## Health Checks

### Application Health
```bash
# Check backend health
curl http://localhost:3001/api/health

# Check database health
curl http://localhost:3001/api/database/health

# Check PDF service
curl http://localhost:3001/api/pdf/health
```

### System Health
```bash
# Check disk space
df -h

# Check memory usage
free -h

# Check CPU usage
top

# Check PostgreSQL status
sudo systemctl status postgresql-15

# Check application logs
pm2 logs jmeter-dashboard-backend
# or
sudo journalctl -u jmeter-dashboard -f
```

## Troubleshooting

### Common RHEL-Specific Issues

#### 1. SELinux Denials
```bash
# Check SELinux denials
sudo ausearch -m AVC -ts recent

# Generate SELinux policy (if needed)
sudo audit2allow -a -M jmeter-dashboard
sudo semodule -i jmeter-dashboard.pp
```

#### 2. Firewall Issues
```bash
# Check if ports are blocked
sudo ss -tlnp | grep :3001
sudo firewall-cmd --list-all
```

#### 3. PostgreSQL Connection Issues
```bash
# Check PostgreSQL logs
sudo tail -f /var/lib/pgsql/15/data/log/postgresql-*.log

# Test connection
psql -h localhost -U jmeter_user -d jmeter_dashboard -c "SELECT version();"
```

#### 4. Node.js/npm Issues
```bash
# Clear npm cache
npm cache clean --force

# Rebuild node modules
rm -rf node_modules package-lock.json
npm install
```

## Security Hardening

### System Security
```bash
# Update system regularly
sudo dnf update -y

# Configure automatic security updates
sudo dnf install -y dnf-automatic
sudo systemctl enable --now dnf-automatic.timer

# Disable unused services
sudo systemctl disable cups
sudo systemctl disable bluetooth
```

### Application Security
```bash
# Set proper file permissions
chmod 600 /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/.env
chmod +x /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/database/backup-restore.sh

# Configure fail2ban (optional)
sudo dnf install -y fail2ban
sudo systemctl enable --now fail2ban
```

## Performance Tuning

### PostgreSQL Tuning
```bash
# Edit PostgreSQL configuration
sudo vi /var/lib/pgsql/15/data/postgresql.conf
```

Recommended settings for production:
```
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

### System Tuning
```bash
# Increase file descriptor limits
echo "jmeter-app soft nofile 65536" | sudo tee -a /etc/security/limits.conf
echo "jmeter-app hard nofile 65536" | sudo tee -a /etc/security/limits.conf

# Configure kernel parameters
echo "net.core.somaxconn = 65535" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

## Maintenance Tasks

### Regular Maintenance
```bash
# Weekly database maintenance
sudo -u postgres psql -d jmeter_dashboard -c "VACUUM ANALYZE;"

# Monthly log cleanup
find /var/log/jmeter-dashboard -name "*.log" -mtime +30 -delete

# Check disk space
df -h | grep -E "(/$|/home)"
```

### Updates
```bash
# Update system packages
sudo dnf update -y

# Update Node.js packages (in application directory)
npm audit
npm update
```

This guide provides comprehensive RHEL-specific deployment instructions for the JMeter Dashboard application, including all necessary system configurations, security considerations, and maintenance procedures.
