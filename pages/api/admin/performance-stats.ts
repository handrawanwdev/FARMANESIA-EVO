import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../api/auth/[...nextauth]';

// Import performance tracking service
import { getPerformanceStats } from '../../../services/api/performanceTrackerService';
import { logger } from '../../../lib/utils/logger';

// Error types for better handling
enum ErrorType {
  UNAUTHORIZED = 'UNAUTHORIZED',
  DATABASE_ERROR = 'DATABASE_ERROR',
  FILESYSTEM_ERROR = 'FILESYSTEM_ERROR',
  INVALID_REQUEST = 'INVALID_REQUEST',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

// Structured API response
interface ApiResponse {
  success: boolean;
  data?: any;
  error?: {
    type: ErrorType;
    message: string;
    details?: any;
  };
  isMockData?: boolean;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  // Create request ID for tracing
  const requestId = Math.random().toString(36).substring(2, 15);
  const requestLogger = logger;
  requestLogger.info(`[${requestId}] Processing performance stats request`);
  
  try {
    // Check if user is authenticated and has admin role
    const session = await getServerSession(req, res, authOptions);
    if (!session || session.user?.role !== 'ADMIN') {
      requestLogger.warn(`[${requestId}] Unauthorized access attempt`);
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
        // Set timeout for database operations
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Database operation timed out')), 5000)
        );
        
        // Get performance statistics from the service with timeout protection
        const statsPromise = getPerformanceStats();
        const stats = await Promise.race([statsPromise, timeoutPromise]);
        
        // Calculate comparison ratios with null safety
        const comparison = {
          operationsRatio: stats.sequelize.operations > 0 && stats.prisma.operations > 0
            ? parseFloat((stats.sequelize.operations / stats.prisma.operations).toFixed(2))
            : 1,
          errorRatio: stats.sequelize.errors > 0 && stats.prisma.errors > 0
            ? parseFloat((stats.sequelize.errors / stats.prisma.errors).toFixed(2))
            : 1,
          avgTimeRatio: stats.sequelize.avgTime > 0 && stats.prisma.avgTime > 0
            ? parseFloat((stats.sequelize.avgTime / stats.prisma.avgTime).toFixed(2))
            : 1,
        };
        
        requestLogger.info(`[${requestId}] Successfully retrieved performance stats`);
        return res.status(200).json({ 
          success: true,
          data: {
            prisma: stats.prisma,
            sequelize: stats.sequelize,
            comparison
          },
          isMockData: false
        });
      } catch (error) {
        // Handle specific error types
        let errorType = ErrorType.UNKNOWN_ERROR;
        if (error instanceof Error) {
          if (error.message.includes('timed out')) {
            errorType = ErrorType.DATABASE_ERROR;
          } else if (error.message.includes('ENOENT')) {
            errorType = ErrorType.FILESYSTEM_ERROR;
          }
        }
        
        requestLogger.error(`[${requestId}] Error getting performance stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
        
        // Return fallback mock data in case of error with clear indication it's mock data
        return res.status(200).json({
          success: true,
          data: {
            prisma: { operations: 187, errors: 8, avgTime: 56.4, maxTime: 412.5 },
            sequelize: { operations: 234, errors: 5, avgTime: 42.1, maxTime: 268.3 },
            comparison: { operationsRatio: 1.25, errorRatio: 0.62, avgTimeRatio: 0.75 }
          },
          isMockData: true,
          error: {
            type: errorType,
            message: error instanceof Error ? error.message : 'Unknown error occurred while fetching performance data',
            details: process.env.NODE_ENV !== 'production' ? error : undefined
          }
        });
      }
    } else {
      requestLogger.warn(`[${requestId}] Method not allowed: ${req.method}`);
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
    requestLogger.error(`[${requestId}] Unexpected error: ${error instanceof Error ? error.message : 'Unknown error'}`);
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
