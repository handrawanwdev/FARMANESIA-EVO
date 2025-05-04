import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk transactions di modul POS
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
      console.log('[POS Transactions API] Menggunakan Sequelize Adapter');
      const sequelizeHandler = require('./sequelize-adapter').default;
      return sequelizeHandler(req, res);
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[POS Transactions API] Menggunakan Prisma');
      const prismaHandler = require('../transactions').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling POS transactions request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      // Fallback data untuk POS transactions dengan skema warna merah-oranye
      fallback: {
        transactions: [],
        pagination: {
          total: 0,
          limit: 10,
          offset: 0,
          totalPages: 0,
          currentPage: 1
        }
      }
    });
  }
}
