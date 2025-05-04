import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Finance Tax Transactions API - Implementasi Sequelize
 * Menyediakan data transaksi pajak dan CRUD operations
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
      getTaxTransactions,
      createTaxTransaction,
      updateTaxTransaction,
      deleteTaxTransaction,
      recordTaxPayment
    } = require('../../../../server/sequelize/adapters/tax-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        // Get transactions dengan pagination dan filter
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          startDate: req.query.startDate,
          endDate: req.query.endDate,
          status: req.query.status,
          taxId: req.query.taxId,
          type: req.query.type
        };
        
        const transactions = await getTaxTransactions(tenantId, limit, offset, filters);
        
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
        // Check if this is a payment record
        if (req.body.action === 'record-payment') {
          const { id, amount, method, reference, date } = req.body;
          
          if (!id || !amount || !method) {
            return res.status(400).json({
              success: false,
              error: 'Required fields missing: id, amount, method'
            });
          }
          
          const paymentData = {
            amount,
            method,
            reference,
            date: date ? new Date(date) : new Date()
          };
          
          const updatedTransaction = await recordTaxPayment(
            id,
            paymentData,
            (session.user as any).id,
            tenantId
          );
          
          return res.status(200).json({
            success: true,
            data: updatedTransaction,
            message: 'Payment recorded successfully'
          });
        }
        
        // Normal transaction creation
        const { taxId, amount, description, date } = req.body;
        
        if (!taxId || !amount || !description) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: taxId, amount, description'
          });
        }
        
        // Buat transaksi baru
        const transactionData = {
          ...req.body,
          tenantId,
          date: date ? new Date(date) : new Date()
        };
        
        const newTransaction = await createTaxTransaction(transactionData, (session.user as any).id);
        
        return res.status(201).json({
          success: true,
          data: newTransaction,
          message: 'Tax transaction created successfully'
        });
      
      case 'PUT':
        // Update transaksi
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const updatedTransaction = await updateTaxTransaction(
          id,
          req.body,
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedTransaction,
          message: 'Tax transaction updated successfully'
        });
      
      case 'DELETE':
        const transactionId = req.query.id as string;
        
        if (!transactionId) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const deleteResult = await deleteTaxTransaction(transactionId, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Tax transaction deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance tax transactions API:', error);
    
    // Fallback ke mock data untuk GET requests jika database gagal
    if (req.method === 'GET') {
      return res.status(200).json({
        success: true,
        data: generateMockData(),
        isLive: false,
        message: 'Using mock data due to database error',
        theme: {
          primary: '#ef4444',    // Merah
          secondary: '#f97316',  // Oranye
          gradient: 'from-red-600 to-orange-500'
        }
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}

/**
 * Generate mock data untuk fallback
 */
function generateMockData() {
  const transactions = Array.from({ length: 10 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    const taxableAmount = Math.floor(Math.random() * 100000000) + 10000000;
    const taxRate = [11, 10, 5, 2][Math.floor(Math.random() * 4)];
    const amount = Math.round(taxableAmount * taxRate / 100);
    
    const status = ['PENDING', 'PAID', 'PARTIALLY_PAID'][Math.floor(Math.random() * 3)];
    const paidAmount = status === 'PAID' ? amount : (status === 'PARTIALLY_PAID' ? Math.round(amount / 2) : 0);
    
    return {
      id: `TX-${(index + 1).toString().padStart(4, '0')}`,
      date,
      dueDate: new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000),
      taxId: ['TAX-001', 'TAX-002', 'TAX-003'][Math.floor(Math.random() * 3)],
      tax: {
        id: ['TAX-001', 'TAX-002', 'TAX-003'][Math.floor(Math.random() * 3)],
        name: ['PPN', 'PPh 21', 'PPh 23'][Math.floor(Math.random() * 3)],
        code: ['PPN', 'PPH21', 'PPH23'][Math.floor(Math.random() * 3)],
        rate: taxRate,
        type: ['SALES', 'PAYROLL', 'INCOME'][Math.floor(Math.random() * 3)]
      },
      referenceNumber: `REF-${Math.floor(Math.random() * 1000)}`,
      description: [
        'Pajak penjualan bulanan',
        'Pajak penghasilan karyawan',
        'Pajak jasa profesional',
        'Pajak dividen'
      ][Math.floor(Math.random() * 4)],
      taxableAmount,
      amount,
      status,
      paidAmount,
      paidDate: status !== 'PENDING' ? new Date(date.getTime() + 5 * 24 * 60 * 60 * 1000) : null,
      createdByUser: {
        id: 'USER-001',
        name: 'Admin',
        email: 'admin@farmanesia.com'
      },
      createdAt: date,
      updatedAt: date
    };
  });

  const taxes = [
    {
      id: 'TAX-001',
      name: 'PPN',
      code: 'PPN',
      rate: 11,
      type: 'SALES'
    },
    {
      id: 'TAX-002',
      name: 'PPh 21',
      code: 'PPH21',
      rate: 5,
      type: 'PAYROLL'
    },
    {
      id: 'TAX-003',
      name: 'PPh 23',
      code: 'PPH23',
      rate: 2,
      type: 'INCOME'
    }
  ];

  return {
    transactions,
    totalCount: 45,
    taxes,
    pagination: {
      limit: 10,
      offset: 0,
      totalPages: 5,
      currentPage: 1
    }
  };
}
