/**
 * API Testing Utilities
 * 
 * Common utilities and helpers for testing API endpoints
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { createMocks } from 'node-mocks-http';
import { Session } from 'next-auth';
import { jwt } from 'next-auth/jwt';

// Mock Next.js API route request and response
interface MockAPIResponse {
  req: NextApiRequest;
  res: NextApiResponse;
  json: () => any;
  status: number;
}

interface CreateMockRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  query?: Record<string, string | string[]>;
  body?: any;
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
  session?: Partial<Session>;
}

/**
 * Create mock API request and response objects
 */
export function createMockAPIRequest({
  method = 'GET',
  query = {},
  body = {},
  headers = {},
  cookies = {},
  session = null
}: CreateMockRequestOptions = {}): MockAPIResponse {
  // Create basic request/response mocks
  const { req, res } = createMocks({
    method,
    query,
    body,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    },
    cookies
  });

  // Attach session if provided
  if (session) {
    (req as any).session = session;
  }

  // Create getServerSession mock if session provided
  if (session) {
    jest.mock('next-auth', () => ({
      getServerSession: jest.fn(() => Promise.resolve(session))
    }));
  } else {
    jest.mock('next-auth', () => ({
      getServerSession: jest.fn(() => Promise.resolve(null))
    }));
  }

  // Enhance response with easier access to response data
  const mockResponse = {
    req,
    res,
    status: res.statusCode,
    json: () => res._getJSONData()
  };

  return mockResponse;
}

/**
 * Create a mock user session for authentication testing
 */
export function createMockSession({
  userId = '123',
  email = 'test@example.com',
  name = 'Test User',
  role = 'user',
  tenantId = 'tenant-123',
  expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
}: {
  userId?: string;
  email?: string;
  name?: string;
  role?: string;
  tenantId?: string;
  expires?: string;
} = {}): Session {
  return {
    user: { id: userId, name, email, role },
    expires,
    tenantId,
    accessToken: 'mock-access-token',
    error: null
  } as unknown as Session;
}

/**
 * Create a mock tenant context
 */
export function createMockTenantContext(tenantId = 'tenant-123', features: string[] = []) {
  return {
    tenantId,
    features,
    config: {
      currency: 'IDR',
      locale: 'id-ID',
      timezone: 'Asia/Jakarta'
    }
  };
}

/**
 * Create a mock JWT token
 */
export function createMockJWT(payload = {}, secret = 'test-secret') {
  return jwt.encode({
    token: {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60,
      jti: 'mock-token-id',
    },
    secret
  });
}

/**
 * Mock database connection and methods
 */
export function mockDatabaseConnection() {
  jest.mock('../../server/database/connection', () => {
    return {
      getDatabase: jest.fn().mockResolvedValue({
        query: jest.fn().mockImplementation((sql, params) => {
          // Default empty result
          return Promise.resolve({ rows: [] });
        }),
        transaction: jest.fn().mockImplementation(async (callback) => {
          return await callback({
            query: jest.fn().mockResolvedValue({ rows: [] })
          });
        })
      })
    };
  });
}

/**
 * Mock Sequelize models
 */
export function mockSequelizeModel(modelName: string, mockData: any[] = []) {
  const mockModel = {
    findAll: jest.fn().mockResolvedValue(mockData),
    findOne: jest.fn().mockResolvedValue(mockData[0] || null),
    findByPk: jest.fn().mockResolvedValue(mockData[0] || null),
    create: jest.fn().mockImplementation(data => Promise.resolve({ ...data, id: 'new-id' })),
    update: jest.fn().mockResolvedValue([1]),
    destroy: jest.fn().mockResolvedValue(1),
    count: jest.fn().mockResolvedValue(mockData.length),
    bulkCreate: jest.fn().mockImplementation(items => 
      Promise.resolve(items.map((item, i) => ({ ...item, id: `bulk-${i}` })))
    )
  };

  jest.mock(`../../server/sequelize/models/${modelName}`, () => mockModel);
  
  return mockModel;
}

/**
 * Create a mock API handler for testing middleware and request handling
 */
export function createMockApiHandler(middleware: any, handler: any) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      // Apply middleware
      await middleware(req, res, () => {});
      
      // If middleware didn't end the response, call the handler
      if (!res.writableEnded) {
        await handler(req, res);
      }
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
}

/**
 * Wait for a specific time period (useful for async tests)
 */
export function wait(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Mock CircuitBreaker and ApiService for testing
 */
export function mockApiService() {
  jest.mock('../../services/api-service', () => {
    const originalModule = jest.requireActual('../../services/api-service');
    
    return {
      ...originalModule,
      ApiService: {
        getInstance: jest.fn().mockReturnValue({
          get: jest.fn().mockImplementation((url) => Promise.resolve({})),
          post: jest.fn().mockImplementation((url, data) => Promise.resolve({})),
          put: jest.fn().mockImplementation((url, data) => Promise.resolve({})),
          delete: jest.fn().mockImplementation((url) => Promise.resolve({})),
          getCircuitBreakerStatus: jest.fn().mockReturnValue('CLOSED'),
          resetCircuitBreaker: jest.fn()
        })
      }
    };
  });
}

/**
 * Create a mock axios instance for testing
 */
export function mockAxios() {
  jest.mock('axios', () => {
    return {
      create: jest.fn().mockReturnValue({
        get: jest.fn().mockResolvedValue({ data: {} }),
        post: jest.fn().mockResolvedValue({ data: {} }),
        put: jest.fn().mockResolvedValue({ data: {} }),
        delete: jest.fn().mockResolvedValue({ data: {} }),
        interceptors: {
          request: { use: jest.fn(), eject: jest.fn() },
          response: { use: jest.fn(), eject: jest.fn() }
        }
      }),
      interceptors: {
        request: { use: jest.fn(), eject: jest.fn() },
        response: { use: jest.fn(), eject: jest.fn() }
      },
      get: jest.fn().mockResolvedValue({ data: {} }),
      post: jest.fn().mockResolvedValue({ data: {} }),
      put: jest.fn().mockResolvedValue({ data: {} }),
      delete: jest.fn().mockResolvedValue({ data: {} })
    };
  });
}

/**
 * Helper to verify API response format
 */
export function expectStandardApiResponse(response: any) {
  expect(response).toHaveProperty('success');
  expect(response).toHaveProperty('data');
  expect(response).toHaveProperty('message');
  expect(response).toHaveProperty('metadata');
}

/**
 * Helper to verify pagination format
 */
export function expectPaginationFormat(response: any) {
  expect(response.metadata).toHaveProperty('pagination');
  expect(response.metadata.pagination).toHaveProperty('page');
  expect(response.metadata.pagination).toHaveProperty('pageSize');
  expect(response.metadata.pagination).toHaveProperty('totalItems');
  expect(response.metadata.pagination).toHaveProperty('totalPages');
}

/**
 * Helper to verify error format
 */
export function expectErrorFormat(response: any) {
  expect(response).toHaveProperty('success', false);
  expect(response).toHaveProperty('error');
  expect(response.error).toHaveProperty('message');
  expect(response.error).toHaveProperty('code');
}
