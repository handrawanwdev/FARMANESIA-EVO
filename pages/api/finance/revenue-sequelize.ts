import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Finance Revenue API - Implementasi Sequelize
 * Menyediakan data pendapatan keuangan
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  try {
    // Import adapter functions
    const {
      getFinanceTransactions,
      createTransaction,
      updateTransaction,
      deleteTransaction
    } = require('../../../server/sequelize/adapters/finance-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        // Get revenue dengan pagination dan filter
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          ...req.query,
          type: 'INCOME' // Filter hanya pendapatan
        };
        
        const transactions = await getFinanceTransactions(tenantId, limit, offset, filters);
        
        return res.status(200).json({
          success: true,
          data: transactions,
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'from-red-600 to-orange-500'
          }
        });
      
      case 'POST':
        // Pastikan user memiliki izin untuk membuat transaksi
        if (!['ADMIN', 'MANAGER', 'FINANCE'].includes((session.user as any).role)) {
          return res.status(403).json({
            success: false,
            error: 'Forbidden: You do not have permission to create revenue entries'
          });
        }
        
        // Validasi data
        const { amount, description, date, categoryId, accountId } = req.body;
        
        if (!amount || !description || !accountId) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: amount, description, accountId'
          });
        }
        
        // Buat transaksi baru
        const transactionData = {
          ...req.body,
          type: 'INCOME',
          tenantId,
          date: date ? new Date(date) : new Date()
        };
        
        const newTransaction = await createTransaction(transactionData, (session.user as any).id);
        
        return res.status(201).json({
          success: true,
          data: newTransaction,
          message: 'Revenue entry created successfully'
        });
      
      case 'PUT':
        // Update transaksi (revenue)
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const updatedTransaction = await updateTransaction(
          id,
          req.body,
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedTransaction,
          message: 'Revenue entry updated successfully'
        });
      
      case 'DELETE':
        const transactionId = req.query.id as string;
        
        if (!transactionId) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const deleteResult = await deleteTransaction(transactionId, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Revenue entry deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance revenue API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}
