import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../api/auth/[...nextauth]';
import { logger } from '../../../lib/utils/logger';

// Import performance tracking service
import { getPerformanceLogs } from '../../../services/api/performanceTrackerService';

// Error types for better handling
enum ErrorType {
  UNAUTHORIZED = 'UNAUTHORIZED',
  DATABASE_ERROR = 'DATABASE_ERROR',
  FILESYSTEM_ERROR = 'FILESYSTEM_ERROR',
  INVALID_REQUEST = 'INVALID_REQUEST',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

// Define performance log interface
interface PerformanceLog {
  timestamp: string;
  prismaTime: number;
  sequelizeTime: number;
  prismaErrors: number;
  sequelizeErrors: number;
  endpoint?: string;
  operation?: string;
}

interface RecentRequest {
  timestamp: string;
  orm: string;
  operation: string;
  executionTime: number;
  success: boolean;
}

// Structured API response
interface ApiResponse {
  success: boolean;
  data?: {
    logs?: PerformanceLog[];
    recentRequests?: RecentRequest[];
  };
  error?: {
    type: ErrorType;
    message: string;
    details?: any;
  };
  isMockData?: boolean;
  pagination?: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  // Create request ID for tracing
  const requestId = Math.random().toString(36).substring(2, 15);
  const reqLogger = logger.child({ requestId, endpoint: 'performance-logs' });
  reqLogger.info(`Processing performance logs request`);

  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.role !== 'ADMIN') {
      reqLogger.warn(`Unauthorized access attempt from user: ${session?.user?.email || 'unknown'}`);
      return res.status(401).json({
        success: false,
        error: {
          type: ErrorType.UNAUTHORIZED,
          message: 'You must be an administrator to access this resource'
        }
      });
    }

    if (req.method === 'GET') {
      try {
        // Get pagination parameters from query
        const page = parseInt(req.query.page as string) || 1;
        const pageSize = parseInt(req.query.pageSize as string) || 10;
        const limit = pageSize;
        const offset = (page - 1) * pageSize;
        
        // Validate pagination parameters
        if (page < 1 || pageSize < 1 || pageSize > 100) {
          reqLogger.warn(`Invalid pagination parameters: page=${page}, pageSize=${pageSize}`);
          return res.status(400).json({
            success: false,
            error: {
              type: ErrorType.INVALID_REQUEST,
              message: 'Invalid pagination parameters. Page must be >= 1 and page size must be between 1-100.'
            }
          });
        }
        
        // Set timeout for database operations
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Database operation timed out')), 5000)
        );
        
        // Get performance logs from the service with timeout protection
        const logsPromise = getPerformanceLogs();
        let allLogs;
        
        try {
          allLogs = await Promise.race([logsPromise, timeoutPromise]) as { 
            logs: PerformanceLog[], 
            recentRequests: RecentRequest[] 
          };
          
          // Apply pagination to logs (server-side)
          const paginatedLogs = allLogs.logs.slice(offset, offset + limit);
          const totalItems = allLogs.logs.length;
          const totalPages = Math.ceil(totalItems / pageSize);
          
          reqLogger.info(`Successfully retrieved ${totalItems} performance logs (page ${page}/${totalPages})`);
          
          return res.status(200).json({
            success: true,
            data: {
              logs: paginatedLogs,
              recentRequests: allLogs.recentRequests.slice(0, 20), // Always return the 20 most recent requests
            },
            pagination: {
              page,
              pageSize,
              totalItems,
              totalPages
            },
            isMockData: false
          });
        } catch (error) {
          // Handle specific error types
          let errorType = ErrorType.UNKNOWN_ERROR;
          
          if (error instanceof Error) {
            if (error.message.includes('timed out')) {
              errorType = ErrorType.TIMEOUT_ERROR;
              reqLogger.warn(`Operation timed out: ${error.message}`);
            } else if (error.message.includes('ENOENT')) {
              errorType = ErrorType.FILESYSTEM_ERROR;
              reqLogger.error(`File system error: ${error.message}`);
            } else {
              reqLogger.error(`Error getting performance logs: ${error.message}`);
            }
          } else {
            reqLogger.error(`Unknown error getting performance logs`);
          }
          
          // Generate realistic mock data for fallback
          const mockLogs: PerformanceLog[] = Array(30).fill(0).map((_, i) => ({
            timestamp: new Date(Date.now() - i * 3600000).toISOString(),
            prismaTime: parseFloat((Math.random() * 100 + 40).toFixed(2)),
            sequelizeTime: parseFloat((Math.random() * 80 + 30).toFixed(2)),
            prismaErrors: Math.floor(Math.random() * 2),
            sequelizeErrors: Math.floor(Math.random() * 2),
            endpoint: `/api/inventory/${['products', 'stock', 'movements', 'expiry'][Math.floor(Math.random() * 4)]}`,
            operation: ['GET', 'POST', 'PUT', 'DELETE'][Math.floor(Math.random() * 4)],
          }));
          
          const mockRequests: RecentRequest[] = Array(50).fill(0).map((_, i) => ({
            timestamp: new Date(Date.now() - i * 30000).toISOString(),
            orm: Math.random() > 0.7 ? 'prisma' : 'sequelize',
            operation: `/api/${['inventory', 'finance', 'purchasing', 'clinic', 'admin'][Math.floor(Math.random() * 5)]}/${['products', 'records', 'invoices', 'reports'][Math.floor(Math.random() * 4)]}`,
            executionTime: parseFloat((Math.random() * 100 + 20).toFixed(2)),
            success: Math.random() > 0.1,
          }));
          
          // Apply pagination to mock data
          const paginatedMockLogs = mockLogs.slice(offset, offset + limit);
          const totalItems = mockLogs.length;
          const totalPages = Math.ceil(totalItems / pageSize);
          
          reqLogger.info(`Returning mock data due to error (page ${page}/${totalPages})`);
          
          return res.status(200).json({
            success: true,
            data: {
              logs: paginatedMockLogs,
              recentRequests: mockRequests.slice(0, 20), // Always return the 20 most recent requests
            },
            pagination: {
              page,
              pageSize,
              totalItems,
              totalPages
            },
            isMockData: true,
            error: {
              type: errorType,
              message: error instanceof Error ? error.message : 'Unknown error occurred while fetching performance logs',
              details: process.env.NODE_ENV !== 'production' ? error : undefined
            }
          });
        }
      } catch (error) {
        // Catch any errors in the outer try block (e.g., parsing query params)
        reqLogger.error(`Unexpected error in request processing: ${error instanceof Error ? error.message : 'Unknown error'}`);
        return res.status(500).json({
          success: false,
          error: {
            type: ErrorType.UNKNOWN_ERROR,
            message: 'An unexpected error occurred while processing the request',
            details: process.env.NODE_ENV !== 'production' ? error : undefined
          }
        });
      }
    } else {
      reqLogger.warn(`Method not allowed: ${req.method}`);
      return res.status(405).json({
        success: false,
        error: {
          type: ErrorType.INVALID_REQUEST,
          message: 'Method not allowed, only GET requests are supported'
        }
      });
    }
  } catch (error) {
    // Catch-all for unexpected errors
    logger.error(`Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    return res.status(500).json({
      success: false,
      error: {
        type: ErrorType.UNKNOWN_ERROR,
        message: 'An unexpected error occurred',
        details: process.env.NODE_ENV !== 'production' ? error : undefined
      }
    });
  }
}
