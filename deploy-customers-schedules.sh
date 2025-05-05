#!/bin/bash
set -e

# Colors for pretty output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== FARMANESIA-EVO Deployment Tool ===${NC}"
echo -e "Deploying Customers and Schedules microservices with Redis integration"

# Check Docker is running
if ! docker info > /dev/null 2>&1; then
  echo -e "${RED}Error: Docker is not running. Please start Docker first.${NC}"
  exit 1
fi

# Build services
echo -e "${YELLOW}Building services...${NC}"
docker-compose build customers-service schedules-service api-gateway

# Deploy services
echo -e "${YELLOW}Deploying microservices...${NC}"
docker-compose up -d postgres-db mysql-db redis service-registry customers-service schedules-service api-gateway

# Wait for database to be ready
echo -e "${YELLOW}Waiting for databases to be ready...${NC}"
sleep 10

# Run database migrations
echo -e "${YELLOW}Running database migrations...${NC}"
docker-compose exec customers-service /server/database/run-migrations.sh customers
docker-compose exec schedules-service /server/database/run-migrations.sh schedules

# Add some sample data
echo -e "${YELLOW}Adding sample data...${NC}"

# Sample customers
echo -e "${YELLOW}Creating sample customers...${NC}"
curl -X POST http://localhost:3000/api/customers -H "Content-Type: application/json" -d '{
  "name": "Budi Santoso",
  "email": "budi@example.com",
  "phone": "081234567890",
  "address": "Jl. Sudirman No. 123, Jakarta",
  "birth_date": "1985-03-15",
  "gender": "male"
}'

curl -X POST http://localhost:3000/api/customers -H "Content-Type: application/json" -d '{
  "name": "Siti Rahayu",
  "email": "siti@example.com",
  "phone": "081234567891",
  "address": "Jl. Thamrin No. 45, Jakarta",
  "birth_date": "1990-07-22",
  "gender": "female"
}'

# Sample segments
echo -e "${YELLOW}Creating customer segments...${NC}"
curl -X POST http://localhost:3000/api/segments -H "Content-Type: application/json" -d '{
  "name": "VIP",
  "description": "Pelanggan dengan total transaksi di atas Rp 1.500.000",
  "criteria": "total_spent > 1500000",
  "auto_assign": true
}'

curl -X POST http://localhost:3000/api/segments -H "Content-Type: application/json" -d '{
  "name": "Regular",
  "description": "Pelanggan dengan transaksi rutin",
  "criteria": "transaction_count > 5",
  "auto_assign": true
}'

# Sample employees
echo -e "${YELLOW}Creating sample employees...${NC}"
curl -X POST http://localhost:3000/api/employees -H "Content-Type: application/json" -d '{
  "name": "Dr. Anisa Wijaya",
  "role": "PHARMACIST",
  "email": "anisa@farmanesia.com",
  "phone": "081234567800",
  "address": "Jl. Kesehatan No. 10, Jakarta",
  "status": "active"
}'

curl -X POST http://localhost:3000/api/employees -H "Content-Type: application/json" -d '{
  "name": "Budi Prakoso",
  "role": "CASHIER",
  "email": "budi.p@farmanesia.com",
  "phone": "081234567801",
  "address": "Jl. Merdeka No. 5, Jakarta",
  "status": "active"
}'

# Sample services
echo -e "${YELLOW}Creating pharmacy services...${NC}"
curl -X POST http://localhost:3000/api/services -H "Content-Type: application/json" -d '{
  "name": "Konsultasi Obat",
  "description": "Konsultasi mengenai obat dan dosis",
  "duration": 30,
  "price": 50000,
  "required_role": "PHARMACIST",
  "is_active": true
}'

curl -X POST http://localhost:3000/api/services -H "Content-Type: application/json" -d '{
  "name": "Cek Tekanan Darah",
  "description": "Pemeriksaan tekanan darah",
  "duration": 15,
  "price": 25000,
  "required_role": "PHARMACIST",
  "is_active": true
}'

# Test the integration
echo -e "${YELLOW}Testing integration between Customers and Schedules...${NC}"
CUSTOMER_ID=$(curl -s http://localhost:3000/api/customers | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
EMPLOYEE_ID=$(curl -s http://localhost:3000/api/employees | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)
SERVICE_ID=$(curl -s http://localhost:3000/api/services | grep -o '"id":[0-9]*' | head -1 | cut -d':' -f2)

if [ -n "$CUSTOMER_ID" ] && [ -n "$EMPLOYEE_ID" ] && [ -n "$SERVICE_ID" ]; then
  echo -e "${YELLOW}Creating appointment to test integration...${NC}"
  curl -X POST http://localhost:3000/api/appointments -H "Content-Type: application/json" -d "{
    \"customer_id\": $CUSTOMER_ID,
    \"employee_id\": $EMPLOYEE_ID,
    \"service_id\": $SERVICE_ID,
    \"scheduled_date\": \"$(date -v+1d +%Y-%m-%dT10:00:00Z)\",
    \"notes\": \"Konsultasi obat diabetes\"
  }"
  
  echo -e "${YELLOW}Testing customer with appointments integration...${NC}"
  curl -s "http://localhost:3000/api/integrations/customer/$CUSTOMER_ID/with-appointments" | jq .
else
  echo -e "${RED}Could not get sample IDs for integration test${NC}"
fi

echo -e "${GREEN}Deployment complete!${NC}"
echo -e "${BLUE}You can now access:${NC}"
echo -e "- Customers UI: ${YELLOW}http://localhost:3000/customers${NC}"
echo -e "- Schedules UI: ${YELLOW}http://localhost:3000/schedules${NC}"
echo -e "- Appointments UI: ${YELLOW}http://localhost:3000/schedules/appointments${NC}"
echo -e "- Swagger UI (Customers): ${YELLOW}http://localhost:3000/api-docs/customers${NC}"
echo -e "- Swagger UI (Schedules): ${YELLOW}http://localhost:3000/api-docs/schedules${NC}"
