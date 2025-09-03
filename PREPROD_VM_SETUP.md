# Pre-Production VM Setup Guide

## Overview
This guide provides instructions for setting up a pre-production environment using virtual machines (VMs). This setup is ideal for testing and staging before moving to production.

## Prerequisites

### Hardware Requirements
- **Host Machine**:
  - CPU: 8+ cores (Intel VT-x/AMD-V support recommended)
  - RAM: 16GB+ (32GB recommended)
  - Storage: 100GB+ free space (SSD recommended)
  - Network: Stable internet connection

### Software Requirements
- **Host OS**: Windows 10/11 Pro/Enterprise, macOS, or Linux
- **Virtualization Software** (choose one):
  - [VirtualBox](https://www.virtualbox.org/) (Free, Cross-platform)
  - [VMware Workstation Player](https://www.vmware.com/products/workstation-player.html) (Free for personal use)
  - [Hyper-V](https://docs.microsoft.com/en-us/virtualization/hyper-v-on-windows/about/) (Windows Pro/Enterprise)

## VM Configuration

### 1. Application Server VM
- **OS**: Ubuntu Server 22.04 LTS
- **CPU**: 4 vCPUs
- **RAM**: 8GB
- **Storage**: 40GB
- **Network**: Bridged/NAT
- **Ports to Open**:
  - 3000: Frontend
  - 3001: Backend API
  - 3002: WebSocket

### 2. Database Server VM
- **OS**: Ubuntu Server 22.04 LTS
- **CPU**: 4 vCPUs
- **RAM**: 8GB
- **Storage**: 100GB (for data)
- **Network**: Internal/Host-only (for security)
- **Ports to Open**:
  - 27017: MongoDB
  - 6379: Redis
  - 22: SSH (for administration)

## Installation Steps

### 1. Application Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Yarn
npm install -g yarn

# Install PM2 for process management
npm install -g pm2

# Clone repository
git clone <your-repository-url>
cd project

# Install dependencies
cd frontend && yarn install
cd ../backend && yarn install

# Build frontend
cd ../frontend
yarn build

# Start services with PM2
cd ../backend
pm2 start npm --name "backend" -- start

# Configure PM2 to start on boot
pm2 startup
pm2 save
```

### 2. Database Server Setup

#### MongoDB Installation
```bash
# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Secure MongoDB (run mongo shell)
mongosh
> use admin
> db.createUser({user: "admin", pwd: "yourSecurePassword", roles: ["root"]})
> exit

# Update MongoDB config
sudo nano /etc/mongod.conf

# Add/update these lines:
security:
  authorization: enabled

net:
  bindIp: 0.0.0.0  # Listen on all interfaces
  port: 27017

# Restart MongoDB
sudo systemctl restart mongod
```

#### Redis Installation
```bash
# Install Redis
sudo apt install -y redis-server

# Configure Redis
sudo nano /etc/redis/redis.conf

# Update these settings:
bind 0.0.0.0
protected-mode yes
requirepass yourSecurePassword

# Restart Redis
sudo systemctl restart redis-server
```

## Configuration

### 1. Environment Variables
Create `.env` file in the backend directory:

```env
# Application
NODE_ENV=preprod
PORT=3001

# MongoDB
MONGODB_URI=mongodb://admin:yourSecurePassword@<db-vm-ip>:27017/jmeter_dashboard?authSource=admin

# Redis
REDIS_HOST=<db-vm-ip>
REDIS_PORT=6379
REDIS_PASSWORD=yourSecurePassword

# JWT (generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex')")
JWT_SECRET=your_jwt_secret_key_here
```

### 2. Network Configuration
- Ensure VMs can communicate with each other
- Configure firewall rules to allow necessary ports
- Set up port forwarding if accessing from host machine

## Starting the Application

### Application Server
```bash
# Start frontend (development mode)
cd frontend
yarn dev

# In another terminal, start backend
cd backend
pm2 start npm --name "backend" -- start

# View logs
pm2 logs
```

## Accessing the Application
- Frontend: `http://<app-vm-ip>:3000`
- Backend API: `http://<app-vm-ip>:3001`
- MongoDB: `mongodb://admin:yourSecurePassword@<db-vm-ip>:27017/jmeter_dashboard?authSource=admin`

## Monitoring and Maintenance

### Process Management
```bash
# View running processes
pm2 list

# View logs
pm2 logs

# Restart services
pm2 restart all
```

### Database Maintenance
```bash
# MongoDB backup
mongodump --uri="mongodb://admin:yourSecurePassword@<db-vm-ip>:27017/jmeter_database?authSource=admin" --out=/backup/$(date +%Y%m%d)

# Redis backup
redis-cli -a yourSecurePassword save
```

## Security Considerations

1. **Firewall Configuration**
   ```bash
   # Allow only necessary ports
   sudo ufw allow 22/tcp       # SSH
   sudo ufw allow 3000/tcp     # Frontend
   sudo ufw allow 3001/tcp     # Backend API
   sudo ufw allow 3002/tcp     # WebSocket
   sudo ufw enable
   ```

2. **SSH Hardening**
   - Disable root login
   - Use SSH keys instead of passwords
   - Change default SSH port (optional)

3. **Regular Updates**
   ```bash
   # Update system packages
   sudo apt update && sudo apt upgrade -y
   ```

## Troubleshooting

### Common Issues
1. **Connection Refused**
   - Check if services are running
   - Verify firewall settings
   - Check network connectivity between VMs

2. **MongoDB Authentication Failed**
   - Verify username/password
   - Check if authentication is enabled in mongod.conf
   - Ensure user has correct privileges

3. **High Resource Usage**
   - Monitor resource usage: `htop`
   - Check logs for errors
   - Adjust VM resources if needed

## Backup and Recovery

### Automated Backups
Create a backup script (`/usr/local/bin/backup.sh`):
```bash
#!/bin/bash
DATE=$(date +%Y%m%d)
BACKUP_DIR="/backups/$DATE"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup MongoDB
mongodump --uri="mongodb://admin:yourSecurePassword@localhost:27017/jmeter_database?authSource=admin" --out=$BACKUP_DIR/mongodb

# Backup Redis
redis-cli -a yourSecurePassword save
cp /var/lib/redis/dump.rdp $BACKUP_DIR/redis.rdp

# Compress backups
tar -czf /backups/jmeter_backup_$DATE.tar.gz $BACKUP_DIR

# Keep only last 7 days
find /backups -name "jmeter_backup_*.tar.gz" -type f -mtime +7 -delete
```

Make it executable and set up a cron job:
```bash
chmod +x /usr/local/bin/backup.sh
# Add to crontab -e
0 2 * * * /usr/local/bin/backup.sh
```

## Scaling Considerations

### Vertical Scaling
- Increase VM resources (CPU, RAM) as needed
- Consider using more powerful physical hardware

### Horizontal Scaling
- Add more application servers behind a load balancer
- Set up MongoDB replica set for high availability
- Implement Redis Sentinel for Redis high availability

## Next Steps
1. Set up monitoring (Prometheus + Grafana)
2. Configure log aggregation (ELK Stack)
3. Implement automated deployment pipeline
4. Set up alerting for critical services

## Support
For assistance, please refer to the project documentation or contact the development team.
