import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { PrismaClient } from '@prisma/client';

// Initialize Prisma Client
const prisma = new PrismaClient();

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
  // Check if user is authenticated
  const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
  
  if (!session) {
    return res.status(401).json({
      success: false,
      error: 'Anda harus login untuk mengakses API ini',
    });
  }

  // Get tenant ID from session
  const tenantId = session.user?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({
      success: false,
      error: 'Tenant ID tidak ditemukan',
    });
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
    // Try to get data from the database (once models are set up)
    // Commented out until Prisma model for roles is available
    /*
    const roles = await prisma.role.findMany({
      where: {
        tenantId,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return res.status(200).json({
      success: true,
      data: roles,
    });
    */

    // For now, return mock data
    const mockRoles = [
      { id: '1', name: 'Super Admin', description: 'Akses penuh ke seluruh sistem' },
      { id: '2', name: 'Apoteker', description: 'Mengelola persediaan obat dan resep' },
      { id: '3', name: 'Asisten Apoteker', description: 'Membantu pekerjaan apoteker' },
      { id: '4', name: 'Gudang', description: 'Mengelola persediaan dan inventaris' },
      { id: '5', name: 'Finance', description: 'Mengelola keuangan dan transaksi' },
      { id: '6', name: 'Kasir', description: 'Melayani transaksi penjualan' },
      { id: '7', name: 'Manager', description: 'Mengelola operasional apotek' }
    ];

    return res.status(200).json({
      success: true,
      data: mockRoles,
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

    // Check if role with the same name already exists
    // Commented out until Prisma model for roles is available
    /*
    const existingRole = await prisma.role.findFirst({
      where: {
        tenantId,
        name,
      },
    });

    if (existingRole) {
      return res.status(400).json({
        success: false,
        error: 'Peran dengan nama tersebut sudah ada',
      });
    }

    // Create new role
    const newRole = await prisma.role.create({
      data: {
        tenantId,
        name,
        description,
        permissions: permissions || [],
      },
    });

    return res.status(201).json({
      success: true,
      data: newRole,
    });
    */

    // Mock response for now
    const newRole = {
      id: Date.now().toString(),
      name,
      description: description || '',
      permissions: permissions || [],
      tenantId,
    };

    return res.status(201).json({
      success: true,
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
        error: 'ID peran harus disertakan',
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Nama peran harus diisi',
      });
    }

    // Check if role exists
    // Commented out until Prisma model for roles is available
    /*
    const existingRole = await prisma.role.findFirst({
      where: {
        id: id as string,
        tenantId,
      },
    });

    if (!existingRole) {
      return res.status(404).json({
        success: false,
        error: 'Peran tidak ditemukan',
      });
    }

    // Update role
    const updatedRole = await prisma.role.update({
      where: {
        id: id as string,
      },
      data: {
        name,
        description,
        permissions: permissions || existingRole.permissions,
      },
    });

    return res.status(200).json({
      success: true,
      data: updatedRole,
    });
    */

    // Mock response for now
    const updatedRole = {
      id: id as string,
      name,
      description: description || '',
      permissions: permissions || [],
      tenantId,
    };

    return res.status(200).json({
      success: true,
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
        error: 'ID peran harus disertakan',
      });
    }

    // Check if role exists
    // Commented out until Prisma model for roles is available
    /*
    const existingRole = await prisma.role.findFirst({
      where: {
        id: id as string,
        tenantId,
      },
    });

    if (!existingRole) {
      return res.status(404).json({
        success: false,
        error: 'Peran tidak ditemukan',
      });
    }

    // Check if role is used by any employee
    const employeeWithRole = await prisma.employee.findFirst({
      where: {
        tenantId,
        role: existingRole.name,
      },
    });

    if (employeeWithRole) {
      return res.status(400).json({
        success: false,
        error: 'Peran ini sedang digunakan oleh karyawan, tidak dapat dihapus',
      });
    }

    // Delete role
    await prisma.role.delete({
      where: {
        id: id as string,
      },
    });
    */

    return res.status(200).json({
      success: true,
      message: 'Peran berhasil dihapus',
    });
  } catch (error) {
    console.error('Error deleting role:', error);
    return res.status(500).json({
      success: false,
      error: 'Gagal menghapus peran',
    });
  }
}
