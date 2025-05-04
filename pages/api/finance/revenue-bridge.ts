import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk modul revenue (pendapatan)
 * Dialihkan ke implementasi Prisma atau Sequelize berdasarkan flag USE_SEQUELIZE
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
      console.log('[Finance API] Menggunakan Sequelize Adapter untuk revenue');
      // Gunakan adapter finance untuk revenues
      const { getFinanceTransactions, getFinanceCategories } = require('../../../server/sequelize/adapters/finance-adapter');
      
      // Handle berbagai jenis request sesuai method
      if (req.method === 'GET') {
        const limit = parseInt(req.query.limit as string) || 100;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          type: 'INCOME',
          startDate: req.query.startDate as string,
          endDate: req.query.endDate as string,
          category: req.query.category as string
        };
        
        // Get transactions dengan filter income
        const transactions = await getFinanceTransactions(tenantId, limit, offset, filters);
        // Get categories untuk income
        const categories = await getFinanceCategories(tenantId, 'INCOME');
        
        return res.status(200).json({
          transactions,
          categories,
          success: true,
          adapter: 'sequelize'
        });
      } else {
        return res.status(405).json({ error: 'Method not allowed' });
      }
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Finance API] Menggunakan Prisma untuk revenue');
      const prismaHandler = require('./revenue').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling revenue request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      // Fallback data dengan skema warna merah-oranye sesuai preferensi pengguna
      fallback: {
        summary: {
          totalRevenue: 0,
          previousPeriodRevenue: 0,
          percentageChange: 0,
          isIncrease: false,
          largestCategory: '',
          largestRevenue: ''
        },
        byPeriod: [
          { period: 'Jan', revenue: 0, target: 0, color: '#f97316' }, 
          { period: 'Feb', revenue: 0, target: 0, color: '#f97316' }, 
          { period: 'Mar', revenue: 0, target: 0, color: '#f97316' }, 
          { period: 'Apr', revenue: 0, target: 0, color: '#f97316' }, 
          { period: 'Mei', revenue: 0, target: 0, color: '#f97316' }, 
          { period: 'Jun', revenue: 0, target: 0, color: '#f97316' }
        ],
        byCategory: [
          { name: 'Kategori 1', value: 0, percentage: 0, color: '#f97316' }, 
          { name: 'Kategori 2', value: 0, percentage: 0, color: '#fb923c' }
        ],
        transactions: []
      }
    });
  }
}
