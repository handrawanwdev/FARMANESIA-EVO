import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { logger } from '../../../lib/utils/logger';
import { getAllEndpointStatistics, getEndpointDetails } from '../../../services/api/endpointMonitoringService';

// Constants
const DEFAULT_TIMEOUT = 5000; // 5 seconds

/**
 * Handles GET requests to fetch API endpoint performance statistics
 * Protected endpoint - requires admin role
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Generate request ID for tracing
  const requestId = Math.random().toString(36).substring(2, 15);
  const reqLogger = logger.child({ requestId, endpoint: '/api/admin/endpoint-statistics', method: req.method });
  
  reqLogger.info('Processing endpoint statistics request');
  
  try {
    // Verify method is GET
    if (req.method !== 'GET') {
      reqLogger.warn(`Method ${req.method} not allowed`);
      return res.status(405).json({
        success: false,
        requestId,
        error: {
          code: 'METHOD_NOT_ALLOWED',
          message: `Method ${req.method} not allowed`
        }
      });
    }

    // Authenticate user
    const session = await getServerSession(req, res, authOptions);
    
    // Check if user is authenticated and has admin role
    if (!session || session.user?.role !== 'ADMIN') {
      reqLogger.warn('Unauthorized access attempt', { session });
      return res.status(401).json({
        success: false,
        requestId,
        error: {
          code: 'AUTH_ERROR',
          message: 'Unauthorized: Admin role required'
        }
      });
    }

    // Handle specific endpoint details request
    if (req.query.method && req.query.endpoint) {
      const method = Array.isArray(req.query.method) ? req.query.method[0] : req.query.method;
      const endpoint = Array.isArray(req.query.endpoint) ? req.query.endpoint[0] : req.query.endpoint;
      
      // Fetch details with timeout protection
      const endpointDetailsPromise = getEndpointDetails(method, endpoint);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Operation timed out')), DEFAULT_TIMEOUT)
      );
      
      try {
        const endpointDetails = await Promise.race([endpointDetailsPromise, timeoutPromise]);
        
        if (!endpointDetails) {
          return res.status(404).json({
            success: false,
            requestId,
            error: {
              code: 'NOT_FOUND',
              message: `No metrics found for ${method}:${endpoint}`
            }
          });
        }
        
        return res.status(200).json({
          success: true,
          requestId,
          data: endpointDetails
        });
      } catch (error: any) {
        // Handle timeout error
        if (error.message === 'Operation timed out') {
          reqLogger.warn('Timeout while fetching endpoint details');
          return res.status(408).json({
            success: false,
            requestId,
            error: {
              code: 'TIMEOUT_ERROR',
              message: 'Request timed out while fetching endpoint details'
            }
          });
        }
        
        // Handle other errors
        reqLogger.error('Error fetching endpoint details', { error });
        return res.status(500).json({
          success: false,
          requestId,
          error: {
            code: 'INTERNAL_ERROR',
            message: 'Failed to fetch endpoint details',
            details: process.env.NODE_ENV !== 'production' ? error.message : undefined
          }
        });
      }
    }

    // Fetch all statistics with timeout protection
    const statsPromise = getAllEndpointStatistics();
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Operation timed out')), DEFAULT_TIMEOUT)
    );
    
    try {
      const statistics = await Promise.race([statsPromise, timeoutPromise]);
      
      return res.status(200).json({
        success: true,
        requestId,
        data: {
          statistics,
          timestamp: new Date().toISOString()
        }
      });
    } catch (error: any) {
      // Handle timeout error
      if (error.message === 'Operation timed out') {
        reqLogger.warn('Timeout while fetching endpoint statistics');
        return res.status(408).json({
          success: false,
          requestId,
          error: {
            code: 'TIMEOUT_ERROR',
            message: 'Request timed out while fetching endpoint statistics'
          }
        });
      }
      
      // Handle other errors
      reqLogger.error('Error fetching endpoint statistics', { error });
      return res.status(500).json({
        success: false,
        requestId,
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Failed to fetch endpoint statistics',
          details: process.env.NODE_ENV !== 'production' ? error.message : undefined
        }
      });
    }
  } catch (error: any) {
    reqLogger.error('Unexpected error in endpoint statistics handler', { error });
    return res.status(500).json({
      success: false,
      requestId,
      error: {
        code: 'UNKNOWN_ERROR',
        message: 'An unexpected error occurred',
        details: process.env.NODE_ENV !== 'production' ? error.message : undefined
      }
    });
  }
}
