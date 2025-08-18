# Integration API

## Overview

The Integration API facilitates data exchange between FARMANESIA-EVO and external systems, including webhooks, data synchronization, and third-party service connections.

**API Base Path**: `/api/integration`

## Integration Architecture

```mermaid
flowchart LR
    A[External Systems] --> B[API Gateway]
    B --> C[Integration Service]
    C --> D[Webhook Handler]
    C --> E[Data Sync]
    C --> F[Event Bus]
    F --> G[Pharmacy Modules]
    G --> F
    F --> D
    D --> A
```

## Related Documentation

- [Integration Architecture](../comprehensive/architecture-documentation.md#integration-patterns)
- [Integration Sequence Diagrams](../comprehensive/sequence-diagrams.md#integration-flows)
- [Third-Party Systems](../comprehensive/architecture-documentation.md#third-party-integrations)

## Endpoints

### Register Webhook

Registers a new webhook endpoint to receive event notifications.

**Endpoint**: `POST /api/integration/webhooks`

**Security**: JWT Authentication (requires `integration.write` permission)

#### Request Body

```json
{
  "url": "https://example.com/webhooks/farmanesia",
  "events": ["inventory.updated", "transaction.created", "product.expired"],
  "description": "Inventory management integration",
  "secret": "your_webhook_signing_secret",
  "active": true,
  "retryPolicy": {
    "maxRetries": 3,
    "initialInterval": 30,
    "backoffMultiplier": 2
  }
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `url` | string | Yes | The URL that will receive webhook events |
| `events` | array | Yes | List of events to subscribe to |
| `description` | string | No | Description of the webhook purpose |
| `secret` | string | Yes | Secret used to sign webhook payloads for verification |
| `active` | boolean | No | Whether the webhook is active (default: true) |
| `retryPolicy` | object | No | Configuration for retry behavior on failed deliveries |

#### Response

```json
{
  "success": true,
  "data": {
    "webhook": {
      "id": "webhook-123",
      "url": "https://example.com/webhooks/farmanesia",
      "events": ["inventory.updated", "transaction.created", "product.expired"],
      "description": "Inventory management integration",
      "active": true,
      "createdAt": "2025-08-19T16:30:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:30:45Z"
  },
  "errors": null
}
```

### List Webhooks

Retrieves a list of registered webhooks.

**Endpoint**: `GET /api/integration/webhooks`

**Security**: JWT Authentication (requires `integration.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "webhooks": [
      {
        "id": "webhook-123",
        "url": "https://example.com/webhooks/farmanesia",
        "events": ["inventory.updated", "transaction.created", "product.expired"],
        "description": "Inventory management integration",
        "active": true,
        "createdAt": "2025-08-19T16:30:45Z",
        "deliveryStats": {
          "success": 156,
          "failed": 2,
          "lastDelivery": "2025-08-19T15:45:22Z"
        }
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-19T16:35:45Z"
  },
  "errors": null
}
```

### Test Webhook

Sends a test event to a registered webhook.

**Endpoint**: `POST /api/integration/webhooks/{webhookId}/test`

**Security**: JWT Authentication (requires `integration.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `webhookId` | string | Yes | Webhook ID |

#### Request Body

```json
{
  "eventType": "test.event"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "delivery": {
      "id": "delivery-123",
      "status": "DELIVERED",
      "webhookId": "webhook-123",
      "eventType": "test.event",
      "responseCode": 200,
      "deliveredAt": "2025-08-19T16:40:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:40:45Z"
  },
  "errors": null
}
```

### View Webhook Delivery History

Retrieves delivery history for a specific webhook.

**Endpoint**: `GET /api/integration/webhooks/{webhookId}/deliveries`

**Security**: JWT Authentication (requires `integration.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `webhookId` | string | Yes | Webhook ID |

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `page` | integer | No | Page number (default: 1) |
| `pageSize` | integer | No | Items per page (default: 20, max: 100) |
| `status` | string | No | Filter by status (DELIVERED, FAILED, PENDING) |
| `eventType` | string | No | Filter by event type |

#### Response

```json
{
  "success": true,
  "data": {
    "deliveries": [
      {
        "id": "delivery-123",
        "status": "DELIVERED",
        "webhookId": "webhook-123",
        "eventType": "test.event",
        "responseCode": 200,
        "requestTime": 245,
        "deliveredAt": "2025-08-19T16:40:45Z"
      },
      {
        "id": "delivery-122",
        "status": "DELIVERED",
        "webhookId": "webhook-123",
        "eventType": "inventory.updated",
        "responseCode": 200,
        "requestTime": 156,
        "deliveredAt": "2025-08-19T15:45:22Z"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-19T16:45:45Z",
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

### Available Event Types

Retrieves a list of available event types for webhook subscriptions.

**Endpoint**: `GET /api/integration/events`

**Security**: JWT Authentication (requires `integration.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "events": [
      {
        "type": "inventory.updated",
        "description": "Triggered when any product inventory is updated",
        "payloadSchema": {
          "type": "object",
          "properties": {
            "productId": { "type": "string" },
            "previousStock": { "type": "number" },
            "newStock": { "type": "number" },
            "reason": { "type": "string" }
          }
        }
      },
      {
        "type": "transaction.created",
        "description": "Triggered when a new transaction is completed",
        "payloadSchema": {
          "type": "object",
          "properties": {
            "transactionId": { "type": "string" },
            "invoiceNumber": { "type": "string" },
            "amount": { "type": "number" },
            "itemCount": { "type": "number" }
          }
        }
      },
      {
        "type": "product.expired",
        "description": "Triggered when products are marked as expired",
        "payloadSchema": {
          "type": "object",
          "properties": {
            "productIds": { "type": "array", "items": { "type": "string" } },
            "expiryDate": { "type": "string", "format": "date" },
            "batchNumbers": { "type": "array", "items": { "type": "string" } }
          }
        }
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-19T16:50:45Z"
  },
  "errors": null
}
```

### Sync Products

Imports or updates products from an external system.

**Endpoint**: `POST /api/integration/sync/products`

**Security**: JWT Authentication (requires `integration.write` permission)

#### Request Body

```json
{
  "products": [
    {
      "externalId": "EXT-001",
      "name": "Aspirin 100mg",
      "sku": "ASP-100",
      "barcode": "8995123456791",
      "price": 12000,
      "cost": 8000,
      "stock": 100,
      "category": "Analgesics",
      "manufacturer": "PharmaCo",
      "prescription": false,
      "expiryDate": "2026-05-31"
    }
  ],
  "updateExisting": true,
  "createMissing": true,
  "source": "ERP_SYSTEM"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "syncResult": {
      "processed": 1,
      "created": 0,
      "updated": 1,
      "failed": 0,
      "products": [
        {
          "externalId": "EXT-001",
          "internalId": "prod-127",
          "status": "UPDATED",
          "sku": "ASP-100"
        }
      ]
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:55:45Z"
  },
  "errors": null
}
```

### Export Data

Exports data from FARMANESIA-EVO in various formats.

**Endpoint**: `POST /api/integration/export`

**Security**: JWT Authentication (requires `integration.read` permission)

#### Request Body

```json
{
  "type": "INVENTORY",
  "format": "CSV",
  "filters": {
    "categories": ["Analgesics", "Antibiotics"],
    "stockStatus": "ALL",
    "from": "2025-01-01",
    "to": "2025-08-19"
  },
  "includeFields": ["id", "name", "sku", "price", "stock", "category", "expiryDate"]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `type` | string | Yes | Type of data to export (INVENTORY, TRANSACTIONS, CUSTOMERS, FINANCE) |
| `format` | string | Yes | Export format (JSON, CSV, XLSX) |
| `filters` | object | No | Filters to apply to the exported data |
| `includeFields` | array | No | Specific fields to include in the export |

#### Response

```json
{
  "success": true,
  "data": {
    "export": {
      "id": "export-123",
      "type": "INVENTORY",
      "format": "CSV",
      "status": "PROCESSING",
      "progress": 0,
      "estimatedCompletion": "2025-08-19T17:00:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T16:55:45Z"
  },
  "errors": null
}
```

### Check Export Status

Checks the status of a data export job.

**Endpoint**: `GET /api/integration/export/{exportId}`

**Security**: JWT Authentication (requires `integration.read` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `exportId` | string | Yes | Export job ID |

#### Response

```json
{
  "success": true,
  "data": {
    "export": {
      "id": "export-123",
      "type": "INVENTORY",
      "format": "CSV",
      "status": "COMPLETED",
      "progress": 100,
      "recordCount": 1243,
      "fileSize": 256789,
      "downloadUrl": "https://api.farmanesia.com/downloads/exports/inventory-20250819.csv",
      "completedAt": "2025-08-19T17:00:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T17:05:45Z"
  },
  "errors": null
}
```

### Connect Third-Party Service

Establishes a connection to a third-party service.

**Endpoint**: `POST /api/integration/services/connect`

**Security**: JWT Authentication (requires `integration.write` permission)

#### Request Body

```json
{
  "serviceType": "ACCOUNTING_SOFTWARE",
  "provider": "XERO",
  "credentials": {
    "clientId": "your_client_id",
    "clientSecret": "your_client_secret",
    "redirectUri": "https://api.farmanesia.com/integration/callback"
  },
  "settings": {
    "syncInterval": "DAILY",
    "syncStartTime": "23:00:00",
    "mappings": {
      "revenueAccount": "Sales",
      "expenseAccount": "Cost of Goods Sold",
      "taxCode": "TAX"
    }
  }
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "connection": {
      "id": "conn-123",
      "serviceType": "ACCOUNTING_SOFTWARE",
      "provider": "XERO",
      "status": "PENDING_AUTHORIZATION",
      "authorizationUrl": "https://login.xero.com/authorize?response_type=code&client_id=...",
      "createdAt": "2025-08-19T17:10:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T17:10:45Z"
  },
  "errors": null
}
```

### List Service Connections

Lists all configured third-party service connections.

**Endpoint**: `GET /api/integration/services`

**Security**: JWT Authentication (requires `integration.read` permission)

#### Response

```json
{
  "success": true,
  "data": {
    "connections": [
      {
        "id": "conn-123",
        "serviceType": "ACCOUNTING_SOFTWARE",
        "provider": "XERO",
        "status": "CONNECTED",
        "lastSync": "2025-08-19T00:00:00Z",
        "nextSync": "2025-08-20T00:00:00Z",
        "createdAt": "2025-08-18T17:10:45Z"
      },
      {
        "id": "conn-124",
        "serviceType": "SMS_GATEWAY",
        "provider": "TWILIO",
        "status": "CONNECTED",
        "createdAt": "2025-08-15T14:25:12Z"
      }
    ]
  },
  "meta": {
    "timestamp": "2025-08-19T17:15:45Z"
  },
  "errors": null
}
```

### Trigger Data Sync

Initiates an immediate data synchronization with a connected service.

**Endpoint**: `POST /api/integration/services/{connectionId}/sync`

**Security**: JWT Authentication (requires `integration.write` permission)

#### Path Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `connectionId` | string | Yes | Service connection ID |

#### Request Body

```json
{
  "dataTypes": ["TRANSACTIONS", "INVENTORY"],
  "syncDirection": "BOTH",
  "fromDate": "2025-08-01"
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "syncJob": {
      "id": "sync-123",
      "connectionId": "conn-123",
      "status": "QUEUED",
      "dataTypes": ["TRANSACTIONS", "INVENTORY"],
      "syncDirection": "BOTH",
      "estimatedCompletion": "2025-08-19T17:25:45Z"
    }
  },
  "meta": {
    "timestamp": "2025-08-19T17:20:45Z"
  },
  "errors": null
}
```

## Webhook Events

### Event Format

All webhook events are delivered in the following JSON format:

```json
{
  "id": "evt-123456",
  "type": "inventory.updated",
  "createdAt": "2025-08-19T15:45:22Z",
  "tenantId": "pharmacy-123",
  "data": {
    // Event-specific payload
  },
  "signature": "sha256=..."
}
```

### Webhook Verification

Each webhook request includes a signature header:

```
X-Farmanesia-Signature: sha256=...
```

To verify the webhook:

1. Get the raw request body
2. Create an HMAC with SHA-256 using your webhook secret
3. Compare the computed signature with the one in the header

### Common Event Types

| Event Type | Description | Triggered When |
|------------|-------------|---------------|
| `inventory.updated` | Product stock changes | Stock is adjusted manually or by a transaction |
| `inventory.low` | Product stock below minimum | Stock falls below the defined minimum level |
| `product.created` | New product added | A new product is created in the system |
| `product.updated` | Product details changed | Product information is modified |
| `product.expired` | Product batch expired | A product batch reaches its expiry date |
| `transaction.created` | New transaction completed | A sale transaction is completed |
| `transaction.voided` | Transaction voided | A transaction is voided by a user |
| `transaction.refunded` | Transaction refunded | A refund is processed for a transaction |

## Integration Security

### API Key Authentication

For server-to-server integrations, API key authentication can be used:

```
Authorization: ApiKey YOUR_API_KEY
```

API keys have specific permissions and can be limited to certain API endpoints.

### OAuth2 Flow

For user-authorized third-party integrations, OAuth2 is supported:

1. Register your application with FARMANESIA-EVO admin
2. Redirect users to `/api/auth/oauth/authorize` with your client ID
3. Users grant permission to your application
4. Users are redirected back with an authorization code
5. Exchange the code for an access token at `/api/auth/oauth/token`
6. Use the access token to make API calls

## Error Codes

| Code | Description |
|------|-------------|
| `WEBHOOK_INVALID_URL` | Invalid webhook URL provided |
| `WEBHOOK_DELIVERY_FAILED` | Webhook delivery attempt failed |
| `INTEGRATION_NOT_AUTHORIZED` | Third-party service not authorized |
| `SYNC_IN_PROGRESS` | Another sync operation is already in progress |
| `EXPORT_TOO_LARGE` | Export data exceeds size limits |
| `DATA_MAPPING_ERROR` | Error in field mapping for data synchronization |

## Implementation Notes

### Webhook Best Practices

1. Implement proper timeout handling for webhook deliveries (default: 10s)
2. Always verify webhook signatures to ensure security
3. Process webhooks asynchronously in your application
4. Return a 2xx status code quickly to acknowledge receipt
5. Implement idempotency to handle potential duplicate deliveries

### Data Synchronization

Synchronization jobs follow these steps:

1. Fetch data from the source system
2. Apply transformations and field mappings
3. Match records using unique identifiers
4. Apply updates to the target system
5. Log detailed results and handle conflicts
6. Generate a synchronization report

### Rate Limits

Integration API has the following rate limits:

- Webhook registration: 10 requests per hour
- Data export: 5 requests per hour
- Data sync: 2 requests per hour per connection
- General API calls: 120 requests per minute

## Swagger / OpenAPI Specification

```yaml
openapi: 3.0.0
info:
  title: FARMANESIA-EVO Integration API
  description: API endpoints for external system integration
  version: 1.0.0
servers:
  - url: https://api.farmanesia.com/v1
    description: Production server
  - url: https://api-staging.farmanesia.com/v1
    description: Staging server
  - url: http://localhost:7071/api
    description: Development server

paths:
  /integration/webhooks:
    post:
      summary: Register webhook
      description: Registers a new webhook endpoint
      tags:
        - Webhooks
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WebhookCreate'
      responses:
        '200':
          description: Webhook created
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
                      webhook:
                        $ref: '#/components/schemas/Webhook'
                  meta:
                    $ref: '#/components/schemas/Meta'
                  errors:
                    type: null
    get:
      summary: List webhooks
      description: Retrieves a list of registered webhooks
      tags:
        - Webhooks
      responses:
        '200':
          description: List of webhooks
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
                      webhooks:
                        type: array
                        items:
                          $ref: '#/components/schemas/Webhook'
                  meta:
                    $ref: '#/components/schemas/Meta'
                  errors:
                    type: null

components:
  schemas:
    WebhookCreate:
      type: object
      required:
        - url
        - events
        - secret
      properties:
        url:
          type: string
          format: uri
        events:
          type: array
          items:
            type: string
        description:
          type: string
        secret:
          type: string
        active:
          type: boolean
        retryPolicy:
          type: object
          properties:
            maxRetries:
              type: integer
            initialInterval:
              type: integer
            backoffMultiplier:
              type: number

    Webhook:
      type: object
      properties:
        id:
          type: string
        url:
          type: string
          format: uri
        events:
          type: array
          items:
            type: string
        description:
          type: string
        active:
          type: boolean
        createdAt:
          type: string
          format: date-time
        deliveryStats:
          type: object
          properties:
            success:
              type: integer
            failed:
              type: integer
            lastDelivery:
              type: string
              format: date-time

    Meta:
      type: object
      properties:
        timestamp:
          type: string
          format: date-time

  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    ApiKeyAuth:
      type: apiKey
      in: header
      name: Authorization
```
