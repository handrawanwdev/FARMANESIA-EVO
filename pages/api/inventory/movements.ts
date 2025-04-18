import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import DummyDataGenerator from '@/utils/dummy-data-generator';

/**
 * API endpoint untuk pergerakan inventory
 * 
 * Data mengikuti skema warna red-orange (#ef4444, #f97316) sesuai preferensi sistem
 */

async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Authenticate user
  const user = await authenticateUser(req);
  
  // Tentukan role yang diperbolehkan mengakses
  const authorizedRoles = ['ADMIN', 'MANAGER', 'PHARMACIST'];
  if (!isAuthorized(user, authorizedRoles)) {
    throw new ApiError(403, 'Anda tidak memiliki akses untuk data pergerakan inventory', 'PERMISSION_ERROR');
  }
  
  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return getInventoryMovements(req, res, user);
    case 'POST':
      return createInventoryMovement(req, res, user);
    default:
      throw new ApiError(405, 'Metode tidak diperbolehkan', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * GET - Ambil daftar pergerakan inventory
 */
async function getInventoryMovements(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Ambil parameter paginasi dan filter
    const page = parseInt(req.query.page as string || '1', 10);
    const limit = parseInt(req.query.limit as string || '20', 10);
    const type = req.query.type as string;
    const productId = req.query.productId as string;
    const startDate = req.query.startDate as string;
    const endDate = req.query.endDate as string;
    const search = req.query.search as string;
    
    // Tentukan tenant ID dari user yang login
    const tenantId = user.tenantId || 'default-tenant';
    
    // Generate data dummy sesuai filter
    const generator = new DummyDataGenerator(tenantId);
    let movements = generator.generateInventoryMovements(100);
    
    // Filter berdasarkan tipe (in/out)
    if (type) {
      movements = movements.filter(mov => mov.type === type);
    }
    
    // Filter berdasarkan product ID
    if (productId) {
      movements = movements.filter(mov => mov.productId === productId);
    }
    
    // Filter berdasarkan tanggal
    if (startDate) {
      const start = new Date(startDate);
      movements = movements.filter(mov => new Date(mov.date) >= start);
    }
    
    if (endDate) {
      const end = new Date(endDate);
      movements = movements.filter(mov => new Date(mov.date) <= end);
    }
    
    // Filter berdasarkan search term
    if (search) {
      const searchLower = search.toLowerCase();
      movements = movements.filter(mov => 
        mov.productName.toLowerCase().includes(searchLower) ||
        mov.description.toLowerCase().includes(searchLower) ||
        (mov.referenceNumber && mov.referenceNumber.toLowerCase().includes(searchLower)) ||
        (mov.batchNumber && mov.batchNumber.toLowerCase().includes(searchLower))
      );
    }
    
    // Paginasi
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedMovements = movements.slice(startIndex, endIndex);
    
    // Hitung jumlah total pergerakan
    const totalMovements = movements.length;
    const totalPages = Math.ceil(totalMovements / limit);
    
    // Data statistik
    const inMovements = movements.filter(mov => mov.type === 'in');
    const outMovements = movements.filter(mov => mov.type === 'out');
    const totalIn = inMovements.reduce((sum, mov) => sum + mov.totalValue, 0);
    const totalOut = outMovements.reduce((sum, mov) => sum + mov.totalValue, 0);
    const totalInCount = inMovements.length;
    const totalOutCount = outMovements.length;
    
    // Return data pergerakan dengan info paginasi
    return success(res, {
      data: paginatedMovements,
      pagination: {
        page,
        limit,
        totalItems: totalMovements,
        totalPages
      },
      stats: {
        totalIn,
        totalOut,
        totalInCount,
        totalOutCount
      }
    });
  } catch (err) {
    console.error('Error getting inventory movements:', err);
    return error(res, 'Terjadi kesalahan saat mengambil data pergerakan inventory', 500);
  }
}

/**
 * POST - Buat pergerakan inventory baru
 */
async function createInventoryMovement(req: NextApiRequest, res: NextApiResponse, user: any) {
  try {
    // Get movement data from request body
    const movement = req.body;
    
    // Add tenant ID to movement data
    movement.tenantId = user.tenantId || 'default-tenant';
    
    // Add timestamps
    const now = new Date().toISOString();
    movement.createdAt = now;
    movement.updatedAt = now;
    
    // Generate movement ID
    const generator = new DummyDataGenerator(user.tenantId);
    movement.id = generator.generateId('MV');
    
    // Add type colors based on type
    const typeColors = {
      in: '#ef4444',   // Red color
      out: '#f97316'   // Orange color
    };
    movement.typeColor = typeColors[movement.type] || '#ef4444';
    
    // Add total value calculation if not provided
    if (movement.unitPrice && movement.quantity && !movement.totalValue) {
      movement.totalValue = movement.unitPrice * movement.quantity;
    }
    
    // Calculate stock after based on type and stock before
    if (movement.stockBefore !== undefined) {
      if (movement.type === 'in') {
        movement.stockAfter = movement.stockBefore + movement.quantity;
      } else if (movement.type === 'out') {
        movement.stockAfter = Math.max(0, movement.stockBefore - movement.quantity);
      }
    }
    
    // Add to database (simulated)
    // In a real system, you would save to your database
    
    return success(res, {
      message: 'Pergerakan inventory berhasil dibuat',
      data: movement
    });
  } catch (err) {
    console.error('Error creating inventory movement:', err);
    return error(res, 'Terjadi kesalahan saat membuat pergerakan inventory', 500);
  }
}

export default withApiHandler(handler);
