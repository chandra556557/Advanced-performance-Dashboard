#!/bin/bash

# MongoDB to PostgreSQL Migration Script Runner
# This script runs the migration inside the Docker network

echo "🚀 Starting MongoDB to PostgreSQL migration in Docker..."
echo "================================================"

# Check if PostgreSQL container is running
if ! docker ps | grep -q "jmeter-postgres"; then
    echo "❌ PostgreSQL container is not running. Starting it..."
    docker-compose up -d postgres
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 10
fi

# Run migration script inside a temporary container with network access
echo "🔄 Running migration script..."
docker run --rm \
    --network backend_jmeter-network \
    -v "$(pwd):/app" \
    -w /app \
    -e DB_HOST=postgres \
    -e DB_PORT=5432 \
    -e DB_NAME=jmeter_dashboard \
    -e DB_USER=postgres \
    -e MONGODB_URI=mongodb://host.docker.internal:27017 \
    -e MONGODB_DB_NAME=jmeter_dashboard \
    node:18-alpine \
    sh -c "npm install mongodb@^6.3.0 pg@^8.11.3 && node migrate-mongo-to-postgres.js"

echo "================================================"
echo "✅ Migration completed!"
echo "📋 Check migration-log.json for detailed results"