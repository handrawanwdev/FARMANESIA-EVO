# Finance API

## Overview

The Finance API handles financial management, reporting, expense tracking, and ledger operations in the FARMANESIA-EVO pharmacy management system.

**API Base Path**: `/api/finance`

## Finance Data Flow

```mermaid
flowchart TD
    A[Client] --> B[API Gateway]
    B --> C[Finance Service]
    C --> D[(Finance DB)]
    C --> E[Ledger Service]
    E --> F[(Ledger Entries)]
    C --> G[Expense Service]
    G --> H[(Expense Records)]
    C --> I[Revenue Service]
    I --> J[(Revenue Records)]
    C --> K[Credit Rating Service]
    K --> L[(Credit Metrics)]
    C --> M[Reports Service]
    M --> N[PDF Generator]
```

## Related Documentation

- [Finance Entity Relationships](../comprehensive/entity-relationship-diagram.md#finance-entities)
- [Financial Process Flow](../comprehensive/sequence-diagrams.md#finance-flow)
- [Finance Architecture](../comprehensive/architecture-documentation.md#finance-module)

## Endpoints

### Get Financial Summary

Retrieves a summary of financial data for the dashboard.

**Endpoint**: `GET /api/finance/summary-real`

**Security**: JWT Authentication (requires `finance.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `period` | string | No | Period for which to retrieve data (daily, weekly, monthly, yearly) |
| `from` | string | No | Start date (YYYY-MM-DD) |
| `to` | string | No | End date (YYYY-MM-DD) |

#### Response

```json
{
  "success": true,
  "data": {
    "summary": {
      "revenue": {
        "total": 25670000,
        "growth": 12.5,
        "trend": [2100000, 2350000, 2450000, 2250000, 2670000, 2890000]
      },
      "expenses": {
        "total": 18450000,
        "growth": -5.2,
        "trend": [1650000, 1720000, 1690000, 1580000, 1490000, 1450000]
      },
      "profit": {
        "total": 7220000,
        "growth": 15.8,
        "margin": 28.1
      },
      "cashFlow": {
        "inflow": 26500000,
        "outflow": 19200000,
        "net": 7300000
      },
      "accountsReceivable": 4500000,
      "accountsPayable": 3200000
    },
    "incomeVsExpenseMonthly": {
      "months": ["Mar", "Apr", "May", "Jun", "Jul", "Aug"],
      "income": [2100000, 2350000, 2450000, 2250000, 2670000, 2890000],
      "expense": [1650000, 1720000, 1690000, 1580000, 1490000, 1450000]
    },
    "topExpenseCategories": [
      {
        "category": "Inventory Purchase",
        "amount": 10250000,
        "percentage": 55.6
      },
      {
        "category": "Salaries",
        "amount": 5400000,
        "percentage": 29.3
      },
      {
        "category": "Rent",
        "amount": 1800000,
        "percentage": 9.8
      },
      {
        "category": "Utilities",
        "amount": 980000,
        "percentage": 5.3
      }
    ],
    "creditRating": {
      "score": 85,
      "status": "GOOD",
      "metrics": {
        "profitability": 28.1,
        "liquidity": 2.3,
        "inventory": 6.8,
        "debtRatio": 0.15
      },
      "lastUpdated": "2025-08-19T10:00:00Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T15:30:45Z",
    "isFromMock": false
  },
  "errors": null
}
```

### Get Ledger Entries

Retrieves a paginated list of ledger entries with optional filtering.

**Endpoint**: `GET /api/finance/ledger`

**Security**: JWT Authentication (requires `finance.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `pageSize` | integer | No | Items per page (default: 20, max: 100) |
| `from` | string | No | Start date (YYYY-MM-DD) |
| `to` | string | No | End date (YYYY-MM-DD) |
| `type` | string | No | Filter by entry type (DEBIT, CREDIT) |
| `category` | string | No | Filter by category ID |
| `search` | string | No | Search term for description or reference |
| `minAmount` | number | No | Minimum transaction amount |
| `maxAmount` | number | No | Maximum transaction amount |

#### Response

```json
{
  "success": true,
  "data": {
    "entries": [
      {
        "id": "entry-123",
        "date": "2025-08-19",
        "description": "Monthly rent payment",
        "reference": "INV-RENT-2025-08",
        "type": "DEBIT",
        "amount": 1800000,
        "category": {
          "id": "cat-rent",
          "name": "Rent"
        },
        "account": {
          "id": "acc-expense",
          "name": "Operational Expenses"
        },
        "createdBy": "John Doe",
        "createdAt": "2025-08-19T10:15:30Z"
      },
      {
        "id": "entry-122",
        "date": "2025-08-18",
        "description": "Daily sales revenue",
        "reference": "POS-SUMMARY-20250818",
        "type": "CREDIT",
        "amount": 2345000,
        "category": {
          "id": "cat-sales",
          "name": "Sales Revenue"
        },
        "account": {
          "id": "acc-revenue",
          "name": "Sales Revenue"
        },
        "createdBy": "Jane Smith",
        "createdAt": "2025-08-18T23:15:30Z"
      }
    ],
    "summary": {
      "totalDebits": 1800000,
      "totalCredits": 2345000,
      "netChange": 545000
    }
  },
  "meta": {
    "timestamp": "2025-08-19T15:35:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 2,
      "totalPages": 1
    },
    "isFromMock": false
  },
  "errors": null
}
```

### Create Ledger Entry

Creates a new ledger entry.

**Endpoint**: `POST /api/finance/ledger`

**Security**: JWT Authentication (requires `finance.write` permission)

#### Request Body

```json
{
  "date": "2025-08-19",
  "description": "Electricity bill payment",
  "reference": "BILL-ELECT-2025-08",
  "type": "DEBIT",
  "amount": 450000,
  "categoryId": "cat-utilities",
  "accountId": "acc-expense",
  "notes": "Monthly electricity payment"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `date` | string | Yes | Entry date (YYYY-MM-DD) |
| `description` | string | Yes | Description of the entry |
| `reference` | string | No | Reference number or code |
| `type` | string | Yes | Entry type (DEBIT or CREDIT) |
| `amount` | number | Yes | Transaction amount (in smallest currency unit) |
| `categoryId` | string | Yes | Category ID |
| `accountId` | string | Yes | Account ID |
| `notes` | string | No | Additional notes |

#### Response

```json
{
  "success": true,
  "data": {
    "entry": {
      "id": "entry-124",
      "date": "2025-08-19",
      "description": "Electricity bill payment",
      "reference": "BILL-ELECT-2025-08",
      "type": "DEBIT",
      "amount": 450000,
      "category": {
        "id": "cat-utilities",
        "name": "Utilities"
      },
      "account": {
        "id": "acc-expense",
        "name": "Operational Expenses"
      },
      "createdBy": "John Doe",
      "createdAt": "2025-08-19T15:40:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T15:40:45Z"
  },
  "errors": null
}
```

#### Error Responses

**Validation Error (400)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-19T15:40:45Z"
  },
  "errors": [
    {
      "code": "VALIDATION_ERROR",
      "message": "Validation failed",
      "field": "amount",
      "details": "Amount must be a positive number"
    }
  ]
}
```

### Get Expense Categories

Retrieves a list of expense categories.

**Endpoint**: `GET /api/finance/categories/expense`

**Security**: JWT Authentication (requires `finance.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "id": "cat-rent",
        "name": "Rent",
        "description": "Office or store rent expenses",
        "isSystem": true
      },
      {
        "id": "cat-utilities",
        "name": "Utilities",
        "description": "Electricity, water, internet expenses",
        "isSystem": true
      },
      {
        "id": "cat-salary",
        "name": "Salaries",
        "description": "Employee salaries and wages",
        "isSystem": true
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-19T15:45:45Z"
  },
  "errors": null
}
```

### Create Expense

Records a new expense transaction.

**Endpoint**: `POST /api/finance/expenses`

**Security**: JWT Authentication (requires `finance.write` permission)

#### Request Body

```json
{
  "date": "2025-08-19",
  "description": "Staff lunch meeting",
  "amount": 250000,
  "categoryId": "cat-meals",
  "paymentMethod": "CASH",
  "reference": "EXPENSE-2025-08-123",
  "attachments": [
    {
      "name": "receipt.jpg",
      "contentType": "image/jpeg",
      "data": "base64EncodedString..."
    }
  ],
  "notes": "Team lunch for quarterly review meeting"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "expense": {
      "id": "exp-123",
      "date": "2025-08-19",
      "description": "Staff lunch meeting",
      "amount": 250000,
      "category": {
        "id": "cat-meals",
        "name": "Meals & Entertainment"
      },
      "paymentMethod": "CASH",
      "reference": "EXPENSE-2025-08-123",
      "attachments": [
        {
          "id": "att-123",
          "name": "receipt.jpg",
          "contentType": "image/jpeg",
          "url": "https://api.farmanesia.com/attachments/att-123"
        }
      ],
      "createdBy": "John Doe",
      "createdAt": "2025-08-19T15:50:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T15:50:45Z"
  },
  "errors": null
}
```

### Get Expense Report

Generates an expense report for a specified period.

**Endpoint**: `GET /api/finance/reports/expenses`

**Security**: JWT Authentication (requires `finance.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `from` | string | Yes | Start date (YYYY-MM-DD) |
| `to` | string | Yes | End date (YYYY-MM-DD) |
| `format` | string | No | Report format (json, csv, pdf) |
| `groupBy` | string | No | Group by parameter (category, date, paymentMethod) |

#### Response

For JSON format:

```json
{
  "success": true,
  "data": {
    "report": {
      "period": {
        "from": "2025-08-01",
        "to": "2025-08-31"
      },
      "summary": {
        "totalExpenses": 18450000,
        "averageDaily": 595161.29,
        "byCategory": [
          {
            "category": "Rent",
            "amount": 1800000,
            "percentage": 9.8
          },
          {
            "category": "Utilities",
            "amount": 980000,
            "percentage": 5.3
          },
          {
            "category": "Salaries",
            "amount": 5400000,
            "percentage": 29.3
          },
          {
            "category": "Inventory Purchase",
            "amount": 10250000,
            "percentage": 55.6
          }
        ],
        "byPaymentMethod": [
          {
            "method": "BANK_TRANSFER",
            "amount": 16200000,
            "percentage": 87.8
          },
          {
            "method": "CASH",
            "amount": 2250000,
            "percentage": 12.2
          }
        ]
      },
      "details": [
        {
          "date": "2025-08-01",
          "description": "Monthly rent payment",
          "category": "Rent",
          "amount": 1800000
        },
        {
          "date": "2025-08-05",
          "description": "Electricity bill payment",
          "category": "Utilities",
          "amount": 450000
        }
      ]
    }
  },
  "meta": {
    "timestamp": "2025-08-19T15:55:45Z"
  },
  "errors": null
}
```

For CSV or PDF format:

```json
{
  "success": true,
  "data": {
    "reportUrl": "https://api.farmanesia.com/downloads/reports/expense-report-20250801-20250831.pdf"
  },
  "meta": {
    "timestamp": "2025-08-19T15:55:45Z",
    "expiresAt": "2025-08-26T15:55:45Z"
  },
  "errors": null
}
```

### Create Revenue Entry

Records a new revenue transaction not from POS sales.

**Endpoint**: `POST /api/finance/revenue`

**Security**: JWT Authentication (requires `finance.write` permission)

#### Request Body

```json
{
  "date": "2025-08-19",
  "description": "Consultation fee",
  "amount": 350000,
  "categoryId": "cat-consultation",
  "paymentMethod": "CARD",
  "reference": "CONS-2025-08-045",
  "customerId": "cust-789",
  "notes": "General health consultation"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "revenue": {
      "id": "rev-123",
      "date": "2025-08-19",
      "description": "Consultation fee",
      "amount": 350000,
      "category": {
        "id": "cat-consultation",
        "name": "Consultation Fees"
      },
      "paymentMethod": "CARD",
      "reference": "CONS-2025-08-045",
      "customer": {
        "id": "cust-789",
        "name": "Robert Johnson"
      },
      "createdBy": "John Doe",
      "createdAt": "2025-08-19T16:00:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:00:45Z"
  },
  "errors": null
}
```

### Get Credit Rating

Retrieves the pharmacy's credit rating information.

**Endpoint**: `GET /api/finance/credit-rating`

**Security**: JWT Authentication (requires `finance.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "creditRating": {
      "score": 85,
      "status": "GOOD",
      "history": [
        {
          "date": "2025-07-19",
          "score": 82
        },
        {
          "date": "2025-08-19",
          "score": 85
        }
      ],
      "metrics": {
        "profitability": {
          "value": 28.1,
          "score": 18,
          "maxScore": 20
        },
        "liquidity": {
          "value": 2.3,
          "score": 17,
          "maxScore": 20
        },
        "inventory": {
          "value": 6.8,
          "score": 15,
          "maxScore": 20
        },
        "debtRatio": {
          "value": 0.15,
          "score": 18,
          "maxScore": 20
        },
        "salesGrowth": {
          "value": 12.5,
          "score": 17,
          "maxScore": 20
        }
      },
      "lastCalculated": "2025-08-19T10:00:00Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:05:45Z"
  },
  "errors": null
}
```

### Recalculate Credit Rating

Forces a recalculation of the credit rating.

**Endpoint**: `POST /api/finance/credit-rating/recalculate`

**Security**: JWT Authentication (requires `finance.write` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "message": "Credit rating recalculation initiated",
    "taskId": "task-123",
    "estimatedCompletion": "2025-08-19T16:15:45Z"
  },
  "meta": {
    "timestamp": "2025-08-19T16:10:45Z"
  },
  "errors": null
}
```

### Process Money Transfer

Records a money transfer between accounts.

**Endpoint**: `POST /api/finance/transfers`

**Security**: JWT Authentication (requires `finance.write` permission)

#### Request Body

```json
{
  "date": "2025-08-19",
  "amount": 5000000,
  "sourceAccountId": "acc-cash",
  "destinationAccountId": "acc-bank",
  "description": "Weekly cash deposit",
  "reference": "TRANSFER-2025-08-002",
  "notes": "Deposit of weekly cash collections"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "transfer": {
      "id": "transfer-123",
      "date": "2025-08-19",
      "amount": 5000000,
      "sourceAccount": {
        "id": "acc-cash",
        "name": "Cash on Hand"
      },
      "destinationAccount": {
        "id": "acc-bank",
        "name": "Bank Account"
      },
      "description": "Weekly cash deposit",
      "reference": "TRANSFER-2025-08-002",
      "processedBy": "John Doe",
      "processedAt": "2025-08-19T16:20:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:20:45Z"
  },
  "errors": null
}
```

### Get Financial Accounts

Retrieves the list of financial accounts.

**Endpoint**: `GET /api/finance/accounts`

**Security**: JWT Authentication (requires `finance.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "accounts": [
      {
        "id": "acc-cash",
        "name": "Cash on Hand",
        "type": "CASH",
        "balance": 2500000,
        "description": "Physical cash in register"
      },
      {
        "id": "acc-bank",
        "name": "Bank Account",
        "type": "BANK",
        "balance": 45200000,
        "description": "Main operating bank account",
        "accountNumber": "1234567890",
        "bankName": "National Bank"
      },
      {
        "id": "acc-expense",
        "name": "Operational Expenses",
        "type": "EXPENSE",
        "balance": 0,
        "description": "Tracking account for operational expenses"
      },
      {
        "id": "acc-revenue",
        "name": "Sales Revenue",
        "type": "REVENUE",
        "balance": 0,
        "description": "Tracking account for sales revenue"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-19T16:25:45Z"
  },
  "errors": null
}
```

## Error Codes

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Invalid input parameters |
| `RESOURCE_NOT_FOUND` | Requested resource not found |
| `INSUFFICIENT_FUNDS` | Insufficient funds for transfer or payment |
| `AUTHORIZATION_ERROR` | User lacks required permissions |
| `DATE_RANGE_INVALID` | Invalid date range specified |
| `DATABASE_ERROR` | Error accessing the finance database |

## Implementation Notes

### Financial Data Access

1. All financial data access is authenticated and authorized
2. Full audit logging is maintained for all financial operations
3. Default date range for reporting is the current month if not specified
4. All amounts are stored in the smallest currency unit (e.g., cents, paisa)

### Mock Data Fallback

The API implements a fallback mechanism to serve mock data when:
1. The database connection fails
2. A query timeout occurs
3. Development mode is enabled with mock data flag

Mock data responses include a meta field `isFromMock: true` to indicate the data source.

### Credit Rating Calculation

Credit rating is calculated based on five key financial metrics:
1. Profitability (profit margin)
2. Liquidity (current ratio)
3. Inventory turnover
4. Debt ratio
5. Sales growth

The score ranges from 0-100 with the following status categories:
- 0-40: POOR
- 41-60: FAIR
- 61-80: GOOD
- 81-100: EXCELLENT

### Report Generation

Reports can be generated in multiple formats:
1. JSON for API consumption
2. CSV for data export
3. PDF for formatted printing

PDF reports include:
- Pharmacy logo and details
- Summary visualizations
- Detailed transaction lists
- Signature lines for approval

## Swagger / OpenAPI Specification

```yaml
openapi: 3.0.0
info:
  title: FARMANESIA-EVO Finance API
  description: API endpoints for financial management
  version: 1.0.0
servers:
  - url: https://api.farmanesia.com/v1
    description: Production server
  - url: https://api-staging.farmanesia.com/v1
    description: Staging server
  - url: http://localhost:7071/api
    description: Development server

paths:
  /finance/summary-real:
    get:
      summary: Get financial summary
      description: Retrieves a summary of financial data for the dashboard
      tags:
        - Financial Overview
      parameters:
        - in: query
          name: period
          schema:
            type: string
            enum: [daily, weekly, monthly, yearly]
          description: Period for which to retrieve data
        - in: query
          name: from
          schema:
            type: string
            format: date
          description: Start date (YYYY-MM-DD)
        - in: query
          name: to
          schema:
            type: string
            format: date
          description: End date (YYYY-MM-DD)
      responses:
        '200':
          description: Financial summary
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  data:
                    type: object
                    properties:
                      summary:
                        $ref: '#/components/schemas/FinancialSummary'
                  meta:
                    $ref: '#/components/schemas/Meta'
                  errors:
                    type: null

  /finance/ledger:
    get:
      summary: List ledger entries
      description: Retrieves a paginated list of ledger entries with optional filtering
      tags:
        - Ledger
      parameters:
        - in: query
          name: page
          schema:
            type: integer
          description: Page number
        - in: query
          name: pageSize
          schema:
            type: integer
          description: Items per page
        - in: query
          name: from
          schema:
            type: string
            format: date
          description: Start date
        - in: query
          name: to
          schema:
            type: string
            format: date
          description: End date
        - in: query
          name: type
          schema:
            type: string
            enum: [DEBIT, CREDIT]
          description: Entry type
      responses:
        '200':
          description: List of ledger entries
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  data:
                    type: object
                    properties:
                      entries:
                        type: array
                        items:
                          $ref: '#/components/schemas/LedgerEntry'
                  meta:
                    $ref: '#/components/schemas/PaginationMeta'
                  errors:
                    type: null
    post:
      summary: Create ledger entry
      description: Creates a new ledger entry
      tags:
        - Ledger
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LedgerEntryCreate'
      responses:
        '200':
          description: Ledger entry created
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  data:
                    type: object
                    properties:
                      entry:
                        $ref: '#/components/schemas/LedgerEntry'
                  meta:
                    $ref: '#/components/schemas/Meta'
                  errors:
                    type: null

components:
  schemas:
    FinancialSummary:
      type: object
      properties:
        revenue:
          type: object
          properties:
            total:
              type: number
            growth:
              type: number
            trend:
              type: array
              items:
                type: number
        expenses:
          type: object
          properties:
            total:
              type: number
            growth:
              type: number
            trend:
              type: array
              items:
                type: number
        profit:
          type: object
          properties:
            total:
              type: number
            growth:
              type: number
            margin:
              type: number
        cashFlow:
          type: object
          properties:
            inflow:
              type: number
            outflow:
              type: number
            net:
              type: number

    LedgerEntry:
      type: object
      properties:
        id:
          type: string
        date:
          type: string
          format: date
        description:
          type: string
        reference:
          type: string
        type:
          type: string
          enum: [DEBIT, CREDIT]
        amount:
          type: number
        category:
          type: object
          properties:
            id:
              type: string
            name:
              type: string
        account:
          type: object
          properties:
            id:
              type: string
            name:
              type: string
        createdBy:
          type: string
        createdAt:
          type: string
          format: date-time

    LedgerEntryCreate:
      type: object
      required:
        - date
        - description
        - type
        - amount
        - categoryId
        - accountId
      properties:
        date:
          type: string
          format: date
        description:
          type: string
        reference:
          type: string
        type:
          type: string
          enum: [DEBIT, CREDIT]
        amount:
          type: number
        categoryId:
          type: string
        accountId:
          type: string
        notes:
          type: string

    Meta:
      type: object
      properties:
        timestamp:
          type: string
          format: date-time
        isFromMock:
          type: boolean

    PaginationMeta:
      type: object
      properties:
        timestamp:
          type: string
          format: date-time
        pagination:
          type: object
          properties:
            page:
              type: integer
            pageSize:
              type: integer
            totalItems:
              type: integer
            totalPages:
              type: integer
        isFromMock:
          type: boolean

  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
```
