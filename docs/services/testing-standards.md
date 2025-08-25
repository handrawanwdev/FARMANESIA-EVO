# Service Testing Standards

This document outlines the standardized approach for testing services in FARMANESIA-EVO.

## Test Structure Overview

All services should have comprehensive tests covering:

1. **Core functionality** - Basic CRUD operations
2. **Error handling** - Proper handling of API errors, validation issues, and network failures
3. **Caching behavior** - Cache hits, misses, and invalidation
4. **Performance tracking** - Proper usage of performance metrics
5. **Circuit breaker integration** - Fallbacks and recovery

## Test Template Guide

### Test Setup

Every service test should include this basic structure:

```typescript
describe('ServiceName', () => {
  let service: ServiceName;
  let mockApiService: jest.Mocked<ApiService>;
  let mockCircuitBreaker: jest.Mocked<CircuitBreakerRegistry>;
  
  beforeEach(() => {
    // Use our utility function to set up mocks
    const { mockApiService: apiMock, mockCircuitBreaker: breakerMock } = setupServiceTestMocks();
    mockApiService = apiMock;
    mockCircuitBreaker = breakerMock;
    
    // Create service instance
    service = ServiceName.getInstance();
  });
  
  // Test cases go here...
});
```

### Standard Method Tests

For each service method, include these test cases:

1. **Success case** - Test the happy path with proper API response
2. **Cache behavior** - Test both cache hit and miss scenarios
3. **Error handling** - Test API errors, network errors, and validation errors
4. **Parameter handling** - Test with different parameter combinations
5. **Cache invalidation** - Verify cache is properly invalidated when needed

### Example Method Test Structure

```typescript
describe('methodName', () => {
  it('should retrieve data successfully from API', async () => {
    // Mock API response
    mockApiService.get.mockResolvedValueOnce(mockData);
    
    // Call the method
    const result = await service.methodName(params);
    
    // Verify results
    expect(result.success).toBeTruthy();
    expect(result.data).toEqual(mockData);
    expect(mockApiService.get).toHaveBeenCalledWith(expectedPath, expectedParams, undefined);
  });

  it('should return data from cache when available', async () => {
    // Setup cache hit
    mockCacheHit(mockData);
    
    // Call the method
    const result = await service.methodName(params);
    
    // Verify cache was used
    expect(result.metadata?.isFromCache).toBeTruthy();
    expect(mockApiService.get).not.toHaveBeenCalled();
  });

  // More test cases...
});
```

## Testing Utilities

Use the provided test utilities in `tests/services/test-utils.ts`:

- `setupServiceTestMocks()`: Set up common mocks
- `mockCacheHit()`: Simulate cache hit
- `mockCacheMiss()`: Simulate cache miss
- `mockApiError()`: Generate API error responses
- `mockNetworkError()`: Generate network error
- `verifyCacheInvalidation()`: Check cache invalidation

## Integration Testing

When testing interactions between services:

1. Mock all API calls
2. Test complete workflows across modules
3. Ensure consistent error handling
4. Verify cross-module cache invalidation

## Running Tests

Use the test runner script:

```bash
# Run all service tests
node scripts/run-service-tests.js

# Run specific service tests
node scripts/run-service-tests.js inventory

# Run integration tests
node scripts/run-service-tests.js -i

# Run with coverage
node scripts/run-service-tests.js -c
```

## Test Coverage Requirements

New services must include tests that cover:

- ✅ All public methods
- ✅ Error handling for each method
- ✅ Cache behavior for cacheable methods
- ✅ Edge cases (empty results, null inputs, etc.)
- ✅ Proper event emission
- ✅ Performance tracking

## Best Practices

1. **Test isolation**: Ensure tests do not depend on other tests
2. **Mock external dependencies**: Never make actual API calls in tests
3. **Test both success and failure paths**: Always test error handling
4. **Match test complexity to code complexity**: More complex methods need more test cases
5. **Reset mocks between tests**: Use `beforeEach` to clear and reset mocks

## Extending for Custom Services

When creating a new service that follows the standard pattern:

1. Create a new test file based on existing templates
2. Customize tests for service-specific methods and behaviors
3. Reuse test utilities for common functionality
4. Include integration tests if the service interacts with other services

## Example: Testing a New Service

For a new `NotificationService`:

```typescript
import { NotificationService } from '../../services/notification-service';
import { ApiService } from '../../services/api-service';
import { setupServiceTestMocks, mockCacheHit, mockApiError } from '../test-utils';

describe('NotificationService', () => {
  let notificationService: NotificationService;
  let mockApiService: jest.Mocked<ApiService>;
  
  beforeEach(() => {
    const { mockApiService: apiMock } = setupServiceTestMocks();
    mockApiService = apiMock;
    notificationService = NotificationService.getInstance();
  });
  
  describe('getNotifications', () => {
    it('should retrieve notifications successfully', async () => {
      // Test implementation
    });
    
    // More tests...
  });
  
  // More method tests...
});
```
