# JMeter Dashboard - Deployment Checklist

## Pre-Deployment Preparation

### Environment Setup
- [ ] **Server provisioning completed**
  - [ ] CPU: 4+ cores available
  - [ ] RAM: 16GB allocated
  - [ ] Storage: 50GB+ available
  - [ ] Network connectivity verified

- [ ] **Software installation completed**
  - [ ] Node.js v18+ installed
  - [ ] PostgreSQL 15+ installed and running
  - [ ] PM2 installed globally (`npm install -g pm2`)
  - [ ] Nginx/Apache configured (if using reverse proxy)

### Database Setup
- [ ] **Database creation**
  - [ ] Run `production-setup.sql` as postgres superuser
  - [ ] Verify database `jmeter_dashboard` created
  - [ ] Verify user `jmeter_user` created with correct privileges
  - [ ] Update production password in script

- [ ] **Schema initialization**
  - [ ] Run `database/init/01-init-schema.sql`
  - [ ] Run `database/init/02-migration-tables.sql`
  - [ ] Verify all tables created successfully
  - [ ] Test database connection with application user

### Security Configuration
- [ ] **Environment variables**
  - [ ] Copy `.env.production.template` to `.env`
  - [ ] Update all placeholder values with production data
  - [ ] Generate secure SESSION_SECRET (32+ characters)
  - [ ] Generate secure JWT_SECRET (32+ characters)
  - [ ] Set strong database password
  - [ ] Configure Gemini API key

- [ ] **File permissions**
  - [ ] Set appropriate file permissions (644 for files, 755 for directories)
  - [ ] Ensure `.env` file is not readable by others (600)
  - [ ] Create logs directory with write permissions

## Deployment Steps

### Backend Deployment
- [ ] **Code deployment**
  - [ ] Clone/copy source code to production server
  - [ ] Navigate to backend directory
  - [ ] Run `npm ci --only=production`
  - [ ] Verify all dependencies installed

- [ ] **Configuration**
  - [ ] Copy `ecosystem.config.js` to project root
  - [ ] Verify PM2 configuration matches environment
  - [ ] Test database connection: `npm run db:test`

- [ ] **Service startup**
  - [ ] Start application: `pm2 start ecosystem.config.js --env production`
  - [ ] Verify application started: `pm2 status`
  - [ ] Check logs for errors: `pm2 logs jmeter-dashboard-backend`

### Frontend Deployment
- [ ] **Build process**
  - [ ] Navigate to frontend directory
  - [ ] Run `npm ci`
  - [ ] Run `npm run build`
  - [ ] Verify build directory created

- [ ] **Web server configuration**
  - [ ] Copy build files to web server document root
  - [ ] Configure reverse proxy for API routes
  - [ ] Configure WebSocket proxy
  - [ ] Test static file serving

## Health Checks & Verification

### Application Health
- [ ] **Backend health checks**
  - [ ] Test: `curl http://localhost:3001/api/health`
  - [ ] Test: `curl http://localhost:3001/api/database/health`
  - [ ] Test: `curl http://localhost:3001/api/pdf/health`
  - [ ] Verify all endpoints return 200 OK

- [ ] **Frontend verification**
  - [ ] Access application URL in browser
  - [ ] Verify all pages load correctly
  - [ ] Test navigation between sections
  - [ ] Verify API calls work from frontend

### Feature Testing
- [ ] **Core functionality**
  - [ ] Upload JMeter results file
  - [ ] Verify data parsing and storage
  - [ ] Test dashboard visualizations
  - [ ] Verify AI insights generation

- [ ] **PDF export testing**
  - [ ] Test server-side PDF generation
  - [ ] Test frontend PDF export
  - [ ] Verify PDF downloads work
  - [ ] Check PDF content quality

- [ ] **Performance testing**
  - [ ] Load test with sample data
  - [ ] Monitor memory usage
  - [ ] Check response times
  - [ ] Verify WebSocket connections

## Security & Monitoring

### Security Verification
- [ ] **Access controls**
  - [ ] Verify database user has minimal required privileges
  - [ ] Test that `.env` file is not web-accessible
  - [ ] Verify API rate limiting works
  - [ ] Check CORS configuration

- [ ] **SSL/TLS (if applicable)**
  - [ ] SSL certificate installed
  - [ ] HTTPS redirect configured
  - [ ] Verify secure headers set

### Monitoring Setup
- [ ] **Log management**
  - [ ] Verify application logs are being written
  - [ ] Configure log rotation
  - [ ] Set up log monitoring/alerting
  - [ ] Test log aggregation (if using)

- [ ] **Performance monitoring**
  - [ ] Set up application performance monitoring
  - [ ] Configure database monitoring
  - [ ] Set up disk space monitoring
  - [ ] Configure memory/CPU alerts

## Backup & Recovery

### Backup Configuration
- [ ] **Database backups**
  - [ ] Set up automated daily backups
  - [ ] Test backup script execution
  - [ ] Verify backup file creation
  - [ ] Test restore procedure

- [ ] **Application backups**
  - [ ] Configure application file backups
  - [ ] Include uploaded files and logs
  - [ ] Test backup restoration
  - [ ] Document recovery procedures

## Final Verification

### End-to-End Testing
- [ ] **Complete workflow test**
  - [ ] Upload test JMeter file
  - [ ] Generate AI insights
  - [ ] Export PDF report
  - [ ] Verify data persistence

- [ ] **Load testing**
  - [ ] Run concurrent user simulation
  - [ ] Monitor system resources
  - [ ] Verify performance under load
  - [ ] Check for memory leaks

### Documentation
- [ ] **Deployment documentation**
  - [ ] Update deployment guide with actual values
  - [ ] Document any environment-specific changes
  - [ ] Create troubleshooting runbook
  - [ ] Update contact information

- [ ] **Handover preparation**
  - [ ] Prepare credentials and access information
  - [ ] Schedule knowledge transfer session
  - [ ] Provide monitoring dashboard access
  - [ ] Share backup and recovery procedures

## Post-Deployment

### Immediate Actions (First 24 hours)
- [ ] **Monitoring**
  - [ ] Monitor application logs continuously
  - [ ] Check system resource usage
  - [ ] Verify backup jobs run successfully
  - [ ] Monitor user access and errors

- [ ] **Performance validation**
  - [ ] Baseline performance metrics
  - [ ] Monitor response times
  - [ ] Check database performance
  - [ ] Verify PDF generation times

### Ongoing Maintenance
- [ ] **Regular tasks scheduled**
  - [ ] Database maintenance (weekly VACUUM/ANALYZE)
  - [ ] Log cleanup automation
  - [ ] Security update schedule
  - [ ] Performance review schedule

## Emergency Contacts

- **Development Team**: [team-email]
- **Database Administrator**: [dba-email]
- **DevOps Lead**: [devops-email]
- **System Administrator**: [sysadmin-email]

## Rollback Plan

### Rollback Triggers
- Application fails to start
- Database connection issues
- Critical functionality broken
- Performance degradation > 50%

### Rollback Steps
1. Stop PM2 application: `pm2 stop jmeter-dashboard-backend`
2. Restore previous application version
3. Restore database from backup (if schema changes made)
4. Restart application with previous configuration
5. Verify functionality restored
6. Notify stakeholders of rollback

---

**Deployment Sign-off**

- [ ] **Technical Lead Approval**: _________________ Date: _______
- [ ] **DevOps Lead Approval**: _________________ Date: _______
- [ ] **Security Review Approval**: _________________ Date: _______
- [ ] **Final Deployment Approval**: _________________ Date: _______
