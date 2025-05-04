import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk Invoice & Receipt di modul POS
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
      console.log('[POS Invoices API] Menggunakan Sequelize Adapter');
      // Gunakan adapter POS untuk invoices
      const { getTransactionById, updateTransactionPaymentStatus } = require('../../../../server/sequelize/adapters/pos-adapter');
      
      if (req.method === 'GET') {
        // Get invoice details by transaction ID
        if (!req.query.id) {
          return res.status(400).json({ error: 'Transaction ID is required' });
        }
        
        const transaction = await getTransactionById(req.query.id as string);
        
        if (!transaction) {
          return res.status(404).json({ error: 'Transaction not found' });
        }
        
        // Periksa apakah transaksi milik tenant yang sama
        if (transaction.tenantId !== tenantId) {
          return res.status(403).json({ error: 'Access forbidden to this transaction' });
        }
        
        return res.status(200).json({
          invoice: {
            ...transaction,
            receiptSettings: {
              width: 80, // mm
              height: 'auto',
              margin: 0,
              fontSize: 8, // pt
              logo: transaction.tenant?.logo || null
            }
          },
          success: true
        });
      } else if (req.method === 'PUT') {
        // Update payment status for transaction
        if (!req.query.id) {
          return res.status(400).json({ error: 'Transaction ID is required' });
        }
        
        const { paymentStatus } = req.body;
        
        if (!paymentStatus) {
          return res.status(400).json({ error: 'Payment status is required' });
        }
        
        const updatedTransaction = await updateTransactionPaymentStatus(
          req.query.id as string,
          paymentStatus
        );
        
        return res.status(200).json({
          transaction: updatedTransaction,
          success: true
        });
      } else {
        return res.status(405).json({ error: 'Method not allowed' });
      }
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[POS Invoices API] Menggunakan Prisma');
      const prismaHandler = require('./index').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling POS invoices request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      fallback: {
        invoice: null
      }
    });
  }
}
