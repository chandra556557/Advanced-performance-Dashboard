#!/bin/bash

# JMeter Dashboard - Database Backup and Restore Scripts
# Usage: ./backup-restore.sh [backup|restore] [options]

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '#' | awk '/=/ {print $1}')
fi

# Default values
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-jmeter_dashboard}
DB_USER=${DB_USER:-jmeter_user}
BACKUP_DIR=${BACKUP_DIR:-./backups}
DATE=$(date +%Y%m%d_%H%M%S)

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Function to create database backup
backup_database() {
    echo "Starting database backup..."
    
    BACKUP_FILE="$BACKUP_DIR/jmeter_dashboard_backup_$DATE.sql"
    
    # Create backup with pg_dump
    PGPASSWORD=$DB_PASSWORD pg_dump \
        -h $DB_HOST \
        -p $DB_PORT \
        -U $DB_USER \
        -d $DB_NAME \
        --verbose \
        --clean \
        --if-exists \
        --create \
        --format=plain \
        > $BACKUP_FILE
    
    if [ $? -eq 0 ]; then
        echo "Backup completed successfully: $BACKUP_FILE"
        
        # Compress the backup
        gzip $BACKUP_FILE
        echo "Backup compressed: $BACKUP_FILE.gz"
        
        # Clean up old backups (keep last 7 days)
        find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete
        echo "Old backups cleaned up (kept last 7 days)"
        
        return 0
    else
        echo "Backup failed!"
        return 1
    fi
}

# Function to restore database from backup
restore_database() {
    if [ -z "$1" ]; then
        echo "Usage: $0 restore <backup_file>"
        echo "Available backups:"
        ls -la $BACKUP_DIR/*.sql.gz 2>/dev/null || echo "No backups found"
        return 1
    fi
    
    BACKUP_FILE=$1
    
    if [ ! -f "$BACKUP_FILE" ]; then
        echo "Backup file not found: $BACKUP_FILE"
        return 1
    fi
    
    echo "WARNING: This will overwrite the existing database!"
    read -p "Are you sure you want to continue? (y/N): " -n 1 -r
    echo
    
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Restore cancelled"
        return 1
    fi
    
    echo "Starting database restore from: $BACKUP_FILE"
    
    # Check if file is compressed
    if [[ $BACKUP_FILE == *.gz ]]; then
        echo "Decompressing backup file..."
        gunzip -c $BACKUP_FILE | PGPASSWORD=$DB_PASSWORD psql \
            -h $DB_HOST \
            -p $DB_PORT \
            -U postgres \
            -v ON_ERROR_STOP=1
    else
        PGPASSWORD=$DB_PASSWORD psql \
            -h $DB_HOST \
            -p $DB_PORT \
            -U postgres \
            -v ON_ERROR_STOP=1 \
            < $BACKUP_FILE
    fi
    
    if [ $? -eq 0 ]; then
        echo "Database restore completed successfully"
        return 0
    else
        echo "Database restore failed!"
        return 1
    fi
}

# Function to test database connection
test_connection() {
    echo "Testing database connection..."
    
    PGPASSWORD=$DB_PASSWORD psql \
        -h $DB_HOST \
        -p $DB_PORT \
        -U $DB_USER \
        -d $DB_NAME \
        -c "SELECT version();" > /dev/null 2>&1
    
    if [ $? -eq 0 ]; then
        echo "Database connection successful"
        return 0
    else
        echo "Database connection failed!"
        return 1
    fi
}

# Function to show backup status
show_status() {
    echo "=== Database Backup Status ==="
    echo "Backup Directory: $BACKUP_DIR"
    echo "Database: $DB_NAME@$DB_HOST:$DB_PORT"
    echo
    echo "Available backups:"
    ls -lah $BACKUP_DIR/*.sql.gz 2>/dev/null || echo "No backups found"
    echo
    echo "Disk usage:"
    du -sh $BACKUP_DIR 2>/dev/null || echo "Backup directory not found"
}

# Main script logic
case "$1" in
    backup)
        test_connection && backup_database
        ;;
    restore)
        restore_database "$2"
        ;;
    test)
        test_connection
        ;;
    status)
        show_status
        ;;
    *)
        echo "Usage: $0 {backup|restore|test|status}"
        echo
        echo "Commands:"
        echo "  backup          - Create a database backup"
        echo "  restore <file>  - Restore database from backup file"
        echo "  test            - Test database connection"
        echo "  status          - Show backup status and available backups"
        echo
        echo "Examples:"
        echo "  $0 backup"
        echo "  $0 restore ./backups/jmeter_dashboard_backup_20250827_143022.sql.gz"
        echo "  $0 test"
        echo "  $0 status"
        exit 1
        ;;
esac
