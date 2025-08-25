# Standardized Service Tests

This directory contains test templates and utilities for testing the standardized service implementations across FARMANESIA-EVO modules. These tests ensure that our service layer is reliable, performs as expected, and handles errors gracefully.

## Test Structure

### Base Service Tests

The `base-service.test.ts` file contains tests for the core functionality provided by the `BaseService` class, including:

- HTTP methods (GET, POST, PUT, DELETE)
- Caching behavior and invalidation
- Error handling and fallbacks
- Event system
- Circuit breaker integration

### Module-Specific Service Tests

Each module has its own service test file:

- `inventory-service.test.ts`: Tests for inventory management capabilities
- `finance-service.test.ts`: Tests for financial operations
- `clinic-service.test.ts`: Tests for clinic and patient management

### Test Utilities

The `test-utils.ts` file provides helper functions to reduce code duplication across tests, including:

- `setupServiceTestMocks()`: Configures common mocks (ApiService, CircuitBreaker, etc.)
- `mockCacheHit()` / `mockCacheMiss()`: Simulates cache behavior
- `mockApiError()` / `mockNetworkError()`: Creates standardized error objects
- `verifyCacheInvalidation()`: Validates that cache was properly invalidated
- `createMockPagination()`: Generates pagination objects for testing
- `createMockDate()`: Creates dates for consistent testing

## Running Tests

Tests can be run using Jest with the following commands:

```bash
# Run all service tests
npm test tests/services

# Run a specific service test
npm test tests/services/inventory-service.test.ts
```

## Best Practices

When writing additional tests for services:

1. **Isolated Testing**: Mock all external dependencies (API, cache, etc.)
2. **Complete Coverage**: Test success cases, error cases, and edge cases
3. **Clear Assertions**: Make assertions specific and descriptive
4. **Consistent Mocking**: Use the utility functions for consistent mocking
5. **Test Event Handling**: Verify that events are properly emitted and handled

## Test Coverage

These tests cover:

- Core CRUD operations
- API request formatting
- Response parsing and formatting
- Cache usage and invalidation
- Error handling and recovery
- Event system functionality
- Performance metrics collection
- Offline fallback behavior

## Extending Tests

When adding new methods to services:

1. Create corresponding test cases in the appropriate service test file
2. Mock all external dependencies using the test utilities
3. Test both success and error paths
4. Verify cache behavior if applicable
5. Ensure event emissions are properly tested
