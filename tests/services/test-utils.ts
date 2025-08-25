/**
 * Service Testing Utilities
 * 
 * Common utilities to assist with testing standardized services
 */

import { ApiService } from '../../services/api-service';
import { enhancedCache } from '../../services/enhanced-cache-service';
import { CircuitBreakerRegistry } from '../../services/circuit-breaker';

/**
 * Setup common mocks for service tests
 */
export function setupServiceTestMocks() {
  // Clear mocks
  jest.clearAllMocks();
  
  // Mock ApiService
  const mockApiService = ApiService.getInstance() as jest.Mocked<ApiService>;
  
  // Mock CircuitBreaker
  const mockCircuitBreaker = CircuitBreakerRegistry.getInstance() as jest.Mocked<CircuitBreakerRegistry>;
  
  // Setup default circuit breaker behavior
  (mockCircuitBreaker as any).getCircuitBreaker = jest.fn().mockReturnValue({
    getState: jest.fn().mockReturnValue('CLOSED'),
    execute: jest.fn().mockImplementation(async (cb) => cb()),
    reset: jest.fn()
  });
  
  // Mock performance API
  jest.spyOn(global, 'performance').mockImplementation(() => ({
    now: jest.fn().mockReturnValue(100),
    mark: jest.fn(),
    measure: jest.fn(),
    getEntries: jest.fn(),
    getEntriesByName: jest.fn(),
    getEntriesByType: jest.fn(),
    clearMarks: jest.fn(),
    clearMeasures: jest.fn(),
    toJSON: jest.fn()
  } as unknown as Performance));
  
  return {
    mockApiService,
    mockCircuitBreaker,
  };
}

/**
 * Create a mock cache hit
 * 
 * @param data The data to return from cache
 * @param isExpired Whether the cache entry should be considered expired
 */
export function mockCacheHit(data: any, isExpired = false) {
  (enhancedCache.get as jest.Mock).mockReturnValueOnce({
    exists: true,
    expired: isExpired,
    data: {
      data,
      success: true,
      metadata: {
        timestamp: Date.now() - (isExpired ? 3600000 : 60000) // Expired: 1 hour ago, Not expired: 1 minute ago
      }
    }
  });
}

/**
 * Create a mock cache miss
 */
export function mockCacheMiss() {
  (enhancedCache.get as jest.Mock).mockReturnValueOnce({
    exists: false,
    expired: false,
    data: null
  });
}

/**
 * Create a mock API error
 * 
 * @param status HTTP status code
 * @param code Error code
 * @param message Error message
 * @param details Additional error details
 */
export function mockApiError(
  status: number, 
  code: string, 
  message: string, 
  details?: Record<string, string>
) {
  return {
    response: {
      status,
      data: {
        code,
        message,
        ...(details ? { details } : {})
      }
    }
  };
}

/**
 * Create a mock network error
 * 
 * @param message Error message
 */
export function mockNetworkError(message = 'Network Error') {
  return {
    request: {},
    message
  };
}

/**
 * Create a mock pagination object
 * 
 * @param page Current page number
 * @param pageSize Items per page
 * @param total Total number of items
 */
export function createMockPagination(page = 1, pageSize = 25, total = 100) {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize)
  };
}

/**
 * Verify that cache was invalidated for specific paths
 * 
 * @param namespace The service namespace
 * @param paths The paths that should have been invalidated
 */
export function verifyCacheInvalidation(namespace: string, paths: string[]) {
  paths.forEach(path => {
    const fullNamespace = `${namespace}:${path}`;
    // Use expectAny to handle Jest matcher TypeScript errors
    const expectAny = expect as any;
    expectAny(enhancedCache.clearNamespace).toHaveBeenCalledWith(fullNamespace);
  });
}

/**
 * Create a mock date for consistent testing
 * 
 * @param daysOffset Number of days to offset from today (negative for past, positive for future)
 * @param returnFormat 'object' to return Date object, 'iso' for ISO string, 'date' for YYYY-MM-DD
 */
export function createMockDate(
  daysOffset = 0,
  returnFormat: 'object' | 'iso' | 'date' = 'date'
) {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  
  if (returnFormat === 'object') return date;
  if (returnFormat === 'iso') return date.toISOString();
  
  // YYYY-MM-DD format
  return date.toISOString().split('T')[0];
}
 
/**
 * Types for service test coverage data
 */
export interface CoverageData {
  total: CoverageMetrics;
  [key: string]: CoverageMetrics;
}

export interface CoverageMetrics {
  lines: CoverageMetric;
  statements: CoverageMetric;
  functions: CoverageMetric;
  branches: CoverageMetric;
}

export interface CoverageMetric {
  total: number;
  covered: number;
  skipped: number;
  pct: number;
}

export interface TestResult {
  name: string;
  passed: boolean;
  failures: number;
  duration: number;
  suitesCount: number;
  testsCount: number;
}

export interface TestResultsData {
  testResults: TestResult[];
  integrationTests?: {
    numTotal: number;
    numPassed: number;
    numFailed: number;
    passRate: number;
    tests: {
      name: string;
      status: 'passed' | 'failed';
      duration: number;
      error?: string;
    }[];
  };
}

/**
 * Load and return mock coverage data from the generated files
 */
export function loadMockCoverageData(): { coverageSummary: CoverageData; testResults: TestResultsData } {
  try {
    // In a real implementation, we would use fs.readFileSync here
    // But for tests, we'll mock the response
    return {
      coverageSummary: {
        total: {
          lines: { total: 1200, covered: 768, skipped: 0, pct: 64 },
          statements: { total: 1450, covered: 928, skipped: 0, pct: 64 },
          functions: { total: 320, covered: 211, skipped: 0, pct: 65.94 },
          branches: { total: 280, covered: 168, skipped: 0, pct: 60 }
        },
        'services/base-service.ts': {
          lines: { total: 150, covered: 141, skipped: 0, pct: 94 },
          statements: { total: 160, covered: 150, skipped: 0, pct: 94 },
          functions: { total: 25, covered: 24, skipped: 0, pct: 96 },
          branches: { total: 45, covered: 40, skipped: 0, pct: 89 }
        },
        'services/inventory-service.ts': {
          lines: { total: 320, covered: 291, skipped: 0, pct: 91 },
          statements: { total: 350, covered: 322, skipped: 0, pct: 92 },
          functions: { total: 45, covered: 40, skipped: 0, pct: 89 },
          branches: { total: 65, covered: 51, skipped: 0, pct: 78 }
        },
        'services/finance-service.ts': {
          lines: { total: 290, covered: 252, skipped: 0, pct: 87 },
          statements: { total: 315, covered: 277, skipped: 0, pct: 88 },
          functions: { total: 40, covered: 36, skipped: 0, pct: 90 },
          branches: { total: 60, covered: 46, skipped: 0, pct: 76 }
        },
        'services/clinic-service.ts': {
          lines: { total: 310, covered: 267, skipped: 0, pct: 86 },
          statements: { total: 335, covered: 285, skipped: 0, pct: 85 },
          functions: { total: 38, covered: 33, skipped: 0, pct: 87 },
          branches: { total: 58, covered: 43, skipped: 0, pct: 74 }
        }
      },
      testResults: {
        testResults: [
          {
            name: "BaseService",
            passed: true,
            failures: 0,
            duration: 0.89,
            suitesCount: 6,
            testsCount: 18
          },
          {
            name: "InventoryService",
            passed: true,
            failures: 0,
            duration: 1.23,
            suitesCount: 8,
            testsCount: 24
          },
          {
            name: "FinanceService",
            passed: false,
            failures: 1,
            duration: 1.05,
            suitesCount: 7,
            testsCount: 20
          },
          {
            name: "ClinicService",
            passed: true,
            failures: 0,
            duration: 1.11,
            suitesCount: 7,
            testsCount: 22
          },
          {
            name: "Integration Tests",
            passed: false,
            failures: 2,
            duration: 1.76,
            suitesCount: 3,
            testsCount: 6
          }
        ],
        integrationTests: {
          numTotal: 10,
          numPassed: 8,
          numFailed: 2,
          passRate: 80,
          tests: [
            { name: "prescription-to-payment", status: "passed", duration: 3200 },
            { name: "inventory-check-to-order", status: "passed", duration: 2800 },
            { name: "patient-registration-to-billing", status: "failed", duration: 4100, 
              error: "Timeout waiting for billing confirmation" },
            { name: "medicine-dispensing-workflow", status: "passed", duration: 2500 }
          ]
        }
      }
    };
  } catch (error) {
    console.error('Error loading mock coverage data:', error);
    throw error;
  }
}
