import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Definisi tipe untuk level otorisasi
interface AuthorityLevel {
  maxValue: number;
  roles: string[];
}

// Definisi tipe untuk mapping tipe approval ke level otorisasi
type ApprovalAuthorityLevels = {
  [key: string]: AuthorityLevel[];
};

// Definisi struktur level otorisasi berdasarkan tipe approval dan nilai
const approvalAuthorityLevels: ApprovalAuthorityLevels = {
  // Purchase Order
  purchase_order: [
    { maxValue: 5000000, roles: ['supervisor', 'manager', 'director', 'owner', 'admin'] },
    { maxValue: 25000000, roles: ['manager', 'director', 'owner', 'admin'] },
    { maxValue: Infinity, roles: ['director', 'owner', 'admin'] }
  ],
  // Stock Opname
  stock_opname: [
    { maxValue: Infinity, roles: ['supervisor', 'manager', 'director', 'owner', 'admin'] }
  ],
  // Schedule Change
  schedule_change: [
    { maxValue: Infinity, roles: ['supervisor', 'manager', 'director', 'owner', 'admin'] }
  ],
  // Discount Program
  discount_program: [
    { maxValue: 10, roles: ['supervisor', 'manager', 'director', 'owner', 'admin'] }, // Diskon hingga 10%
    { maxValue: 25, roles: ['manager', 'director', 'owner', 'admin'] }, // Diskon hingga 25%
    { maxValue: Infinity, roles: ['director', 'owner', 'admin'] } // Diskon lebih besar
  ],
  // Product Return
  product_return: [
    { maxValue: 1000000, roles: ['supervisor', 'manager', 'director', 'owner', 'admin'] },
    { maxValue: 10000000, roles: ['manager', 'director', 'owner', 'admin'] },
    { maxValue: Infinity, roles: ['director', 'owner', 'admin'] }
  ],
  // Default
  default: [
    { maxValue: Infinity, roles: ['manager', 'director', 'owner', 'admin'] }
  ]
};

/**
 * API endpoint untuk memeriksa apakah user memiliki otorisasi untuk melakukan approval
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Hanya mengizinkan POST request
  if (req.method !== 'POST') {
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
  
  // Mendapatkan data dari request body
  const { approvalType, approvalValue = 0 } = req.body;
  
  if (!approvalType) {
    return res.status(400).json({
      success: false,
      error: 'Approval type is required'
    });
  }
  
  try {
    // Dapatkan peran user dari session
    const userRole = session.user?.role;
    
    if (!userRole) {
      return res.status(403).json({
        success: false,
        hasAuthority: false,
        error: 'User role is not defined'
      });
    }
    
    // Cek apakah tipe approval ada di konfigurasi, jika tidak gunakan default
    const authorityLevels = approvalAuthorityLevels[approvalType] || approvalAuthorityLevels.default;
    
    // Cari level otorisasi yang sesuai berdasarkan nilai
    const applicableLevel = authorityLevels.find(level => approvalValue <= level.maxValue);
    
    if (!applicableLevel) {
      return res.status(200).json({
        success: true,
        hasAuthority: false,
        message: 'No applicable authority level found for this value'
      });
    }
    
    // Cek apakah peran user ada di daftar peran yang diizinkan
    const hasAuthority = applicableLevel.roles.includes(userRole);
    
    return res.status(200).json({
      success: true,
      hasAuthority,
      message: hasAuthority 
        ? 'User has authority to approve this request' 
        : 'User does not have authority to approve this request'
    });
  } catch (error) {
    console.error('Error checking approval authority:', error);
    return res.status(500).json({
      success: false,
      hasAuthority: false,
      error: 'An error occurred while checking approval authority'
    });
  }
}
