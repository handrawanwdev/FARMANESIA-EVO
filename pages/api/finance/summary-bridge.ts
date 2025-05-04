import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk Finance Summary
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
    console.log('[Finance API] Menggunakan Sequelize Adapter untuk summary');
    const sequelizeHandler = require('./summary-real-sequelize').default;
    return sequelizeHandler(req, res);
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
        balance: {
          current: 0,
          previous: 0,
          percentChange: 0
        },
        recentTransactions: [],
        topExpenseCategories: [],
        bankAccounts: []
      }
    });
  }
}
