import { NextApiRequest, NextApiResponse } from 'next';
import { createMocks } from 'node-mocks-http';
import { DatabaseService } from '@/services/database-service';

/**
 * Create mocked request and response objects for API testing
 */
export function createMockRequestResponse(options: {
  method: string;
  query?: Record<string, string | string[]>;
  body?: any;
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
}) {
  const { method, query = {}, body = {}, headers = {}, cookies = {} } = options;
  
  // Add default auth headers for testing
  const defaultHeaders = {
    'x-tenant-id': 'test-tenant',
    'authorization': 'Bearer test-token',
    ...headers
  };
  
  return createMocks<NextApiRequest, NextApiResponse>({
    method,
    query,
    body,
    headers: defaultHeaders,
    cookies
  });
}

/**
 * Create a mock database service for testing
 */
export function createMockDatabaseService() {
  // Create a mock database service
  const mockDb = {
    query: jest.fn(),
    getById: jest.fn(),
    insert: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    transaction: jest.fn()
  };
  
  // Setup default implementations
  mockDb.query.mockImplementation(() => []);
  mockDb.getById.mockImplementation(() => null);
  mockDb.insert.mockImplementation((table, data) => ({ ...data, id: 'test-id' }));
  mockDb.update.mockImplementation(() => true);
  mockDb.delete.mockImplementation(() => true);
  mockDb.transaction.mockImplementation(async (fn) => {
    try {
      const result = await fn(mockDb);
      return { data: result, error: null };
    } catch (error) {
      return { data: null, error };
    }
  });
  
  return mockDb as unknown as DatabaseService;
}

/**
 * Create a mock API context for testing
 */
export function createMockApiContext(overrides = {}) {
  return {
    tenantId: 'test-tenant',
    userId: 'test-user',
    db: createMockDatabaseService(),
    ...overrides
  };
}

/**
 * Mock authentication middleware for testing
 */
export const mockAuthenticateUser = jest.fn().mockImplementation(() => ({
  id: 'test-user',
  name: 'Test User',
  email: 'test@example.com',
  role: 'ADMIN',
  tenantId: 'test-tenant'
}));

/**
 * Mock authorization middleware for testing
 */
export const mockIsAuthorized = jest.fn().mockImplementation(() => true);

// Mock the auth middleware
jest.mock('@/middleware/auth', () => ({
  authenticateUser: (...args: any[]) => mockAuthenticateUser(...args),
  isAuthorized: (...args: any[]) => mockIsAuthorized(...args)
}));
