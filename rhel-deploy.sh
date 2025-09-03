#!/bin/bash

# JMeter Dashboard - RHEL Deployment Script
# This script automates the deployment process on RHEL/CentOS/Rocky/AlmaLinux

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

warn() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

# Check if running as root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        error "This script should not be run as root. Please run as a regular user with sudo privileges."
    fi
}

# Check RHEL version
check_rhel_version() {
    if [[ -f /etc/redhat-release ]]; then
        RHEL_VERSION=$(cat /etc/redhat-release)
        log "Detected: $RHEL_VERSION"
        
        if [[ $RHEL_VERSION =~ "release 8" ]] || [[ $RHEL_VERSION =~ "release 9" ]]; then
            log "RHEL version is supported"
        else
            warn "This script is tested on RHEL 8/9. Your version may not be fully supported."
        fi
    else
        error "This script is designed for RHEL-based systems"
    fi
}

# Install system dependencies
install_system_deps() {
    log "Installing system dependencies..."
    
    # Update system
    sudo dnf update -y
    
    # Install EPEL if not present
    sudo dnf install -y epel-release
    
    # Install development tools
    sudo dnf groupinstall -y "Development Tools"
    
    # Install essential packages
    sudo dnf install -y curl wget git unzip tar gzip vim
    
    # Install Puppeteer dependencies
    sudo dnf install -y \
        chromium \
        liberation-fonts \
        liberation-fonts-common \
        liberation-mono-fonts \
        liberation-narrow-fonts \
        liberation-sans-fonts \
        liberation-serif-fonts \
        fontconfig \
        freetype
    
    log "System dependencies installed successfully"
}

# Install Node.js
install_nodejs() {
    log "Installing Node.js 18.x..."
    
    # Check if Node.js is already installed
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        log "Node.js is already installed: $NODE_VERSION"
        
        # Check if version is 18.x or higher
        if [[ $NODE_VERSION =~ v1[8-9]\. ]] || [[ $NODE_VERSION =~ v[2-9][0-9]\. ]]; then
            log "Node.js version is compatible"
            return 0
        else
            warn "Node.js version is too old, installing newer version..."
        fi
    fi
    
    # Install Node.js from NodeSource
    curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
    sudo dnf install -y nodejs
    
    # Verify installation
    node --version
    npm --version
    
    log "Node.js installed successfully"
}

# Install PostgreSQL
install_postgresql() {
    log "Installing PostgreSQL 15..."
    
    # Check if PostgreSQL is already installed
    if systemctl is-active --quiet postgresql-15; then
        log "PostgreSQL 15 is already installed and running"
        return 0
    fi
    
    # Install PostgreSQL repository
    sudo dnf install -y https://download.postgresql.org/pub/repos/yum/reporpms/EL-$(rpm -E %{rhel})-x86_64/pgdg-redhat-repo-latest.noarch.rpm
    
    # Install PostgreSQL 15
    sudo dnf install -y postgresql15-server postgresql15
    
    # Initialize database
    sudo /usr/pgsql-15/bin/postgresql-15-setup initdb
    
    # Enable and start PostgreSQL
    sudo systemctl enable postgresql-15
    sudo systemctl start postgresql-15
    
    # Configure PostgreSQL for local connections
    sudo sed -i "s/#listen_addresses = 'localhost'/listen_addresses = 'localhost'/" /var/lib/pgsql/15/data/postgresql.conf
    
    # Update pg_hba.conf for md5 authentication
    sudo cp /var/lib/pgsql/15/data/pg_hba.conf /var/lib/pgsql/15/data/pg_hba.conf.backup
    sudo sed -i 's/local   all             all                                     peer/local   all             all                                     md5/' /var/lib/pgsql/15/data/pg_hba.conf
    sudo sed -i 's/host    all             all             127.0.0.1\/32            ident/host    all             all             127.0.0.1\/32            md5/' /var/lib/pgsql/15/data/pg_hba.conf
    sudo sed -i 's/host    all             all             ::1\/128                 ident/host    all             all             ::1\/128                 md5/' /var/lib/pgsql/15/data/pg_hba.conf
    
    # Restart PostgreSQL
    sudo systemctl restart postgresql-15
    
    log "PostgreSQL 15 installed and configured successfully"
}

# Install PM2
install_pm2() {
    log "Installing PM2..."
    
    if command -v pm2 &> /dev/null; then
        log "PM2 is already installed"
        return 0
    fi
    
    sudo npm install -g pm2
    
    # Setup PM2 startup
    pm2 startup | grep -E "sudo.*pm2" | bash
    
    log "PM2 installed successfully"
}

# Configure firewall
configure_firewall() {
    log "Configuring firewall..."
    
    # Check if firewalld is running
    if ! systemctl is-active --quiet firewalld; then
        log "Firewalld is not running, skipping firewall configuration"
        return 0
    fi
    
    # Open required ports
    sudo firewall-cmd --permanent --add-port=3001/tcp  # Backend API
    sudo firewall-cmd --permanent --add-port=8127/tcp  # WebSocket
    sudo firewall-cmd --permanent --add-port=80/tcp    # HTTP
    sudo firewall-cmd --permanent --add-port=443/tcp   # HTTPS
    
    # Reload firewall
    sudo firewall-cmd --reload
    
    log "Firewall configured successfully"
}

# Configure SELinux
configure_selinux() {
    log "Configuring SELinux..."
    
    # Check SELinux status
    if ! command -v getenforce &> /dev/null; then
        log "SELinux not found, skipping configuration"
        return 0
    fi
    
    SELINUX_STATUS=$(getenforce)
    if [[ $SELINUX_STATUS == "Disabled" ]]; then
        log "SELinux is disabled, skipping configuration"
        return 0
    fi
    
    # Configure SELinux booleans
    sudo setsebool -P httpd_can_network_connect 1
    sudo setsebool -P httpd_can_network_relay 1
    
    # Allow Node.js ports
    sudo semanage port -a -t http_port_t -p tcp 3001 2>/dev/null || true
    sudo semanage port -a -t http_port_t -p tcp 8127 2>/dev/null || true
    
    log "SELinux configured successfully"
}

# Create application user
create_app_user() {
    log "Creating application user..."
    
    if id "jmeter-app" &>/dev/null; then
        log "User jmeter-app already exists"
        return 0
    fi
    
    sudo useradd -m -s /bin/bash jmeter-app
    log "User jmeter-app created successfully"
}

# Setup database
setup_database() {
    log "Setting up database..."
    
    # Prompt for database password
    echo -n "Enter password for jmeter_user database user: "
    read -s DB_PASSWORD
    echo
    
    # Create database and user
    sudo -u postgres psql << EOF
CREATE DATABASE jmeter_dashboard;
CREATE USER jmeter_user WITH PASSWORD '$DB_PASSWORD';
GRANT ALL PRIVILEGES ON DATABASE jmeter_dashboard TO jmeter_user;
\q
EOF
    
    log "Database setup completed"
    echo "Database password: $DB_PASSWORD (save this for your .env file)"
}

# Deploy application
deploy_application() {
    log "Deploying application..."
    
    # Check if deployment package exists
    DEPLOY_PACKAGE=$(ls jmeter-dashboard-v*.zip 2>/dev/null | head -1)
    if [[ -z "$DEPLOY_PACKAGE" ]]; then
        error "No deployment package found. Please ensure jmeter-dashboard-v*.zip is in the current directory."
    fi
    
    log "Found deployment package: $DEPLOY_PACKAGE"
    
    # Switch to jmeter-app user for deployment
    sudo -u jmeter-app bash << EOF
set -e

# Create application directory
mkdir -p /home/jmeter-app/jmeter-dashboard
cd /home/jmeter-app/jmeter-dashboard

# Extract deployment package
unzip -o $PWD/$DEPLOY_PACKAGE
cd jmeter-dashboard-v*/

# Set up environment file
cp .env.production.template .env

# Install backend dependencies
cd backend
npm ci --only=production
cd ..

log "Application deployed to /home/jmeter-app/jmeter-dashboard/"
EOF
    
    log "Application deployment completed"
}

# Initialize database schema
init_database_schema() {
    log "Initializing database schema..."
    
    sudo -u jmeter-app bash << EOF
set -e
cd /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/

# Initialize schema
export PGPASSWORD='$DB_PASSWORD'
psql -h localhost -U jmeter_user -d jmeter_dashboard -f database/init/01-init-schema.sql
psql -h localhost -U jmeter_user -d jmeter_dashboard -f database/init/02-migration-tables.sql
EOF
    
    log "Database schema initialized successfully"
}

# Start application
start_application() {
    log "Starting application with PM2..."
    
    sudo -u jmeter-app bash << EOF
set -e
cd /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/

# Start application with PM2
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Show status
pm2 status
EOF
    
    log "Application started successfully"
}

# Install Nginx (optional)
install_nginx() {
    read -p "Do you want to install and configure Nginx? (y/N): " -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log "Skipping Nginx installation"
        return 0
    fi
    
    log "Installing Nginx..."
    
    sudo dnf install -y nginx
    sudo systemctl enable nginx
    sudo systemctl start nginx
    
    # Create basic configuration
    sudo tee /etc/nginx/conf.d/jmeter-dashboard.conf > /dev/null << 'EOF'
server {
    listen 80;
    server_name _;
    
    location / {
        root /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/frontend;
        try_files $uri $uri/ /index.html;
    }
    
    location /api/ {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    location /ws {
        proxy_pass http://127.0.0.1:8127;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
        proxy_set_header Host $host;
    }
}
EOF
    
    # Test and restart Nginx
    sudo nginx -t
    sudo systemctl restart nginx
    
    log "Nginx installed and configured successfully"
}

# Health check
health_check() {
    log "Performing health checks..."
    
    # Wait for application to start
    sleep 10
    
    # Check backend health
    if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
        log "✓ Backend health check passed"
    else
        warn "✗ Backend health check failed"
    fi
    
    # Check database health
    if curl -f http://localhost:3001/api/database/health > /dev/null 2>&1; then
        log "✓ Database health check passed"
    else
        warn "✗ Database health check failed"
    fi
    
    # Check PDF service
    if curl -f http://localhost:3001/api/pdf/health > /dev/null 2>&1; then
        log "✓ PDF service health check passed"
    else
        warn "✗ PDF service health check failed"
    fi
}

# Main deployment function
main() {
    log "Starting JMeter Dashboard deployment on RHEL..."
    
    check_root
    check_rhel_version
    install_system_deps
    install_nodejs
    install_postgresql
    install_pm2
    configure_firewall
    configure_selinux
    create_app_user
    setup_database
    deploy_application
    init_database_schema
    start_application
    install_nginx
    health_check
    
    log "Deployment completed successfully!"
    echo
    echo "Next steps:"
    echo "1. Edit /home/jmeter-app/jmeter-dashboard/jmeter-dashboard-v*/.env with your configuration"
    echo "2. Update database password in .env file"
    echo "3. Configure your domain name in Nginx (if installed)"
    echo "4. Access the application at http://your-server-ip (or http://your-domain.com if Nginx is configured)"
    echo
    echo "Useful commands:"
    echo "- Check application status: sudo -u jmeter-app pm2 status"
    echo "- View application logs: sudo -u jmeter-app pm2 logs jmeter-dashboard-backend"
    echo "- Restart application: sudo -u jmeter-app pm2 restart jmeter-dashboard-backend"
}

# Run main function
main "$@"
