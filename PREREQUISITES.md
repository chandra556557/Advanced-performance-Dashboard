# Project Prerequisites and Setup Guide

## Table of Contents
- [Frontend Prerequisites](#frontend-prerequisites)
- [Backend Prerequisites](#backend-prerequisites)
- [Database Setup](#database-setup)
- [Installation Instructions](#installation-instructions)
- [Verification](#verification)
- [Troubleshooting](#troubleshooting)

## Frontend Prerequisites

### Core Requirements
- **Node.js** v18.x or later
  - [Download Node.js](https://nodejs.org/)
  - Includes npm (Node Package Manager)

- **Yarn** (Recommended) or npm
  ```bash
  npm install -g yarn
  ```

### Development Tools
- **Git** for version control
  - [Download Git](https://git-scm.com/downloads)

## Backend Prerequisites

### Core Requirements
- **Node.js** v18.x or later
- **Docker & Docker Compose** (Recommended)
  - [Install Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Development Tools
- **Postman** or **cURL** for API testing
  - [Download Postman](https://www.postman.com/downloads/)

## Database Setup

### 1. MongoDB
**Option A: Local Installation**
- [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)

**Option B: Docker**
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

**Option C: MongoDB Atlas** (Cloud)
- Create free tier at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)

### 2. Redis (Caching)
**Option A: Local Installation**
- [Download Redis](https://redis.io/download)

**Option B: Docker**
```bash
docker run -d -p 6379:6379 --name redis redis:alpine
```

## Installation Instructions

### 1. Frontend Setup
```bash
# Clone repository
git clone <repository-url>
cd project/frontend

# Install dependencies
yarn install  # or npm install

# Start development server
yarn dev      # or npm run dev
```

### 2. Backend Setup
```bash
cd ../backend

# Install dependencies
yarn install  # or npm install

# Copy environment file
cp .env.example .env
# Edit .env with your configuration

# Start using Docker (recommended)
docker-compose up -d

# OR start locally
yarn start    # or npm start
```

### 3. Database Configuration
1. **MongoDB**:
   - Create a database named `jmeter_dashboard`
   - Update connection string in `.env`:
     ```
     MONGODB_URI=mongodb://username:password@localhost:27017/jmeter_dashboard
     ```

2. **Redis**:
   - No additional setup needed if using Docker
   - Otherwise, update Redis connection in `.env`

## Verification

### Frontend
- Access at `http://localhost:3000`
- Should load the application interface

### Backend
- API running at `http://localhost:3001`
- Test with: `curl http://localhost:3001/api/health`

### Database
- MongoDB: Connect using MongoDB Compass or `mongo` shell
- Redis: Test with `redis-cli ping`

## Troubleshooting

### Port Conflicts
- Check and free up required ports:
  - 3000: Frontend
  - 3001: Backend API
  - 27017: MongoDB
  - 6379: Redis

### Docker Issues
```bash
# Restart containers
docker-compose down
docker-compose up -d

# Check logs
docker-compose logs -f
```

### Node.js Version
- Verify with `node -v` (should be 18.x or higher)
- Use nvm to manage Node.js versions if needed

## Support
For additional help, please refer to the project documentation or contact the development team.
