import { NextApiRequest, NextApiResponse } from 'next';
import { ApiError } from '@/types/api-error';

/**
 * Custom API error class for standardized error handling
 */
export class ApiError extends Error {
  statusCode: number;
  data?: any;
  errorCode?: string;

  constructor(statusCode: number, message: string, errorCode?: string, data?: any) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.data = data;
    this.name = 'ApiError';
  }
}

/**
 * Centralized error handler middleware for API endpoints
 * Provides consistent error response format and logging
 */
export const errorHandler = (handler: any) => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      // Call the original handler
      return await handler(req, res);
    } catch (error) {
      console.error('API Error:', error);
      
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
      } else if (error instanceof Error) {
        message = error.message;
      }
      
      // Log the error for server-side tracking
      console.error(`[${new Date().toISOString()}] Error in ${req.url}: ${statusCode} - ${message}`);
      
      // Return standardized error response
      return res.status(statusCode).json({
        success: false,
        error: {
          code: errorCode,
          message,
          ...(data && { data })
        }
      });
    }
  };
};

/**
 * Validation error handler for input validation failures
 */
export const validationError = (message: string, data?: any) => {
  return new ApiError(400, message, 'VALIDATION_ERROR', data);
};

/**
 * Authentication error handler for unauthorized access
 */
export const authError = (message: string = 'Unauthorized access') => {
  return new ApiError(401, message, 'AUTH_ERROR');
};

/**
 * Permission error handler for insufficient permissions
 */
export const permissionError = (message: string = 'Insufficient permissions') => {
  return new ApiError(403, message, 'PERMISSION_ERROR');
};

/**
 * Not found error handler for missing resources
 */
export const notFoundError = (message: string = 'Resource not found') => {
  return new ApiError(404, message, 'NOT_FOUND');
};

/**
 * Server error handler for internal errors
 */
export const serverError = (message: string = 'Internal server error') => {
  return new ApiError(500, message, 'SERVER_ERROR');
};
