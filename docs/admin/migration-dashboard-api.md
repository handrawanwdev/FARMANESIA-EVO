# Migration Dashboard API Documentation

This document outlines the enhanced API endpoints available for the Migration Dashboard, which provides tools for monitoring and comparing the performance of Prisma and Sequelize ORMs.

## Key Improvements

All API endpoints in the Migration Dashboard now feature:

- **Detailed Error Types**: Categorized errors (UNAUTHORIZED, DATABASE_ERROR, FILESYSTEM_ERROR, TIMEOUT_ERROR, etc.)
- **Timeout Protection**: Automatic timeout handling to prevent blocking operations
- **Request Tracing**: Unique request IDs and contextual logging for better debugging
- **Fallback Mechanisms**: Mock data generation when real data is unavailable
- **Pagination Support**: For handling large datasets efficiently
- **Consistent Response Format**: Standardized JSON responses with metadata
- **Performance Monitoring**: Real-time tracking of endpoint performance metrics

## API Endpoints

### Performance Statistics API

**Endpoint**: `/api/admin/performance-stats`  
**Method**: `GET`  
**Auth Required**: Yes (ADMIN role)  

Retrieves aggregated performance statistics comparing Prisma and Sequelize operations.

#### Response Format

```json
{
  "success": true,
  "requestId": "abc123def456",
  "data": {
    "prisma": {
      "operations": 1250,
      "errors": 12,
      "avgTime": 87.3,
      "maxTime": 542.1,
      "totalTime": 109125.5
    },
    "sequelize": {
      "operations": 1250,
      "errors": 5,
      "avgTime": 65.8,
      "maxTime": 387.9,
      "totalTime": 82250.0
    }
  }
}
```

### Performance Logs API

**Endpoint**: `/api/admin/performance-logs`  
**Method**: `GET`  
**Auth Required**: Yes (ADMIN role)  

Retrieves detailed performance logs with support for pagination.

#### Query Parameters

- `page`: Page number (default: 1)
- `pageSize`: Number of items per page (default: 20, max: 100)
- `hours`: Number of hours to look back (default: 24)

#### Response Format

```json
{
  "success": true,
  "requestId": "abc123def456",
  "isMock": false,
  "data": {
    "logs": [
      {
        "timestamp": "2025-08-20T04:30:15Z",
        "prismaTime": 87,
        "sequelizeTime": 65,
        "prismaErrors": 0,
        "sequelizeErrors": 0,
        "endpoint": "/api/products",
        "operation": "findMany"
      }
    ],
    "recentRequests": [
      {
        "timestamp": "2025-08-20T04:30:15Z",
        "orm": "sequelize",
        "operation": "findMany",
        "executionTime": 65,
        "success": true
      }
    ]
  },
  "pagination": {
    "page": 1,
    "pageSize": 20,
    "totalItems": 120,
    "totalPages": 6
  }
}
```

### Reset Performance Stats API

**Endpoint**: `/api/admin/reset-performance-stats`  
**Method**: `POST`  
**Auth Required**: Yes (ADMIN role)  

Resets all stored performance statistics and logs.

#### Response Format

```json
{
  "success": true,
  "requestId": "abc123def456",
  "message": "Performance statistics reset successfully"
}
```

### Endpoint Statistics API

**Endpoint**: `/api/admin/endpoint-statistics`  
**Method**: `GET`  
**Auth Required**: Yes (ADMIN role)  

Provides real-time performance metrics for all API endpoints.

#### Query Parameters

- `method`: (Optional) Filter by HTTP method
- `endpoint`: (Optional) Filter by specific endpoint

#### Response Format (All Endpoints)

```json
{
  "success": true,
  "requestId": "abc123def456",
  "data": {
    "statistics": {
      "GET:/api/products": {
        "totalRequests": 124,
        "successfulRequests": 120,
        "failedRequests": 4,
        "avgResponseTime": 87.3,
        "minResponseTime": 45.2,
        "maxResponseTime": 312.1,
        "p95ResponseTime": 245.8,
        "errorRate": 3.23,
        "lastUpdated": "2025-08-20T04:45:22Z"
      }
    },
    "timestamp": "2025-08-20T04:45:30Z"
  }
}
```

#### Response Format (Single Endpoint)

```json
{
  "success": true,
  "requestId": "abc123def456",
  "data": {
    "endpoint": "GET:/api/products",
    "metrics": {
      "totalRequests": 124,
      "successfulRequests": 120,
      "failedRequests": 4,
      "avgResponseTime": 87.3,
      "minResponseTime": 45.2,
      "maxResponseTime": 312.1,
      "p95ResponseTime": 245.8,
      "errorRate": 3.23,
      "lastUpdated": "2025-08-20T04:45:22Z"
    },
    "recentRequests": [
      {
        "endpoint": "/api/products",
        "method": "GET",
        "timestamp": "2025-08-20T04:45:15Z",
        "responseTime": 68.2,
        "statusCode": 200,
        "success": true,
        "requestId": "abc123def456"
      }
    ]
  }
}
```

## Error Handling

All API endpoints use standardized error responses:

```json
{
  "success": false,
  "requestId": "abc123def456",
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "data": {}  // Optional additional error context
  }
}
```

### Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `AUTH_ERROR` | Authentication or authorization failure | 401 |
| `PERMISSION_ERROR` | Insufficient permissions | 403 |
| `VALIDATION_ERROR` | Invalid request parameters | 400 |
| `NOT_FOUND` | Resource not found | 404 |
| `DATABASE_ERROR` | Database connection or query error | 500 |
| `FILESYSTEM_ERROR` | File system operation failed | 500 |
| `TIMEOUT_ERROR` | Operation exceeded time limit | 408 |
| `UNKNOWN_ERROR` | Unclassified error | 500 |

## Testing Utilities

The codebase includes specialized testing utilities for the migration dashboard:

- **Mock Request/Response**: `createMockMigrationDashboardRequest()`
- **Mock Sessions**: `createMockAdminSession()` and `createMockRegularUserSession()`
- **Mock Data**: `createMockPerformanceStats()` and `createMockPerformanceLogs()`
- **Error Simulation**: `simulateErrorCondition()`
- **Validation Helpers**: `validatePaginationMetadata()` and `validateErrorResponse()`

## Implementation Details

### Request Tracing

Each API request is assigned a unique `requestId` that is:
- Included in all response payloads
- Passed to the logger for correlating log entries
- Available in the request object as `req.requestId`

### Timeout Protection

Operations that might take a long time (e.g., database queries) are wrapped with a timeout:

```typescript
const operationPromise = performOperation();
const timeoutPromise = new Promise((_, reject) => 
  setTimeout(() => reject(new Error('Operation timed out')), DEFAULT_TIMEOUT)
);

try {
  const result = await Promise.race([operationPromise, timeoutPromise]);
  // Process result
} catch (error) {
  // Handle timeout or other errors
}
```

### Fallback Mock Data

If a real data source is unavailable, endpoints can fall back to realistic mock data:

```typescript
try {
  data = await getRealData();
} catch (error) {
  logger.warn(`Failed to get real data: ${error.message}`);
  data = generateMockData();
  isMock = true;
}
```

### Pagination

The pagination pattern supports:
- Page-based navigation
- Customizable page size
- Total count information
- Validation for page and page size parameters

## Migration Progress

All API endpoints in the Migration Dashboard have been successfully migrated from Prisma to Sequelize with the following improvements:

- Enhanced error handling and validation
- Performance monitoring and analysis
- Consistent response formats
- Improved testing and mock data generation

## Future Enhancements

- Real-time websocket updates for dashboard statistics
- Export functionality for performance reports
- Automated alerting for performance degradation
- Extended comparison metrics between ORMs
