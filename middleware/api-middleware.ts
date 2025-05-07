/**
 * API Middleware
 * Menyediakan wrapper terstandarisasi untuk semua API endpoint dengan
 * otentikasi, otorisasi, dan error handling yang konsisten
 */

import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'api-middleware' });

type MiddlewareOptions = {
  requireAuth?: boolean;
  requiredRoles?: string[];
  mockData?: any;
  mockDelay?: number;
  responseTimeout?: number;
};

type ApiHandler = (
  req: NextApiRequest,
  res: NextApiResponse,
  session?: any
) => Promise<any>;

/**
 * Wrapper untuk API handler yang menerapkan authentication, error handling,
 * dan "Data Mock First" pattern FARMANESIA-EVO
 */
export function withApiMiddleware(
  handler: ApiHandler,
  options: MiddlewareOptions = {}
) {
  const {
    requireAuth = true,
    requiredRoles = [],
    mockData = null,
    mockDelay = 0,
    responseTimeout = 30000
  } = options;

  return async (req: NextApiRequest, res: NextApiResponse) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    // Set timeout untuk response
    const timeoutId = setTimeout(() => {
      apiLogger.warn(`API timeout reached for ${req.url}`);
      
      // Jika ada mock data, gunakan sebagai fallback
      if (mockData) {
        return res.status(200).json({
          success: true,
          data: mockData,
          isMock: true,
          message: 'Response timeout reached, using mock data'
        });
      }
      
      // Jika tidak ada mock data, return error
      return res.status(504).json({
        success: false,
        error: 'Gateway Timeout',
        message: 'Request took too long to process'
      });
    }, responseTimeout);

    try {
      // Cek authentication jika diperlukan
      let session = null;
      if (requireAuth) {
        session = await getServerSession(req, res, authOptions);

        if (!session) {
          apiLogger.warn(`Unauthorized access attempt to ${req.url}`);
          return res.status(401).json({
            success: false,
            error: 'Unauthorized',
            message: 'Silakan login untuk mengakses resource ini'
          });
        }

        // Cek role permissions jika diperlukan
        if (requiredRoles.length > 0) {
          const userRole = session.user?.role;
          
          if (!userRole || !requiredRoles.includes(userRole)) {
            apiLogger.warn(`Access denied for user ${session.user?.email} to ${req.url}`);
            return res.status(403).json({
              success: false,
              error: 'Forbidden',
              message: 'Anda tidak memiliki akses ke resource ini'
            });
          }
        }
      }

      // Eksekusi handler dengan session jika tersedia
      const result = await handler(req, res, session);
      clearTimeout(timeoutId);
      return result;
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      // Log error
      apiLogger.error(`API error in ${req.url}`, { 
        error: error.message,
        stack: error.stack,
        method: req.method
      });

      // Jika ada mock data dan error adalah server error, gunakan mock data
      if (mockData && error.statusCode !== 400 && error.statusCode !== 401 && error.statusCode !== 403) {
        if (mockDelay > 0) {
          await new Promise(resolve => setTimeout(resolve, mockDelay));
        }
        
        return res.status(200).json({
          success: true,
          data: mockData,
          isMock: true,
          message: 'Error encountered, using mock data'
        });
      }

      // Return error response dengan format konsisten
      const statusCode = error.statusCode || 500;
      return res.status(statusCode).json({
        success: false,
        error: error.name || 'Error',
        message: error.message || 'Terjadi kesalahan pada server',
        ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
      });
    }
  };
}

/**
 * Custom API Error dengan status code
 */
export class ApiError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }

  static badRequest(message: string) {
    return new ApiError(message, 400);
  }

  static unauthorized(message: string) {
    return new ApiError(message, 401);
  }

  static forbidden(message: string) {
    return new ApiError(message, 403);
  }

  static notFound(message: string) {
    return new ApiError(message, 404);
  }

  static conflict(message: string) {
    return new ApiError(message, 409);
  }

  static internal(message: string) {
    return new ApiError(message, 500);
  }
}

/**
 * Helper untuk menghasilkan response yang konsisten
 */
export const ApiResponse = {
  success: (res: NextApiResponse, data: any, message: string = 'Success') => {
    return res.status(200).json({
      success: true,
      data,
      message
    });
  },
  
  created: (res: NextApiResponse, data: any, message: string = 'Resource created successfully') => {
    return res.status(201).json({
      success: true,
      data,
      message
    });
  },
  
  noContent: (res: NextApiResponse) => {
    return res.status(204).end();
  },
  
  error: (res: NextApiResponse, error: any, statusCode: number = 500) => {
    return res.status(statusCode).json({
      success: false,
      error: error.name || 'Error',
      message: error.message || 'An error occurred',
      ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
    });
  }
};
