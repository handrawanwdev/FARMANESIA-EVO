# FARMANESIA-EVO API Reference

This directory contains comprehensive API documentation for the FARMANESIA-EVO pharmacy management system.

## Overview

The FARMANESIA-EVO API follows REST principles and uses JSON for request and response payloads. All API endpoints are secured using JWT authentication unless explicitly marked as public.

## Quick Start

1. Obtain an authentication token using the [Authentication API](./auth-api.md)
2. Include the token in the `Authorization` header of all requests
3. Use the appropriate API endpoints for your use case

## Base URLs

| Environment | URL |
|-------------|-----|
| Production | `https://api.farmanesia.com/v1` |
| Staging | `https://api-staging.farmanesia.com/v1` |
| Development | `http://localhost:7071/api` |

## Interactive API Documentation

Access the Swagger UI documentation for interactive testing:

- Production: [https://api.farmanesia.com/docs](https://api.farmanesia.com/docs)
- Staging: [https://api-staging.farmanesia.com/docs](https://api-staging.farmanesia.com/docs)
- Development: [http://localhost:7071/docs](http://localhost:7071/docs)

## Available APIs

1. [Authentication API](./auth-api.md)
   - User authentication and session management
   - Permission and role management

2. [Inventory API](./inventory-api.md)
   - Product management
   - Stock control
   - Expiry tracking

3. [POS API](./pos-api.md)
   - Transaction processing
   - Payment management
   - Receipt generation

4. [Finance API](./finance-api.md)
   - Financial reporting
   - Expense tracking
   - Credit rating

5. [Customer API](./customer-api.md)
   - Customer management
   - Patient records
   - Loyalty programs

6. [Integration API](./integration-api.md)
   - External system integration
   - Data synchronization
   - Webhooks

## Common Patterns

### Request Headers

```
Authorization: Bearer {token}
Content-Type: application/json
Accept: application/json
X-Tenant-ID: {tenantId}
```

### Response Format

All API responses follow a consistent structure:

```json
{
  "success": true,
  "data": { 
    // Response data object
  },
  "meta": {
    "timestamp": "2025-08-18T08:23:45Z",
    "requestId": "req_12345",
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "totalItems": 243,
      "totalPages": 13
    }
  },
  "errors": null
}
```

For error responses:

```json
{
  "success": false,
  "data": null,
  "meta": {
    "timestamp": "2025-08-18T08:23:45Z",
    "requestId": "req_12345"
  },
  "errors": [
    {
      "code": "VALIDATION_ERROR",
      "message": "Invalid input parameters",
      "field": "email",
      "details": "Must be a valid email address"
    }
  ]
}
```

### Pagination

For endpoints returning collections, use the following query parameters:

- `page`: Page number (1-based)
- `pageSize`: Items per page (default: 20, max: 100)
- `sort`: Field to sort by (e.g., `createdAt`)
- `direction`: Sort direction (`asc` or `desc`)

### Filtering

Use query parameters to filter results:

- `filter[field]`: Filter by field value
- `search`: General search term
- `from`: Start date for date ranges
- `to`: End date for date ranges

### Error Codes

| Code | Description |
|------|-------------|
| `AUTHENTICATION_ERROR` | Authentication failed |
| `AUTHORIZATION_ERROR` | Insufficient permissions |
| `VALIDATION_ERROR` | Invalid input data |
| `RESOURCE_NOT_FOUND` | Requested resource not found |
| `CONFLICT` | Resource conflict |
| `SERVER_ERROR` | Internal server error |
| `SERVICE_UNAVAILABLE` | Service temporarily unavailable |

## API Versioning

The API version is included in the URL path (e.g., `/v1/inventory/products`). Breaking changes will result in a new API version.

## Rate Limiting

API requests are subject to rate limiting:

- Authentication endpoints: 10 requests per minute
- Read operations: 60 requests per minute
- Write operations: 30 requests per minute

Rate limit headers are included in all responses:

```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 58
X-RateLimit-Reset: 1629293045
```

## Webhooks

FARMANESIA-EVO supports webhooks for event notifications. See the [Integration API](./integration-api.md#webhooks) documentation for details.

## SDK Libraries

Official client libraries:

- [JavaScript/TypeScript](https://github.com/farmanesia/farmanesia-js)
- [Python](https://github.com/farmanesia/farmanesia-python)
- [PHP](https://github.com/farmanesia/farmanesia-php)

## Best Practices

1. **Authentication**: Store JWT tokens securely and refresh before expiration
2. **Error Handling**: Implement retry logic with exponential backoff
3. **Caching**: Cache responses when appropriate using `ETag` and `Cache-Control` headers
4. **Batching**: Use batch endpoints for multiple operations when available
5. **Compression**: Enable gzip compression for large requests/responses
