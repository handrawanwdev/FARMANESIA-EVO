#!/bin/bash
set -e

# Configuration
POSTGRES_HOST="postgres-db"
POSTGRES_PORT="5432"
POSTGRES_USER="farmax"
POSTGRES_PASSWORD="farmax123"
POSTGRES_DB="farmaxdb"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== FARMANESIA-EVO Database Migration Tool ===${NC}"
echo "This script will run database migrations for all or selected microservices."

# Function to run PostgreSQL migrations for a specific schema
run_postgres_migration() {
  local schema=$1
  local migration_file="/server/database/migrations/${schema}-schema.sql"
  
  if [ -f "$migration_file" ]; then
    echo -e "${YELLOW}Running PostgreSQL migration for ${schema} schema...${NC}"
    PGPASSWORD=${POSTGRES_PASSWORD} psql -h ${POSTGRES_HOST} -p ${POSTGRES_PORT} -U ${POSTGRES_USER} -d ${POSTGRES_DB} -f ${migration_file}
    echo -e "${GREEN}✓ ${schema} schema migration completed!${NC}"
  else
    echo -e "${RED}✗ Migration file not found for ${schema} schema.${NC}"
  fi
}

# Function to run Sequelize migrations for a specific service
run_sequelize_migration() {
  local service=$1
  local service_dir="/server/services/${service}"
  
  if [ -d "${service_dir}/migrations" ]; then
    echo -e "${YELLOW}Running Sequelize migrations for ${service} service...${NC}"
    cd ${service_dir}
    npx sequelize-cli db:migrate
    echo -e "${GREEN}✓ ${service} Sequelize migrations completed!${NC}"
  else
    echo -e "${RED}✗ No Sequelize migrations found for ${service} service.${NC}"
  fi
}

# Function to run Prisma migrations for a specific service
run_prisma_migration() {
  local service=$1
  local service_dir="/server/services/${service}"
  
  if [ -f "${service_dir}/prisma/schema.prisma" ]; then
    echo -e "${YELLOW}Running Prisma migrations for ${service} service...${NC}"
    cd ${service_dir}
    npx prisma migrate deploy
    echo -e "${GREEN}✓ ${service} Prisma migrations completed!${NC}"
  else
    echo -e "${RED}✗ No Prisma schema found for ${service} service.${NC}"
  fi
}

# Check if specific service was specified
if [ -n "$1" ]; then
  case "$1" in
    "postgres")
      echo -e "${BLUE}Running all PostgreSQL schema migrations...${NC}"
      run_postgres_migration "finance"
      run_postgres_migration "inventory"
      run_postgres_migration "purchasing"
      run_postgres_migration "pos"
      run_postgres_migration "dashboard"
      run_postgres_migration "customers"
      run_postgres_migration "schedules"
      run_postgres_migration "notifications"
      run_postgres_migration "settings"
      ;;
    "sequelize")
      echo -e "${BLUE}Running all Sequelize migrations...${NC}"
      run_sequelize_migration "finance"
      run_sequelize_migration "inventory"
      run_sequelize_migration "purchasing"
      run_sequelize_migration "pos"
      run_sequelize_migration "dashboard"
      run_sequelize_migration "customers"
      run_sequelize_migration "schedules"
      ;;
    "prisma")
      echo -e "${BLUE}Running all Prisma migrations...${NC}"
      run_prisma_migration "finance"
      run_prisma_migration "inventory"
      run_prisma_migration "purchasing"
      run_prisma_migration "pos"
      run_prisma_migration "dashboard"
      ;;
    *)
      # Run specific service migrations
      echo -e "${BLUE}Running migrations for ${1} service...${NC}"
      run_postgres_migration "$1"
      run_sequelize_migration "$1"
      run_prisma_migration "$1"
      ;;
  esac
else
  # No argument provided, run all migrations
  echo -e "${BLUE}Running all migrations for all services...${NC}"
  
  # PostgreSQL schema migrations
  echo -e "${BLUE}Running PostgreSQL schema migrations...${NC}"
  run_postgres_migration "finance"
  run_postgres_migration "inventory"
  run_postgres_migration "purchasing"
  run_postgres_migration "pos"
  run_postgres_migration "dashboard"
  run_postgres_migration "customers"
  run_postgres_migration "schedules"
  run_postgres_migration "notifications"
  run_postgres_migration "settings"
  
  # Sequelize migrations
  echo -e "${BLUE}Running Sequelize migrations...${NC}"
  run_sequelize_migration "finance"
  run_sequelize_migration "inventory" 
  run_sequelize_migration "purchasing"
  run_sequelize_migration "pos"
  run_sequelize_migration "dashboard"
  run_sequelize_migration "customers"
  run_sequelize_migration "schedules"
  
  # Prisma migrations
  echo -e "${BLUE}Running Prisma migrations...${NC}"
  run_prisma_migration "finance"
  run_prisma_migration "inventory"
  run_prisma_migration "purchasing"
  run_prisma_migration "pos"
  run_prisma_migration "dashboard"
fi

echo -e "${GREEN}All migrations completed!${NC}"
