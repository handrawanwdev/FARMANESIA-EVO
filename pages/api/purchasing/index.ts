import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk modul Purchasing
 * Mengalihkan request ke implementasi Prisma atau Sequelize berdasarkan flag USE_SEQUELIZE
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = session?.user?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Cek penggunaan Sequelize
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    if (useSequelize) {
      // Arahkan ke implementasi Sequelize
      console.log('[Purchasing API] Menggunakan Sequelize Adapter');
      
      const { getPurchasingStatistics } = require('../../../server/sequelize/adapters/purchasing-adapter');
      
      // Get purchasing statistics for dashboard
      const stats = await getPurchasingStatistics(tenantId);
      
      return res.status(200).json({
        statistics: stats,
        success: true,
        adapter: 'sequelize'
      });
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Purchasing API] Menggunakan Prisma');
      const prismaHandler = require('./dashboard').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling purchasing request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      // Fallback data dengan skema warna merah-oranye (from-red-600 to-orange-500)
      fallback: {
        statistics: {
          totalPurchaseOrders: 0,
          totalPurchaseValue: 0,
          pendingReceipts: 0,
          activeSuppliers: 0
        }
      }
    });
  }
}
