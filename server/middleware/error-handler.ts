import { Request, Response, NextFunction } from 'express';
import { getLogger } from '../utils/logger';

const logger = getLogger('ErrorHandler');

/**
 * Error codes for API responses
 */
export enum ErrorCode {
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

/**
 * Custom API error with additional properties
 */
export class ApiError extends Error {
  statusCode: number;
  errorCode: ErrorCode;
  details?: any;
  
  constructor(message: string, statusCode: number, errorCode: ErrorCode, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.details = details;
  }

  /**
   * Create a bad request error (400)
   */
  static badRequest(message: string, details?: any): ApiError {
    return new ApiError(message, 400, ErrorCode.BAD_REQUEST, details);
  }

  /**
   * Create an unauthorized error (401)
   */
  static unauthorized(message: string = 'Authentication required', details?: any): ApiError {
    return new ApiError(message, 401, ErrorCode.UNAUTHORIZED, details);
  }

  /**
   * Create a forbidden error (403)
   */
  static forbidden(message: string = 'Access denied', details?: any): ApiError {
    return new ApiError(message, 403, ErrorCode.FORBIDDEN, details);
  }

  /**
   * Create a not found error (404)
   */
  static notFound(message: string = 'Resource not found', details?: any): ApiError {
    return new ApiError(message, 404, ErrorCode.NOT_FOUND, details);
  }

  /**
   * Create a conflict error (409)
   */
  static conflict(message: string, details?: any): ApiError {
    return new ApiError(message, 409, ErrorCode.CONFLICT, details);
  }

  /**
   * Create a validation error (422)
   */
  static validation(message: string, details?: any): ApiError {
    return new ApiError(message, 422, ErrorCode.VALIDATION_ERROR, details);
  }

  /**
   * Create a database error (500)
   */
  static database(message: string = 'Database error occurred', details?: any): ApiError {
    return new ApiError(message, 500, ErrorCode.DATABASE_ERROR, details);
  }

  /**
   * Create a timeout error (504)
   */
  static timeout(message: string = 'Operation timed out', details?: any): ApiError {
    return new ApiError(message, 504, ErrorCode.TIMEOUT_ERROR, details);
  }

  /**
   * Create an internal server error (500)
   */
  static internal(message: string = 'Internal server error', details?: any): ApiError {
    return new ApiError(message, 500, ErrorCode.INTERNAL_ERROR, details);
  }
}

/**
 * Standard API response format
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: ErrorCode;
    message: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    isFromMock: boolean;
    requestId?: string;
    [key: string]: any;
  };
}

/**
 * Create a successful API response
 */
export function createSuccessResponse<T>(
  data: T,
  metadata: { isFromMock?: boolean; requestId?: string; [key: string]: any } = {}
): ApiResponse<T> {
  return {
    success: true,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      isFromMock: metadata.isFromMock || false,
      requestId: metadata.requestId,
      ...metadata,
    },
  };
}

/**
 * Create an error API response
 */
export function createErrorResponse(
  error: ApiError | Error,
  metadata: { isFromMock?: boolean; requestId?: string; [key: string]: any } = {}
): ApiResponse<null> {
  const isApiError = error instanceof ApiError;
  
  return {
    success: false,
    error: {
      code: isApiError ? error.errorCode : ErrorCode.INTERNAL_ERROR,
      message: error.message,
      details: isApiError ? error.details : undefined,
    },
    metadata: {
      timestamp: new Date().toISOString(),
      isFromMock: metadata.isFromMock || false,
      requestId: metadata.requestId,
      ...metadata,
    },
  };
}

/**
 * Express middleware for handling errors
 */
export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction) {
  const requestId = req.headers['x-request-id'] as string;
  
  // Log the error
  logger.error({
    error: err,
    requestId,
    path: req.path,
    method: req.method,
    ip: req.ip,
  }, `Error in ${req.method} ${req.path}: ${err.message}`);
  
  // Handle ApiError
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json(createErrorResponse(err, { requestId }));
  }

  // Handle SequelizeTimeoutError
  if (err.name === 'SequelizeTimeoutError' || err.message.includes('timeout')) {
    const timeoutError = ApiError.timeout();
    return res.status(timeoutError.statusCode).json(createErrorResponse(timeoutError, { requestId }));
  }
  
  // Handle SequelizeValidationError
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const validationError = ApiError.validation(err.message, err);
    return res.status(validationError.statusCode).json(createErrorResponse(validationError, { requestId }));
  }
  
  // Handle SequelizeDatabaseError
  if (err.name === 'SequelizeDatabaseError') {
    const dbError = ApiError.database(err.message);
    return res.status(dbError.statusCode).json(createErrorResponse(dbError, { requestId }));
  }
  
  // Handle generic Error
  const internalError = ApiError.internal(process.env.NODE_ENV === 'production' ? 'An unexpected error occurred' : err.message);
  return res.status(internalError.statusCode).json(createErrorResponse(internalError, { requestId }));
}
