import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk transisi dari Prisma ke Sequelize pada modul Finance
 * Memanfaatkan environment variable USE_SEQUELIZE untuk menentukan implementasi
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Pastikan user terautentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    // Pastikan request memiliki tenantId (dari session)
    const tenantId = session?.user?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Cek apakah flag USE_SEQUELIZE diaktifkan
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    if (useSequelize) {
      // Arahkan ke implementasi Sequelize
      console.log('[Finance API] Menggunakan Sequelize Adapter');
      const { getFinanceStatistics } = require('../../../server/sequelize/adapters/finance-adapter');
      
      // Mendapatkan statistik keuangan dari Sequelize adapter
      const statistics = await getFinanceStatistics(tenantId);
      return res.status(200).json({
        ...statistics,
        success: true,
        adapter: 'sequelize'
      });
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Finance API] Menggunakan Prisma');
      // Gunakan file summary yang ada
      const summaryHandler = require('./summary').default;
      return summaryHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling finance request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      // Fallback data untuk memastikan UI tidak rusak
      fallback: {
        income: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        expense: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        profit: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        recentTransactions: [],
        topExpenseCategories: [],
        topRevenueCategories: []
      }
    });
  }
}
