import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../api/auth/[...nextauth]';
import { logger } from '../../../lib/utils/logger';

// Import performance tracking service
import { resetPerformanceStats } from '../../../services/api/performanceTrackerService';

// Error types for better handling
enum ErrorType {
  UNAUTHORIZED = 'UNAUTHORIZED',
  DATABASE_ERROR = 'DATABASE_ERROR',
  FILESYSTEM_ERROR = 'FILESYSTEM_ERROR',
  INVALID_REQUEST = 'INVALID_REQUEST',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

// Structured API response
interface ApiResponse {
  success: boolean;
  message?: string;
  error?: {
    type: ErrorType;
    message: string;
    details?: any;
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  // Create request ID for tracing
  const requestId = Math.random().toString(36).substring(2, 15);
  const reqLogger = logger.child({ requestId, endpoint: 'reset-performance-stats' });
  reqLogger.info(`Processing reset performance stats request`);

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

    if (req.method === 'POST') {
      try {
        // Set timeout for operation
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Operation timed out')), 5000)
        );
        
        // Reset all performance statistics with timeout protection
        const resetPromise = resetPerformanceStats();
        await Promise.race([resetPromise, timeoutPromise]);
        
        reqLogger.info('Performance statistics reset successfully');
        return res.status(200).json({ 
          success: true,
          message: 'Performance statistics have been reset successfully'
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
            reqLogger.error(`Error resetting performance stats: ${error.message}`);
          }
        } else {
          reqLogger.error('Unknown error resetting performance stats');
        }
        
        return res.status(500).json({ 
          success: false,
          error: {
            type: errorType,
            message: 'Failed to reset performance statistics',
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
          message: 'Method not allowed, only POST requests are supported'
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
