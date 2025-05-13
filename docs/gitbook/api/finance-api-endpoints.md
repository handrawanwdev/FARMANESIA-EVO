# Finance Module - API Endpoints

## Overview

The Finance Module API provides comprehensive endpoints for managing financial operations in FARMANESIA-EVO. All endpoints follow RESTful conventions and include proper error handling, logging, and authentication.

## Authentication

Most Finance API endpoints require authentication. The system uses NextAuth.js for authentication with JWT tokens.

**Authentication Header Format:**
```
Authorization: Bearer {jwt_token}
```

### Development Testing

For development and testing purposes, the system includes special endpoints that bypass authentication:
- `/api/dev/test-currency`
- `/api/dev/test-currency/[id]`

These endpoints should NOT be used in production.

## Base URL

All API endpoints are relative to the base URL of the FARMANESIA-EVO application.

## Common Response Format

All API endpoints follow a consistent response format:

**Success Response:**
```json
{
  "success": true,
  "data": [/* response data */],
  "message": "Operation successful",
  "isFromMock": false
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

The `isFromMock` flag indicates whether the data came from the actual database or from mock data (fallback mechanism).

## Currency API Endpoints

### Get All Currencies

Retrieves a list of all available currencies.

- **URL:** `/api/finance/currency`
- **Method:** `GET`
- **Authentication Required:** Yes
- **Query Parameters:**
  - `skip` (optional): Number of records to skip for pagination
  - `take` (optional): Number of records to return
  - `orderBy` (optional): Field to sort by (e.g., `code`, `name`)
  - `order` (optional): Sort direction (`asc` or `desc`)
  - `filter` (optional): Filter criteria in JSON format

**Success Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "CUR001",
      "code": "IDR",
      "name": "Indonesian Rupiah",
      "symbol": "Rp",
      "exchangeRate": 1,
      "isDefault": true,
      "createdAt": "2025-01-15T08:30:00.000Z",
      "updatedAt": "2025-01-15T08:30:00.000Z"
    },
    {
      "id": "CUR002",
      "code": "USD",
      "name": "US Dollar",
      "symbol": "$",
      "exchangeRate": 15600,
      "isDefault": false,
      "createdAt": "2025-01-15T08:30:00.000Z",
      "updatedAt": "2025-01-15T08:30:00.000Z"
    }
  ],
  "message": "Currencies retrieved successfully",
  "isFromMock": false
}
```

### Get Currency by ID

Retrieves a specific currency by its ID.

- **URL:** `/api/finance/currency/[id]`
- **Method:** `GET`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the currency to retrieve

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "CUR001",
    "code": "IDR",
    "name": "Indonesian Rupiah",
    "symbol": "Rp",
    "exchangeRate": 1,
    "isDefault": true,
    "createdAt": "2025-01-15T08:30:00.000Z",
    "updatedAt": "2025-01-15T08:30:00.000Z"
  },
  "message": "Currency retrieved successfully",
  "isFromMock": false
}
```

### Create Currency

Creates a new currency.

- **URL:** `/api/finance/currency`
- **Method:** `POST`
- **Authentication Required:** Yes
- **Request Body:**
```json
{
  "code": "EUR",
  "name": "Euro",
  "symbol": "€",
  "exchangeRate": 16800,
  "isDefault": false
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "CUR003",
    "code": "EUR",
    "name": "Euro",
    "symbol": "€",
    "exchangeRate": 16800,
    "isDefault": false,
    "createdAt": "2025-05-09T01:15:00.000Z",
    "updatedAt": "2025-05-09T01:15:00.000Z"
  },
  "message": "Currency created successfully",
  "isFromMock": false
}
```

### Update Currency

Updates an existing currency.

- **URL:** `/api/finance/currency/[id]`
- **Method:** `PUT`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the currency to update
- **Request Body:**
```json
{
  "name": "Euro Updated",
  "exchangeRate": 17000
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "CUR003",
    "code": "EUR",
    "name": "Euro Updated",
    "symbol": "€",
    "exchangeRate": 17000,
    "isDefault": false,
    "createdAt": "2025-05-09T01:15:00.000Z",
    "updatedAt": "2025-05-09T01:20:00.000Z"
  },
  "message": "Currency updated successfully",
  "isFromMock": false
}
```

### Delete Currency

Deletes a currency. Note that deleting a currency is not recommended for currencies that have been used in transactions.

- **URL:** `/api/finance/currency/[id]`
- **Method:** `DELETE`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the currency to delete

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "CUR003",
    "code": "EUR",
    "name": "Euro Updated",
    "symbol": "€",
    "exchangeRate": 17000,
    "isDefault": false,
    "createdAt": "2025-05-09T01:15:00.000Z",
    "updatedAt": "2025-05-09T01:20:00.000Z"
  },
  "message": "Currency deleted successfully",
  "isFromMock": false
}
```

## Payment Methods API Endpoints

### Get All Payment Methods

Retrieves a list of all payment methods.

- **URL:** `/api/finance/payment-methods`
- **Method:** `GET`
- **Authentication Required:** Yes
- **Query Parameters:**
  - `skip` (optional): Number of records to skip for pagination
  - `take` (optional): Number of records to return
  - `orderBy` (optional): Field to sort by (e.g., `name`, `type`)
  - `order` (optional): Sort direction (`asc` or `desc`)
  - `filter` (optional): Filter criteria in JSON format

**Success Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "pm_cash",
      "name": "Tunai",
      "type": "cash",
      "description": "Pembayaran langsung dengan uang tunai",
      "fee": 0,
      "requiresVerification": false,
      "isActive": true,
      "createdAt": "2025-01-15T08:30:00.000Z",
      "updatedAt": "2025-01-15T08:30:00.000Z",
      "tenantId": "default-tenant",
      "currencyId": "idr"
    },
    {
      "id": "pm_transfer",
      "name": "Bank Transfer",
      "type": "transfer",
      "description": "Pembayaran melalui transfer bank",
      "fee": 2500,
      "requiresVerification": true,
      "isActive": true,
      "createdAt": "2025-01-15T08:30:00.000Z",
      "updatedAt": "2025-01-15T08:30:00.000Z",
      "tenantId": "default-tenant",
      "currencyId": "idr"
    }
  ],
  "message": "Payment methods retrieved successfully",
  "isFromMock": false
}
```

### Get Payment Method by ID

Retrieves a specific payment method by its ID.

- **URL:** `/api/finance/payment-methods/[id]`
- **Method:** `GET`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the payment method to retrieve

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "pm_cash",
    "name": "Tunai",
    "type": "cash",
    "description": "Pembayaran langsung dengan uang tunai",
    "fee": 0,
    "requiresVerification": false,
    "isActive": true,
    "createdAt": "2025-01-15T08:30:00.000Z",
    "updatedAt": "2025-01-15T08:30:00.000Z",
    "tenantId": "default-tenant",
    "currencyId": "idr"
  },
  "message": "Payment method retrieved successfully",
  "isFromMock": false
}
```

### Create Payment Method

Creates a new payment method.

- **URL:** `/api/finance/payment-methods`
- **Method:** `POST`
- **Authentication Required:** Yes
- **Request Body:**
```json
{
  "name": "Credit Card",
  "type": "card",
  "description": "Payment via credit card",
  "fee": 2.5,
  "requiresVerification": true,
  "isActive": true,
  "currencyId": "idr"
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "pm_card",
    "name": "Credit Card",
    "type": "card",
    "description": "Payment via credit card",
    "fee": 2.5,
    "requiresVerification": true,
    "isActive": true,
    "createdAt": "2025-05-09T01:30:00.000Z",
    "updatedAt": "2025-05-09T01:30:00.000Z",
    "tenantId": "default-tenant",
    "currencyId": "idr"
  },
  "message": "Payment method created successfully",
  "isFromMock": false
}
```

### Update Payment Method

Updates an existing payment method.

- **URL:** `/api/finance/payment-methods/[id]`
- **Method:** `PUT`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the payment method to update
- **Request Body:**
```json
{
  "name": "Credit Card Updated",
  "fee": 3,
  "isActive": true
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "pm_card",
    "name": "Credit Card Updated",
    "type": "card",
    "description": "Payment via credit card",
    "fee": 3,
    "requiresVerification": true,
    "isActive": true,
    "createdAt": "2025-05-09T01:30:00.000Z",
    "updatedAt": "2025-05-09T01:35:00.000Z",
    "tenantId": "default-tenant",
    "currencyId": "idr"
  },
  "message": "Payment method updated successfully",
  "isFromMock": false
}
```

### Delete Payment Method

Deletes a payment method. Note that deleting is not recommended for methods that have been used in transactions.

- **URL:** `/api/finance/payment-methods/[id]`
- **Method:** `DELETE`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the payment method to delete

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "pm_card",
    "name": "Credit Card Updated",
    "type": "card",
    "description": "Payment via credit card",
    "fee": 3,
    "requiresVerification": true,
    "isActive": true,
    "createdAt": "2025-05-09T01:30:00.000Z",
    "updatedAt": "2025-05-09T01:35:00.000Z",
    "tenantId": "default-tenant",
    "currencyId": "idr"
  },
  "message": "Payment method deleted successfully",
  "isFromMock": false
}
```

## Finance Ledger API Endpoints

### Get Ledger Entries

Retrieves finance ledger entries with filtering options.

- **URL:** `/api/finance/ledger`
- **Method:** `GET`
- **Authentication Required:** Yes
- **Query Parameters:**
  - `skip` (optional): Number of records to skip for pagination
  - `take` (optional): Number of records to return
  - `orderBy` (optional): Field to sort by (e.g., `date`, `amount`)
  - `order` (optional): Sort direction (`asc` or `desc`)
  - `filter` (optional): Filter criteria in JSON format, which can include:
    - `dateRange`: Start and end dates for filtering
    - `category`: Type of transaction (income, expense)
    - `search`: Text search across description fields
    - `paymentMethodId`: Filter by payment method
    - `amountRange`: Min and max amount

**Success Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "le_001",
      "description": "Pembayaran supplier",
      "amount": 2500000,
      "date": "2025-05-08T00:00:00.000Z",
      "category": "expense",
      "transactionId": "tx_001",
      "paymentMethodId": "pm_cash",
      "currencyId": "idr",
      "createdAt": "2025-05-08T00:00:00.000Z",
      "updatedAt": "2025-05-08T00:00:00.000Z",
      "tenantId": "default-tenant"
    },
    {
      "id": "le_002",
      "description": "Penjualan resep",
      "amount": 350000,
      "date": "2025-05-08T00:00:00.000Z",
      "category": "income",
      "transactionId": "tx_002",
      "paymentMethodId": "pm_cash",
      "currencyId": "idr",
      "createdAt": "2025-05-08T00:00:00.000Z",
      "updatedAt": "2025-05-08T00:00:00.000Z",
      "tenantId": "default-tenant"
    }
  ],
  "total": 2,
  "message": "Ledger entries retrieved successfully",
  "isFromMock": false
}
```

### Create Ledger Entry

Creates a new ledger entry.

- **URL:** `/api/finance/ledger`
- **Method:** `POST`
- **Authentication Required:** Yes
- **Request Body:**
```json
{
  "description": "Payment for inventory",
  "amount": 1500000,
  "date": "2025-05-09T00:00:00.000Z",
  "category": "expense",
  "transactionId": "tx_004",
  "paymentMethodId": "pm_cash",
  "currencyId": "idr"
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "le_004",
    "description": "Payment for inventory",
    "amount": 1500000,
    "date": "2025-05-09T00:00:00.000Z",
    "category": "expense",
    "transactionId": "tx_004",
    "paymentMethodId": "pm_cash",
    "currencyId": "idr",
    "createdAt": "2025-05-09T01:45:00.000Z",
    "updatedAt": "2025-05-09T01:45:00.000Z",
    "tenantId": "default-tenant"
  },
  "message": "Ledger entry created successfully",
  "isFromMock": false
}
```

### Update Ledger Entry

Updates an existing ledger entry.

- **URL:** `/api/finance/ledger/[id]`
- **Method:** `PUT`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the ledger entry to update
- **Request Body:**
```json
{
  "description": "Updated payment for inventory",
  "amount": 1600000
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "le_004",
    "description": "Updated payment for inventory",
    "amount": 1600000,
    "date": "2025-05-09T00:00:00.000Z",
    "category": "expense",
    "transactionId": "tx_004",
    "paymentMethodId": "pm_cash",
    "currencyId": "idr",
    "createdAt": "2025-05-09T01:45:00.000Z",
    "updatedAt": "2025-05-09T01:50:00.000Z",
    "tenantId": "default-tenant"
  },
  "message": "Ledger entry updated successfully",
  "isFromMock": false
}
```

### Delete Ledger Entry

Deletes a ledger entry.

- **URL:** `/api/finance/ledger/[id]`
- **Method:** `DELETE`
- **Authentication Required:** Yes
- **URL Parameters:**
  - `id`: The ID of the ledger entry to delete

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "le_004",
    "description": "Updated payment for inventory",
    "amount": 1600000,
    "date": "2025-05-09T00:00:00.000Z",
    "category": "expense",
    "transactionId": "tx_004",
    "paymentMethodId": "pm_cash",
    "currencyId": "idr",
    "createdAt": "2025-05-09T01:45:00.000Z",
    "updatedAt": "2025-05-09T01:50:00.000Z",
    "tenantId": "default-tenant"
  },
  "message": "Ledger entry deleted successfully",
  "isFromMock": false
}
```

## Financial Summary API Endpoint

### Get Financial Summary

Retrieves financial summary data for the dashboard.

- **URL:** `/api/finance/summary-real`
- **Method:** `GET`
- **Authentication Required:** Yes
- **Query Parameters:**
  - `period` (optional): Time period for the summary (`daily`, `weekly`, `monthly`, `yearly`), defaults to `monthly`
  - `branch` (optional): Filter by branch/tenant ID

**Success Response:**
```json
{
  "success": true,
  "data": {
    "totalIncome": 35000000,
    "totalExpense": 28500000,
    "balance": 6500000,
    "incomeByCategory": [
      { "category": "Sales", "amount": 30000000 },
      { "category": "Services", "amount": 5000000 }
    ],
    "expenseByCategory": [
      { "category": "Inventory", "amount": 20000000 },
      { "category": "Salary", "amount": 6000000 },
      { "category": "Utilities", "amount": 2500000 }
    ],
    "incomeVsExpenseMonthly": {
      "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      "income": [28000000, 30000000, 31500000, 29000000, 33000000, 35000000],
      "expense": [22000000, 24000000, 25000000, 27000000, 26000000, 28500000]
    },
    "recentTransactions": [
      {
        "id": "tx_001",
        "description": "Pembayaran supplier",
        "amount": 2500000,
        "date": "2025-05-08T00:00:00.000Z",
        "category": "expense"
      },
      {
        "id": "tx_002",
        "description": "Penjualan resep",
        "amount": 350000,
        "date": "2025-05-08T00:00:00.000Z",
        "category": "income"
      }
    ]
  },
  "message": "Financial summary retrieved successfully",
  "isFromMock": false
}
```

## Error Handling

All endpoints implement consistent error handling with appropriate HTTP status codes:

- `400 Bad Request`: Invalid input data
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Valid authentication but insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Operation conflicts with the current state (e.g., duplicate entry)
- `500 Internal Server Error`: Server-side errors

**Example Error Response:**
```json
{
  "success": false,
  "error": "Currency with code 'EUR' already exists",
  "code": "P2002"
}
```

## Implementation Note

As part of the ongoing migration from Prisma to Sequelize, all Finance API endpoints are implemented with fallback mechanisms to ensure continuous operation even during database transitions.
