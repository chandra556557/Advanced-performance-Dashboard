# 🚀 Fluentd Integration - Complete Setup Guide

## 📋 Overview

This guide will help you set up the complete Fluentd-powered universal log analysis system that supports:

- ✅ **Web Server Logs**: Apache, Nginx, IIS
- ✅ **Application Logs**: Python, Java, Node.js  
- ✅ **Structured Logs**: JSON, CSV
- ✅ **Custom Formats**: User-defined patterns
- ✅ **Auto-Detection**: Intelligent format recognition

## 🏗️ Architecture

```
Frontend (React) ──► Backend API (Node.js) ──► Fluentd Engine ──► Analysis Results
     │                      │                       │
     │                      │                       ├─ Log Parsing
     │                      │                       ├─ Data Processing  
     │                      │                       └─ Format Detection
     │                      │
     │                      ├─ File Upload
     │                      ├─ Validation
     │                      └─ Result Processing
     │
     ├─ Universal Upload Form
     ├─ Real-time Validation
     └─ Rich Analysis Dashboard
```

## 🛠️ Prerequisites

### System Requirements
- **Node.js**: 18+ LTS
- **Docker**: 20.10+ (recommended)
- **Ruby**: 2.7+ (for Fluentd)
- **Memory**: 4GB+ RAM
- **Storage**: 10GB+ free space

### Development Tools
- **Git**: Version control
- **npm/yarn**: Package management
- **VS Code**: Recommended IDE

## 📦 Installation Methods

### Method 1: Docker Compose (Recommended)

#### 1. Clone and Setup
```bash
# Clone the repository
git clone <repository-url>
cd project

# Create environment file
cp backend/.env.example backend/.env
```

#### 2. Configure Environment
Edit `backend/.env`:
```env
NODE_ENV=production
PORT=3001
FLUENTD_HOST=fluentd
FLUENTD_PORT=24224
FLUENTD_HTTP_PORT=9880
FRONTEND_URL=http://localhost:3000
```

#### 3. Start Services
```bash
# Start all services
cd backend
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

#### 4. Verify Installation
```bash
# Check API health
curl http://localhost:3001/api/health/detailed

# Check Fluentd status
curl http://localhost:3001/api/health/fluentd

# Test log formats
curl http://localhost:3001/api/logs/formats
```

### Method 2: Manual Installation

#### 1. Install Fluentd
```bash
# Ubuntu/Debian
curl -fsSL https://toolbelt.treasuredata.com/sh/install-ubuntu-focal-td-agent4.sh | sh

# macOS
gem install fluentd

# Windows (WSL recommended)
# Use Docker method for Windows
```

#### 2. Install Fluentd Plugins
```bash
fluent-gem install fluent-plugin-elasticsearch
fluent-gem install fluent-plugin-parser-cri
fluent-gem install fluent-plugin-multi-format-parser
```

#### 3. Setup Backend
```bash
cd backend

# Install dependencies
npm install

# Create directories
mkdir -p uploads logs fluentd/configs fluentd/output

# Start Fluentd
fluentd -c fluentd/configs/fluent.conf -v &

# Start API server
npm run dev
```

#### 4. Setup Frontend
```bash
cd ../

# Install dependencies
npm install

# Configure API URL
echo "REACT_APP_API_URL=http://localhost:3001/api" > .env.local

# Start development server
npm run dev
```

## 🔧 Configuration

### Fluentd Configuration

#### Main Config (`backend/fluentd/configs/fluent.conf`)
```ruby
<system>
  log_level info
  suppress_repeated_stacktrace true
</system>

# HTTP input for health checks
<source>
  @type http
  port 9880
  bind 0.0.0.0
</source>

# Forward input for log processing
<source>
  @type forward
  port 24224
  bind 0.0.0.0
</source>

# Default output
<match **>
  @type stdout
  format json
</match>
```

#### Custom Log Parsers
Create format-specific configs in `backend/fluentd/configs/`:

**Apache Parser** (`apache.conf`):
```ruby
<source>
  @type tail
  path /fluentd/input/*.log
  pos_file /tmp/fluentd-apache.pos
  tag apache.access
  format apache2
  read_from_head true
</source>

<filter apache.access>
  @type record_transformer
  <record>
    log_type "apache"
    processed_at ${time}
  </record>
</filter>
```

**Python Parser** (`python.conf`):
```ruby
<source>
  @type tail
  path /fluentd/input/*.log
  pos_file /tmp/fluentd-python.pos
  tag python.log
  format multiline
  format_firstline /^\d{4}-\d{2}-\d{2}/
  format1 /^(?<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2},\d{3}) (?<level>\w+) (?<logger>\S+) (?<message>.*)/
  read_from_head true
</source>
```

### API Configuration

#### Environment Variables
```env
# Server Configuration
NODE_ENV=production
PORT=3001
HOST=0.0.0.0

# Fluentd Configuration
FLUENTD_HOST=localhost
FLUENTD_PORT=24224
FLUENTD_HTTP_PORT=9880

# Frontend Configuration
FRONTEND_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=100MB
UPLOAD_DIR=./uploads
OUTPUT_DIR=./fluentd/output

# Logging Configuration
LOG_LEVEL=info
LOG_DIR=./logs

# Security Configuration
RATE_LIMIT_WINDOW=15
RATE_LIMIT_MAX=100
```

### Frontend Configuration

#### Environment Variables (`.env.local`)
```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_MAX_FILE_SIZE=104857600
REACT_APP_SUPPORTED_FORMATS=.log,.txt,.csv,.json
```

## 🧪 Testing the Integration

### 1. Health Checks
```bash
# API Health
curl http://localhost:3001/api/health

# Detailed Health (includes Fluentd)
curl http://localhost:3001/api/health/detailed

# Fluentd Status
curl http://localhost:3001/api/health/fluentd
```

### 2. Sample Log Generation
```bash
# Generate Apache sample
curl -X POST http://localhost:3001/api/logs/sample \
  -H "Content-Type: application/json" \
  -d '{"logType": "apache", "lines": 100}'

# Generate Python sample
curl -X POST http://localhost:3001/api/logs/sample \
  -H "Content-Type: application/json" \
  -d '{"logType": "python", "lines": 50}'
```

### 3. Log Analysis Test
```bash
# Upload and analyze log file
curl -X POST http://localhost:3001/api/logs/analyze \
  -F "logFile=@sample.log" \
  -F "logType=auto" \
  -F "timezone=UTC"
```

### 4. Format Validation
```bash
# Validate log format
curl -X POST http://localhost:3001/api/logs/validate \
  -F "logFile=@test.log" \
  -F "logType=apache"
```

## 🎯 Usage Examples

### Frontend Integration

#### Basic Usage
```typescript
import { UniversalLogUpload } from './components/UniversalLogUpload';

function App() {
  const handleAnalysisComplete = (result) => {
    console.log('Analysis completed:', result);
    // Process results...
  };

  const handleError = (error) => {
    console.error('Analysis failed:', error);
    // Handle error...
  };

  return (
    <UniversalLogUpload
      onAnalysisComplete={handleAnalysisComplete}
      onError={handleError}
    />
  );
}
```

#### API Service Usage
```typescript
import { logAnalysisApi } from './services/logAnalysisApi';

// Analyze log file
const analyzeLog = async (file: File) => {
  try {
    const result = await logAnalysisApi.analyzeLogFile(file, {
      logType: 'auto',
      timezone: 'UTC',
      outputFormat: 'json'
    });
    
    console.log('Analysis result:', result);
  } catch (error) {
    console.error('Analysis failed:', error);
  }
};

// Download sample logs
const downloadSample = async () => {
  await logAnalysisApi.downloadSampleLog('apache', 100);
};
```

### Backend API Usage

#### Log Analysis Endpoint
```javascript
// POST /api/logs/analyze
const formData = new FormData();
formData.append('logFile', file);
formData.append('logType', 'auto');
formData.append('timezone', 'UTC');

const response = await fetch('/api/logs/analyze', {
  method: 'POST',
  body: formData
});

const result = await response.json();
```

#### Validation Endpoint
```javascript
// POST /api/logs/validate
const formData = new FormData();
formData.append('logFile', file);
formData.append('logType', 'apache');

const response = await fetch('/api/logs/validate', {
  method: 'POST',
  body: formData
});

const validation = await response.json();
```

## 📊 Supported Log Formats

### Web Server Logs

#### Apache Common/Combined
```
192.168.1.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.1" 200 1234
192.168.1.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.1" 200 1234 "http://example.com" "Mozilla/5.0"
```

#### Nginx
```
192.168.1.1 - - [10/Oct/2000:13:55:36 -0700] "GET /index.html HTTP/1.0" 200 1234 "http://example.com" "Mozilla/5.0"
```

#### IIS W3C Extended
```
2000-10-10 13:55:36 GET /default.htm - 80 - 192.168.1.1 Mozilla/5.0 200 0 0 234
```

### Application Logs

#### Python
```
2023-10-10 13:55:36,123 INFO myapp.module Message content here
2023-10-10 13:55:37,456 ERROR myapp.database Connection failed
```

#### Java
```
2023-10-10 13:55:36 [main] INFO com.example.App - Application started
2023-10-10 13:55:37 [worker-1] ERROR com.example.Service - Processing failed
```

#### JSON
```json
{"timestamp":"2023-10-10T13:55:36Z","level":"info","message":"Request processed","requestId":"req-123"}
{"timestamp":"2023-10-10T13:55:37Z","level":"error","message":"Database error","error":"Connection timeout"}
```

### Custom Formats
Define your own patterns using regex:
```regex
/^(?<timestamp>\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) (?<level>\w+) (?<message>.*)/
```

## 🔍 Analysis Features

### Web Server Analysis
- **Traffic Patterns**: Request volume, peak hours
- **Performance Metrics**: Response times, throughput
- **Error Analysis**: Status codes, error rates
- **Geographic Data**: IP-based location analysis
- **User Behavior**: Popular endpoints, user agents

### Application Log Analysis
- **Error Tracking**: Exception patterns, error trends
- **Log Level Distribution**: INFO, WARN, ERROR counts
- **Performance Monitoring**: Processing times, bottlenecks
- **Component Analysis**: Module-specific insights

### Universal Features
- **Auto-Detection**: Intelligent format recognition
- **Real-time Validation**: Format checking during upload
- **Custom Patterns**: User-defined parsing rules
- **Scalable Processing**: Fluentd's high-performance engine

## 🚀 Deployment

### Production Deployment

#### Docker Compose Production
```yaml
version: '3.8'
services:
  fluentd:
    image: fluent/fluentd:v1.16-debian-1
    volumes:
      - ./fluentd/configs:/fluentd/etc:ro
      - ./fluentd/output:/fluentd/output
      - logs_data:/var/log
    environment:
      - FLUENTD_CONF=fluent.conf
    restart: unless-stopped

  api:
    build: .
    environment:
      - NODE_ENV=production
      - FLUENTD_HOST=fluentd
    depends_on:
      - fluentd
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - api
    restart: unless-stopped
```

#### Kubernetes Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: log-analyzer
spec:
  replicas: 3
  selector:
    matchLabels:
      app: log-analyzer
  template:
    metadata:
      labels:
        app: log-analyzer
    spec:
      containers:
      - name: api
        image: log-analyzer:latest
        ports:
        - containerPort: 3001
        env:
        - name: FLUENTD_HOST
          value: "fluentd-service"
      - name: fluentd
        image: fluent/fluentd:v1.16-debian-1
        ports:
        - containerPort: 24224
        - containerPort: 9880
```

### Environment-Specific Configurations

#### Development
```env
NODE_ENV=development
LOG_LEVEL=debug
FLUENTD_HOST=localhost
FRONTEND_URL=http://localhost:3000
```

#### Staging
```env
NODE_ENV=staging
LOG_LEVEL=info
FLUENTD_HOST=fluentd-staging
FRONTEND_URL=https://staging.example.com
```

#### Production
```env
NODE_ENV=production
LOG_LEVEL=warn
FLUENTD_HOST=fluentd-prod
FRONTEND_URL=https://app.example.com
RATE_LIMIT_MAX=1000
```

## 🔧 Troubleshooting

### Common Issues

#### Fluentd Not Starting
```bash
# Check Fluentd configuration
fluentd --dry-run -c /path/to/fluent.conf

# Check logs
docker logs jmeter-fluentd

# Verify permissions
ls -la fluentd/configs/
```

#### API Connection Issues
```bash
# Check API health
curl http://localhost:3001/api/health

# Check Fluentd connectivity
telnet localhost 24224

# Verify environment variables
docker exec jmeter-api env | grep FLUENTD
```

#### File Upload Failures
```bash
# Check file permissions
ls -la backend/uploads/

# Verify file size limits
curl -I http://localhost:3001/api/logs/analyze

# Check disk space
df -h
```

### Performance Optimization

#### Fluentd Tuning
```ruby
<system>
  workers 4
  root_dir /var/log/fluentd
</system>

<source>
  @type forward
  port 24224
  bind 0.0.0.0
  chunk_limit_size 32m
  chunk_limit_records 100000
</source>
```

#### API Server Tuning
```javascript
// Increase memory limit
node --max-old-space-size=4096 server.js

// Enable clustering
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  require('./server');
}
```

## 📈 Monitoring & Metrics

### Health Monitoring
```bash
# API metrics
curl http://localhost:3001/api/health/detailed

# Fluentd metrics
curl http://localhost:9880/api/plugins.json

# System metrics
docker stats
```

### Log Monitoring
```bash
# API logs
tail -f backend/logs/combined.log

# Fluentd logs
docker logs -f jmeter-fluentd

# System logs
journalctl -u docker -f
```

## 🔐 Security Considerations

### File Upload Security
- File type validation
- Size limits (100MB default)
- Virus scanning (recommended)
- Sandboxed processing

### API Security
- Rate limiting
- CORS configuration
- Input validation
- Error handling

### Fluentd Security
- Network isolation
- Access controls
- Log sanitization
- Resource limits

## 📚 Additional Resources

### Documentation
- [Fluentd Documentation](https://docs.fluentd.org/)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [React Performance](https://react.dev/learn/render-and-commit)

### Plugins & Extensions
- [Fluentd Plugins](https://www.fluentd.org/plugins)
- [Log Analysis Tools](https://github.com/topics/log-analysis)
- [Monitoring Solutions](https://prometheus.io/)

---

## ✅ Quick Start Checklist

- [ ] Install Docker and Docker Compose
- [ ] Clone repository and navigate to project directory
- [ ] Copy and configure environment files
- [ ] Run `docker-compose up -d` in backend directory
- [ ] Verify services with health checks
- [ ] Test with sample log files
- [ ] Configure frontend API URL
- [ ] Start frontend development server
- [ ] Upload test log file and verify analysis

**🎉 You're ready to analyze logs with Fluentd power!**