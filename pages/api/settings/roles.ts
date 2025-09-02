import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { settingsAdapter } from '@/server/sequelize/adapters/settings-adapter';

// Extended user interface to include tenantId
interface ExtendedUser {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  tenantId: string;
}

interface SessionWithUser {
  user: ExtendedUser;
  expires: string;
}

/**
 * Handler for roles API
 * Handles CRUD operations for employee roles
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Coba dapatkan session user
  const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
  
  // Default tenant ID untuk development
  let tenantId = 'default-tenant-dev';
  
  // Jika user terautentikasi, gunakan tenant ID nya
  if (session && session.user?.tenantId) {
    tenantId = session.user.tenantId;
  } else {
    // Log warning bahwa API diakses tanpa autentikasi
    console.warn('Roles API accessed without authentication - using default tenant');
  }

  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return getRoles(req, res, tenantId);
    case 'POST':
      return createRole(req, res, tenantId);
    case 'PUT':
      return updateRole(req, res, tenantId);
    case 'DELETE':
      return deleteRole(req, res, tenantId);
    default:
      return res.status(405).json({
        success: false,
        error: 'Method tidak diizinkan',
      });
  }
}

/**
 * Get roles
 * @param req NextApiRequest
 * @param res NextApiResponse
 * @param tenantId Tenant ID from session
 */
async function getRoles(
  req: NextApiRequest,
  res: NextApiResponse,
  tenantId: string
) {
  try {
    // Use the new settings adapter
    const roles = await settingsAdapter.getRoles(tenantId);
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = roles.length > 0 && roles[0].id.startsWith('role-');
    
    return res.status(200).json({
      success: true,
      isFromMock,
      data: roles,
    });
  } catch (error) {
    console.error('Error fetching roles:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal mengambil data peran karyawan',
    });
  }
}

/**
 * Create a new role
 * @param req NextApiRequest
 * @param res NextApiResponse
 * @param tenantId Tenant ID from session
 */
async function createRole(
  req: NextApiRequest,
  res: NextApiResponse,
  tenantId: string
) {
  try {
    const { name, description, permissions } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nama peran harus diisi',
      });
    }
    
    // Use the new settings adapter
    const newRole = await settingsAdapter.createRole(tenantId, {
      name,
      description: description || '',
      permissions: permissions || [],
    });
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = newRole.id.startsWith('role-');
    
    return res.status(201).json({
      success: true,
      isFromMock,
      data: newRole,
    });
  } catch (error) {
    console.error('Error creating role:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal membuat peran baru',
    });
  }
}

/**
 * Update an existing role
 * @param req NextApiRequest
 * @param res NextApiResponse
 * @param tenantId Tenant ID from session
 */
async function updateRole(
  req: NextApiRequest,
  res: NextApiResponse,
  tenantId: string
) {
  try {
    const { id } = req.query;
    const { name, description, permissions } = req.body;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID peran tidak ditemukan',
      });
    }
    
    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nama peran wajib diisi',
      });
    }
    
    // Use the new settings adapter
    const updatedRole = await settingsAdapter.updateRole(tenantId, id as string, {
      name,
      description,
      permissions,
    });
    
    if (!updatedRole) {
      return res.status(404).json({
        success: false,
        error: 'Peran tidak ditemukan',
      });
    }
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = updatedRole.id.startsWith('role-');
    
    return res.status(200).json({
      success: true,
      isFromMock,
      data: updatedRole,
    });
  } catch (error) {
    console.error('Error updating role:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal memperbarui peran',
    });
  }
}

/**
 * Delete a role
 * @param req NextApiRequest
 * @param res NextApiResponse
 * @param tenantId Tenant ID from session
 */
async function deleteRole(
  req: NextApiRequest,
  res: NextApiResponse,
  tenantId: string
) {
  try {
    const { id } = req.query;
    
    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'ID peran tidak ditemukan',
      });
    }
    
    // Use the new settings adapter
    const deleted = await settingsAdapter.deleteRole(tenantId, id as string);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Peran tidak ditemukan',
      });
    }
    
    // Check if this was a mock operation (based on ID pattern)
    const isFromMock = (id as string).startsWith('role-');
    
    return res.status(200).json({
      success: true,
      isFromMock,
      message: isFromMock ? 
        'Peran berhasil dihapus (mock response)' : 
        'Peran berhasil dihapus',
    });
  } catch (error) {
    console.error('Error deleting role:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal menghapus peran',
    });
  }
}
