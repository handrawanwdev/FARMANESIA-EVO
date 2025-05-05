import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

// Mock data untuk peran dan izin (akan digantikan dengan database sebenarnya)
const mockRolePermissions = {
  'Super Admin': ['all'],
  'Apoteker': ['inventory.view', 'inventory.edit', 'prescription.view', 'prescription.edit', 'customers.view'],
  'Asisten Apoteker': ['inventory.view', 'prescription.view', 'customers.view'],
  'Kasir': ['pos.view', 'pos.edit', 'customers.view'],
  'Inventory': ['inventory.view', 'inventory.edit', 'purchases.view'],
  'Manajer': [
    'reports.view', 
    'employees.view', 
    'finance.view', 
    'dashboard.view', 
    'billing.view', 
    'billing.manage',
    'billing.approve'
  ],
  'Admin': ['all']
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Hanya menerima metode POST
    if (req.method !== 'POST') {
      return res.status(405).json({ 
        success: false, 
        error: 'Method Not Allowed',
        message: 'Metode tidak diperbolehkan' 
      });
    }

    // Validasi body request
    if (!req.body || !req.body.permissions || !Array.isArray(req.body.permissions)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid Request',
        message: 'Format permintaan tidak valid. Harap sertakan array izin yang diperlukan.' 
      });
    }

    // Dapatkan sesi pengguna
    const session = await getServerSession(req, res, authOptions);
    
    // Pengguna harus login
    if (!session || !session.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized',
        message: 'Silakan login untuk mengakses fitur ini',
        hasPermission: false 
      });
    }

    // Mendapatkan peran pengguna dari sesi
    const userRole = session.user.role as string || 'Guest';
    const reqPermissions = req.body.permissions as string[];

    // Mendapatkan izin pengguna berdasarkan peran
    const userPermissions = mockRolePermissions[userRole as keyof typeof mockRolePermissions] || [];
    
    // Super Admin atau peran dengan izin 'all' selalu memiliki akses
    if (userPermissions.includes('all')) {
      return res.status(200).json({ 
        success: true, 
        hasPermission: true,
        role: userRole
      });
    }

    // Memeriksa apakah pengguna memiliki semua izin yang diperlukan
    const hasAllPermissions = reqPermissions.every(permission => 
      userPermissions.includes(permission)
    );

    return res.status(200).json({
      success: true,
      hasPermission: hasAllPermissions,
      role: userRole,
      // Informasi debug, hapus di production
      debug: {
        requiredPermissions: reqPermissions,
        userPermissions: userPermissions
      }
    });
  } catch (error) {
    console.error('Error checking permissions:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal Server Error',
      message: 'Terjadi kesalahan saat memeriksa izin pengguna', 
      hasPermission: false 
    });
  }
}
