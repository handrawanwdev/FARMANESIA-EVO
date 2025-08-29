# FARMANESIA-EVO API Documentation

## 🚀 Centralized API Reference & Management

Comprehensive API documentation and endpoint management for the FARMANESIA-EVO platform.

## 📋 Table of Contents

1. [API Overview](#api-overview)
2. [Authentication & Authorization](#authentication--authorization)
3. [API Standards & Conventions](#api-standards--conventions)
4. [Core API Endpoints](#core-api-endpoints)
5. [Module-Specific APIs](#module-specific-apis)
6. [Error Handling](#error-handling)
7. [Rate Limiting & Throttling](#rate-limiting--throttling)
8. [API Versioning](#api-versioning)
9. [SDK & Integration](#sdk--integration)

## API Overview

### Platform API Architecture
FARMANESIA-EVO provides a comprehensive RESTful API that enables seamless integration between all system modules and external applications. The API follows industry standards and best practices for security, performance, and usability.

### Base URL Structure
```
Production:  https://api.farmanesia.com/v1
Staging:     https://staging-api.farmanesia.com/v1
Development: http://localhost:3000/api
```

### API Characteristics
- **RESTful Design**: Standard HTTP methods and status codes
- **JSON Format**: All requests and responses use JSON
- **Multi-tenant**: Tenant isolation built into every endpoint
- **Real-time**: WebSocket support for live updates
- **Comprehensive**: 200+ endpoints across all modules

## Authentication & Authorization

### Authentication Methods

#### 1. Session-Based Authentication (Primary)
```typescript
// Login endpoint
POST /api/auth/signin
{
  "email": "user@example.com",
  "password": "securePassword123"
}

// Response
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "roles": ["pharmacist", "cashier"]
    },
    "sessionToken": "jwt_token_here",
    "expiresAt": "2025-08-30T10:00:00Z"
  }
}
```

#### 2. API Key Authentication (External Integrations)
```typescript
// Header-based API key
GET /api/inventory/products
Headers: {
  "Authorization": "Bearer api_key_here",
  "X-Tenant-ID": "tenant_uuid"
}
```

#### 3. OAuth 2.0 (Third-party Integrations)
```typescript
// OAuth flow for external applications
GET /api/auth/oauth/authorize?client_id=xxx&redirect_uri=xxx&scope=read:inventory
```

### Authorization Levels

#### Role-Based Access Control (RBAC)
```typescript
// Permission structure
interface Permission {
  resource: string;    // 'inventory', 'pos', 'finance'
  action: string;      // 'read', 'write', 'delete', 'admin'
  scope: string;       // 'own', 'department', 'all'
}

// Example role definition
{
  "role": "pharmacist",
  "permissions": [
    { "resource": "inventory", "action": "read", "scope": "all" },
    { "resource": "inventory", "action": "write", "scope": "all" },
    { "resource": "pos", "action": "read", "scope": "all" },
    { "resource": "customers", "action": "read", "scope": "all" },
    { "resource": "prescriptions", "action": "write", "scope": "all" }
  ]
}
```

## API Standards & Conventions

### HTTP Methods
- **GET**: Retrieve data (idempotent)
- **POST**: Create new resources
- **PUT**: Update entire resources (idempotent)
- **PATCH**: Partial updates
- **DELETE**: Remove resources (idempotent)

### Response Format
```typescript
// Success response
{
  "success": true,
  "data": any,
  "meta": {
    "timestamp": "2025-08-30T02:42:40Z",
    "requestId": "req_uuid",
    "version": "v1"
  }
}

// Error response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "issue": "Invalid email format"
    }
  },
  "meta": {
    "timestamp": "2025-08-30T02:42:40Z",
    "requestId": "req_uuid"
  }
}
```

### Pagination
```typescript
// Paginated request
GET /api/inventory/products?page=2&limit=50&sort=name&order=asc

// Paginated response
{
  "success": true,
  "data": [...],
  "meta": {
    "pagination": {
      "page": 2,
      "limit": 50,
      "total": 1250,
      "totalPages": 25,
      "hasNext": true,
      "hasPrev": true
    }
  }
}
```

### Filtering & Searching
```typescript
// Advanced filtering
GET /api/customers?search=john&status=active&loyaltyTier=gold&createdAfter=2025-01-01

// Response includes filter metadata
{
  "success": true,
  "data": [...],
  "meta": {
    "filters": {
      "applied": ["search", "status", "loyaltyTier", "createdAfter"],
      "total": 4,
      "resultsCount": 23
    }
  }
}
```

## Core API Endpoints

### Health & Status
```typescript
// System health check
GET /api/health
{
  "success": true,
  "data": {
    "status": "healthy",
    "version": "2.0.0",
    "uptime": 86400,
    "services": {
      "database": "healthy",
      "cache": "healthy",
      "external_apis": "healthy"
    }
  }
}

// API status and metrics
GET /api/status
{
  "success": true,
  "data": {
    "requestsPerMinute": 1250,
    "averageResponseTime": 120,
    "errorRate": 0.02,
    "activeConnections": 45
  }
}
```

### Authentication Endpoints
```typescript
// Sign in
POST /api/auth/signin
Request: { email: string, password: string }

// Sign out
POST /api/auth/signout
Request: { sessionToken: string }

// Refresh token
POST /api/auth/refresh
Request: { refreshToken: string }

// Password reset
POST /api/auth/reset-password
Request: { email: string }

// Verify email
POST /api/auth/verify-email
Request: { token: string }
```

### User Management
```typescript
// Get current user
GET /api/auth/me
Response: { user: User, permissions: Permission[] }

// Update profile
PUT /api/auth/profile
Request: { firstName?: string, lastName?: string, phone?: string }

// Change password
PUT /api/auth/password
Request: { currentPassword: string, newPassword: string }
```

## Module-Specific APIs

### POS Module APIs
```typescript
// Transaction management
GET    /api/pos/transactions              // List transactions
POST   /api/pos/transactions              // Create transaction
GET    /api/pos/transactions/{id}         // Get transaction
PUT    /api/pos/transactions/{id}         // Update transaction
DELETE /api/pos/transactions/{id}         // Cancel transaction

// Payment processing
POST   /api/pos/payments                  // Process payment
GET    /api/pos/payments/{id}/status      // Payment status
POST   /api/pos/payments/{id}/refund      // Process refund

// Shift management
GET    /api/pos/shifts                    // List shifts
POST   /api/pos/shifts                    // Start shift
PUT    /api/pos/shifts/{id}/close         // Close shift
GET    /api/pos/shifts/{id}/summary       // Shift summary

// Invoice management
GET    /api/pos/invoices                  // List invoices
GET    /api/pos/invoices/{id}             // Get invoice
POST   /api/pos/invoices/{id}/payment     // Process invoice payment
```

### Inventory Module APIs
```typescript
// Product management
GET    /api/inventory/products            // List products
POST   /api/inventory/products            // Create product
GET    /api/inventory/products/{id}       // Get product
PUT    /api/inventory/products/{id}       // Update product
DELETE /api/inventory/products/{id}       // Delete product

// Stock management
GET    /api/inventory/stock               // Stock levels
POST   /api/inventory/stock/adjustment    // Stock adjustment
GET    /api/inventory/stock/movements     // Stock movements
POST   /api/inventory/stock/transfer      // Stock transfer

// Stocktake operations
GET    /api/inventory/stocktake           // List stocktakes
POST   /api/inventory/stocktake           // Create stocktake
PUT    /api/inventory/stocktake/{id}      // Update stocktake
POST   /api/inventory/stocktake/{id}/complete // Complete stocktake

// Category management
GET    /api/inventory/categories          // List categories
POST   /api/inventory/categories          // Create category
PUT    /api/inventory/categories/{id}     // Update category
```

### Finance Module APIs
```typescript
// Financial dashboard
GET    /api/finance/summary               // Financial summary
GET    /api/finance/metrics               // Key metrics
GET    /api/finance/trends                // Financial trends

// Ledger management
GET    /api/finance/ledger                // Ledger entries
POST   /api/finance/ledger                // Create entry
GET    /api/finance/ledger/{id}           // Get entry
PUT    /api/finance/ledger/{id}           // Update entry

// Transaction management
GET    /api/finance/transactions          // List transactions
GET    /api/finance/transactions/{id}     // Get transaction
POST   /api/finance/transactions/bulk     // Bulk import

// Reporting
GET    /api/finance/reports/pnl           // P&L report
GET    /api/finance/reports/balance-sheet // Balance sheet
GET    /api/finance/reports/cash-flow     // Cash flow
POST   /api/finance/reports/custom        // Custom report
```

### Customer Module APIs
```typescript
// Customer management
GET    /api/customers                     // List customers
POST   /api/customers                     // Create customer
GET    /api/customers/{id}                // Get customer
PUT    /api/customers/{id}                // Update customer
GET    /api/customers/search              // Search customers

// Prescription management
GET    /api/customers/{id}/prescriptions  // Customer prescriptions
POST   /api/customers/{id}/prescriptions  // Add prescription
PUT    /api/prescriptions/{id}            // Update prescription
POST   /api/prescriptions/{id}/refill     // Process refill

// Loyalty program
GET    /api/customers/{id}/loyalty        // Loyalty account
POST   /api/loyalty/points/award          // Award points
POST   /api/loyalty/points/redeem         // Redeem points
GET    /api/loyalty/rewards               // Available rewards

// Health records
GET    /api/customers/{id}/health         // Health profile
POST   /api/customers/{id}/health/metrics // Record metrics
GET    /api/customers/{id}/health/summary // Health summary
```

### Schedule Module APIs
```typescript
// Schedule management
GET    /api/schedules                     // List schedules
POST   /api/schedules                     // Create schedule
PUT    /api/schedules/{id}                // Update schedule
DELETE /api/schedules/{id}                // Delete schedule

// Appointment booking
GET    /api/appointments                  // List appointments
POST   /api/appointments                  // Book appointment
PUT    /api/appointments/{id}             // Update appointment
DELETE /api/appointments/{id}             // Cancel appointment
GET    /api/appointments/availability     // Check availability

// Shift management
GET    /api/schedules/shifts              // List shifts
POST   /api/schedules/exchange-request    // Request shift exchange
POST   /api/schedules/exchange/{id}/accept // Accept exchange

// Time off management
GET    /api/time-off/requests             // List requests
POST   /api/time-off/request              // Submit request
PUT    /api/time-off/requests/{id}/approve // Approve request
```

### Notification Module APIs
```typescript
// Notification management
GET    /api/notifications                 // List notifications
POST   /api/notifications/send            // Send notification
GET    /api/notifications/{id}/status     // Delivery status
PUT    /api/notifications/{id}/read       // Mark as read

// Template management
GET    /api/notifications/templates       // List templates
POST   /api/notifications/templates       // Create template
PUT    /api/notifications/templates/{id}  // Update template
POST   /api/notifications/templates/{id}/test // Test template

// Campaign management
GET    /api/notifications/campaigns       // List campaigns
POST   /api/notifications/campaigns       // Create campaign
GET    /api/notifications/campaigns/{id}/stats // Campaign stats

// Preference management
GET    /api/notifications/preferences/{userId} // Get preferences
PUT    /api/notifications/preferences/{userId} // Update preferences
```

## Error Handling

### Standard Error Codes
```typescript
// HTTP Status Codes
200 - OK                    // Success
201 - Created              // Resource created
400 - Bad Request          // Invalid request
401 - Unauthorized         // Authentication required
403 - Forbidden            // Insufficient permissions
404 - Not Found            // Resource not found
409 - Conflict             // Resource conflict
422 - Unprocessable Entity // Validation error
429 - Too Many Requests    // Rate limit exceeded
500 - Internal Server Error // Server error
503 - Service Unavailable  // Service down

// Application Error Codes
{
  "VALIDATION_ERROR": "Input validation failed",
  "AUTHENTICATION_FAILED": "Invalid credentials",
  "AUTHORIZATION_DENIED": "Insufficient permissions",
  "RESOURCE_NOT_FOUND": "Requested resource not found",
  "RESOURCE_CONFLICT": "Resource already exists",
  "RATE_LIMIT_EXCEEDED": "Too many requests",
  "SERVICE_UNAVAILABLE": "External service unavailable",
  "DATABASE_ERROR": "Database operation failed",
  "EXTERNAL_API_ERROR": "External API call failed"
}
```

### Error Response Examples
```typescript
// Validation error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": {
      "email": ["Invalid email format"],
      "phone": ["Phone number is required"]
    }
  }
}

// Authentication error
{
  "success": false,
  "error": {
    "code": "AUTHENTICATION_FAILED",
    "message": "Invalid email or password",
    "details": {
      "attempts": 3,
      "lockoutTime": "2025-08-30T03:00:00Z"
    }
  }
}

// Rate limit error
{
  "success": false,
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "Too many requests",
    "details": {
      "limit": 100,
      "window": "1 hour",
      "resetTime": "2025-08-30T03:42:40Z"
    }
  }
}
```

## Rate Limiting & Throttling

### Rate Limit Tiers
```typescript
// Rate limits by authentication type
const rateLimits = {
  "anonymous": {
    "requests": 10,
    "window": "1 minute"
  },
  "authenticated": {
    "requests": 1000,
    "window": "1 hour"
  },
  "api_key": {
    "requests": 5000,
    "window": "1 hour"
  },
  "premium": {
    "requests": 10000,
    "window": "1 hour"
  }
};

// Endpoint-specific limits
const endpointLimits = {
  "/api/auth/signin": {
    "requests": 5,
    "window": "5 minutes"
  },
  "/api/notifications/send": {
    "requests": 100,
    "window": "1 hour"
  }
};
```

### Rate Limit Headers
```typescript
// Response headers
{
  "X-RateLimit-Limit": "1000",
  "X-RateLimit-Remaining": "999",
  "X-RateLimit-Reset": "1693363360",
  "X-RateLimit-Window": "3600"
}
```

## API Versioning

### Versioning Strategy
```typescript
// URL versioning (primary)
GET /api/v1/inventory/products
GET /api/v2/inventory/products

// Header versioning (alternative)
GET /api/inventory/products
Headers: {
  "API-Version": "v1"
}

// Version compatibility matrix
const versionSupport = {
  "v1": {
    "status": "stable",
    "deprecationDate": null,
    "endOfLifeDate": null
  },
  "v2": {
    "status": "beta",
    "deprecationDate": null,
    "endOfLifeDate": null
  }
};
```

### Migration Guide
```typescript
// Breaking changes between versions
const migrationGuide = {
  "v1_to_v2": {
    "changes": [
      {
        "endpoint": "/api/customers",
        "change": "Added required 'tenantId' field",
        "migration": "Include tenantId in all customer requests"
      },
      {
        "endpoint": "/api/inventory/products",
        "change": "Renamed 'category' to 'categoryId'",
        "migration": "Update field name in requests"
      }
    ]
  }
};
```

## SDK & Integration

### Official SDKs
```typescript
// JavaScript/TypeScript SDK
npm install @farmanesia/sdk

import { FarmanesiaClient } from '@farmanesia/sdk';

const client = new FarmanesiaClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.farmanesia.com/v1',
  tenantId: 'your-tenant-id'
});

// Usage examples
const products = await client.inventory.getProducts({
  page: 1,
  limit: 50,
  category: 'medicine'
});

const transaction = await client.pos.createTransaction({
  customerId: 'customer-id',
  items: [
    { productId: 'product-id', quantity: 2, price: 15000 }
  ]
});
```

### Integration Examples
```typescript
// Webhook integration
POST /api/webhooks/register
{
  "url": "https://your-app.com/webhooks/farmanesia",
  "events": ["transaction.created", "inventory.low_stock"],
  "secret": "webhook-secret"
}

// Real-time WebSocket
const ws = new WebSocket('wss://api.farmanesia.com/v1/ws');
ws.send(JSON.stringify({
  "action": "subscribe",
  "channel": "inventory.stock_levels",
  "auth": "your-session-token"
}));
```

### API Testing
```typescript
// Postman collection
{
  "info": {
    "name": "FARMANESIA-EVO API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{sessionToken}}",
        "type": "string"
      }
    ]
  }
}

// cURL examples
curl -X GET "https://api.farmanesia.com/v1/inventory/products" \
  -H "Authorization: Bearer your-session-token" \
  -H "X-Tenant-ID: your-tenant-id" \
  -H "Content-Type: application/json"
```

---

**Last Updated**: August 2025  
**Version**: 2.0.0  
**API Status**: ✅ Production Ready

This comprehensive API documentation provides developers with everything needed to integrate with the FARMANESIA-EVO platform. The API is designed for reliability, security, and ease of use while maintaining high performance standards.
