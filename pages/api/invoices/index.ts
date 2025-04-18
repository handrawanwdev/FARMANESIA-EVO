import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import DummyDataGenerator from '@/utils/dummy-data-generator';

/**
 * API endpoint untuk invoice pembelian dan tagihan
 * 
 * Data mengikuti skema warna red-orange (#ef4444, #f97316) sesuai preferensi sistem
 */

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Authenticate user
  const user = await authenticateUser(req);
  
  // Tentukan role yang diperbolehkan mengakses
  const authorizedRoles = ['ADMIN', 'MANAGER', 'PHARMACIST'];
  if (!isAuthorized(user, authorizedRoles)) {
    throw new ApiError(403, 'Anda tidak memiliki akses untuk data invoice', 'PERMISSION_ERROR');
  }
  
  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return getInvoices(req, res, user);
    case 'POST':
      return createInvoice(req, res, user);
    case 'PUT':
      return updateInvoice(req, res, user);
    default:
      throw new ApiError(405, 'Metode tidak diperbolehkan', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * GET - Ambil daftar invoice
 */
async function getInvoices(req: NextApiRequest, res: NextApiResponse, user: any) {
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
    let invoices = generator.generateInvoices(40);
    
    // Filter berdasarkan status
    if (status) {
      invoices = invoices.filter(inv => inv.status === status);
    }
    
    // Filter berdasarkan tanggal
    if (startDate) {
      const start = new Date(startDate);
      invoices = invoices.filter(inv => new Date(inv.issueDate) >= start);
    }
    
    if (endDate) {
      const end = new Date(endDate);
      invoices = invoices.filter(inv => new Date(inv.issueDate) <= end);
    }
    
    // Filter berdasarkan search term
    if (search) {
      const searchLower = search.toLowerCase();
      invoices = invoices.filter(inv => 
        inv.invoiceNumber.toLowerCase().includes(searchLower) ||
        inv.supplierName.toLowerCase().includes(searchLower) ||
        (inv.notes && inv.notes.toLowerCase().includes(searchLower))
      );
    }
    
    // Paginasi
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedInvoices = invoices.slice(startIndex, endIndex);
    
    // Hitung jumlah total invoice
    const totalInvoices = invoices.length;
    const totalPages = Math.ceil(totalInvoices / limit);
    
    // Data statistik
    const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalPaid = invoices.reduce((sum, inv) => sum + inv.paid, 0);
    const totalRemaining = invoices.reduce((sum, inv) => sum + inv.remaining, 0);
    const paidCount = invoices.filter(inv => inv.status === 'paid').length;
    const unpaidCount = invoices.filter(inv => inv.status === 'unpaid').length;
    const overdueCount = invoices.filter(inv => inv.status === 'overdue').length;
    const partialCount = invoices.filter(inv => inv.status === 'partial').length;
    
    // Return data invoice dengan info paginasi
    return success(res, {
      data: paginatedInvoices,
      pagination: {
        page,
        limit,
        totalItems: totalInvoices,
        totalPages
      },
      stats: {
        totalAmount,
        totalPaid,
        totalRemaining,
        paidCount,
        unpaidCount,
        overdueCount,
        partialCount
      }
    });
  } catch (err) {
    console.error('Error getting invoices:', err);
    return error(res, 'Terjadi kesalahan saat mengambil data invoice', 500);
  }
}

/**
 * POST - Buat invoice baru
 */
async function createInvoice(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Get invoice data from request body
    const invoice = req.body;
    
    // Add tenant ID to invoice data
    invoice.tenantId = user.tenantId || 'default-tenant';
    
    // Add timestamps
    const now = new Date().toISOString();
    invoice.createdAt = now;
    invoice.updatedAt = now;
    
    // Generate invoice ID and number
    const generator = new DummyDataGenerator(user.tenantId);
    invoice.id = generator.generateId('INV');
    invoice.invoiceNumber = `INV-${new Date().getFullYear()}${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`;
    
    // Add status colors based on status
    const statusColors = {
      paid: '#ef4444',     // Red color
      unpaid: '#f97316',   // Orange color
      overdue: '#b91c1c',  // Dark red color
      partial: '#fb923c'   // Light orange color
    };
    invoice.statusColor = statusColors[invoice.status] || '#ef4444';
    
    // Add remaining amount calculation
    invoice.remaining = invoice.amount - (invoice.paid || 0);
    
    // Add to database (simulated)
    // In a real system, you would save to your database
    
    return success(res, {
      message: 'Invoice berhasil dibuat',
      data: invoice
    });
  } catch (err) {
    console.error('Error creating invoice:', err);
    return error(res, 'Terjadi kesalahan saat membuat invoice', 500);
  }
}

/**
 * PUT - Update invoice
 */
async function updateInvoice(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Get invoice ID from query
    const { id } = req.query;
    
    if (!id) {
      throw new ApiError(400, 'ID invoice diperlukan', 'INVALID_REQUEST');
    }
    
    // Get update data from request body
    const updateData = req.body;
    
    // Update timestamp
    updateData.updatedAt = new Date().toISOString();
    
    // Update status color if status is updated
    if (updateData.status) {
      const statusColors = {
        paid: '#ef4444',     // Red color
        unpaid: '#f97316',   // Orange color
        overdue: '#b91c1c',  // Dark red color
        partial: '#fb923c'   // Light orange color
      };
      updateData.statusColor = statusColors[updateData.status] || '#ef4444';
    }
    
    // Update remaining amount if amount or paid is updated
    if (updateData.amount !== undefined || updateData.paid !== undefined) {
      // Get original invoice (simulated)
      const generator = new DummyDataGenerator(user.tenantId);
      const invoices = generator.generateInvoices(40);
      const originalInvoice = invoices.find(inv => inv.id === id) || {
        amount: 0,
        paid: 0
      };
      
      const amount = updateData.amount !== undefined ? updateData.amount : originalInvoice.amount;
      const paid = updateData.paid !== undefined ? updateData.paid : originalInvoice.paid;
      
      updateData.remaining = amount - paid;
    }
    
    // In a real system, you would update the record in your database
    
    return success(res, {
      message: 'Invoice berhasil diperbarui',
      data: {
        id,
        ...updateData
      }
    });
  } catch (err) {
    console.error('Error updating invoice:', err);
    return error(res, 'Terjadi kesalahan saat memperbarui invoice', 500);
  }
}

export default withApiHandler(handler);
