# API Documentation & Changes

## Overview
FARMANESIA-EVO provides comprehensive REST APIs for all pharmacy management operations. All APIs follow consistent patterns for authentication, error handling, and response formatting.

## Base Configuration
- **Base URL**: `http://localhost:3000/api` (development)
- **Authentication**: NextAuth.js sessions
- **Content Type**: `application/json`
- **Timeout**: 10 seconds per request

## Authentication

### Session-Based Authentication
All API endpoints require valid session authentication:

```typescript
import { getServerSession } from 'next-auth/next';

// Every API endpoint includes:
const session = await getServerSession(req, res, authOptions);
if (!session) {
  return res.status(401).json({ 
    success: false, 
    error: 'Authentication required' 
  });
}
```

### Demo Accounts
```javascript
// Available test accounts
const demoAccounts = [
  { email: 'admin@farmanesia.com', password: 'admin123', role: 'SUPER_ADMIN' },
  { email: 'manager@farmanesia.com', password: 'manager123', role: 'MANAGER' },
  { email: 'pharmacist@farmanesia.com', password: 'pharmacist123', role: 'PHARMACIST' },
  { email: 'cashier@farmanesia.com', password: 'cashier123', role: 'CASHIER' },
  { email: 'partner@farmanesia.com', password: 'partner123', role: 'PARTNER' }
];
```

## Standard Response Format

### Success Response
```json
{
  "success": true,
  "data": [...],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "isMock": false
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {...}
}
```

## Inventory APIs

### Stock Search API
**Endpoint**: `GET /api/inventory/stock/search`

**Parameters**:
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `search` (string): Search term for product name/SKU
- `lowStock` (boolean): Filter for low stock products
- `category` (string): Filter by product category
- `sortBy` (string): Sort field (name, stock, price)
- `sortOrder` (string): Sort direction (asc, desc)

**Example Request**:
```bash
curl "http://localhost:3000/api/inventory/stock/search?lowStock=true&page=1&limit=5"
```

**Example Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Paracetamol 500mg",
      "sku": "PAR-500",
      "stock": 5,
      "reorderPoint": 10,
      "price": 2500,
      "category": "Analgesic",
      "updatedAt": "2025-01-15T10:30:00Z"
    }
  ],
  "meta": {
    "total": 1,
    "page": 1,
    "limit": 5,
    "totalPages": 1,
    "isMock": false
  }
}
```

### Products API
**Endpoint**: `GET/POST/PUT/DELETE /api/inventory/products`

**GET Parameters**:
- `page`, `limit`: Pagination
- `search`: Product search
- `category`: Category filter
- `status`: Active/inactive filter

**POST Body**:
```json
{
  "name": "Product Name",
  "sku": "PROD-001",
  "category": "Category",
  "price": 10000,
  "stock": 100,
  "reorderPoint": 20,
  "supplier": "Supplier Name"
}
```

## POS APIs

### Invoice Management
**Endpoint**: `GET/POST /api/pos/invoices`

**Create Invoice (POST)**:
```json
{
  "customerId": 1,
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "price": 5000
    }
  ],
  "paymentMethod": "CASH",
  "discount": 0,
  "tax": 1100
}
```

### Invoice Payment
**Endpoint**: `POST /api/pos/invoices/[id]/payment`

**Payment Body**:
```json
{
  "paymentMethod": "CASH",
  "amountPaid": 11000,
  "change": 0
}
```

### Shift Management
**Endpoint**: `POST /api/pos/shifts/start`

**Start Shift Body**:
```json
{
  "openingBalance": 100000,
  "notes": "Opening shift for morning"
}
```

## Finance APIs

### Summary API
**Endpoint**: `GET /api/finance/summary-real-fixed`

**Response**:
```json
{
  "success": true,
  "data": {
    "totalRevenue": 5000000,
    "totalExpenses": 3000000,
    "netProfit": 2000000,
    "cashFlow": 1500000,
    "accountsReceivable": 500000,
    "accountsPayable": 300000
  },
  "meta": {
    "period": "2025-01",
    "currency": "IDR",
    "isMock": false
  }
}
```

### Ledger API
**Endpoint**: `GET/POST /api/finance/ledger`

**Journal Entry (POST)**:
```json
{
  "date": "2025-01-15",
  "reference": "INV-001",
  "description": "Sales transaction",
  "entries": [
    {
      "accountCode": "1-1001",
      "accountName": "Cash",
      "debit": 11000,
      "credit": 0
    },
    {
      "accountCode": "4-1001",
      "accountName": "Sales Revenue",
      "debit": 0,
      "credit": 10000
    },
    {
      "accountCode": "2-2001",
      "accountName": "Sales Tax Payable",
      "debit": 0,
      "credit": 1000
    }
  ]
}
```

## Admin APIs

### Staff Management
**Endpoint**: `GET/POST/PUT/DELETE /api/admin/staff`

**Create Staff (POST)**:
```json
{
  "name": "John Doe",
  "email": "john@farmanesia.com",
  "role": "PHARMACIST",
  "phone": "+6281234567890",
  "address": "Jakarta, Indonesia",
  "salary": 5000000,
  "startDate": "2025-01-15"
}
```

### Services Management
**Endpoint**: `GET/POST/PUT/DELETE /api/admin/services`

**Service Configuration (POST)**:
```json
{
  "name": "Prescription Service",
  "description": "Prescription processing and dispensing",
  "price": 5000,
  "duration": 15,
  "category": "PHARMACY"
}
```

## Analytics APIs

### Clinic Pharmacy Analytics
**Endpoint**: `GET /api/analytics/clinic-pharmacy`

**Response**:
```json
{
  "success": true,
  "data": {
    "prescriptionStats": {
      "total": 150,
      "completed": 140,
      "pending": 10
    },
    "revenueStats": {
      "prescriptionRevenue": 2500000,
      "otcRevenue": 1500000,
      "totalRevenue": 4000000
    },
    "topMedications": [
      {
        "name": "Paracetamol",
        "quantity": 100,
        "revenue": 250000
      }
    ]
  }
}
```

## Error Codes & Handling

### Common Error Codes
- `AUTH_REQUIRED`: Authentication needed
- `PERMISSION_DENIED`: Insufficient permissions
- `VALIDATION_ERROR`: Input validation failed
- `NOT_FOUND`: Resource not found
- `DATABASE_ERROR`: Database operation failed
- `TIMEOUT_ERROR`: Request timeout

### Error Handling Pattern
```typescript
try {
  // Database operation
  const result = await adapter.getData(params);
  return res.json({
    success: true,
    data: result.data,
    meta: { ...result.meta, isMock: false }
  });
} catch (error) {
  logger.error('API Error', { error, endpoint: req.url });
  
  // Fallback to mock data
  const mockData = getMockData();
  return res.json({
    success: true,
    data: mockData,
    meta: { isMock: true }
  });
}
```

## Rate Limiting & Performance

### Request Limits
- **General APIs**: 100 requests/minute per user
- **Search APIs**: 50 requests/minute per user
- **File Upload**: 10 requests/minute per user

### Performance Optimization
- **Pagination**: All list endpoints support pagination
- **Caching**: 5-minute cache for static data
- **Timeout**: 10-second timeout for all operations
- **Connection Pooling**: Max 5 concurrent database connections

## Testing & Validation

### API Testing Examples
```bash
# Test authentication
curl -X POST "http://localhost:3000/api/auth/signin" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@farmanesia.com","password":"admin123"}'

# Test inventory search
curl "http://localhost:3000/api/inventory/stock/search?page=1&limit=5"

# Test POS invoice creation
curl -X POST "http://localhost:3000/api/pos/invoices" \
  -H "Content-Type: application/json" \
  -d '{"customerId":1,"items":[{"productId":1,"quantity":2,"price":5000}]}'
```

### Response Validation
All API responses include:
- ✅ `success` boolean flag
- ✅ `data` object/array
- ✅ `meta` object with pagination info
- ✅ `isMock` flag indicating data source
- ✅ Proper HTTP status codes

## Migration Notes

### Prisma to Sequelize Changes
- **Query Syntax**: Updated from Prisma to Sequelize operators
- **Model Loading**: Dynamic model loading from `/models` directory
- **Connection Management**: Sequelize connection pooling
- **Error Handling**: Enhanced error handling with mock fallback

### Breaking Changes
- Response format standardized across all endpoints
- Authentication now required for all endpoints
- Mock data fallback added for resilience
- Timeout protection implemented

## Future API Enhancements

### Planned Features
1. **GraphQL Support**: Alternative to REST APIs
2. **Real-time APIs**: WebSocket support for live updates
3. **Bulk Operations**: Batch processing endpoints
4. **Advanced Filtering**: Complex query capabilities
5. **API Versioning**: Backward compatibility support

### Performance Improvements
- **Caching Layer**: Redis integration
- **CDN Integration**: Static asset delivery
- **Database Optimization**: Query performance tuning
- **Monitoring**: API performance metrics
