import { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser } from '@/lib/auth';
import { ApiContext } from '@/types/api';

// Define voucher interface
export interface Voucher {
  id: string;
  code: string;
  discount: number;
  discountType: 'percentage' | 'fixed';
  minPurchase: number;
  maxDiscount?: number;
  validUntil: string;
  description: string;
  status: 'active' | 'inactive' | 'expired';
  tenantId: string;
  usageLimit?: number;
  currentUsage?: number;
  isOneTime?: boolean;
}

// Mocked vouchers data for development (would come from database in production)
const mockVouchers: Voucher[] = [
  {
    id: '1',
    code: 'PHARMACY10',
    discount: 10,
    discountType: 'percentage',
    minPurchase: 0,
    description: 'Diskon 10% untuk semua produk',
    validUntil: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant'
  },
  {
    id: '2',
    code: 'WELCOME20',
    discount: 20,
    discountType: 'percentage',
    minPurchase: 200000,
    maxDiscount: 50000,
    description: 'Diskon 20% untuk pembelian di atas Rp 200.000 (maks. Rp 50.000)',
    validUntil: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant'
  },
  {
    id: '3',
    code: 'HEALTH25',
    discount: 25,
    discountType: 'percentage',
    minPurchase: 100000,
    maxDiscount: 100000,
    description: 'Diskon 25% untuk pembelian di atas Rp 100.000 (maks. Rp 100.000)',
    validUntil: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant'
  },
  {
    id: '4',
    code: 'MEDICINE15',
    discount: 15,
    discountType: 'percentage',
    minPurchase: 50000,
    description: 'Diskon 15% untuk pembelian di atas Rp 50.000',
    validUntil: '2025-12-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant'
  },
  {
    id: '5',
    code: 'OBATMAMA',
    discount: 30,
    discountType: 'percentage',
    minPurchase: 300000,
    maxDiscount: 100000,
    description: 'Diskon 30% untuk pembelian di atas Rp 300.000 (maks. Rp 100.000)',
    validUntil: '2025-08-31T23:59:59Z',
    status: 'active',
    tenantId: 'default-tenant'
  }
];

// Helper function for API responses
const success = (res: NextApiResponse, data: any) => {
  return res.status(200).json(data);
};

const error = (res: NextApiResponse, message: string, statusCode: number = 400) => {
  return res.status(statusCode).json({ message });
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate user
    const context = await authenticateUser(req, res);
    if (!context.user) {
      return error(res, 'Unauthorized', 401);
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return getVouchers(context, req, res);
      case 'POST':
        return validateVoucher(context, req, res);
      default:
        return error(res, 'Method not allowed', 405);
    }
  } catch (err) {
    console.error('Error in voucher API:', err);
    return error(res, 'Internal server error', 500);
  }
}

// Get all available vouchers
async function getVouchers(context: ApiContext, req: NextApiRequest, res: NextApiResponse) {
  try {
    // In production, fetch from database
    // For now, use mock data filtered by tenant
    const tenantVouchers = mockVouchers.filter(v => 
      v.tenantId === context.user?.tenantId && v.status === 'active'
    );
    
    return success(res, {
      message: 'Vouchers retrieved successfully',
      data: tenantVouchers
    });
  } catch (err) {
    console.error('Error getting vouchers:', err);
    return error(res, 'Error retrieving vouchers', 500);
  }
}

// Validate a voucher code
async function validateVoucher(context: ApiContext, req: NextApiRequest, res: NextApiResponse) {
  try {
    const { code, subtotal } = req.body;
    
    if (!code) {
      return error(res, 'Voucher code is required');
    }
    
    // Find voucher with matching code (case insensitive)
    const voucher = mockVouchers.find(v => 
      v.code.toUpperCase() === code.toUpperCase() && 
      v.tenantId === context.user?.tenantId &&
      v.status === 'active'
    );
    
    if (!voucher) {
      return error(res, 'Voucher not found or invalid');
    }
    
    // Check if voucher is expired
    if (new Date(voucher.validUntil) < new Date()) {
      return error(res, 'Voucher has expired');
    }
    
    // Check minimum purchase requirement if subtotal is provided
    if (subtotal && voucher.minPurchase > subtotal) {
      return error(res, `Minimum purchase of Rp ${voucher.minPurchase} required`);
    }
    
    return success(res, {
      message: 'Voucher is valid',
      data: voucher
    });
  } catch (err) {
    console.error('Error validating voucher:', err);
    return error(res, 'Error validating voucher', 500);
  }
}
