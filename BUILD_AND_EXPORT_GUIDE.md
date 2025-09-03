# JMeter Dashboard - Build and Export Guide

## Overview
This guide provides step-by-step instructions for building and exporting the JMeter Dashboard application for deployment or distribution.

## Prerequisites

### Required Software
- **Node.js**: v18.x or higher
- **npm**: v8.x or higher (comes with Node.js)
- **Git**: For version control
- **PostgreSQL**: v15.x or higher (for database)

### Verify Prerequisites
```bash
node --version    # Should show v18.x+
npm --version     # Should show v8.x+
git --version     # Should show git version
psql --version    # Should show PostgreSQL 15+
```

## Project Structure
```
project/
├── backend/          # Node.js Express API
├── src/             # React frontend source
├── database/        # Database scripts
├── ai-log-engine/   # AI processing engine
└── build/           # Frontend build output (generated)
```

## Build Process

### 1. Backend Build

#### Navigate to Backend Directory
```bash
cd project/backend
```

#### Install Dependencies
```bash
# Install production dependencies
npm ci --only=production

# Or install all dependencies (including dev)
npm install
```

#### Environment Setup
```bash
# Copy environment template
cp ../ENV_CONFIGURATION.md .env.example

# Create production environment file
cp .env.example .env

# Edit .env with your configuration
# Update database credentials, API keys, etc.
```

#### Test Backend Build
```bash
# Test database connection
npm run db:test

# Start backend in development mode
npm run dev

# Or start in production mode
npm start
```

### 2. Frontend Build

#### Navigate to Frontend Directory
```bash
cd project/src
# or
cd project/
```

#### Install Frontend Dependencies
```bash
npm install
```

#### Build Frontend for Production
```bash
# Create optimized production build
npm run build
```

This creates a `build/` directory with:
- Minified JavaScript and CSS files
- Optimized images and assets
- Static HTML files ready for deployment

#### Test Frontend Build
```bash
# Serve the built files locally
npx serve -s build -l 3000
```

### 3. Database Setup

#### Initialize Database
```bash
cd project/database

# Run production setup (as postgres user)
psql -U postgres -f production-setup.sql

# Initialize schema
psql -U jmeter_user -d jmeter_dashboard -f init/01-init-schema.sql
psql -U jmeter_user -d jmeter_dashboard -f init/02-migration-tables.sql
```

## Export Options

### Option 1: Complete Source Code Export

#### Create Source Archive
```bash
# From project root directory
cd ..

# Create compressed archive excluding node_modules and build artifacts
tar -czf jmeter-dashboard-source.tar.gz \
    --exclude='node_modules' \
    --exclude='build' \
    --exclude='dist' \
    --exclude='logs' \
    --exclude='.env' \
    --exclude='uploads' \
    --exclude='output' \
    project/
```

#### Or using zip (Windows)
```powershell
# PowerShell command
Compress-Archive -Path "project\*" -DestinationPath "jmeter-dashboard-source.zip" -Exclude "node_modules","build","dist","logs",".env","uploads","output"
```

### Option 2: Production-Ready Build Export

#### Build All Components
```bash
# Build backend (install dependencies)
cd project/backend
npm ci --only=production

# Build frontend
cd ../
npm install
npm run build

# Create production archive
cd ..
tar -czf jmeter-dashboard-production.tar.gz \
    --exclude='src' \
    --exclude='node_modules' \
    --exclude='logs' \
    --exclude='.env' \
    --exclude='uploads' \
    --exclude='output' \
    project/
```

### Option 3: Docker Export (if using Docker)

#### Build Docker Images
```bash
cd project/backend

# Build backend image
docker build -t jmeter-dashboard-backend:latest .

# Export Docker image
docker save jmeter-dashboard-backend:latest | gzip > jmeter-dashboard-backend.tar.gz
```

### Option 4: Deployment Package Export

#### Create Complete Deployment Package
```bash
# From project root
mkdir jmeter-dashboard-deployment
cd jmeter-dashboard-deployment

# Copy built application
cp -r ../project/backend ./
cp -r ../project/build ./frontend
cp -r ../project/database ./

# Copy deployment files
cp ../DEPLOYMENT_GUIDE.md ./
cp ../DEPLOYMENT_CHECKLIST.md ./
cp ../.env.production.template ./
cp ../project/backend/ecosystem.config.js ./

# Create deployment archive
cd ..
tar -czf jmeter-dashboard-deployment.tar.gz jmeter-dashboard-deployment/
```

## Build Scripts

### Create Build Script
```bash
# Create build.sh in project root
cat > build.sh << 'EOF'
#!/bin/bash

echo "Building JMeter Dashboard..."

# Build backend
echo "Installing backend dependencies..."
cd backend
npm ci --only=production
cd ..

# Build frontend
echo "Building frontend..."
npm install
npm run build

echo "Build completed successfully!"
echo "Backend: ./backend/"
echo "Frontend: ./build/"
EOF

chmod +x build.sh
```

### Create Export Script
```bash
# Create export.sh in project root
cat > export.sh << 'EOF'
#!/bin/bash

VERSION=${1:-$(date +%Y%m%d_%H%M%S)}
EXPORT_NAME="jmeter-dashboard-v$VERSION"

echo "Exporting JMeter Dashboard v$VERSION..."

# Run build first
./build.sh

# Create export directory
mkdir -p exports
cd exports

# Create deployment package
mkdir $EXPORT_NAME
cp -r ../backend $EXPORT_NAME/
cp -r ../build $EXPORT_NAME/frontend
cp -r ../database $EXPORT_NAME/
cp ../DEPLOYMENT_GUIDE.md $EXPORT_NAME/
cp ../DEPLOYMENT_CHECKLIST.md $EXPORT_NAME/
cp ../.env.production.template $EXPORT_NAME/
cp ../backend/ecosystem.config.js $EXPORT_NAME/

# Create archive
tar -czf $EXPORT_NAME.tar.gz $EXPORT_NAME/
rm -rf $EXPORT_NAME

echo "Export completed: exports/$EXPORT_NAME.tar.gz"
EOF

chmod +x export.sh
```

## Verification Steps

### 1. Verify Backend Build
```bash
cd project/backend
npm start &
curl http://localhost:3001/api/health
kill %1  # Stop the background process
```

### 2. Verify Frontend Build
```bash
cd project
npx serve -s build -l 3000 &
curl http://localhost:3000
kill %1  # Stop the background process
```

### 3. Verify Database Setup
```bash
cd project/database
./backup-restore.sh test
```

## Common Build Issues

### Node.js Version Issues
```bash
# Use Node Version Manager (nvm)
nvm install 18
nvm use 18
```

### Memory Issues During Build
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

### Permission Issues (Linux/Mac)
```bash
# Fix permissions
chmod +x build.sh export.sh
chmod +x project/database/backup-restore.sh
```

### Missing Dependencies
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Build Artifacts

After successful build, you'll have:

### Backend Artifacts
- `backend/node_modules/` - Production dependencies
- `backend/server.js` - Main application file
- `backend/.env` - Environment configuration

### Frontend Artifacts
- `build/` - Production-ready static files
- `build/index.html` - Main HTML file
- `build/static/` - Minified JS, CSS, and assets

### Database Artifacts
- `database/production-setup.sql` - Database setup script
- `database/init/` - Schema initialization scripts
- `database/backup-restore.sh` - Backup utilities

## Deployment Package Contents

A complete deployment package includes:
- Built backend application
- Built frontend static files
- Database setup scripts
- Environment configuration templates
- Deployment documentation
- Process management configuration (PM2)
- Backup and restore utilities

## Quick Commands Summary

```bash
# Full build and export
./build.sh && ./export.sh

# Backend only
cd backend && npm ci --only=production

# Frontend only
npm install && npm run build

# Database setup
cd database && psql -U postgres -f production-setup.sql

# Create deployment package
./export.sh production-v1.0
```

## Support

For build issues or questions:
- Check the `DEPLOYMENT_GUIDE.md` for detailed deployment instructions
- Review the `DEPLOYMENT_CHECKLIST.md` for verification steps
- Consult the troubleshooting section in the deployment guide
