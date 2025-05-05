import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Definisi tipe untuk mapping role ke tipe approval yang dapat diakses
type RoleAccessibleTypes = {
  [key: string]: string[];
};

// Definisi tipe approval yang dapat diakses berdasarkan peran
const roleAccessibleTypes: RoleAccessibleTypes = {
  owner: [
    'purchase_order', 'stock_opname', 'schedule_change', 
    'discount_program', 'price_change', 'product_return',
    'customer_credit', 'employee_leave', 'expense_claim'
  ],
  admin: [
    'purchase_order', 'stock_opname', 'schedule_change', 
    'discount_program', 'price_change', 'product_return',
    'customer_credit', 'employee_leave', 'expense_claim'
  ],
  director: [
    'purchase_order', 'stock_opname', 'schedule_change', 
    'discount_program', 'price_change', 'product_return',
    'customer_credit', 'employee_leave', 'expense_claim'
  ],
  manager: [
    'purchase_order', 'stock_opname', 'schedule_change', 
    'discount_program', 'price_change', 'product_return',
    'employee_leave', 'expense_claim'
  ],
  supervisor: [
    'stock_opname', 'schedule_change', 'product_return',
    'employee_leave', 'expense_claim'
  ],
  staff: [
    'stock_opname'
  ]
};

/**
 * API endpoint untuk mendapatkan tipe approval yang dapat diakses oleh user berdasarkan perannya
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Hanya mengizinkan GET request
  if (req.method !== 'GET') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed'
    });
  }
  
  // Cek autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized'
    });
  }
  
  try {
    // Dapatkan peran user dari session
    const userRole = session.user?.role || 'staff';
    
    // Dapatkan tipe approval yang dapat diakses
    const accessibleTypes = roleAccessibleTypes[userRole] || [];
    
    return res.status(200).json({
      success: true,
      types: accessibleTypes
    });
  } catch (error) {
    console.error('Error getting accessible approval types:', error);
    return res.status(500).json({
      success: false,
      error: 'An error occurred while getting accessible approval types',
      types: []
    });
  }
}
