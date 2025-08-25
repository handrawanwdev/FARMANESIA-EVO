# Standardized Services Documentation

This document outlines the standardized service implementation pattern adopted across the FARMANESIA-EVO project. All module-specific services follow this consistent architecture to ensure maintainability, performance, and reliability.

## Architecture Overview

The service architecture follows a layered approach:

1. **Base Service Layer**: Provides common functionality for all services
2. **Module-Specific Services**: Extend the base service with domain-specific methods
3. **API Service Layer**: Handles HTTP communication with APIs
4. **Cache Service Layer**: Manages data caching strategies
5. **Circuit Breaker Layer**: Ensures system resilience

## BaseService

The `BaseService` class provides a standard implementation that all module services should extend to ensure consistent patterns and behavior.

### Key Features

- **Standardized CRUD Operations**: Common get, create, update, delete methods
- **Consistent Error Handling**: Uniform error reporting across all services
- **Built-in Caching**: Intelligent caching with TTL and stale-while-revalidate
- **Circuit Breaker Integration**: Automatic protection against cascading failures
- **Performance Metrics**: Built-in timing and monitoring
- **Event System**: Pub/sub for service events (cache hits, errors, etc.)

### BaseService API

```typescript
class BaseService<T = any> {
  // Core CRUD methods
  protected async get<R>(path: string, params?: Record<string, any>, options?: object): Promise<ServiceResponse<R>>;
  protected async create<R>(path: string, data: any, options?: object): Promise<ServiceResponse<R>>;
  protected async update<R>(path: string, id: string, data: any, options?: object): Promise<ServiceResponse<R>>;
  protected async delete<R>(path: string, id: string, options?: object): Promise<ServiceResponse<R>>;
  
  // Event management
  public onEvent(eventName: string, handler: (payload: any) => void): () => void;
  protected emitEvent(eventName: string, payload: any): void;
  
  // Cache management
  protected invalidateCache(pathPattern: string): void;
  
  // Service status and management
  public getStatus(): { isInitialized: boolean, namespace: string, circuitBreakerStatus: string };
  public reset(): void;
}
```

### Standardized Response Format

All service methods return responses in a consistent format:

```typescript
interface ServiceResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    isFromCache?: boolean;
    isFallback?: boolean;
    pagination?: {
      page: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
    timestamp?: number;
    processingTime?: number;
  };
}
```

## Module-Specific Services

### InventoryService

The `InventoryService` extends `BaseService` and provides inventory-specific functionality including product management, stock movements, and inventory reporting.

#### Key Features

- Product CRUD operations
- Stock movement tracking
- Low stock and expiry monitoring
- Barcode search functionality
- Stock value reporting

#### Usage Example

```typescript
// Get the singleton instance
const inventoryService = InventoryService.getInstance();

// Get products with filtering
const products = await inventoryService.getProducts({ 
  category: 'medications',
  lowStock: true,
  page: 1,
  pageSize: 20
});

// Create a stock movement
await inventoryService.createStockMovement({
  productId: 'product-123',
  quantity: 10,
  type: 'in',
  reason: 'Purchase',
  notes: 'Received from supplier ABC',
  date: new Date().toISOString()
});
```

### FinanceService

The `FinanceService` extends `BaseService` and provides finance-specific functionality including transaction management, ledger entries, and financial reporting.

#### Key Features

- Transaction CRUD operations
- Ledger entry management
- Financial summary and reporting
- Income vs expense analysis
- Cash flow projections

#### Usage Example

```typescript
// Get the singleton instance
const financeService = FinanceService.getInstance();

// Get financial summary
const summary = await financeService.getSummary({
  startDate: '2023-01-01',
  endDate: '2023-12-31',
  includeMonthlyComparison: true
});

// Create a transaction
await financeService.createTransaction({
  type: 'income',
  amount: 150.00,
  description: 'Patient payment',
  date: new Date().toISOString(),
  status: 'completed'
});
```

### ClinicService

The `ClinicService` extends `BaseService` and provides clinic-specific functionality including patient management, appointment scheduling, and medical records.

#### Key Features

- Patient CRUD operations
- Appointment scheduling
- Medical record management
- Doctor scheduling and availability
- Clinic statistics and reporting

#### Usage Example

```typescript
// Get the singleton instance
const clinicService = ClinicService.getInstance();

// Get patients with filtering
const patients = await clinicService.getPatients({
  search: 'John',
  sortBy: 'name',
  sortOrder: 'asc'
});

// Create an appointment
await clinicService.createAppointment({
  patientId: 'patient-123',
  doctorId: 'doctor-456',
  date: '2023-05-15',
  timeSlot: '09:00',
  duration: 30,
  status: 'scheduled',
  type: 'follow-up'
});
```

## Advanced Features

### Caching

All services use the `EnhancedCacheService` for intelligent caching:

- **TTL-based Caching**: Default TTL is configurable per service
- **Stale-While-Revalidate**: Continue serving stale data while fetching fresh data
- **Namespace Isolation**: Cache segregation by service and endpoint
- **Invalidation Patterns**: Smart cache invalidation on data mutations
- **LRU Eviction**: Prevent memory issues with least-recently-used eviction

### Circuit Breaker

Services incorporate the circuit breaker pattern to prevent cascading failures:

- **Automatic Trip**: Breakers trip after configurable failure thresholds
- **Half-Open State**: Gradual recovery with trial requests
- **Fallback Mechanism**: Automatic fallback to cached data when breakers trip
- **Reset Capabilities**: Manual and automatic breaker resets

### Event System

Services provide an event system for monitoring and reacting to service activities:

- **Cache Events**: Monitor cache hits, misses, and invalidations
- **API Events**: Track API successes and failures
- **Resource Events**: React to resource creations, updates, and deletions

## Best Practices

### Service Instantiation

Always use the singleton pattern to instantiate services:

```typescript
// Correct
const inventoryService = InventoryService.getInstance();

// Incorrect - don't create new instances
const wrongService = new InventoryService(); // This won't work, constructor is private
```

### Error Handling

All service methods return a standardized response format. Always check `success` before using data:

```typescript
const response = await inventoryService.getProducts();
if (response.success) {
  // Use response.data
} else {
  // Handle error using response.error
  console.error(`Error: ${response.error?.code} - ${response.error?.message}`);
}
```

### Invalidating Cache

When creating or updating resources that affect lists, make sure to invalidate related caches:

```typescript
// This is handled automatically by the service methods, but if you need manual control:
inventoryService.invalidateCache('products');
```

### Performance Optimization

Use the cache options to optimize for your specific use case:

```typescript
// Force fresh data
const freshProducts = await inventoryService.getProducts({}, { 
  forceFresh: true 
});

// Use custom cache key for complex queries
const customCachedProducts = await inventoryService.getProducts({
  category: 'special',
  complex: 'query'
}, { 
  customCacheKey: 'special-products-list' 
});
```

## Migration Guide

When migrating existing code to use the new standardized services:

1. Replace direct API calls with appropriate service method calls
2. Update response handling to check `success` property first
3. Remove manual caching logic as it's now handled by the service
4. Remove manual error handling boilerplate code
5. Update UI components to handle standardized response formats

### Before

```typescript
// Direct API call example
const fetchProducts = async () => {
  try {
    const response = await axios.get('/api/inventory/products', { params: { category: 'medications' } });
    return response.data;
  } catch (error) {
    console.error('Failed to fetch products', error);
    return [];
  }
};
```

### After

```typescript
// Using standardized service
const fetchProducts = async () => {
  const response = await inventoryService.getProducts({ category: 'medications' });
  if (!response.success) {
    console.error(`Failed to fetch products: ${response.error?.message}`);
    return [];
  }
  return response.data.products;
};
```
