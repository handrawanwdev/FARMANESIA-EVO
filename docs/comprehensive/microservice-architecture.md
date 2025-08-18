# FARMANESIA-EVO Microservice Architecture

This document provides a detailed breakdown of the microservices architecture used in the FARMANESIA-EVO system, including service communication patterns, deployment strategies, and best practices.

## System Overview

FARMANESIA-EVO uses a microservices architecture consisting of multiple specialized services that work together to provide a complete pharmacy management solution. Each service is containerized using Docker and orchestrated via Docker Compose.

```mermaid
graph LR
    Client[Client Applications] --> API[API Gateway]
    API --> Auth[Auth Service]
    API --> Inv[Inventory Service]
    API --> POS[POS Service]
    API --> Fin[Finance Service]
    API --> Pur[Purchasing Service]
    API --> Cust[Customer Service]
    API --> Sched[Schedules Service]
    API --> Set[Settings Service]
    API --> App[Approvals Service]
    API --> Bill[Billing Service]
    API --> Not[Notification Service]
    API --> Mon[Monitoring Service]
```

## Core Infrastructure Components

### API Gateway

The API Gateway serves as the entry point for all client requests and handles:

- **Request routing** to the appropriate microservice
- **Authentication** via JWT validation
- **Request transformation** and normalization
- **Response aggregation** from multiple services when needed
- **Rate limiting** and throttling
- **Logging** and monitoring of API traffic
- **CORS** policy enforcement

**Technology**: Express.js with custom middleware

**Configuration**:
```javascript
// api-gateway/index.js (excerpt)
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const jwt = require('jsonwebtoken');
const proxy = require('express-http-proxy');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
}));

// Authentication middleware
app.use('/api', (req, res, next) => {
  // Public routes that don't require authentication
  if (req.path === '/auth/login' || req.path === '/auth/register') {
    return next();
  }
  
  // JWT verification
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

// Service routing
app.use('/api/auth', proxy('http://auth-service:3001'));
app.use('/api/inventory', proxy('http://inventory-service:3002'));
app.use('/api/pos', proxy('http://pos-service:3003'));
// Additional service routes...
```

### Service Registry

All services register themselves with the Service Registry, which enables:

- **Service discovery** for inter-service communication
- **Health checking** of service instances
- **Load balancing** between service instances
- **Configuration management** for services

**Technology**: Custom Node.js implementation

## Microservice Details

### 1. Auth Service

**Responsibility**: Handles user authentication, authorization, and user management.

**Endpoints**:
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/me` - Update user profile
- `POST /api/auth/password/reset` - Password reset
- `GET /api/auth/users` - List users (admin only)

**Database**: PostgreSQL

**Models**:
- User
- Role
- Permission
- Session

**Environment Variables**:
```
AUTH_PORT=3001
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h
PASSWORD_SALT_ROUNDS=10
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=auth_db
POSTGRES_USER=auth_user
POSTGRES_PASSWORD=auth_password
```

### 2. Inventory Service

**Responsibility**: Manages product inventory, categories, stock levels, and movements.

**Endpoints**:
- `GET /api/inventory/products` - List products
- `GET /api/inventory/products/:id` - Get product details
- `POST /api/inventory/products` - Create product
- `PUT /api/inventory/products/:id` - Update product
- `DELETE /api/inventory/products/:id` - Delete product
- `GET /api/inventory/categories` - List categories
- `GET /api/inventory/stock` - Get stock levels
- `GET /api/inventory/movements` - List stock movements
- `POST /api/inventory/movements` - Create stock movement

**Database**: PostgreSQL

**Models**:
- Product
- Category
- Inventory
- StockMovement

**Environment Variables**:
```
INVENTORY_PORT=3002
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=inventory_db
POSTGRES_USER=inventory_user
POSTGRES_PASSWORD=inventory_password
AUTH_SERVICE_URL=http://auth-service:3001
```

### 3. POS Service

**Responsibility**: Handles point of sale operations, transactions, and receipts.

**Endpoints**:
- `GET /api/pos/transactions` - List transactions
- `GET /api/pos/transactions/:id` - Get transaction details
- `POST /api/pos/transactions` - Create transaction
- `GET /api/pos/invoices/:id` - Get invoice details
- `PUT /api/pos/invoices/:id/payment` - Process payment

**Database**: PostgreSQL

**Models**:
- Transaction
- TransactionItem
- Receipt
- PaymentMethod

**Environment Variables**:
```
POS_PORT=3003
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=pos_db
POSTGRES_USER=pos_user
POSTGRES_PASSWORD=pos_password
INVENTORY_SERVICE_URL=http://inventory-service:3002
BILLING_SERVICE_URL=http://billing-service:3006
```

### 4. Finance Service

**Responsibility**: Manages financial data, expenses, revenues, and financial reporting.

**Endpoints**:
- `GET /api/finance/summary` - Get financial summary
- `GET /api/finance/expenses` - List expenses
- `POST /api/finance/expenses` - Create expense
- `GET /api/finance/revenues` - List revenues
- `POST /api/finance/revenues` - Create revenue
- `GET /api/finance/reports/:type` - Generate financial report

**Database**: MySQL

**Models**:
- Expense
- Revenue
- BankAccount
- FinancialReport

**Environment Variables**:
```
FINANCE_PORT=3004
MYSQL_HOST=mysql
MYSQL_PORT=3306
MYSQL_DB=finance_db
MYSQL_USER=finance_user
MYSQL_PASSWORD=finance_password
```

### 5. Purchasing Service

**Responsibility**: Handles supplier management, purchase orders, and goods receipt.

**Endpoints**:
- `GET /api/purchasing/suppliers` - List suppliers
- `POST /api/purchasing/suppliers` - Create supplier
- `GET /api/purchasing/purchases` - List purchases
- `POST /api/purchasing/purchases` - Create purchase
- `PUT /api/purchasing/purchases/:id/status` - Update purchase status
- `GET /api/purchasing/goods-receipts` - List goods receipts
- `POST /api/purchasing/goods-receipts` - Create goods receipt

**Database**: PostgreSQL

**Models**:
- Supplier
- Purchase
- PurchaseItem
- GoodsReceipt

**Environment Variables**:
```
PURCHASING_PORT=3005
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=purchasing_db
POSTGRES_USER=purchasing_user
POSTGRES_PASSWORD=purchasing_password
INVENTORY_SERVICE_URL=http://inventory-service:3002
APPROVALS_SERVICE_URL=http://approvals-service:3008
```

### 6. Customers Service

**Responsibility**: Manages customer data, medical records, and customer segments.

**Endpoints**:
- `GET /api/customers` - List customers
- `GET /api/customers/:id` - Get customer details
- `POST /api/customers` - Create customer
- `PUT /api/customers/:id` - Update customer
- `GET /api/customers/:id/medical-records` - Get customer medical records
- `POST /api/customers/:id/medical-records` - Add medical record

**Database**: PostgreSQL

**Models**:
- Customer
- MedicalRecord
- CustomerSegment

**Environment Variables**:
```
CUSTOMERS_PORT=3006
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=customers_db
POSTGRES_USER=customers_user
POSTGRES_PASSWORD=customers_password
```

### 7. Schedules Service

**Responsibility**: Manages appointment scheduling, staff shifts, and reminders.

**Endpoints**:
- `GET /api/schedules/appointments` - List appointments
- `POST /api/schedules/appointments` - Create appointment
- `GET /api/schedules/shifts` - List staff shifts
- `POST /api/schedules/shifts` - Create staff shift

**Database**: PostgreSQL

**Models**:
- Appointment
- Shift
- Reminder

**Environment Variables**:
```
SCHEDULES_PORT=3007
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=schedules_db
POSTGRES_USER=schedules_user
POSTGRES_PASSWORD=schedules_password
NOTIFICATION_SERVICE_URL=http://notification-service:3010
```

### 8. Settings Service

**Responsibility**: Handles system-wide and tenant-specific settings.

**Endpoints**:
- `GET /api/settings` - Get all settings
- `GET /api/settings/:key` - Get setting by key
- `PUT /api/settings/:key` - Update setting
- `GET /api/settings/tenant` - Get tenant settings

**Database**: PostgreSQL

**Models**:
- Setting
- TenantSetting

**Environment Variables**:
```
SETTINGS_PORT=3008
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=settings_db
POSTGRES_USER=settings_user
POSTGRES_PASSWORD=settings_password
```

### 9. Approvals Service

**Responsibility**: Manages approval workflows for various business processes.

**Endpoints**:
- `GET /api/approvals` - List approvals
- `GET /api/approvals/:id` - Get approval details
- `POST /api/approvals` - Create approval request
- `PUT /api/approvals/:id/status` - Update approval status
- `GET /api/approvals/workflows` - List approval workflows

**Database**: MySQL

**Models**:
- Approval
- ApprovalWorkflow
- ApprovalStep

**Environment Variables**:
```
APPROVALS_PORT=3009
MYSQL_HOST=mysql
MYSQL_PORT=3306
MYSQL_DB=approvals_db
MYSQL_USER=approvals_user
MYSQL_PASSWORD=approvals_password
NOTIFICATION_SERVICE_URL=http://notification-service:3010
```

### 10. Billing Service

**Responsibility**: Handles invoicing, payment tracking, and billing reports.

**Endpoints**:
- `GET /api/billing/invoices` - List invoices
- `GET /api/billing/invoices/:id` - Get invoice details
- `POST /api/billing/invoices/:id/payment` - Record invoice payment
- `GET /api/billing/reports` - Get billing reports

**Database**: MySQL

**Models**:
- Invoice
- Payment
- BillingReport

**Environment Variables**:
```
BILLING_PORT=3010
MYSQL_HOST=mysql
MYSQL_PORT=3306
MYSQL_DB=billing_db
MYSQL_USER=billing_user
MYSQL_PASSWORD=billing_password
FINANCE_SERVICE_URL=http://finance-service:3004
```

### 11. Notification Service

**Responsibility**: Manages all system notifications across different channels.

**Endpoints**:
- `POST /api/notifications` - Send notification
- `GET /api/notifications/user/:userId` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read
- `GET /api/notifications/templates` - List notification templates

**Database**: Redis

**Models**:
- Notification
- NotificationTemplate
- UserNotificationPreference

**Environment Variables**:
```
NOTIFICATION_PORT=3011
REDIS_HOST=redis
REDIS_PORT=6379
EMAIL_SERVICE=smtp.example.com
EMAIL_USER=notifications@example.com
EMAIL_PASSWORD=email_password
SMS_API_KEY=sms_api_key
```

### 12. Monitoring Service

**Responsibility**: Collects system metrics, logs, and handles alerting.

**Endpoints**:
- `GET /api/monitoring/health` - System health check
- `GET /api/monitoring/metrics` - Get system metrics
- `GET /api/monitoring/logs` - Query system logs
- `GET /api/monitoring/alerts` - List active alerts

**Integrations**:
- Prometheus for metrics collection
- Elasticsearch for log storage
- Grafana for visualization
- Kibana for log exploration

**Environment Variables**:
```
MONITORING_PORT=3012
PROMETHEUS_URL=http://prometheus:9090
ELASTICSEARCH_URL=http://elasticsearch:9200
ALERT_WEBHOOK_URL=https://alerts.example.com/webhook
```

## Inter-Service Communication

### Synchronous Communication

For direct service-to-service communication, FARMANESIA-EVO uses HTTP/REST:

```javascript
// Example from POS service calling Inventory service
const axios = require('axios');

async function updateInventory(productId, quantity) {
  try {
    const response = await axios.post(
      `${process.env.INVENTORY_SERVICE_URL}/api/inventory/movements`,
      {
        productId,
        quantity: -quantity,
        type: 'sale',
        reference: `POS-${transactionId}`
      },
      {
        headers: {
          'Authorization': `Bearer ${serviceToken}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000 // 5 second timeout
      }
    );
    
    return response.data;
  } catch (error) {
    console.error('Failed to update inventory:', error);
    // Fallback mechanism
    await queueInventoryUpdate(productId, quantity, transactionId);
    return null;
  }
}
```

### Asynchronous Communication

For event-driven communication, a message queue system is used:

```javascript
// Example from POS service publishing a transaction event
const { publishEvent } = require('../utils/event-bus');

async function createTransaction(transactionData) {
  try {
    // Save transaction to database
    const transaction = await Transaction.create(transactionData);
    
    // Publish event for other services
    await publishEvent('transaction.created', {
      transactionId: transaction.id,
      customerId: transaction.customerId,
      total: transaction.total,
      items: transaction.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    });
    
    return transaction;
  } catch (error) {
    console.error('Failed to create transaction:', error);
    throw error;
  }
}
```

## Data Consistency Strategies

### Saga Pattern

For operations that span multiple services, the Saga pattern is used:

```javascript
// Example from Purchasing service for purchase order creation
async function createPurchaseOrder(orderData) {
  // Start saga
  const sagaId = uuid();
  
  try {
    // Step 1: Create purchase order
    const order = await Purchase.create(orderData);
    
    // Step 2: Check budget approval via Finance service
    const budgetApproved = await requestBudgetApproval(order);
    if (!budgetApproved) {
      await Purchase.update({ id: order.id }, { status: 'rejected' });
      return { status: 'rejected', reason: 'Budget not approved' };
    }
    
    // Step 3: Create approval workflow
    const approvalWorkflow = await createApprovalWorkflow(order);
    
    // Step 4: Send notifications
    await notifyStakeholders(order, approvalWorkflow);
    
    return { status: 'created', orderId: order.id };
  } catch (error) {
    console.error(`Saga ${sagaId} failed:`, error);
    // Compensating transactions
    await handleSagaFailure(sagaId, orderData);
    throw error;
  }
}
```

### Distributed Transactions

For critical operations, a two-phase commit approach is used:

```javascript
// Example for inventory adjustment affecting multiple services
async function adjustInventory(adjustmentData) {
  const transaction = await sequelize.transaction();
  
  try {
    // Phase 1: Prepare - Lock resources
    await lockInventoryItem(adjustmentData.productId, transaction);
    await lockStockMovementRecord(transaction);
    
    // Phase 2: Commit - Make changes
    const inventory = await Inventory.update(
      { stock: sequelize.literal(`stock + ${adjustmentData.quantity}`) },
      { where: { productId: adjustmentData.productId }, transaction }
    );
    
    const movement = await StockMovement.create({
      productId: adjustmentData.productId,
      quantity: adjustmentData.quantity,
      type: adjustmentData.type,
      reference: adjustmentData.reference,
      createdById: adjustmentData.userId,
      tenantId: adjustmentData.tenantId,
      note: adjustmentData.note
    }, { transaction });
    
    await transaction.commit();
    return { inventory, movement };
  } catch (error) {
    await transaction.rollback();
    console.error('Failed to adjust inventory:', error);
    throw error;
  }
}
```

## Resilience Patterns

### Circuit Breaker

To prevent cascading failures, a circuit breaker pattern is implemented:

```javascript
// Example circuit breaker implementation
const CircuitBreaker = require('opossum');

const inventoryServiceOptions = {
  timeout: 3000, // 3 seconds
  errorThresholdPercentage: 50,
  resetTimeout: 30000 // 30 seconds
};

const inventoryServiceBreaker = new CircuitBreaker(callInventoryService, inventoryServiceOptions);

inventoryServiceBreaker.fallback(() => {
  // Return cached or default data
  return getMockInventoryData();
});

inventoryServiceBreaker.on('open', () => {
  console.log('Circuit breaker opened - inventory service appears to be down');
  // Alert monitoring system
  notifySystemDown('inventory-service');
});

inventoryServiceBreaker.on('close', () => {
  console.log('Circuit breaker closed - inventory service recovered');
  // Clear alert
  clearSystemAlert('inventory-service');
});
```

### Retry with Exponential Backoff

For handling transient failures:

```javascript
// Example retry logic with exponential backoff
async function callWithRetry(fn, retries = 3, backoff = 300) {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) {
      throw error;
    }
    
    console.log(`Retrying after ${backoff}ms, ${retries} retries left`);
    await new Promise(resolve => setTimeout(resolve, backoff));
    
    return callWithRetry(fn, retries - 1, backoff * 2);
  }
}

// Usage
const result = await callWithRetry(() => inventoryService.getProduct(productId));
```

### Bulkhead Pattern

To isolate failures:

```javascript
// Example bulkhead implementation using semaphores
const Semaphore = require('semaphore');

// Create separate resource pools for different operations
const inventoryPool = Semaphore(10); // Max 10 concurrent calls
const billingPool = Semaphore(5);    // Max 5 concurrent calls
const notificationPool = Semaphore(20); // Max 20 concurrent calls

async function callInventoryService(method, params) {
  return new Promise((resolve, reject) => {
    inventoryPool.take(async () => {
      try {
        const result = await axios.post(
          `${process.env.INVENTORY_SERVICE_URL}/api/${method}`,
          params
        );
        resolve(result.data);
      } catch (error) {
        reject(error);
      } finally {
        inventoryPool.leave();
      }
    });
  });
}
```

## Deployment and Scaling

### Docker Compose Configuration

The system uses Docker Compose for local development and testing:

```yaml
# Excerpt from docker-compose.yml
version: '3.8'

services:
  api-gateway:
    build: ./server/api-gateway
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - JWT_SECRET=dev_secret
    depends_on:
      - auth-service
      - inventory-service
      - pos-service

  auth-service:
    build: ./server/auth
    environment:
      - NODE_ENV=development
      - PORT=3001
      - JWT_SECRET=dev_secret
      - POSTGRES_HOST=postgres
      - POSTGRES_DB=auth_db
    depends_on:
      - postgres

  inventory-service:
    build: ./server/inventory
    environment:
      - NODE_ENV=development
      - PORT=3002
      - POSTGRES_HOST=postgres
      - POSTGRES_DB=inventory_db
    depends_on:
      - postgres

  pos-service:
    build: ./server/pos
    environment:
      - NODE_ENV=development
      - PORT=3003
      - POSTGRES_HOST=postgres
      - POSTGRES_DB=pos_db
    depends_on:
      - postgres
      - inventory-service

  # Other services...

  postgres:
    image: postgres:13-alpine
    environment:
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_USER=postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  mysql:
    image: mysql:8
    environment:
      - MYSQL_ROOT_PASSWORD=mysql
      - MYSQL_DATABASE=finance_db
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

volumes:
  postgres_data:
  mysql_data:
```

### Production Scaling

For production, the services can be scaled horizontally:

```yaml
# Production deployment excerpt
services:
  api-gateway:
    image: farmanesia/api-gateway:${VERSION}
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 10s
      restart_policy:
        condition: on-failure
        max_attempts: 3
        window: 120s
    environment:
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}

  inventory-service:
    image: farmanesia/inventory-service:${VERSION}
    deploy:
      replicas: 5
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
    environment:
      - NODE_ENV=production
      - POSTGRES_HOST=${POSTGRES_HOST}
      - POSTGRES_DB=${INVENTORY_DB}

  # Other services with their scaling configurations
```

## Monitoring and Observability

### Prometheus Metrics

Services expose metrics for Prometheus scraping:

```javascript
// Example metrics setup
const express = require('express');
const client = require('prom-client');
const app = express();

// Create metrics
const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000]
});

// Register metrics
client.collectDefaultMetrics();

// Middleware to measure request duration
app.use((req, res, next) => {
  const end = httpRequestDurationMicroseconds.startTimer();
  res.on('finish', () => {
    end({ method: req.method, route: req.route?.path || req.path, status_code: res.statusCode });
  });
  next();
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', client.register.contentType);
  res.end(await client.register.metrics());
});
```

### Distributed Tracing

Using OpenTelemetry for distributed tracing:

```javascript
// Example tracing setup
const opentelemetry = require('@opentelemetry/api');
const { NodeTracerProvider } = require('@opentelemetry/node');
const { SimpleSpanProcessor } = require('@opentelemetry/tracing');
const { JaegerExporter } = require('@opentelemetry/exporter-jaeger');

// Configure tracer
const provider = new NodeTracerProvider();

const exporter = new JaegerExporter({
  serviceName: 'inventory-service',
  host: process.env.JAEGER_HOST || 'jaeger',
  port: process.env.JAEGER_PORT || 6832
});

provider.addSpanProcessor(new SimpleSpanProcessor(exporter));
provider.register();

const tracer = opentelemetry.trace.getTracer('inventory-service-tracer');

// Usage in service calls
async function getProductDetails(productId) {
  const span = tracer.startSpan('getProductDetails');
  span.setAttribute('productId', productId);
  
  try {
    const product = await Product.findByPk(productId);
    span.setStatus({ code: opentelemetry.SpanStatusCode.OK });
    return product;
  } catch (error) {
    span.setStatus({
      code: opentelemetry.SpanStatusCode.ERROR,
      message: error.message
    });
    throw error;
  } finally {
    span.end();
  }
}
```

## Best Practices and Recommendations

### Service Design Principles

1. **Single Responsibility**: Each service should focus on a specific business domain
2. **Domain-Driven Design**: Model services around business domains, not technical functions
3. **API First**: Define clear API contracts before implementation
4. **Independent Deployability**: Services should be deployable independently
5. **Statelessness**: Services should be stateless to enable horizontal scaling

### Data Management Recommendations

1. **Database per Service**: Each service owns its data and provides access through APIs
2. **Event Sourcing**: Use events to propagate data changes between services
3. **CQRS Pattern**: Separate read and write operations for complex domains
4. **Data Duplication**: Accept controlled data duplication to reduce coupling
5. **Data Versioning**: Include version information in data models

### Security Guidelines

1. **Defense in Depth**: Implement security at multiple layers
2. **Least Privilege**: Services should have minimal required access
3. **Token-Based Authentication**: Use JWT for service-to-service communication
4. **Encrypted Communication**: Use HTTPS for all service communication
5. **Regular Auditing**: Continuously monitor and audit service activities
