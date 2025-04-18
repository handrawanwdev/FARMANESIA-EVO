import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import DummyDataGenerator from '@/utils/dummy-data-generator';

/**
 * API endpoint untuk transaksi penjualan
 * 
 * Data mengikuti skema warna red-orange (#ef4444, #f97316) sesuai preferensi sistem
 */

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Authenticate user
  const user = await authenticateUser(req);
  
  // Tentukan role yang diperbolehkan mengakses
  const authorizedRoles = ['ADMIN', 'MANAGER', 'CASHIER', 'PHARMACIST'];
  if (!isAuthorized(user, authorizedRoles)) {
    throw new ApiError(403, 'Anda tidak memiliki akses untuk data transaksi', 'PERMISSION_ERROR');
  }
  
  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return getTransactions(req, res, user);
    case 'POST':
      return createTransaction(req, res, user);
    case 'PUT':
      return updateTransaction(req, res, user);
    default:
      throw new ApiError(405, 'Metode tidak diperbolehkan', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * GET - Ambil daftar transaksi
 */
async function getTransactions(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Ambil parameter paginasi dan filter
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const status = req.query.status as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;
    const search = req.query.search as string;
    
    // Tentukan tenant ID dari user yang login
    const tenantId = user.tenantId || 'default-tenant';
    
    // Generate data dummy sesuai filter
    const generator = new DummyDataGenerator(tenantId);
    let transactions = generator.generateTransactions(100);
    
    // Filter berdasarkan status
    if (status) {
      transactions = transactions.filter(tx => tx.status === status);
    }
    
    // Filter berdasarkan tanggal
    if (startDate) {
      const start = new Date(startDate);
      transactions = transactions.filter(tx => new Date(tx.date) >= start);
    }
    
    if (endDate) {
      const end = new Date(endDate);
      transactions = transactions.filter(tx => new Date(tx.date) <= end);
    }
    
    // Filter berdasarkan search term
    if (search) {
      const searchLower = search.toLowerCase();
      transactions = transactions.filter(tx => 
        tx.transactionNumber.toLowerCase().includes(searchLower) ||
        tx.customerName.toLowerCase().includes(searchLower) ||
        tx.items.some((item: any) => item.productName.toLowerCase().includes(searchLower))
      );
    }
    
    // Paginasi
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedTransactions = transactions.slice(startIndex, endIndex);
    
    // Hitung jumlah total transaksi
    const totalTransactions = transactions.length;
    const totalPages = Math.ceil(totalTransactions / limit);
    
    // Data statistik
    const totalAmount = transactions.reduce((sum, tx) => sum + tx.total, 0);
    const completedCount = transactions.filter(tx => tx.status === 'completed').length;
    const pendingCount = transactions.filter(tx => tx.status === 'pending').length;
    const cancelledCount = transactions.filter(tx => tx.status === 'cancelled').length;
    
    // Return data transaksi dengan info paginasi
    return success(res, {
      data: paginatedTransactions,
      pagination: {
        page,
        limit,
        totalItems: totalTransactions,
        totalPages
      },
      stats: {
        totalAmount,
        completedCount,
        pendingCount,
        cancelledCount
      }
    });
  } catch (err) {
    console.error('Error getting transactions:', err);
    return error(res, 'Terjadi kesalahan saat mengambil data transaksi', 500);
  }
}

/**
 * POST - Buat transaksi baru
 */
async function createTransaction(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Get transaction data from request body
    const transaction = req.body;
    
    // Add tenant ID to transaction data
    transaction.tenantId = user.tenantId || 'default-tenant';
    
    // Add timestamps
    const now = new Date().toISOString();
    transaction.createdAt = now;
    transaction.updatedAt = now;
    
    // Generate transaction ID and number
    const generator = new DummyDataGenerator(user.tenantId);
    transaction.id = generator.generateId('TRX');
    transaction.transactionNumber = `INV-${new Date().getFullYear()}${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
    
    // Add status colors based on status
    const statusColors = {
      completed: '#ef4444', // Red color
      pending: '#f97316',   // Orange color
      cancelled: '#fb923c'  // Light orange color
    };
    transaction.statusColor = statusColors[transaction.status] || '#ef4444';
    
    // Add to database (simulated)
    // In a real system, you would save to your database
    
    return success(res, {
      message: 'Transaksi berhasil dibuat',
      data: transaction
    });
  } catch (err) {
    console.error('Error creating transaction:', err);
    return error(res, 'Terjadi kesalahan saat membuat transaksi', 500);
  }
}

/**
 * PUT - Update transaksi
 */
async function updateTransaction(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Get transaction ID from query
    const { id } = req.query;
    
    if (!id) {
      throw new ApiError(400, 'ID transaksi diperlukan', 'INVALID_REQUEST');
    }
    
    // Get update data from request body
    const updateData = req.body;
    
    // Update timestamp
    updateData.updatedAt = new Date().toISOString();
    
    // Update status color if status is updated
    if (updateData.status) {
      const statusColors = {
        completed: '#ef4444', // Red color
        pending: '#f97316',   // Orange color
        cancelled: '#fb923c'  // Light orange color
      };
      updateData.statusColor = statusColors[updateData.status] || '#ef4444';
    }
    
    // In a real system, you would update the record in your database
    
    return success(res, {
      message: 'Transaksi berhasil diperbarui',
      data: {
        id,
        ...updateData
      }
    });
  } catch (err) {
    console.error('Error updating transaction:', err);
    return error(res, 'Terjadi kesalahan saat memperbarui transaksi', 500);
  }
}

export default withApiHandler(handler);
