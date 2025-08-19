#!/bin/bash
# Deployment script for Farmanesia EVO production environment

set -e

# Configuration
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
LOG_FILE="deployment_${TIMESTAMP}.log"
ENV_FILE=".env.production"
REPO_URL="git@github.com:farmanesia/farmanesia-evo.git"
DEPLOYMENT_BRANCH="main"
DOCKER_COMPOSE_FILE="docker-compose.production.yml"
BACKUP_DIR="./backup/deployments"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
  local level=$1
  local message=$2
  local timestamp=$(date +"%Y-%m-%d %H:%M:%S")
  
  case $level in
    "INFO")
      echo -e "${BLUE}[INFO]${NC} $timestamp - $message"
      ;;
    "SUCCESS")
      echo -e "${GREEN}[SUCCESS]${NC} $timestamp - $message"
      ;;
    "WARN")
      echo -e "${YELLOW}[WARNING]${NC} $timestamp - $message"
      ;;
    "ERROR")
      echo -e "${RED}[ERROR]${NC} $timestamp - $message"
      ;;
    *)
      echo "$timestamp - $message"
      ;;
  esac
  
  echo "[$level] $timestamp - $message" >> $LOG_FILE
}

# Error handling function
handle_error() {
  log "ERROR" "An error occurred on line $1"
  
  # If the error is deployment-related, attempt to restore from backup
  if [ "$DEPLOYMENT_STARTED" = true ]; then
    log "WARN" "Attempting to restore from backup..."
    
    if [ -f "$BACKUP_DIR/docker-compose.backup.yml" ]; then
      cp "$BACKUP_DIR/docker-compose.backup.yml" "$DOCKER_COMPOSE_FILE"
      log "INFO" "Restored docker-compose file from backup"
    fi
    
    if [ -f "$BACKUP_DIR/.env.backup" ]; then
      cp "$BACKUP_DIR/.env.backup" "$ENV_FILE"
      log "INFO" "Restored .env file from backup"
    fi
    
    log "INFO" "Restarting previous version of the application..."
    docker-compose -f "$DOCKER_COMPOSE_FILE" up -d
    
    if [ $? -eq 0 ]; then
      log "SUCCESS" "Successfully restored previous version"
    else
      log "ERROR" "Failed to restore previous version. Manual intervention required."
    fi
  fi
  
  log "ERROR" "Deployment failed. Check logs for details: $LOG_FILE"
  exit 1
}

# Set up error trap
trap 'handle_error $LINENO' ERR

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Start deployment
log "INFO" "Starting deployment process for Farmanesia EVO"
log "INFO" "Deployment timestamp: $TIMESTAMP"

# Check if all required files exist
log "INFO" "Checking required files..."
if [ ! -f "$DOCKER_COMPOSE_FILE" ]; then
  log "ERROR" "Docker Compose file not found: $DOCKER_COMPOSE_FILE"
  exit 1
fi

# Check for environment file or create template
if [ ! -f "$ENV_FILE" ]; then
  log "WARN" "Environment file not found: $ENV_FILE"
  log "INFO" "Creating environment file template..."
  
  cat > $ENV_FILE <<EOL
# Farmanesia EVO Production Environment
# Created: $(date)

# Database configuration
DB_USER=farmanesia_prod
DB_PASSWORD=change_this_to_secure_password
DB_NAME=farmanesia_db

# JWT Secret
JWT_SECRET=change_this_to_secure_random_string

# API configuration
API_URL=https://server1.farmanesia.id/api
NEXT_PUBLIC_API_URL=https://server1.farmanesia.id/api

# Environment
NODE_ENV=production
ELASTICSEARCH_ENABLED=true
EOL

  log "WARN" "Created environment file template. Please edit it with actual values before continuing."
  log "ERROR" "Deployment paused. Update $ENV_FILE with correct values and run the script again."
  exit 1
fi

# Backup current configuration
log "INFO" "Backing up current configuration..."
if [ -f "$DOCKER_COMPOSE_FILE" ]; then
  cp "$DOCKER_COMPOSE_FILE" "$BACKUP_DIR/docker-compose.backup.yml"
fi

if [ -f "$ENV_FILE" ]; then
  cp "$ENV_FILE" "$BACKUP_DIR/.env.backup"
fi

# Pull the latest changes from the repository
log "INFO" "Pulling latest changes from $DEPLOYMENT_BRANCH branch..."
if [ -d ".git" ]; then
  git fetch --all
  git checkout $DEPLOYMENT_BRANCH
  git pull origin $DEPLOYMENT_BRANCH
else
  log "WARN" "Not a git repository, skipping git pull"
fi

# Set flag indicating deployment has started
DEPLOYMENT_STARTED=true

# Load environment variables
log "INFO" "Loading environment variables from $ENV_FILE..."
set -a
source $ENV_FILE
set +a

# Build and start containers
log "INFO" "Building and starting containers..."
docker-compose -f $DOCKER_COMPOSE_FILE build --no-cache

# Check build status
if [ $? -ne 0 ]; then
  log "ERROR" "Docker build failed"
  exit 1
fi

log "INFO" "Starting containers..."
docker-compose -f $DOCKER_COMPOSE_FILE up -d

# Check container status
log "INFO" "Checking container status..."
sleep 10
FAILED_CONTAINERS=$(docker-compose -f $DOCKER_COMPOSE_FILE ps | grep -i -c "exit")

if [ $FAILED_CONTAINERS -gt 0 ]; then
  log "ERROR" "Some containers failed to start. Check container logs."
  docker-compose -f $DOCKER_COMPOSE_FILE ps
  exit 1
fi

# Check API health
log "INFO" "Checking API health..."
MAX_RETRIES=12
RETRY_INTERVAL=5
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/health || echo "000")
  
  if [ "$HEALTH_STATUS" = "200" ]; then
    log "SUCCESS" "API health check passed"
    break
  else
    RETRY_COUNT=$((RETRY_COUNT+1))
    
    if [ $RETRY_COUNT -lt $MAX_RETRIES ]; then
      log "WARN" "API health check failed (attempt $RETRY_COUNT/$MAX_RETRIES). Retrying in $RETRY_INTERVAL seconds..."
      sleep $RETRY_INTERVAL
    else
      log "ERROR" "API health check failed after $MAX_RETRIES attempts"
      exit 1
    fi
  fi
done

# Setup SSL certificate if needed
log "INFO" "Setting up SSL certificate..."
docker-compose -f $DOCKER_COMPOSE_FILE run --rm certbot

# Final checks
log "INFO" "Running final checks..."
docker-compose -f $DOCKER_COMPOSE_FILE ps

# Cleanup
log "INFO" "Cleaning up..."
docker system prune -f

# Deployment successful
log "SUCCESS" "Deployment completed successfully!"
log "INFO" "Application is now running at https://server1.farmanesia.id"
log "INFO" "Deployment log: $LOG_FILE"

# Reset deployment flag
DEPLOYMENT_STARTED=false

exit 0
