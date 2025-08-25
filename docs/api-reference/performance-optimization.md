# API Performance Optimization Guide

This document outlines the performance optimization strategies implemented in the FARMANESIA-EVO application to enhance API response times, reduce server load, and improve user experience.

## Core Components

### 1. Enhanced Cache Service

The `EnhancedCacheService` provides a sophisticated caching layer with the following features:

- **Configurable TTL (Time-To-Live)** for different types of data
- **Stale-While-Revalidate** pattern to serve stale data while fetching fresh data in background
- **Namespace-based cache organization** for logical data grouping
- **Automatic background refresh** before cache expiration
- **Cache persistence** for offline availability
- **Cache invalidation strategies** for data consistency
- **Memory management** with LRU (Least Recently Used) eviction policy
- **Performance metrics** for cache hit rates and response times

#### Usage Example

```typescript
import { enhancedCache } from '../services/enhanced-cache-service';

// Get from cache with default settings
const { data, expired, exists } = enhancedCache.get('my-key');

// Set with custom TTL
enhancedCache.set('my-key', myData, { ttl: 60000, namespace: 'customNamespace' });

// Invalidate specific namespace
enhancedCache.clearNamespace('productData');
```

### 2. API Service Enhancer

The `ApiServiceEnhancer` wraps the core `ApiService` and provides:

- **Smart caching strategies** based on endpoint patterns
- **Performance monitoring** of API calls with detailed metrics
- **Automatic retry logic** for failed requests
- **Background data fetching** for improved perceived performance
- **Circuit breaker integration** for resilience against service failures
- **Cache prewarming** for critical data

#### Usage Example

```typescript
import { apiEnhancer } from '../services/api-service-enhancer';

// Cached GET request with automatic stale-while-revalidate
const data = await apiEnhancer.get('/api/inventory/products', { category: 'medicine' });

// Invalidate cache for specific pattern
apiEnhancer.invalidateCache(/\/inventory\//);

// Reset circuit breakers
apiEnhancer.resetCircuitBreakers('inventory');

// Prewarm critical data on application startup
apiEnhancer.prewarmCache([
  { url: '/api/reference/currencies' },
  { url: '/api/inventory/categories' }
]);
```

### 3. Circuit Breaker Pattern

The circuit breaker pattern prevents cascading failures and provides resilience:

- **Automatic failure detection** with configurable thresholds
- **State transitions** (CLOSED → OPEN → HALF-OPEN) for gradual recovery
- **Service isolation** to prevent overloading failing dependencies
- **Statistics tracking** for monitoring and alerts
- **Exponential backoff** for retries

## Implementation Patterns

### Endpoint-Specific Caching Strategies

Different types of data require different caching strategies:

| Data Type | TTL | Persistence | Stale-While-Revalidate | Use Case |
|-----------|-----|-------------|------------------------|----------|
| Reference Data | 24h | Yes | Yes | Currency lists, constants, reference tables |
| User Data | 1m | No | No | User profiles, preferences |
| Finance Data | 10m | No | Yes | Financial summaries, transactions |
| Inventory Data | 15m | Yes | Yes | Product listings, stock levels |
| Clinic Data | 5m | No | Yes | Appointments, patient information |
| Analytics Data | 30m | Yes | Yes | Reports, dashboards, metrics |

### Performance Metrics

The system automatically collects and reports:

- **Average response time** per endpoint
- **P95 response time** (95th percentile)
- **Cache hit rates**
- **Circuit breaker status** by service
- **Memory usage** of cached data

This data is logged periodically and available via the `apiEnhancer.getPerformanceStats()` method.

## Best Practices

1. **Use ApiServiceEnhancer for all API calls**
   - Ensures consistent caching and performance monitoring

2. **Invalidate cache when data is modified**
   - After successful POST/PUT/DELETE operations to maintain data consistency

3. **Use appropriate cache namespaces**
   - Group related data for targeted invalidation

4. **Consider prewarm for critical startup data**
   - Load frequently accessed data during application initialization

5. **Monitor performance metrics**
   - Identify slow endpoints and optimization opportunities

6. **Reset circuit breakers during recovery**
   - Allow failed services to be retried after issues are resolved

## Configuration Options

The caching and circuit breaker behaviors can be customized in the `ApiServiceEnhancer.initializeCacheConfigs()` method:

- Adjust TTL values based on data volatility
- Enable/disable persistence for specific data types
- Configure refresh thresholds for background updates
- Set circuit breaker thresholds for different services

## Troubleshooting

### Common Issues

1. **Data appears stale despite updates**
   - Ensure cache is invalidated after mutations
   - Check namespace configurations

2. **Circuit breaker remains open**
   - Use `apiEnhancer.resetCircuitBreakers(serviceId)` to reset
   - Verify the underlying service is actually available

3. **Excessive memory usage**
   - Reduce cache TTL or maxSize for large response endpoints
   - Consider disabling persistence for large objects

4. **Network requests despite caching**
   - Verify the endpoint pattern matches a cache config
   - Check browser network tab for actual requests made

## Monitoring & Logging

The system automatically logs:

- Cache hit/miss rates
- Circuit breaker state changes
- Slow endpoints (P95 > 1000ms)
- Background refresh failures

Monitor the browser console during development for these insights.
