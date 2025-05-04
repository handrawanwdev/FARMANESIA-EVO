import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk modul revenue (pendapatan)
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
    console.log('[Finance API] Menggunakan Sequelize Adapter untuk revenue');
    // Gunakan adapter finance untuk revenues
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
        // Dapatkan transaksi pendapatan dengan filter
        const revenues = await getFinanceTransactions(
          tenantId,
          'revenue',
          category ? category as string : undefined,
          start_date ? start_date as string : undefined,
          end_date ? end_date as string : undefined,
          Number(limit),
          Number(offset)
        );
        
        // Ambil kategori pendapatan
        const categories = await getFinanceCategories(tenantId, 'revenue');
        
        return res.status(200).json({
          revenues,
          categories,
          success: true,
          adapter: 'sequelize'
        });
      } catch (dbError) {
        console.error('Database error fetching revenues:', dbError);
        throw new Error('Failed to fetch revenue data');
      }
    } else {
      return res.status(405).json({ error: 'Method Not Allowed' });
    }
  } catch (err: any) {
    console.error('Error handling revenue bridge request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}
