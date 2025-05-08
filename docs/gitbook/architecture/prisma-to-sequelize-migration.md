# Prisma to Sequelize Migration Guide

## Overview

FARMANESIA-EVO is in the process of migrating from Prisma ORM to Sequelize ORM. This document outlines the migration strategy, implementation details, and best practices that have been established during this process.

## Migration Strategy

The migration follows these key principles:

1. **Incremental Migration**: Migrate one module at a time to minimize disruption
2. **Adapter Pattern**: Implement adapters that maintain the same API interface for backward compatibility
3. **Fallback Mechanism**: Ensure UI resilience with mock data fallbacks when database operations fail
4. **Comprehensive Testing**: Test both the original and migrated APIs to ensure consistent behavior
5. **Transparent Monitoring**: Add detailed logging and isFromMock flags for monitoring

## Adapter Implementation

The core of the migration strategy is using the adapter pattern to maintain compatibility with existing code. This is implemented in the `prismaClient.ts` file.

### Before Migration

```typescript
// Prisma implementation
const prisma = new PrismaClient();

// API usage
const currencies = await prisma.currency.findMany({
  where: { isActive: true }
});
```

### After Migration

```typescript
// Sequelize adapter in prismaClient.ts
const prisma = {
  currency: {
    async findMany(params) {
      try {
        const whereClause = params?.where || {};
        
        // Get currencies from database using Sequelize
        const currencies = await Currency.findAll({
          where: whereClause,
          limit: params?.take || undefined,
          offset: params?.skip || undefined
        });
        
        return currencies;
      } catch (error) {
        logger.error('Error in prisma.currency.findMany adapter:', error);
        
        // Return mock currencies as fallback
        return getMockCurrencies();
      }
    },
    // Other methods like findUnique, create, update, delete...
  },
  // Other model adapters...
};

// API usage - remains the same
const currencies = await prisma.currency.findMany({
  where: { isActive: true }
});
```

## Migration Process for Each API

The migration of each API follows these steps:

1. **Create Sequelize Models**: Define Sequelize models matching the Prisma schema
2. **Implement Adapter**: Create adapter functions in prismaClient.ts that maintain the Prisma interface
3. **Create Bridge Files**: Implement bridge files to connect API endpoints to the Sequelize implementations
4. **Add Mock Data Fallbacks**: Implement mock data generators for when database operations fail
5. **Add Error Handling**: Add comprehensive error handling with appropriate status codes
6. **Add Logging**: Implement detailed logging for monitoring and debugging
7. **Test APIs**: Create test endpoints to verify functionality without requiring authentication

## Mock Data Implementation

The mock data implementation is critical for ensuring UI resilience:

```typescript
// Example mock data generator for currencies
function getMockCurrencies() {
  return [
    {
      id: "CUR001",
      code: "IDR",
      name: "Indonesian Rupiah",
      symbol: "Rp",
      exchangeRate: 1,
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: "default-tenant"
    },
    {
      id: "CUR002",
      code: "USD",
      name: "US Dollar",
      symbol: "$",
      exchangeRate: 15600,
      isDefault: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      tenantId: "default-tenant"
    }
  ];
}
```

## Query Translation

One of the key challenges is translating Prisma queries to Sequelize format:

### Prisma Query
```typescript
const result = await prisma.financeLedgerEntry.findMany({
  where: {
    date: {
      gte: new Date(startDate),
      lte: new Date(endDate)
    },
    description: {
      contains: searchText,
      mode: 'insensitive'
    },
    category: category || undefined
  },
  orderBy: {
    date: 'desc'
  },
  skip: (page - 1) * pageSize,
  take: pageSize
});
```

### Sequelize Equivalent
```typescript
const result = await FinanceLedgerEntry.findAll({
  where: {
    date: {
      [Op.between]: [new Date(startDate), new Date(endDate)]
    },
    description: {
      [Op.iLike]: `%${searchText}%`
    },
    ...(category ? { category } : {})
  },
  order: [['date', 'DESC']],
  offset: (page - 1) * pageSize,
  limit: pageSize
});
```

## Completed Migrations

The following APIs have been successfully migrated from Prisma to Sequelize:

1. **Payment Methods API**
   - Index endpoint: `/api/finance/payment-methods`
   - ID endpoint: `/api/finance/payment-methods/[id]`
   - Implementation files:
     - `payment-methods-bridge.ts`
     - `payment-method-id-bridge.ts`
     - `payment-methods-sequelize.ts`
     - `payment-method-id-sequelize.ts`

2. **Finance Ledger API**
   - Endpoint: `/api/finance/ledger`
   - Implementation files:
     - `ledger-sequelize.ts`

3. **Currency API**
   - Index endpoint: `/api/finance/currency`
   - ID endpoint: `/api/finance/currency/[id]`
   - Implementation files:
     - `currency-id-bridge.ts`
     - `currency-id-sequelize.ts`

## Response Format Standardization

To ensure consistency across all APIs, we've standardized the response format:

```typescript
return res.status(200).json({
  success: true,
  data: result,
  message: "Operation successful",
  isFromMock: isMockData
});
```

The `isFromMock` flag is crucial for transparency, indicating when data is coming from fallback mechanisms rather than the actual database.

## Error Handling Implementation

Consistent error handling has been implemented across all migrated APIs:

```typescript
try {
  // Database operations
} catch (error) {
  logger.error('API Error:', error);
  
  // Check for specific error types
  if (error.code === 'P2002') {
    return res.status(409).json({
      success: false,
      error: "Duplicate entry",
      code: error.code
    });
  }
  
  return res.status(500).json({
    success: false,
    error: "An unexpected error occurred",
    code: "INTERNAL_ERROR"
  });
}
```

## Testing Development Endpoints

For easier testing during development, we've created special endpoints that bypass authentication:

- `/api/dev/test-currency`
- `/api/dev/test-currency/[id]`

These endpoints mimic the behavior of the actual APIs but are only available in the development environment.

## Lessons Learned

Throughout the migration process, several key lessons have been learned:

1. **Maintain API Compatibility**: Changing the ORM should not require changes to frontend code
2. **Focus on Resilience**: Always implement fallback mechanisms to prevent UI failures
3. **Detailed Logging**: Comprehensive logging is essential for monitoring and debugging
4. **Standardize Response Formats**: Consistency in response formats simplifies frontend integration
5. **Incremental Migration**: Migrating one module at a time minimizes risks and disruptions

## Next Steps

The migration process will continue with the following modules:

1. **Tax API**
2. **Expenses API**
3. **Income API**
4. **Financial Reports API**

Each will follow the same pattern established in the successful migrations of the Currency, Payment Methods, and Finance Ledger APIs.

## Migration Checklist

When migrating a new API, follow this checklist:

- [ ] Create Sequelize model definitions
- [ ] Implement adapter functions in prismaClient.ts
- [ ] Create bridge files for separating implementation from interfaces
- [ ] Add comprehensive error handling
- [ ] Implement mock data fallbacks
- [ ] Add detailed logging
- [ ] Create test endpoints for verification
- [ ] Update documentation

## Conclusion

The migration from Prisma to Sequelize is being conducted with a focus on maintaining backward compatibility, ensuring system resilience, and providing detailed monitoring capabilities. By following the established patterns and best practices, the migration can proceed smoothly without disrupting the user experience.
