import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Finance Transfers API - Implementasi Sequelize
 * Menyediakan data transfer antar rekening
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
      getBankAccounts,
      createTransaction,
      updateTransaction,
      deleteTransaction
    } = require('../../../server/sequelize/adapters/finance-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        // Get transfers dengan pagination dan filter
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          ...req.query,
          type: 'TRANSFER' // Filter hanya transfer
        };
        
        const [transfers, accounts] = await Promise.all([
          getFinanceTransactions(tenantId, limit, offset, filters),
          getBankAccounts(tenantId)
        ]);
        
        return res.status(200).json({
          success: true,
          data: { transfers, accounts },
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
            error: 'Forbidden: You do not have permission to create transfers'
          });
        }
        
        // Validasi data
        const { amount, description, date, accountId, destinationAccountId } = req.body;
        
        if (!amount || !description || !accountId || !destinationAccountId) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: amount, description, accountId, destinationAccountId'
          });
        }
        
        // Buat transfer baru
        const transferData = {
          ...req.body,
          type: 'TRANSFER',
          tenantId,
          date: date ? new Date(date) : new Date()
        };
        
        const newTransfer = await createTransaction(transferData, (session.user as any).id);
        
        return res.status(201).json({
          success: true,
          data: newTransfer,
          message: 'Transfer created successfully'
        });
      
      case 'PUT':
        // Update transfer
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Transfer ID is required'
          });
        }
        
        const updatedTransfer = await updateTransaction(
          id,
          req.body,
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedTransfer,
          message: 'Transfer updated successfully'
        });
      
      case 'DELETE':
        const transferId = req.query.id as string;
        
        if (!transferId) {
          return res.status(400).json({
            success: false,
            error: 'Transfer ID is required'
          });
        }
        
        const deleteResult = await deleteTransaction(transferId, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Transfer deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance transfers API:', error);
    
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
  // Generate mock data for transfers
  const transfers = Array.from({ length: 20 }, (_, index) => ({
    id: `TRF-${(index + 1).toString().padStart(4, '0')}`,
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    amount: Math.floor(Math.random() * 10000000) + 1000000,
    type: 'TRANSFER',
    description: [
      'Transfer antar rekening',
      'Pemindahan dana operasional',
      'Dana cadangan bulanan',
      'Alokasi dana proyek'
    ][Math.floor(Math.random() * 4)],
    accountId: `ACC-${Math.floor(Math.random() * 3) + 1}`,
    accountName: ['Bank BCA', 'Bank Mandiri', 'Kas Toko'][Math.floor(Math.random() * 3)],
    destinationAccountId: `ACC-${Math.floor(Math.random() * 3) + 1}`,
    destinationAccountName: ['Bank BCA', 'Bank Mandiri', 'Kas Toko'][Math.floor(Math.random() * 3)],
    status: ['COMPLETED', 'PENDING', 'FAILED'][Math.floor(Math.random() * 3)],
    createdBy: 'System Admin',
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    updatedAt: new Date()
  }));

  // Generate mock data for accounts
  const accounts = [
    {
      id: 'ACC-1',
      name: 'Bank BCA',
      accountNumber: '1234567890',
      bankName: 'BCA',
      balance: 45000000,
      description: 'Rekening utama perusahaan',
      color: '#10b981',
      isDefault: true,
      isActive: true
    },
    {
      id: 'ACC-2',
      name: 'Bank Mandiri',
      accountNumber: '9876543210',
      bankName: 'Mandiri',
      balance: 28500000,
      description: 'Rekening operasional',
      color: '#3b82f6',
      isDefault: false,
      isActive: true
    },
    {
      id: 'ACC-3',
      name: 'Kas Toko',
      accountNumber: '',
      bankName: 'Cash',
      balance: 5200000,
      description: 'Kas fisik di toko',
      color: '#f97316',
      isDefault: false,
      isActive: true
    }
  ];

  return { transfers, accounts };
}
