import { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '../lib/utils/logger';

/**
 * Custom API error class for standardized error handling
 */
export class ApiError extends Error {
  statusCode: number;
  data?: any;
  errorCode?: string;
  requestId?: string;

  constructor(statusCode: number, message: string, errorCode?: string, data?: any, requestId?: string) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.data = data;
    this.requestId = requestId;
    this.name = 'ApiError';
  }
}

/**
 * Centralized error handler middleware for API endpoints
 * Provides consistent error response format and logging
 */
export const errorHandler = (handler: any) => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // Create a request ID for tracing
    const requestId = Math.random().toString(36).substring(2, 15);
    const endpoint = req.url?.split('?')[0] || 'unknown';
    const reqLogger = logger.child({ requestId, endpoint, method: req.method || 'UNKNOWN' });
    
    reqLogger.info(`Processing request ${req.method} ${endpoint}`);
    
    try {
      // Call the original handler with additional context
      req.requestId = requestId; // Make requestId available to handlers
      return await handler(req, res);
    } catch (error) {
      // Determine error type and status code
      let statusCode = 500;
      let message = 'Internal server error';
      let errorCode = 'INTERNAL_ERROR';
      let data = null;
      
      // Handle custom API errors
      if (error instanceof ApiError) {
        statusCode = error.statusCode;
        message = error.message;
        errorCode = error.errorCode || 'UNKNOWN_ERROR';
        data = error.data;
        
        reqLogger.warn(`API Error: [${errorCode}] ${message}`, { statusCode, data });
      } else if (error instanceof Error) {
        message = error.message;
        
        // Detect timeout errors
        if (message.includes('timed out') || message.includes('timeout')) {
          errorCode = 'TIMEOUT_ERROR';
          statusCode = 408; // Request Timeout
          reqLogger.warn(`Request timed out: ${message}`);
        }
        // Detect database connection errors
        else if (message.includes('database') || message.includes('connection') || message.includes('ECONNREFUSED')) {
          errorCode = 'DATABASE_ERROR';
          reqLogger.error(`Database error: ${message}`);
        }
        // Detect filesystem errors
        else if (message.includes('ENOENT') || message.includes('file') || message.includes('directory')) {
          errorCode = 'FILESYSTEM_ERROR';
          reqLogger.error(`Filesystem error: ${message}`);
        } else {
          reqLogger.error(`Unhandled error: ${message}`, { stack: error.stack });
        }
      } else {
        reqLogger.error(`Unknown error type:`, { error });
      }
      
      // Return standardized error response
      return res.status(statusCode).json({
        success: false,
        error: {
          code: errorCode,
          message,
          requestId, // Include request ID for tracing
          ...(data && { data }),
          ...(process.env.NODE_ENV !== 'production' && error instanceof Error && { stack: error.stack })
        }
      });
    }
  };
};

// Extend NextApiRequest to include requestId
declare module 'next' {
  interface NextApiRequest {
    requestId?: string;
  }
}

/**
 * Validation error handler for input validation failures
 */
export const validationError = (message: string, data?: any, requestId?: string) => {
  return new ApiError(400, message, 'VALIDATION_ERROR', data, requestId);
};

/**
 * Authentication error handler for unauthorized access
 */
export const authError = (message: string = 'Unauthorized access', requestId?: string) => {
  return new ApiError(401, message, 'AUTH_ERROR', undefined, requestId);
};

/**
 * Permission error handler for insufficient permissions
 */
export const permissionError = (message: string = 'Insufficient permissions', requestId?: string) => {
  return new ApiError(403, message, 'PERMISSION_ERROR', undefined, requestId);
};

/**
 * Not found error handler for missing resources
 */
export const notFoundError = (message: string = 'Resource not found', requestId?: string) => {
  return new ApiError(404, message, 'NOT_FOUND', undefined, requestId);
};

/**
 * Server error handler for internal errors
 */
export const serverError = (message: string = 'Internal server error', requestId?: string) => {
  return new ApiError(500, message, 'SERVER_ERROR', undefined, requestId);
};

/**
 * Timeout error handler for operations that exceed time limits
 */
export const timeoutError = (message: string = 'Operation timed out', requestId?: string) => {
  return new ApiError(408, message, 'TIMEOUT_ERROR', undefined, requestId);
};

/**
 * Database error handler for database-related errors
 */
export const databaseError = (message: string = 'Database operation failed', requestId?: string) => {
  return new ApiError(500, message, 'DATABASE_ERROR', undefined, requestId);
};

/**
 * File system error handler for file-related errors
 */
export const filesystemError = (message: string = 'File system operation failed', requestId?: string) => {
  return new ApiError(500, message, 'FILESYSTEM_ERROR', undefined, requestId);
};
