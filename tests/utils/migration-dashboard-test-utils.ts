import { NextApiRequest, NextApiResponse } from 'next';
import { createMocks } from 'node-mocks-http';
import { Session } from 'next-auth';
import { logger } from '../../lib/utils/logger';
import { PerformanceLog, PerformanceStats } from '../../services/api/performanceTrackerService';

/**
 * Test utility functions specific to migration dashboard API testing
 */

// Mock logger to avoid console output during tests
jest.mock('../../lib/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    child: jest.fn().mockImplementation(() => ({
      info: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn()
    }))
  }
}));

// Mock performance tracker service
jest.mock('../../services/api/performanceTrackerService', () => ({
  getPerformanceStats: jest.fn(),
  getPerformanceLogs: jest.fn(),
  resetPerformanceStats: jest.fn(),
  logPerformance: jest.fn()
}));

// Mock next-auth
jest.mock('next-auth/next', () => ({
  getServerSession: jest.fn()
}));

/**
 * Create mock Next.js API request and response objects with session for migration dashboard
 */
export function createMockMigrationDashboardRequest({
  method = 'GET',
  query = {},
  body = {},
  headers = {},
  cookies = {},
  session = null,
  requestId = 'test-request-id'
}: {
  method?: string;
  query?: Record<string, string | string[]>;
  body?: any;
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
  session?: Session | null;
  requestId?: string;
}) {
  // Default headers with admin user context
  const defaultHeaders = {
    'x-tenant-id': 'test-tenant',
    'x-request-id': requestId,
    ...headers
  };
  
  // Create mock request and response
  const { req, res } = createMocks<NextApiRequest, NextApiResponse>({
    method,
    query,
    body,
    headers: defaultHeaders,
    cookies
  });
  
  // Add request ID and session to request object
  req.requestId = requestId;
  
  // Mock the NextAuth session in the request
  if (session) {
    (req as any).session = session;
  }
  
  return { req, res };
}

/**
 * Generate a mock admin user session for testing protected endpoints
 */
export function createMockAdminSession(): Session {
  return {
    user: {
      id: 'admin-user-id',
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'ADMIN'
    },
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };
}

/**
 * Generate a mock regular user session for testing permission handling
 */
export function createMockRegularUserSession(): Session {
  return {
    user: {
      id: 'regular-user-id',
      name: 'Regular User',
      email: 'user@example.com',
      role: 'USER'
    },
    expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  };
}

/**
 * Generate a realistic set of mock performance statistics for testing
 */
export function createMockPerformanceStats(): PerformanceStats {
  return {
    prisma: {
      operations: 1250,
      errors: 12,
      avgTime: 87.3,
      maxTime: 542.1,
      totalTime: 109125.5
    },
    sequelize: {
      operations: 1250,
      errors: 5,
      avgTime: 65.8,
      maxTime: 387.9,
      totalTime: 82250.0
    }
  };
}

/**
 * Generate a realistic set of mock performance logs for testing
 */
export function createMockPerformanceLogs(count: number = 50): PerformanceLog[] {
  const logs: PerformanceLog[] = [];
  
  const now = new Date();
  for (let i = 0; i < count; i++) {
    // Create timestamp for each log entry, going back in time
    const timestamp = new Date(now.getTime() - i * 5 * 60 * 1000).toISOString();
    
    logs.push({
      timestamp,
      prismaTime: Math.round(Math.random() * 100 + 50),
      sequelizeTime: Math.round(Math.random() * 80 + 40),
      prismaErrors: Math.random() > 0.9 ? 1 : 0,
      sequelizeErrors: Math.random() > 0.95 ? 1 : 0,
      endpoint: `/api/${['users', 'products', 'orders', 'inventory'][Math.floor(Math.random() * 4)]}`,
      operation: ['findMany', 'findUnique', 'create', 'update'][Math.floor(Math.random() * 4)]
    });
  }
  
  return logs;
}

/**
 * Simulate various error conditions for testing error handling
 */
export function simulateErrorCondition(type: 'timeout' | 'database' | 'filesystem' | 'unauthorized' | 'validation') {
  switch (type) {
    case 'timeout':
      return new Error('Operation timed out after 5000ms');
    case 'database':
      return new Error('ECONNREFUSED: Unable to connect to database at localhost:5432');
    case 'filesystem':
      return new Error('ENOENT: File not found at /path/to/performance-stats.json');
    case 'unauthorized':
      const error = new Error('Unauthorized: Admin role required');
      (error as any).statusCode = 401;
      (error as any).errorCode = 'AUTH_ERROR';
      return error;
    case 'validation':
      const validationError = new Error('Invalid request parameters');
      (validationError as any).statusCode = 400;
      (validationError as any).errorCode = 'VALIDATION_ERROR';
      (validationError as any).data = { fields: ['page', 'pageSize'] };
      return validationError;
    default:
      return new Error('Unknown error occurred');
  }
}

/**
 * Helper to test pagination parameters in API responses
 */
export function validatePaginationMetadata(response: any, {
  page,
  pageSize,
  totalItems,
  totalPages
}: {
  page: number,
  pageSize: number,
  totalItems: number,
  totalPages: number
}) {
  expect(response.pagination).toBeDefined();
  expect(response.pagination.page).toBe(page);
  expect(response.pagination.pageSize).toBe(pageSize);
  expect(response.pagination.totalItems).toBe(totalItems);
  expect(response.pagination.totalPages).toBe(totalPages);
}

/**
 * Helper to test error response format
 */
export function validateErrorResponse(response: any, {
  statusCode,
  errorCode,
  message
}: {
  statusCode: number,
  errorCode: string,
  message?: string
}) {
  expect(response.success).toBe(false);
  expect(response.error).toBeDefined();
  expect(response.error.code).toBe(errorCode);
  if (message) {
    expect(response.error.message).toBe(message);
  }
}
