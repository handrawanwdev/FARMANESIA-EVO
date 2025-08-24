import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { performanceLogsHandler } from '../../../pages/api/admin/performance-logs';
import { 
  createMockMigrationDashboardRequest, 
  createMockAdminSession, 
  createMockRegularUserSession, 
  createMockPerformanceLogs, 
  simulateErrorCondition,
  validatePaginationMetadata,
  validateErrorResponse
} from '../../utils/migration-dashboard-test-utils';
import * as performanceTrackerService from '../../../services/api/performanceTrackerService';

// Mock the necessary modules
jest.mock('next-auth/next');
jest.mock('../../../services/api/performanceTrackerService');

describe('Performance Logs API Endpoint', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default mock implementation
    (getServerSession as jest.Mock).mockResolvedValue(createMockAdminSession());
    (performanceTrackerService.getPerformanceLogs as jest.Mock).mockResolvedValue({
      logs: createMockPerformanceLogs(50),
      recentRequests: []
    });
  });

  it('should return performance logs with pagination for admin users', async () => {
    // Arrange
    const mockLogs = createMockPerformanceLogs(50);
    (performanceTrackerService.getPerformanceLogs as jest.Mock).mockResolvedValue({
      logs: mockLogs,
      recentRequests: []
    });

    const { req, res } = createMockMigrationDashboardRequest({
      query: { page: '1', pageSize: '10' },
      session: createMockAdminSession()
    });

    // Act
    await performanceLogsHandler(req as NextApiRequest, res as NextApiResponse);

    // Assert
    expect(res._getStatusCode()).toBe(200);
    const responseData = JSON.parse(res._getData());
    expect(responseData.success).toBe(true);
    expect(responseData.data.logs.length).toBe(10);
    expect(responseData.isMock).toBeFalsy();
    validatePaginationMetadata(responseData, {
      page: 1,
      pageSize: 10,
      totalItems: 50,
      totalPages: 5
    });
  });

  it('should return 401 unauthorized when user is not admin', async () => {
    // Arrange
    (getServerSession as jest.Mock).mockResolvedValue(createMockRegularUserSession());

    const { req, res } = createMockMigrationDashboardRequest({
      session: createMockRegularUserSession()
    });

    // Act
    await performanceLogsHandler(req as NextApiRequest, res as NextApiResponse);

    // Assert
    expect(res._getStatusCode()).toBe(401);
    const responseData = JSON.parse(res._getData());
    validateErrorResponse(responseData, {
      statusCode: 401,
      errorCode: 'AUTH_ERROR',
      message: 'Unauthorized: Admin role required'
    });
  });

  it('should handle database errors by returning fallback mock data', async () => {
    // Arrange
    (performanceTrackerService.getPerformanceLogs as jest.Mock).mockRejectedValue(
      simulateErrorCondition('database')
    );

    const { req, res } = createMockMigrationDashboardRequest({
      session: createMockAdminSession()
    });

    // Act
    await performanceLogsHandler(req as NextApiRequest, res as NextApiResponse);

    // Assert
    expect(res._getStatusCode()).toBe(200);
    const responseData = JSON.parse(res._getData());
    expect(responseData.success).toBe(true);
    expect(responseData.isMock).toBe(true);
    expect(responseData.data.logs).toBeDefined();
    expect(responseData.error).toBeDefined();
    expect(responseData.error.code).toBe('DATABASE_ERROR');
  });

  it('should handle timeout errors with appropriate status code', async () => {
    // Mock the implementation to simulate a timeout error that's not caught by fallback
    jest.spyOn(global, 'Promise').mockImplementationOnce(() => {
      return {
        race: () => Promise.reject(simulateErrorCondition('timeout'))
      } as any;
    });

    const { req, res } = createMockMigrationDashboardRequest({
      session: createMockAdminSession(),
      query: { noFallback: 'true' } // Add this to prevent fallback from triggering
    });

    // Act
    await performanceLogsHandler(req as NextApiRequest, res as NextApiResponse);

    // Assert
    expect(res._getStatusCode()).toBe(408);
    const responseData = JSON.parse(res._getData());
    validateErrorResponse(responseData, {
      statusCode: 408,
      errorCode: 'TIMEOUT_ERROR'
    });
  });

  it('should validate pagination parameters', async () => {
    // Arrange
    const { req, res } = createMockMigrationDashboardRequest({
      session: createMockAdminSession(),
      query: { page: 'invalid', pageSize: '5000' } // Invalid page, excessive page size
    });

    // Act
    await performanceLogsHandler(req as NextApiRequest, res as NextApiResponse);

    // Assert
    expect(res._getStatusCode()).toBe(400);
    const responseData = JSON.parse(res._getData());
    validateErrorResponse(responseData, {
      statusCode: 400,
      errorCode: 'VALIDATION_ERROR'
    });
    expect(responseData.error.data).toBeDefined();
  });

  it('should include request ID in response for traceability', async () => {
    // Arrange
    const testRequestId = 'test-trace-id-123';
    const { req, res } = createMockMigrationDashboardRequest({
      session: createMockAdminSession(),
      requestId: testRequestId
    });

    // Act
    await performanceLogsHandler(req as NextApiRequest, res as NextApiResponse);

    // Assert
    expect(res._getStatusCode()).toBe(200);
    const responseData = JSON.parse(res._getData());
    expect(responseData.requestId).toBe(testRequestId);
  });
});
