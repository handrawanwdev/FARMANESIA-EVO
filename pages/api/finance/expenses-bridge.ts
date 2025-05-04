import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk modul expenses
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
      console.log('[Finance API] Menggunakan Sequelize Adapter untuk expenses');
      // Gunakan adapter finance untuk expenses
      const { getFinanceTransactions, getFinanceCategories } = require('../../../server/sequelize/adapters/finance-adapter');
      
      // Handle berbagai jenis request sesuai method
      if (req.method === 'GET') {
        const limit = parseInt(req.query.limit as string) || 100;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          type: 'EXPENSE',
          startDate: req.query.startDate as string,
          endDate: req.query.endDate as string,
          category: req.query.category as string
        };
        
        // Get transactions dengan filter expense
        const transactions = await getFinanceTransactions(tenantId, limit, offset, filters);
        // Get categories untuk expenses
        const categories = await getFinanceCategories(tenantId, 'EXPENSE');
        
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
      console.log('[Finance API] Menggunakan Prisma untuk expenses');
      const prismaHandler = require('./expenses').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling expenses request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      // Fallback data dengan skema warna merah-oranye sesuai preferensi pengguna
      fallback: {
        summary: {
          totalExpenses: 0,
          previousPeriodExpenses: 0,
          percentageChange: 0,
          isIncrease: false,
          largestCategory: '',
          largestExpense: ''
        },
        byPeriod: [
          { period: 'Jan', expenses: 0, budget: 0, color: '#f97316' }, 
          { period: 'Feb', expenses: 0, budget: 0, color: '#f97316' }, 
          { period: 'Mar', expenses: 0, budget: 0, color: '#f97316' }, 
          { period: 'Apr', expenses: 0, budget: 0, color: '#f97316' }, 
          { period: 'Mei', expenses: 0, budget: 0, color: '#f97316' }, 
          { period: 'Jun', expenses: 0, budget: 0, color: '#f97316' }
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
