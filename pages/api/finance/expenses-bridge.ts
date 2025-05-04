import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk modul expenses
 * Implementasi dengan Sequelize
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Selalu gunakan implementasi Sequelize
    console.log('[Finance API] Menggunakan Sequelize Adapter untuk expenses');
    // Gunakan adapter finance untuk expenses
    const { getFinanceTransactions, getFinanceCategories } = require('../../../server/sequelize/adapters/finance-adapter');
    
    // Handle berdasarkan HTTP method
    if (req.method === 'GET') {
      // Proses query params
      const { 
        category, 
        start_date, 
        end_date, 
        limit = 100, 
        offset = 0 
      } = req.query;
      
      try {
        // Dapatkan transaksi pengeluaran dengan filter
        const expenses = await getFinanceTransactions(
          tenantId,
          'expense',
          category ? category as string : undefined,
          start_date ? start_date as string : undefined,
          end_date ? end_date as string : undefined,
          Number(limit),
          Number(offset)
        );
        
        // Ambil kategori pengeluaran
        const categories = await getFinanceCategories(tenantId, 'expense');
        
        return res.status(200).json({
          expenses,
          categories,
          success: true,
          adapter: 'sequelize'
        });
      } catch (dbError) {
        console.error('Database error fetching expenses:', dbError);
        throw new Error('Failed to fetch expenses data');
      }
    } else {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
  } catch (err: any) {
    console.error('Error handling expenses bridge request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}
