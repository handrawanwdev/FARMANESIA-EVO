import { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser } from '@/lib/auth';
import { ApiContext } from '@/types/api';
import { Promotion } from '@/modules/pos/services/pos-api-service';

// Mocked promotions data for development (would come from database in production)
const mockPromotions: Promotion[] = [
  {
    id: 'p1',
    name: 'Diskon Obat Generik',
    code: 'GEN15',
    description: 'Diskon 15% untuk semua obat kategori generik',
    discountType: 'percentage',
    discountValue: 15,
    productCategories: ['generik'],
    minPurchase: 0,
    maxDiscount: 50000,
    startDate: '2025-01-01T00:00:00Z',
    endDate: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant',
    validFrom: '2025-01-01T00:00:00Z',
    validUntil: '2025-12-31T23:59:59Z',
    applyTo: 'category',
    selectedItem: 'generik',
    usageCount: 312
  },
  {
    id: 'p2',
    name: 'Beli 2 Gratis 1',
    code: 'BUY2GET1',
    description: 'Beli 2 vitamin C gratis 1',
    discountType: 'buy-x-get-y',
    discountValue: 0,
    productCategories: ['vitamin'],
    minPurchase: 0,
    buyQuantity: 2,
    getQuantity: 1,
    startDate: '2025-03-15T00:00:00Z',
    endDate: '2025-05-15T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant',
    validFrom: '2025-03-15T00:00:00Z',
    validUntil: '2025-05-15T23:59:59Z',
    applyTo: 'product',
    selectedItem: 'vitamin-c',
    usageCount: 89
  },
  {
    id: 'p3',
    name: 'Diskon Akhir Pekan',
    code: 'WEEKEND10',
    description: 'Diskon 10% untuk semua produk di akhir pekan',
    discountType: 'percentage',
    discountValue: 10,
    productCategories: [],
    minPurchase: 0,
    startDate: '2025-03-01T00:00:00Z',
    endDate: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant',
    validFrom: '2025-03-01T00:00:00Z',
    validUntil: '2025-12-31T23:59:59Z',
    applyTo: 'all',
    usageCount: 498
  },
  {
    id: 'p4',
    name: 'Diskon Ulang Tahun',
    code: 'BIRTHDAY20',
    description: 'Diskon 20% untuk pelanggan di bulan ulang tahun',
    discountType: 'percentage',
    discountValue: 20,
    productCategories: [],
    minPurchase: 0,
    startDate: '2025-01-01T00:00:00Z',
    endDate: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant',
    validFrom: '2025-01-01T00:00:00Z',
    validUntil: '2025-12-31T23:59:59Z',
    applyTo: 'customer',
    selectedItem: 'birthday',
    usageCount: 76
  }
];

// Helper function for API responses
function success(res: NextApiResponse, data: any) {
  return res.status(200).json({ success: true, data });
}

function error(res: NextApiResponse, message: string, statusCode: number = 400) {
  return res.status(statusCode).json({ success: false, message });
}

// Main API handler
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Optional: Apply authentication here if required
    // const context = await authenticateUser(req);
    // if (!context.authenticated) {
    //   return error(res, 'Authentication required', 401);
    // }

    // For now, skip auth check in development
    const context = { authenticated: true, user: { id: 'dev-user', role: 'admin' } };

    if (req.method === 'GET') {
      return getPromotions(context, req, res);
    } else if (req.method === 'POST') {
      return createOrUpdatePromotion(context, req, res);
    } else if (req.method === 'DELETE') {
      return deletePromotion(context, req, res);
    }

    return error(res, `Method ${req.method} not allowed`, 405);
  } catch (err: any) {
    console.error('Promotion API error:', err);
    return error(res, err.message || 'Internal server error', 500);
  }
}

// Get all available promotions
async function getPromotions(context: ApiContext, req: NextApiRequest, res: NextApiResponse) {
  // Filter by tenantId in real implementation
  const tenantId = req.query.tenantId as string || 'default-tenant';
  
  // Apply additional filters here if needed
  let filteredPromotions = mockPromotions.filter(p => p.tenantId === tenantId);
  
  // Filter by status if specified
  if (req.query.status) {
    filteredPromotions = filteredPromotions.filter(p => p.status === req.query.status);
  }
  
  return success(res, filteredPromotions);
}

// Create or update a promotion
async function createOrUpdatePromotion(context: ApiContext, req: NextApiRequest, res: NextApiResponse) {
  const promotionData = req.body;
  
  // Validate required fields
  if (!promotionData.name || !promotionData.discountType) {
    return error(res, 'Missing required fields: name, discountType');
  }
  
  // If updating, find existing promotion
  if (promotionData.id) {
    const existingIndex = mockPromotions.findIndex(p => p.id === promotionData.id);
    if (existingIndex >= 0) {
      // Update existing promotion
      mockPromotions[existingIndex] = {
        ...mockPromotions[existingIndex],
        ...promotionData,
        // Update any timestamps or audit fields here
      };
      return success(res, mockPromotions[existingIndex]);
    }
  }
  
  // Create new promotion
  const newPromotion: Promotion = {
    id: promotionData.id || `p${mockPromotions.length + 1}`,
    tenantId: promotionData.tenantId || 'default-tenant',
    code: promotionData.code || `PROMO-${Date.now().toString(36).substring(2, 8).toUpperCase()}`,
    usageCount: 0,
    ...promotionData
  };
  
  mockPromotions.push(newPromotion);
  return success(res, newPromotion);
}

// Delete a promotion
async function deletePromotion(context: ApiContext, req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  
  if (!id) {
    return error(res, 'Promotion ID is required');
  }
  
  const promotionIndex = mockPromotions.findIndex(p => p.id === id);
  
  if (promotionIndex === -1) {
    return error(res, 'Promotion not found', 404);
  }
  
  // In a real implementation, you might set a deleted flag or archive the promotion
  // For the mock, we'll just remove it from the array
  const deletedPromotion = mockPromotions.splice(promotionIndex, 1)[0];
  
  return success(res, { id: deletedPromotion.id, deleted: true });
}
