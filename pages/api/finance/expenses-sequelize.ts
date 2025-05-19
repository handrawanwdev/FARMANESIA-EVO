import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import * as financeAdapter from '@/server/sequelize/adapters/finance-adapter';
// Define the transaction type for this module
type FinanceTransaction = {
  id?: string;
  tenantId: string;
  date: Date;
  amount: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER';
  description: string;
  referenceNumber?: string;
  notes?: string;
  categoryId?: string;
  accountId?: string;
  destinationAccountId?: string;
  createdBy?: string;
  updatedBy?: string;
  isReconciled?: boolean;
  reconciledAt?: Date | null;
  reconciledBy?: string | null;
  metadata?: Record<string, any>;
};

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  theme?: {
    primary: string;
    secondary: string;
    gradient?: string;
  };
  isMock?: boolean;
  message?: string;  // Untuk kompatibilitas dengan kode yang ada
}

/**
 * Finance Expenses API - Implementasi Sequelize
 * Menyediakan data pengeluaran keuangan
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse<ApiResponse<any>>) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ 
      success: false,
      error: 'Unauthorized' 
    });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ 
      success: false,
      error: 'Tenant ID is required' 
    });
  }
    
  try {
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET': {
        // Get expenses dengan pagination dan filter
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          ...req.query,
          type: 'EXPENSE' // Filter hanya pengeluaran
        };
        
        const { transactions } = await financeAdapter.getFinanceTransactions(tenantId, limit, offset, filters);
        
        return res.status(200).json({
          success: true,
          data: transactions,
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'bg-gradient-to-r from-red-600 to-orange-500'
          }
        });
      }
      
      case 'POST':
        // Pastikan user memiliki izin untuk membuat transaksi
        if (!['ADMIN', 'MANAGER', 'FINANCE'].includes((session.user as any).role)) {
          return res.status(403).json({
            success: false,
            error: 'Forbidden: You do not have permission to create expenses'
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
          type: 'EXPENSE',
          tenantId,
          date: date ? new Date(date) : new Date(),
          createdBy: (session.user as any).id,
          updatedBy: (session.user as any).id
        };
        
        const { data: newTransaction, error: createError } = await financeAdapter.createTransaction(
          {
            ...transactionData,
            type: 'EXPENSE'
          },
          tenantId,
          (session?.user as any)?.id || 'system'
        );

        if (createError) {
          console.error('Failed to create transaction:', createError);
          return res.status(500).json({
            success: false,
            error: typeof createError === 'string' ? createError : 'Failed to create expense'
          });
        }

        return res.status(201).json({
          success: true,
          data: newTransaction,
          message: 'Expense created successfully'
        });
      
      case 'PUT':
        // Update transaksi (expense)
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const { data: updatedTransaction, error: updateError } = await financeAdapter.updateTransaction(
          id,
          {
            ...req.body,
            updatedBy: (session.user as any).id
          },
          tenantId
        );
        
        if (updateError) {
          throw new Error(updateError);
        }
        
        return res.status(200).json({
          success: true,
          data: updatedTransaction,
          message: 'Expense updated successfully'
        });
      
      case 'DELETE':
        const transactionId = req.query.id as string;
        
        if (!transactionId) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const { error: deleteError } = await financeAdapter.deleteTransaction(
          transactionId, 
          tenantId, 
          (session.user as any).id
        );
        
        if (deleteError) {
          throw new Error(deleteError);
        }
        
        return res.status(200).json({
          success: true,
          data: { success: true },
          message: 'Expense deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance expenses API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}
