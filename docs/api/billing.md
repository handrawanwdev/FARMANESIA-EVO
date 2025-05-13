# Billing API Reference

## Overview

The Billing API provides endpoints for managing invoices, free trials, subscription plans, and payment methods within the FARMANESIA-EVO platform.

## Authentication

All API endpoints require authentication via the NextAuth session. Each request must include a valid session token.

```javascript
// Example authentication check in API handler
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  
  // API logic continues...
}
```

## API Endpoints

### Billing Statistics

#### GET /api/billing

Retrieves overall billing statistics including total amounts and counts by status.

**Request Parameters:**
- None

**Response:**
```json
{
  "totalPaid": 2985000,
  "totalPending": 747000, 
  "totalOverdue": 449000,
  "countPaid": 12,
  "countPending": 5,
  "countOverdue": 3,
  "countCanceled": 1,
  "activeTrials": 8
}
```

### Invoices

#### GET /api/billing/invoices

Retrieves a paginated list of invoices with optional filtering.

**Request Parameters:**
- `page` (query, optional): Page number for pagination (default: 1)
- `limit` (query, optional): Number of items per page (default: 10)
- `status` (query, optional): Filter by status ('paid', 'pending', 'overdue', 'canceled')
- `partnerId` (query, optional): Filter by partner ID
- `fromDate` (query, optional): Filter by issue date range start (YYYY-MM-DD)
- `toDate` (query, optional): Filter by issue date range end (YYYY-MM-DD)

**Response:**
```json
{
  "invoices": [
    {
      "id": "INV-202504-1001",
      "partnerId": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
      "partnerName": "Apotek Sehat Sentosa",
      "subscriptionPackage": "Basic",
      "amount": 149000,
      "status": "paid",
      "createdAt": "2025-04-01T00:00:00.000Z",
      "paidAt": "2025-04-10T00:00:00.000Z",
      "dueDate": "2025-04-15T00:00:00.000Z"
    },
    // Additional invoices...
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalItems": 21,
    "itemsPerPage": 10
  }
}
```

#### GET /api/billing/invoices/:id

Retrieves detailed information for a specific invoice.

**Path Parameters:**
- `id`: Invoice ID

**Response:**
```json
{
  "id": "INV-202504-1001",
  "invoiceNumber": "INV-202504-1001",
  "partnerId": "5f9d7a3b-8c14-42b5-9de3-832a35c5b814",
  "partnerName": "Apotek Sehat Sentosa",
  "subscriptionPackageId": "3a1b7c9d-6e2f-48a5-9b3c-7d1e8f9a2b3c",
  "subscriptionPackage": "Basic",
  "amount": 149000,
  "status": "paid",
  "issueDate": "2025-04-01",
  "dueDate": "2025-04-15",
  "paidDate": "2025-04-10",
  "paymentMethod": "bank_transfer",
  "period": "1 Bulan",
  "periodStart": "2025-04-01",
  "periodEnd": "2025-05-01",
  "notes": "Monthly subscription payment",
  "createdAt": "2025-04-01T00:00:00.000Z",
  "updatedAt": "2025-04-10T00:00:00.000Z"
}
```

#### POST /api/billing/invoices/:id/pay

Records payment for a specific invoice.

**Path Parameters:**
- `id`: Invoice ID

**Request Body:**
```json
{
  "paymentMethod": "bank_transfer",
  "paidDate": "2025-04-10",
  "notes": "Payment received via Bank Mandiri"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment recorded successfully",
  "invoice": {
    "id": "INV-202504-1001",
    "status": "paid",
    "paidDate": "2025-04-10",
    "paymentMethod": "bank_transfer",
    "updatedAt": "2025-04-10T12:34:56.789Z"
  }
}
```

### Free Trials

#### GET /api/billing/free-trials

Retrieves a paginated list of free trial pharmacies with optional filtering.

**Request Parameters:**
- `page` (query, optional): Page number for pagination (default: 1)
- `limit` (query, optional): Number of items per page (default: 10)
- `status` (query, optional): Filter by status ('active', 'expiring', 'expired', 'converted')
- `partnerId` (query, optional): Filter by partner ID

**Response:**
```json
{
  "freeTrials": [
    {
      "id": "ft-202504-1001",
      "partnerId": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
      "partnerName": "Apotek Cepat Sehat",
      "planType": "Professional",
      "startDate": "2025-04-01T00:00:00.000Z",
      "endDate": "2025-05-01T00:00:00.000Z",
      "daysLeft": 12,
      "status": "active"
    },
    // Additional free trials...
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 8,
    "itemsPerPage": 10
  }
}
```

#### GET /api/billing/free-trials/:id

Retrieves detailed information for a specific free trial.

**Path Parameters:**
- `id`: Free trial ID

**Response:**
```json
{
  "id": "ft-202504-1001",
  "partnerId": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
  "partnerName": "Apotek Cepat Sehat",
  "subscriptionPackageId": "4b2c8d0e-7f3a-59b6-8c9d-7e6f5a4b3c2d",
  "planType": "Professional",
  "startDate": "2025-04-01",
  "endDate": "2025-05-01",
  "daysLeft": 12,
  "status": "active",
  "convertedToSubscription": false,
  "conversionDate": null,
  "createdAt": "2025-04-01T00:00:00.000Z",
  "updatedAt": "2025-04-01T00:00:00.000Z"
}
```

#### POST /api/billing/free-trials/:id/convert

Converts a free trial to a paid subscription.

**Path Parameters:**
- `id`: Free trial ID

**Request Body:**
```json
{
  "subscriptionPackageId": "4b2c8d0e-7f3a-59b6-8c9d-7e6f5a4b3c2d",
  "billingCycle": "monthly",
  "paymentMethod": "bank_transfer"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Free trial converted to paid subscription successfully",
  "freeTrial": {
    "id": "ft-202504-1001",
    "status": "converted",
    "convertedToSubscription": true,
    "conversionDate": "2025-04-20T00:00:00.000Z"
  },
  "invoice": {
    "id": "INV-202504-2001",
    "partnerId": "7e3f1d9c-4b2a-5c8e-9f7d-6e5d4c3b2a1f",
    "partnerName": "Apotek Cepat Sehat",
    "subscriptionPackage": "Professional",
    "amount": 299000,
    "status": "pending",
    "dueDate": "2025-05-04T00:00:00.000Z"
  }
}
```

### Subscription Plans

#### GET /api/billing/plans

Retrieves a list of available subscription plans.

**Request Parameters:**
- `active` (query, optional): Filter by active status (true/false)

**Response:**
```json
{
  "plans": [
    {
      "id": "3a1b7c9d-6e2f-48a5-9b3c-7d1e8f9a2b3c",
      "name": "Basic",
      "description": "Basic pharmacy management features",
      "monthlyPrice": 149000,
      "annualPrice": 1490000,
      "features": [
        "Inventory Management",
        "POS System",
        "Basic Reporting"
      ],
      "isActive": true
    },
    {
      "id": "4b2c8d0e-7f3a-59b6-8c9d-7e6f5a4b3c2d",
      "name": "Professional",
      "description": "Advanced features for growing pharmacies",
      "monthlyPrice": 299000,
      "annualPrice": 2990000,
      "features": [
        "Inventory Management",
        "POS System",
        "Advanced Reporting",
        "Supplier Management",
        "Multiple Users"
      ],
      "isActive": true
    },
    {
      "id": "5c3d9e0f-8g4b-6a7c-9d0e-8f7g6h5i4j3k",
      "name": "Enterprise",
      "description": "Complete solution for pharmacy chains",
      "monthlyPrice": 499000,
      "annualPrice": 4990000,
      "features": [
        "Inventory Management",
        "POS System",
        "Advanced Reporting",
        "Supplier Management",
        "Multiple Users",
        "Multiple Branches",
        "API Integration",
        "Priority Support"
      ],
      "isActive": true
    }
  ]
}
```

#### GET /api/billing/plans/:id

Retrieves detailed information for a specific subscription plan.

**Path Parameters:**
- `id`: Subscription plan ID

**Response:**
```json
{
  "id": "4b2c8d0e-7f3a-59b6-8c9d-7e6f5a4b3c2d",
  "name": "Professional",
  "description": "Advanced features for growing pharmacies",
  "monthlyPrice": 299000,
  "annualPrice": 2990000,
  "features": [
    {
      "id": "feat-001",
      "name": "Inventory Management",
      "description": "Comprehensive inventory tracking and management",
      "category": "core"
    },
    {
      "id": "feat-002",
      "name": "POS System",
      "description": "Point of sale with barcode scanning",
      "category": "core"
    },
    {
      "id": "feat-003",
      "name": "Advanced Reporting",
      "description": "Customizable reports with data export",
      "category": "reporting"
    },
    {
      "id": "feat-004",
      "name": "Supplier Management",
      "description": "Manage suppliers and purchase orders",
      "category": "purchasing"
    },
    {
      "id": "feat-005",
      "name": "Multiple Users",
      "description": "Support for up to 10 staff accounts",
      "category": "administration"
    }
  ],
  "isActive": true,
  "createdAt": "2025-01-01T00:00:00.000Z",
  "updatedAt": "2025-01-01T00:00:00.000Z"
}
```

### Payment Methods

#### GET /api/billing/payment-methods

Retrieves a list of available payment methods.

**Request Parameters:**
- None

**Response:**
```json
{
  "paymentMethods": [
    {
      "id": "bank_transfer",
      "name": "Bank Transfer",
      "description": "Transfer to our bank account",
      "instructions": "Please transfer to Bank Mandiri Account: 1234567890 a/n PT Farmanesia",
      "isActive": true
    },
    {
      "id": "midtrans",
      "name": "Credit/Debit Card",
      "description": "Pay with credit or debit card via Midtrans",
      "isActive": true
    },
    {
      "id": "qris",
      "name": "QRIS",
      "description": "Scan QRIS code using any mobile banking app",
      "isActive": true
    }
  ]
}
```

## Error Handling

All API endpoints follow a consistent error response format:

```json
{
  "error": "Error message description",
  "code": "ERROR_CODE",
  "details": {
    // Additional error details if available
  }
}
```

Common error codes:

| Status Code | Error Code | Description |
|-------------|------------|-------------|
| 400 | INVALID_REQUEST | The request parameters or body are invalid |
| 401 | UNAUTHORIZED | Authentication is required |
| 403 | FORBIDDEN | The authenticated user doesn't have permission |
| 404 | NOT_FOUND | The requested resource was not found |
| 409 | CONFLICT | Resource conflict (e.g., duplicate invoice number) |
| 500 | SERVER_ERROR | Internal server error |

## Example Usage

### JavaScript/TypeScript Example

```typescript
// Example: Fetching billing statistics
async function getBillingStats() {
  try {
    const response = await fetch('/api/billing', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Important for session cookie
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Error: ${errorData.error}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to fetch billing stats:', error);
    // Fallback to mock data if needed
    return {
      totalPaid: 0,
      totalPending: 0,
      totalOverdue: 0,
      countPaid: 0,
      countPending: 0,
      countOverdue: 0,
      countCanceled: 0,
      activeTrials: 0
    };
  }
}
```
