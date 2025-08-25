import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import logger from '@/server/monitoring/logger';

export interface AuthenticatedSession {
  user: {
    id: string;
    email: string;
    name?: string;
    tenantId?: string;
    role?: string;
    permissions?: string[];
    [key: string]: any;
  };
  [key: string]: any;
}

type NextApiHandler = (
  req: NextApiRequest,
  res: NextApiResponse,
  session: AuthenticatedSession
) => Promise<void> | void;

export interface AuthMiddlewareOptions {
  /**
   * If true, authentication is optional in development mode
   * @default false
   */
  optionalInDev?: boolean;
  
  /**
   * Array of roles allowed to access this endpoint
   * If not provided, any authenticated user can access
   */
  allowedRoles?: string[];
  
  /**
   * Array of permissions required to access this endpoint
   * If not provided, no specific permissions are required
   */
  requiredPermissions?: string[];
  
  /**
   * Custom handler for authentication failures
   */
  onAuthFailed?: (req: NextApiRequest, res: NextApiResponse, error: string) => void;
  
  /**
   * Request timeout in milliseconds
   * @default 15000 (15 seconds)
   */
  timeoutMs?: number;
}

/**
 * Authentication middleware for API routes
 * @param handler The API route handler function
 * @param options Authentication options
 */
export function withAuth(handler: NextApiHandler, options: AuthMiddlewareOptions = {}) {
  const {
    optionalInDev = false,
    allowedRoles = [],
    requiredPermissions = [],
    timeoutMs = 15000
  } = options;
  
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const requestStartTime = Date.now();
    let timeoutId: NodeJS.Timeout | null = null;
    
    try {
      // Set request timeout to prevent hanging requests
      timeoutId = setTimeout(() => {
        logger.warn('Request timeout in API', { 
          path: req.url,
          method: req.method,
          duration: Date.now() - requestStartTime
        });
        return res.status(504).json({ success: false, error: 'Request timeout' });
      }, timeoutMs);
      
      // Get session from NextAuth
      const session = await getServerSession(req, res, authOptions);
      
      // Handle authentication
      if (!session) {
        // Optional authentication in development mode
        if (optionalInDev && process.env.NODE_ENV !== 'production') {
          logger.warn('Skipping authentication in development mode', { 
            path: req.url,
            method: req.method 
          });
          
          // Call the handler with a mock session for development
          await handler(req, res, {
            user: {
              id: 'dev-user',
              email: 'dev@farmanesia.co.id',
              name: 'Development User',
              tenantId: process.env.DEFAULT_TENANT_ID || 'default',
              role: 'ADMIN',
              permissions: ['*']
            },
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          });
          
          return;
        }
        
        // Handle authentication failure
        if (options.onAuthFailed) {
          options.onAuthFailed(req, res, 'Unauthorized');
        } else {
          logger.warn('Unauthorized access attempt', { 
            path: req.url,
            method: req.method,
            ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress 
          });
          
          res.status(401).json({ 
            success: false, 
            error: 'Unauthorized',
            message: 'Authentication required to access this resource' 
          });
        }
        
        return;
      }
      
      // Check roles if specified
      const userRole = (session.user as any)?.role;
      
      if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
        logger.warn('Insufficient role permissions', { 
          path: req.url,
          method: req.method,
          role: userRole,
          requiredRoles: allowedRoles
        });
        
        return res.status(403).json({
          success: false,
          error: 'Forbidden',
          message: 'You do not have the required role to access this resource'
        });
      }
      
      // Check permissions if specified
      const userPermissions = (session.user as any)?.permissions || [];
      
      if (requiredPermissions.length > 0) {
        const hasAllPermissions = requiredPermissions.every(
          perm => userPermissions.includes(perm) || userPermissions.includes('*')
        );
        
        if (!hasAllPermissions) {
          logger.warn('Insufficient permissions', { 
            path: req.url,
            method: req.method,
            userPermissions,
            requiredPermissions
          });
          
          return res.status(403).json({
            success: false,
            error: 'Forbidden',
            message: 'You do not have the required permissions to access this resource'
          });
        }
      }
      
      // Authentication successful, call the handler
      await handler(req, res, session as AuthenticatedSession);
      
    } catch (error) {
      logger.error('Error in authentication middleware', { 
        path: req.url, 
        method: req.method,
        error
      });
      
      res.status(500).json({ 
        success: false,
        error: 'Internal Server Error',
        message: process.env.NODE_ENV === 'production' 
          ? 'An unexpected error occurred' 
          : String(error)
      });
    } finally {
      // Clear the timeout
      if (timeoutId) clearTimeout(timeoutId);
      
      // Log request duration for performance monitoring
      const requestDuration = Date.now() - requestStartTime;
      if (requestDuration > 1000) { // Log if request took more than 1 second
        logger.info('API request completed', { 
          path: req.url,
          method: req.method,
          duration: requestDuration
        });
      }
    }
  };
}

/**
 * Higher-order function to create a withAuth middleware with predefined options
 * @param defaultOptions Default options to apply to all routes using this middleware
 */
export function createAuthMiddleware(defaultOptions: AuthMiddlewareOptions = {}) {
  return (handler: NextApiHandler, options: AuthMiddlewareOptions = {}) => {
    return withAuth(handler, { ...defaultOptions, ...options });
  };
}

/**
 * Middleware that requires admin role
 */
export const withAdminAuth = (handler: NextApiHandler, options: AuthMiddlewareOptions = {}) => {
  return withAuth(handler, { 
    ...options, 
    allowedRoles: ['ADMIN', ...(options.allowedRoles || [])]
  });
};

/**
 * Middleware that allows optional authentication in development
 */
export const withDevAuth = (handler: NextApiHandler, options: AuthMiddlewareOptions = {}) => {
  return withAuth(handler, { 
    ...options, 
    optionalInDev: true
  });
};
