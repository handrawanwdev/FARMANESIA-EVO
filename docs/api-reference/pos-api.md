# POS API

## Overview

The Point of Sale (POS) API handles transaction processing, payment management, and receipt generation in the FARMANESIA-EVO pharmacy management system.

**API Base Path**: `/api/pos`

## POS Transaction Flow

```mermaid
sequenceDiagram
    participant Client
    participant POS as POS API
    participant Inventory as Inventory Service
    participant Payment as Payment Service
    participant Receipt as Receipt Generator
    
    Client->>POS: POST /api/pos/transactions
    POS->>Inventory: Verify product availability
    Inventory-->>POS: Stock confirmation
    POS->>Payment: Process payment
    Payment-->>POS: Payment confirmation
    POS->>Receipt: Generate receipt
    Receipt-->>POS: Receipt data
    POS->>Inventory: Update stock levels
    POS-->>Client: Transaction complete
```

## Related Documentation

- [POS Entity Relationships](../comprehensive/entity-relationship-diagram.md#pos-entities)
- [Transaction Process Flow](../comprehensive/sequence-diagrams.md#transaction-flow)
- [POS Architecture](../comprehensive/architecture-documentation.md#pos-module)

## Endpoints

### Create Transaction

Creates a new POS transaction.

**Endpoint**: `POST /api/pos/transactions`

**Security**: JWT Authentication (requires `pos.transaction` permission)

#### Request Body

```json
{
  "items": [
    {
      "productId": "prod-123",
      "quantity": 3,
      "price": 15000,
      "discount": 0,
      "batchId": "batch-1"
    },
    {
      "productId": "prod-124",
      "quantity": 1,
      "price": 19000,
      "discount": 1000
    }
  ],
  "customer": {
    "id": "cust-456",
    "name": "Jane Smith",
    "phone": "628123456789"
  },
  "payment": {
    "method": "CASH",
    "amount": 63000,
    "change": 1000,
    "reference": ""
  },
  "discounts": [
    {
      "type": "ITEM",
      "itemIndex": 1,
      "amount": 1000,
      "reason": "Damaged packaging"
    }
  ],
  "taxes": {
    "vat": 5600,
    "additionalTax": 0
  },
  "prescription": {
    "id": "presc-789",
    "doctorName": "Dr. Robert Chen",
    "hospitalName": "City Hospital"
  },
  "notes": "Customer requested delivery",
  "cashierId": "user-123"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "txn-1234",
      "invoiceNumber": "INV-2025-08001",
      "date": "2025-08-18T14:30:45Z",
      "items": [
        {
          "product": {
            "id": "prod-123",
            "name": "Paracetamol 500mg",
            "sku": "PARA-500"
          },
          "quantity": 3,
          "unitPrice": 15000,
          "subtotal": 45000
        },
        {
          "product": {
            "id": "prod-124",
            "name": "Ibuprofen 400mg Coated",
            "sku": "IBU-400"
          },
          "quantity": 1,
          "unitPrice": 19000,
          "discount": 1000,
          "subtotal": 18000
        }
      ],
      "customer": {
        "id": "cust-456",
        "name": "Jane Smith"
      },
      "subtotal": 63000,
      "discountTotal": 1000,
      "taxTotal": 5600,
      "grandTotal": 67600,
      "payment": {
        "method": "CASH",
        "amount": 63000,
        "change": 1000
      },
      "cashier": {
        "id": "user-123",
        "name": "John Doe"
      },
      "receiptUrl": "https://api.farmanesia.com/downloads/receipts/INV-2025-08001.pdf"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T14:30:45Z"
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
    "timestamp": "2025-08-18T14:30:45Z"
  },
  "errors": [
    {
      "code": "VALIDATION_ERROR",
      "message": "Validation failed",
      "field": "payment.amount",
      "details": "Payment amount must be greater than or equal to the grand total"
    }
  ]
}
```

**Insufficient Stock (400)**

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T14:30:45Z"
  },
  "errors": [
    {
      "code": "INSUFFICIENT_STOCK",
      "message": "Insufficient stock for product",
      "details": "Product Paracetamol 500mg has only 2 units available"
    }
  ]
}
```

### Get Transaction

Retrieves details for a specific transaction.

**Endpoint**: `GET /api/pos/transactions/{transactionId}`

**Security**: JWT Authentication (requires `pos.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `transactionId` | string | Yes | Transaction ID |

#### Response

```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "txn-1234",
      "invoiceNumber": "INV-2025-08001",
      "date": "2025-08-18T14:30:45Z",
      "items": [
        {
          "product": {
            "id": "prod-123",
            "name": "Paracetamol 500mg",
            "sku": "PARA-500",
            "barcode": "8995123456789"
          },
          "quantity": 3,
          "unitPrice": 15000,
          "subtotal": 45000,
          "batchNumber": "LOT-2023-001"
        },
        {
          "product": {
            "id": "prod-124",
            "name": "Ibuprofen 400mg Coated",
            "sku": "IBU-400",
            "barcode": "8995123456790"
          },
          "quantity": 1,
          "unitPrice": 19000,
          "discount": 1000,
          "subtotal": 18000,
          "batchNumber": "LOT-2023-003"
        }
      ],
      "customer": {
        "id": "cust-456",
        "name": "Jane Smith",
        "phone": "628123456789",
        "email": "jane.smith@example.com",
        "address": "123 Main St"
      },
      "subtotal": 63000,
      "discountTotal": 1000,
      "taxTotal": 5600,
      "grandTotal": 67600,
      "payment": {
        "method": "CASH",
        "amount": 63000,
        "change": 1000,
        "reference": "",
        "status": "COMPLETED"
      },
      "prescription": {
        "id": "presc-789",
        "doctorName": "Dr. Robert Chen",
        "hospitalName": "City Hospital",
        "date": "2025-08-18"
      },
      "cashier": {
        "id": "user-123",
        "name": "John Doe"
      },
      "status": "COMPLETED",
      "notes": "Customer requested delivery",
      "createdAt": "2025-08-18T14:30:45Z",
      "receiptUrl": "https://api.farmanesia.com/downloads/receipts/INV-2025-08001.pdf"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T14:35:45Z"
  },
  "errors": null
}
```

### List Transactions

Retrieves a paginated list of transactions with optional filtering.

**Endpoint**: `GET /api/pos/transactions`

**Security**: JWT Authentication (requires `pos.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `pageSize` | integer | No | Items per page (default: 20, max: 100) |
| `from` | string | No | Start date (YYYY-MM-DD) |
| `to` | string | No | End date (YYYY-MM-DD) |
| `customerId` | string | No | Filter by customer ID |
| `cashierId` | string | No | Filter by cashier ID |
| `paymentMethod` | string | No | Filter by payment method |
| `status` | string | No | Filter by status (COMPLETED, VOIDED, REFUNDED) |
| `minAmount` | number | No | Minimum transaction amount |
| `maxAmount` | number | No | Maximum transaction amount |

#### Response

```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "txn-1234",
        "invoiceNumber": "INV-2025-08001",
        "date": "2025-08-18T14:30:45Z",
        "customer": {
          "id": "cust-456",
          "name": "Jane Smith"
        },
        "items": 2,
        "grandTotal": 67600,
        "paymentMethod": "CASH",
        "status": "COMPLETED",
        "cashier": "John Doe"
      },
      {
        "id": "txn-1233",
        "invoiceNumber": "INV-2025-07999",
        "date": "2025-08-18T13:15:30Z",
        "customer": null,
        "items": 1,
        "grandTotal": 25000,
        "paymentMethod": "CARD",
        "status": "COMPLETED",
        "cashier": "John Doe"
      }
    ],
    "summary": {
      "totalTransactions": 2,
      "totalSales": 92600,
      "averageSale": 46300
    }
  },
  "meta": {
    "timestamp": "2025-08-18T14:40:45Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 2,
      "totalPages": 1
    }
  },
  "errors": null
}
```

### Void Transaction

Voids an existing transaction.

**Endpoint**: `POST /api/pos/transactions/{transactionId}/void`

**Security**: JWT Authentication (requires `pos.void` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `transactionId` | string | Yes | Transaction ID |

#### Request Body

```json
{
  "reason": "Customer canceled order",
  "notes": "Customer will return tomorrow"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `reason` | string | Yes | Reason for voiding the transaction |
| `notes` | string | No | Additional notes |

#### Response

```json
{
  "success": true,
  "data": {
    "transaction": {
      "id": "txn-1234",
      "invoiceNumber": "INV-2025-08001",
      "status": "VOIDED",
      "voidInfo": {
        "voidedAt": "2025-08-18T14:45:45Z",
        "voidedBy": {
          "id": "user-123",
          "name": "John Doe"
        },
        "reason": "Customer canceled order"
      }
    }
  },
  "meta": {
    "timestamp": "2025-08-18T14:45:45Z"
  },
  "errors": null
}
```

### Process Refund

Processes a refund for a transaction.

**Endpoint**: `POST /api/pos/transactions/{transactionId}/refund`

**Security**: JWT Authentication (requires `pos.refund` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `transactionId` | string | Yes | Transaction ID |

#### Request Body

```json
{
  "items": [
    {
      "itemIndex": 0,
      "quantity": 2,
      "reason": "Defective product"
    }
  ],
  "refundMethod": "CASH",
  "reason": "Customer complaint",
  "notes": "Product seal was broken"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `items` | array | Yes | Array of items to refund |
| `refundMethod` | string | Yes | Method of refund (CASH, CARD, ACCOUNT_CREDIT) |
| `reason` | string | Yes | Reason for the refund |
| `notes` | string | No | Additional notes |

#### Response

```json
{
  "success": true,
  "data": {
    "refund": {
      "id": "refund-123",
      "originalTransaction": {
        "id": "txn-1234",
        "invoiceNumber": "INV-2025-08001"
      },
      "refundAmount": 30000,
      "refundItems": [
        {
          "product": {
            "id": "prod-123",
            "name": "Paracetamol 500mg"
          },
          "quantity": 2,
          "amount": 30000
        }
      ],
      "refundMethod": "CASH",
      "processedAt": "2025-08-18T14:50:45Z",
      "processedBy": {
        "id": "user-123",
        "name": "John Doe"
      },
      "status": "COMPLETED",
      "receiptUrl": "https://api.farmanesia.com/downloads/receipts/REFUND-2025-08001.pdf"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T14:50:45Z"
  },
  "errors": null
}
```

### Get Receipt

Generates and retrieves a receipt for a transaction.

**Endpoint**: `GET /api/pos/transactions/{transactionId}/receipt`

**Security**: JWT Authentication (requires `pos.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `transactionId` | string | Yes | Transaction ID |

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `format` | string | No | Receipt format (pdf, html, json) |
| `size` | string | No | Paper size (80mm, A4) |

#### Response

For JSON format:

```json
{
  "success": true,
  "data": {
    "receipt": {
      "store": {
        "name": "Farmanesia Pharmacy",
        "address": "456 Main St, Jakarta",
        "phone": "62212345678",
        "taxId": "123456789012345"
      },
      "transaction": {
        "invoiceNumber": "INV-2025-08001",
        "date": "2025-08-18T14:30:45Z",
        "cashier": "John Doe"
      },
      "customer": {
        "name": "Jane Smith",
        "phone": "628123456789"
      },
      "items": [
        {
          "name": "Paracetamol 500mg",
          "quantity": 3,
          "unitPrice": 15000,
          "subtotal": 45000
        },
        {
          "name": "Ibuprofen 400mg Coated",
          "quantity": 1,
          "unitPrice": 19000,
          "discount": 1000,
          "subtotal": 18000
        }
      ],
      "summary": {
        "subtotal": 63000,
        "discount": 1000,
        "tax": 5600,
        "total": 67600
      },
      "payment": {
        "method": "CASH",
        "amount": 63000,
        "change": 1000
      },
      "footer": {
        "message": "Thank you for shopping with us!",
        "returnPolicy": "Returns accepted within 7 days with receipt"
      }
    }
  },
  "meta": {
    "timestamp": "2025-08-18T14:55:45Z"
  },
  "errors": null
}
```

For PDF or HTML format:

```json
{
  "success": true,
  "data": {
    "receiptUrl": "https://api.farmanesia.com/downloads/receipts/INV-2025-08001.pdf"
  },
  "meta": {
    "timestamp": "2025-08-18T14:55:45Z",
    "expiresAt": "2025-08-25T14:55:45Z"
  },
  "errors": null
}
```

### Create Shift

Opens a new cashier shift.

**Endpoint**: `POST /api/pos/shifts/open`

**Security**: JWT Authentication (requires `pos.shift` permission)

#### Request Body

```json
{
  "cashierId": "user-123",
  "registerNumber": "POS-001",
  "openingBalance": 100000,
  "notes": "Morning shift"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "shift": {
      "id": "shift-123",
      "registerNumber": "POS-001",
      "cashier": {
        "id": "user-123",
        "name": "John Doe"
      },
      "openedAt": "2025-08-18T08:00:00Z",
      "openingBalance": 100000,
      "status": "OPEN"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T08:00:00Z"
  },
  "errors": null
}
```

### Close Shift

Closes an open cashier shift.

**Endpoint**: `POST /api/pos/shifts/{shiftId}/close`

**Security**: JWT Authentication (requires `pos.shift` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `shiftId` | string | Yes | Shift ID |

#### Request Body

```json
{
  "cashCount": 254500,
  "cardTotal": 120000,
  "digitalTotal": 80000,
  "notes": "Shift closed normally"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "shift": {
      "id": "shift-123",
      "registerNumber": "POS-001",
      "cashier": {
        "id": "user-123",
        "name": "John Doe"
      },
      "openedAt": "2025-08-18T08:00:00Z",
      "closedAt": "2025-08-18T17:00:00Z",
      "openingBalance": 100000,
      "closingBalance": 254500,
      "expectedBalance": 250000,
      "discrepancy": 4500,
      "transactions": {
        "count": 25,
        "total": 350000
      },
      "paymentBreakdown": {
        "cash": 150000,
        "card": 120000,
        "digital": 80000
      },
      "status": "CLOSED"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T17:00:00Z"
  },
  "errors": null
}
```

### Get Current Shift

Retrieves information about the current open shift.

**Endpoint**: `GET /api/pos/shifts/current`

**Security**: JWT Authentication (requires `pos.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `registerNumber` | string | No | Specific register number |
| `cashierId` | string | No | Specific cashier ID |

#### Response

```json
{
  "success": true,
  "data": {
    "shift": {
      "id": "shift-123",
      "registerNumber": "POS-001",
      "cashier": {
        "id": "user-123",
        "name": "John Doe"
      },
      "openedAt": "2025-08-18T08:00:00Z",
      "openingBalance": 100000,
      "currentBalance": 185000,
      "transactions": {
        "count": 15,
        "total": 210000
      },
      "status": "OPEN"
    }
  },
  "meta": {
    "timestamp": "2025-08-18T12:30:00Z"
  },
  "errors": null
}
```

### Get Shift History

Retrieves shift history.

**Endpoint**: `GET /api/pos/shifts`

**Security**: JWT Authentication (requires `pos.read` permission)

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `pageSize` | integer | No | Items per page (default: 20, max: 100) |
| `from` | string | No | Start date (YYYY-MM-DD) |
| `to` | string | No | End date (YYYY-MM-DD) |
| `cashierId` | string | No | Filter by cashier ID |
| `registerNumber` | string | No | Filter by register number |
| `status` | string | No | Filter by status (OPEN, CLOSED) |

#### Response

```json
{
  "success": true,
  "data": {
    "shifts": [
      {
        "id": "shift-123",
        "registerNumber": "POS-001",
        "cashier": "John Doe",
        "openedAt": "2025-08-18T08:00:00Z",
        "closedAt": "2025-08-18T17:00:00Z",
        "transactions": 25,
        "total": 350000,
        "discrepancy": 4500,
        "status": "CLOSED"
      },
      {
        "id": "shift-122",
        "registerNumber": "POS-001",
        "cashier": "Jane Smith",
        "openedAt": "2025-08-17T08:00:00Z",
        "closedAt": "2025-08-17T17:00:00Z",
        "transactions": 18,
        "total": 275000,
        "discrepancy": 0,
        "status": "CLOSED"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-18T18:00:00Z",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 2,
      "totalPages": 1
    }
  },
  "errors": null
}
```
