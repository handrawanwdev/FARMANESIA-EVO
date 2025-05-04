import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk mengarahkan request ke implementasi Prisma atau Sequelize
 * berdasarkan variabel lingkungan USE_SEQUELIZE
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
      console.log('[Finance API] Menggunakan Sequelize Adapter untuk summary');
      const sequelizeHandler = require('./summary-real-sequelize').default;
      return sequelizeHandler(req, res);
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Finance API] Menggunakan Prisma untuk summary');
      const prismaHandler = require('./summary-real').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling finance summary request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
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
        topRevenueCategories: [],
        incomeVsExpenseMonthly: {
          months: ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"],
          income: [0, 0, 0, 0, 0, 0],
          expense: [0, 0, 0, 0, 0, 0]
        }
      }
    });
  }
}
