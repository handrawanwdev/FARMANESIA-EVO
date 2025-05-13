import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'finance-expenses-bridge' });

/**
 * Bridge handler untuk Finance Expenses API
 * Implementasi dengan Sequelize
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Pastikan user terautentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Pastikan request memiliki tenantId (dari session)
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Selalu gunakan implementasi Sequelize
    apiLogger.info('[Finance API] Menggunakan Sequelize Adapter untuk expenses');
    const sequelizeHandler = require('./expenses-sequelize').default;
    return sequelizeHandler(req, res);
  } catch (err: any) {
    apiLogger.error({ err }, 'Error handling finance expenses request');
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: err.message || 'Unexpected error occurred'
    });
  }
}
