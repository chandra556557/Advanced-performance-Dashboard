# Use Node.js LTS version
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apk add --no-cache \
    curl \
    bash \
    ruby \
    ruby-dev \
    build-base

# Install Fluentd
RUN gem install fluentd -v "~> 1.16.0" --no-document

# Install Fluentd plugins
RUN fluent-gem install fluent-plugin-elasticsearch \
    fluent-plugin-s3 \
    fluent-plugin-kafka \
    fluent-plugin-prometheus \
    fluent-plugin-parser-cri \
    fluent-plugin-multi-format-parser

# Copy package files
COPY package*.json ./

# Install Node.js dependencies
RUN npm install --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p uploads logs fluentd/configs fluentd/output fluentd/plugins

# Set permissions
RUN chown -R node:node /app

# Switch to non-root user
USER node

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3001/api/health || exit 1

# Expose port
EXPOSE 3001

# Start the application
CMD ["npm", "start"]