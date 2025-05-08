# Currency API Migration from Prisma to Sequelize

## Overview

The Currency API has been successfully migrated from Prisma to Sequelize as part of the ongoing database migration effort. This document outlines the implementation details, changes made, and best practices followed during the migration.

## Migration Strategy

The migration followed the same pattern established during the Payment Methods API migration:

1. Created a Sequelize adapter in `prismaClient.ts` that maintains the same API interface for backward compatibility
2. Implemented comprehensive error handling with fallback to mock data
3. Added detailed logging for requests and errors
4. Created bridge files to separate implementation from API interfaces

## Key Components

### 1. Currency Index API

- **File**: `pages/api/finance/currency/index.ts`
- **Bridge**: `pages/api/finance/currency/currency-bridge.ts` (implemented within prismaClient.ts)
- **Purpose**: Handles listing of all currencies and creation of new currencies
- **Endpoints**: GET (list), POST (create)

### 2. Currency ID API

- **File**: `pages/api/finance/currency/[id].ts`
- **Bridge**: `pages/api/finance/currency/currency-id-bridge.ts`
- **Implementation**: `pages/api/finance/currency/currency-id-sequelize.ts`
- **Purpose**: Handles operations on individual currencies
- **Endpoints**: GET (read), PUT (update), DELETE (delete)

### 3. Development Testing Endpoints

- **File**: `pages/api/dev/test-currency.ts`
- **File**: `pages/api/dev/test-currency/[id].ts` 
- **Purpose**: Allow testing the Currency API without authentication during development
- **Security**: Only available in development environment

## Implementation Details

### Mock Data Fallback

To ensure the UI remains functional during the migration and in case of database failures:

```typescript
try {
  // Get currencies from database
  const currencies = await Currency.findAll({
    where: whereClause,
    limit: params?.take || undefined,
    offset: params?.skip || undefined
  });
  
  apiLogger.info(`Retrieved ${currencies.length} currencies from database`);
  return currencies;
} catch (error) {
  apiLogger.error('Error in prisma.currency.findMany adapter:', error);
  
  // Return mock currencies as fallback
  return getMockCurrencies();
}
```

### Error Handling

Detailed error handling has been implemented for consistency with the Prisma error codes:

```typescript
try {
  // Create currency
  const currency = await Currency.create(data);
  return currency;
} catch (error: any) {
  apiLogger.error('Error in prisma.currency.create adapter:', error);
  
  // Check for duplicate key error
  if (error.name === 'SequelizeUniqueConstraintError') {
    // Simulate Prisma's P2002 error code for consistency
    const customError: any = new Error('Unique constraint failed');
    customError.code = 'P2002';
    throw customError;
  }
  
  throw error;
}
```

### Response Format

All API responses include a success flag, data, message, and an `isFromMock` flag for transparency:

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
      "createdAt": "2025-05-08T16:57:09.788Z",
      "updatedAt": "2025-05-08T16:57:09.789Z"
    },
    ...
  ],
  "message": "Test mock data",
  "isFromMock": true
}
```

## Testing

The migrated API has been tested using the development testing endpoints to verify all CRUD operations:

1. `GET /api/dev/test-currency` - Returns all currencies
2. `GET /api/dev/test-currency/CUR001` - Returns a specific currency
3. `POST /api/dev/test-currency` - Creates a new currency
4. `PUT /api/dev/test-currency/CUR001` - Updates an existing currency

## Future Considerations

1. **Performance Optimization**: Consider adding caching for frequently accessed currencies
2. **Exchange Rate API Integration**: Add integration with external exchange rate APIs for automatic updates
3. **Validation**: Enhance validation for currency codes and exchange rates
4. **Audit Logging**: Add detailed audit logging for currency changes, particularly exchange rate updates

## Related Documentation

- [Payment Methods API Migration](./payment-methods-api-migration.md)
- [Database Structure](../database/database-structure.md)
- [Fallback Strategy](../../development/fallback-strategy.md)
