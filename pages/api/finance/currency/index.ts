import type { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'currency-api' });

/**
 * Currency API - Main Entry Point
 * Handles currency CRUD operations with graceful fallback mechanism
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  apiLogger.info(`${req.method} request to /api/finance/currency`);
  
  try {
    // Use the bridge implementation which will use Sequelize
    const bridgeHandler = require('./currency-bridge').default;
    return await bridgeHandler(req, res);
  } catch (error: any) {
    apiLogger.error(`Error in currency API: ${error.message}`, { error });
    
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred while processing your request'
    });
  }

}
