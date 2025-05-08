import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'currency-id-bridge' });

/**
 * Bridge handler for Finance Currency by ID
 * Sequelize Implementation
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Ensure user is authenticated
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Ensure request has tenantId (from session)
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Always use Sequelize implementation
    apiLogger.info(`[Finance API] Using Sequelize Adapter for currency by ID: ${req.query.id}`);
    const sequelizeHandler = require('./currency-id-sequelize').default;
    return sequelizeHandler(req, res);
  } catch (err: any) {
    apiLogger.error('Error handling finance currency by ID request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}
