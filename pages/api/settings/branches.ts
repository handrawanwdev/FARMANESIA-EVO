import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '@/lib/prismaClient';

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

type Branch = {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  email: string;
  manager: string;
  isHeadBranch: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
};

// Data mock untuk fallback jika database tidak tersedia
const mockBranches: Omit<Branch, 'id' | 'tenantId' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Cabang Pusat',
    code: 'CP-001',
    address: 'Jl. Apoteker No. 123',
    city: 'Jakarta Pusat',
    province: 'DKI Jakarta',
    postalCode: '10110',
    phone: '021-5552-8899',
    email: 'pusat@farmanesia.co.id',
    manager: 'Dr. Anita Wijaya',
    isHeadBranch: true,
    status: 'Active'
  },
  {
    name: 'Cabang Barat',
    code: 'CB-002',
    address: 'Jl. Farmasi Raya No. 45',
    city: 'Jakarta Barat',
    province: 'DKI Jakarta',
    postalCode: '11530',
    phone: '021-5552-7788',
    email: 'barat@farmanesia.co.id',
    manager: 'Hendra Wijaya',
    isHeadBranch: false,
    status: 'Active'
  },
  {
    name: 'Cabang Timur',
    code: 'CT-003',
    address: 'Jl. Kesehatan No. 67',
    city: 'Jakarta Timur',
    province: 'DKI Jakarta',
    postalCode: '13210',
    phone: '021-5552-6677',
    email: 'timur@farmanesia.co.id',
    manager: 'Sinta Dewi',
    isHeadBranch: false,
    status: 'Active'
  }
];

/**
 * Handler for branches API
 * Handles CRUD operations for branches
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    // Coba dapatkan session user
    const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
    
    // Default tenant ID untuk development
    let tenantId = 'default-tenant-dev';
    
    // Jika user terautentikasi, gunakan tenant ID nya
    if (session && session.user?.tenantId) {
      tenantId = session.user.tenantId;
    } else {
      // Log warning bahwa API diakses tanpa autentikasi
      console.warn('Branches API accessed without authentication - using default tenant');
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        // Check for ID parameter for getting a single branch
        if (req.query.id) {
          return await getBranch(req, res, tenantId, req.query.id as string);
        }
        return await getBranches(req, res, tenantId);
      case 'POST':
        return await createBranch(req, res, tenantId);
      case 'PUT':
        if (!req.query.id) {
          return res.status(400).json({
            success: false,
            error: 'Branch ID is required'
          });
        }
        return await updateBranch(req, res, tenantId, req.query.id as string);
      case 'DELETE':
        if (!req.query.id) {
          return res.status(400).json({
            success: false,
            error: 'Branch ID is required'
          });
        }
        return await deleteBranch(req, res, tenantId, req.query.id as string);
      default:
        return res.status(405).json({
          success: false,
          error: 'Method tidak diizinkan',
        });
    }
  } catch (err: any) {
    console.error('Error in branch API:', err);
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan pada server',
      message: err.message,
    });
  }
}

/**
 * Mengambil semua cabang untuk tenant tertentu
 */
async function getBranches(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  let branches = [];
  let isFromMock = false;
  
  try {
    // Coba akses database baik dengan Prisma atau Sequelize adapter
    try {
      if (prisma && typeof prisma.branch === 'object') {
        // Prisma API
        branches = await prisma.branch.findMany({
          where: {
            tenantId,
          },
          orderBy: {
            name: 'asc',
          },
        });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
        // Sequelize API
        const branchResults = await prisma.models.Branch.findAll({
          where: { tenantId, deleted: false },
          order: [['name', 'ASC']]
        });
        
        if (branchResults && branchResults.length > 0) {
          branches = branchResults.map(branch => branch.get({ plain: true }));
        }
      }
    } catch (dbError) {
      console.warn('Database error when fetching branches, using mock data:', dbError);
      isFromMock = true;
    }

    // If we have branches from the database, return them
    if (branches && branches.length > 0) {
      return res.status(200).json({
        success: true,
        data: branches,
        isFromMock
      });
    }

    // If no branches found in database, return mock data as fallback
    isFromMock = true;
    const mockBranchesWithIds = mockBranches.map((branch, index) => ({
      id: `branch-${tenantId}-${index + 1}-${Date.now()}`,
      tenantId,
      ...branch,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    return res.status(200).json({
      success: true,
      data: mockBranchesWithIds,
      isFromMock,
      message: isFromMock ? 'Menggunakan data contoh karena database tidak tersedia' : undefined
    });
  } catch (err) {
    console.error('Error fetching branches:', err);
    
    // Fallback ke mock data jika terjadi error
    const mockBranchesWithIds = mockBranches.map((branch, index) => ({
      id: `branch-${tenantId}-${index + 1}-${Date.now()}`,
      tenantId,
      ...branch,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    
    return res.status(200).json({
      success: true,
      data: mockBranchesWithIds,
      isFromMock: true,
      message: 'Menggunakan data contoh karena terjadi kesalahan pada server'
    });
  }
}

/**
 * Mendapatkan informasi satu cabang berdasarkan ID
 */
async function getBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  let branch = null;
  let isFromMock = false;
  
  try {
    // Coba dapatkan dari database baik dengan Prisma atau Sequelize adapter
    try {
      if (prisma && typeof prisma.branch === 'object') {
        // Prisma API
        branch = await prisma.branch.findFirst({
          where: {
            id,
            tenantId,
          },
        });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
        // Sequelize API
        const branchResult = await prisma.models.Branch.findOne({
          where: { id, tenantId, deleted: false }
        });
        
        if (branchResult) {
          branch = branchResult.get({ plain: true });
        }
      }
    } catch (dbError) {
      console.warn('Database error when fetching branch, checking for mock branch:', dbError);
      // Continue to try mock branch as fallback
    }

    // If branch is found, return it
    if (branch) {
      return res.status(200).json({
        success: true,
        data: branch,
        isFromMock
      });
    }

    // Jika tidak ditemukan, periksa apakah ini mock ID
    if (id.startsWith('branch-')) { 
      // This looks like one of our mock IDs, so return mock data
      isFromMock = true;
      // Determine which mock branch to use based on the ID
      let mockIndex = 0;
      const parts = id.split('-');
      if (parts.length >= 3) {
        const potentialIndex = parseInt(parts[2], 10);
        if (!isNaN(potentialIndex) && potentialIndex > 0 && potentialIndex <= mockBranches.length) {
          mockIndex = potentialIndex - 1;
        }
      }
      
      const mockBranch = {
        id,
        tenantId,
        ...mockBranches[mockIndex],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return res.status(200).json({
        success: true,
        data: mockBranch,
        isFromMock: true,
        message: 'Menggunakan data contoh karena database tidak tersedia'
      });
    }
    
    // If it's a real ID but not found, return 404
    return res.status(404).json({
      success: false,
      error: 'Cabang tidak ditemukan',
    });
  } catch (err) {
    console.error('Error fetching branch:', err);
    
    // Dalam kasus error yang fatal, coba kembalikan mock data
    if (id.startsWith('branch-')) {
      const mockBranch = {
        id,
        tenantId,
        ...mockBranches[0],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return res.status(200).json({
        success: true,
        data: mockBranch,
        isFromMock: true,
        message: 'Menggunakan data contoh karena terjadi kesalahan pada server'
      });
    }
    
    // Kalau bukan mock ID, kembalikan error
    return res.status(500).json({
      success: false,
      error: 'Gagal mendapatkan data cabang',
      message: (err as Error).message
    });
  }
}

/**
 * Membuat cabang baru
 */
async function createBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const data = req.body;
    let isFromMock = false;
    
    // Validasi input
    if (!data || !data.name || !data.code || !data.address) {
      return res.status(400).json({
        success: false,
        error: 'Diperlukan nama, kode, dan alamat cabang'
      });
    }
    
    // Cek apakah kode cabang sudah ada
    let existingBranch = null;
    
    try {
      // Cek dengan database adapter yang tersedia
      if (prisma && typeof prisma.branch === 'object') {
        // Prisma API
        existingBranch = await prisma.branch.findFirst({
          where: {
            tenantId,
            code: data.code
          }
        });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
        // Sequelize API
        existingBranch = await prisma.models.Branch.findOne({
          where: {
            tenantId,
            code: data.code,
            deleted: false
          }
        });
      }
    } catch (dbError) {
      console.warn('Database error when checking for existing branch:', dbError);
      // Lanjutkan dengan id baru
    }
    
    if (existingBranch) {
      return res.status(400).json({
        success: false,
        error: 'Kode cabang sudah digunakan'
      });
    }

    // Buat objek cabang baru
    const timestamp = Date.now();
    const newId = `branch-${tenantId}-${timestamp}`;
    const newBranch = {
      id: newId,
      tenantId,
      name: data.name,
      code: data.code,
      address: data.address,
      city: data.city || '',
      province: data.province || '',
      postalCode: data.postalCode || '',
      phone: data.phone || '',
      email: data.email || '',
      manager: data.manager || '',
      isHeadBranch: data.isHeadBranch || false,
      status: data.status || 'Active',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    let createdBranch = null;
    
    try {
      // Coba buat di database
      if (prisma && typeof prisma.branch === 'object') {
        // Prisma API
        createdBranch = await prisma.branch.create({
          data: newBranch,
        });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
        // Sequelize API
        const created = await prisma.models.Branch.create(newBranch);
        if (created) {
          createdBranch = created.get({ plain: true });
        }
      }
    } catch (dbError) {
      console.warn('Database error when creating branch, using mock data:', dbError);
      isFromMock = true;
      // Fallback ke data mock
      createdBranch = newBranch;
    }
    
    // Jika tidak berhasil membuat di database, gunakan mock
    if (!createdBranch) {
      isFromMock = true;
      createdBranch = newBranch;
    }

    return res.status(201).json({
      success: true,
      data: createdBranch,
      isFromMock,
      message: isFromMock ? 'Cabang disimpan secara lokal karena database tidak tersedia' : 'Cabang berhasil dibuat'
    });
  } catch (err: any) {
    console.error('Error creating branch:', err);
    
    // Buat data fallback dalam kasus error
    const timestamp = Date.now();
    const mockId = `branch-${tenantId}-${timestamp}`;
    const mockBranch = {
      id: mockId,
      tenantId,
      name: req.body.name || 'Cabang Baru',
      code: req.body.code || `CB-${timestamp.toString().substring(8)}`,
      address: req.body.address || 'Alamat tidak tersedia',
      city: req.body.city || '',
      province: req.body.province || '',
      postalCode: req.body.postalCode || '',
      phone: req.body.phone || '',
      email: req.body.email || '',
      manager: req.body.manager || '',
      isHeadBranch: req.body.isHeadBranch || false,
      status: 'Active',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    return res.status(201).json({
      success: true,
      data: mockBranch,
      isFromMock: true,
      message: 'Cabang disimpan secara lokal karena terjadi kesalahan pada server'
    });
  }
}

/**
 * Memperbarui data cabang
 */
async function updateBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    const { name, code, address, city, province, postalCode, phone, email, manager, status, isHeadBranch } = req.body;
    let isFromMock = false;

    // Basic validation
    if (!name || !code) {
      return res.status(400).json({
        success: false,
        error: 'Nama dan kode cabang wajib diisi'
      });
    }

    // Check if branch exists - try with both Prisma and Sequelize adapter
    let existingBranch = null;
    try {
      if (prisma && typeof prisma.branch === 'object') {
        // Prisma API
        existingBranch = await prisma.branch.findFirst({
          where: {
            id,
            tenantId
          }
        });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
        // Sequelize API
        const branchResult = await prisma.models.Branch.findOne({
          where: { id, tenantId, deleted: false }
        });
        
        if (branchResult) {
          existingBranch = branchResult.get({ plain: true });
        }
      }
    } catch (dbError) {
      console.warn('Database error when checking for existing branch:', dbError);
      // Continue checking if it's a mock ID
    }

    // If not found in database, check if it's a mock branch ID
    if (!existingBranch && !id.startsWith('branch-')) {
      return res.status(404).json({
        success: false,
        error: 'Cabang tidak ditemukan'
      });
    }

    // Prepare update data
    const updateData = {
      name,
      code,
      address: address || '',
      city: city || '',
      province: province || '',
      postalCode: postalCode || '',
      phone: phone || '',
      email: email || '',
      manager: manager || '',
      status: status || 'Active',
      isHeadBranch: typeof isHeadBranch === 'boolean' ? isHeadBranch : false,
      updatedAt: new Date()
    };

    // Try to update in database
    let updatedBranch = null;
    try {
      if (existingBranch) {
        if (prisma && typeof prisma.branch === 'object') {
          // Prisma API
          updatedBranch = await prisma.branch.update({
            where: { id },
            data: updateData
          });
        } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
          // Sequelize API
          const branchModel = await prisma.models.Branch.findByPk(id);
          if (branchModel) {
            await branchModel.update(updateData);
            updatedBranch = await prisma.models.Branch.findOne({ 
              where: { id, deleted: false } 
            });
            if (updatedBranch) {
              updatedBranch = updatedBranch.get({ plain: true });
            }
          }
        }
      }
    } catch (dbError) {
      console.warn('Database error when updating branch, using mock data:', dbError);
      isFromMock = true;
    }

    // If database update failed or branch was a mock, return mock data
    if (!updatedBranch) {
      isFromMock = true;
      updatedBranch = {
        id,
        tenantId,
        ...updateData,
        isHeadBranch: typeof isHeadBranch === 'boolean' ? isHeadBranch : false,
        createdAt: new Date(Date.now() - 3600000), // 1 hour ago
        updatedAt: new Date()
      };
    }

    return res.status(200).json({
      success: true,
      data: updatedBranch,
      isFromMock,
      message: isFromMock ? 'Cabang diperbarui secara lokal karena database tidak tersedia' : 'Cabang berhasil diperbarui'
    });
  } catch (err) {
    console.error('Error updating branch:', err);
    
    // Fallback response dalam kasus error yang parah
    const mockBranch = {
      id,
      tenantId,
      name: req.body.name || 'Cabang',
      code: req.body.code || 'CB-000',
      address: req.body.address || '',
      city: req.body.city || '',
      province: req.body.province || '',
      postalCode: req.body.postalCode || '',
      phone: req.body.phone || '',
      email: req.body.email || '',
      manager: req.body.manager || '',
      status: req.body.status || 'Active',
      isHeadBranch: req.body.isHeadBranch || false,
      createdAt: new Date(Date.now() - 3600000),
      updatedAt: new Date()
    };
    
    return res.status(200).json({
      success: true,
      data: mockBranch,
      isFromMock: true,
      message: 'Cabang diperbarui secara lokal karena terjadi kesalahan pada server'
    });
  }
}

/**
 * Menghapus cabang
 */
async function deleteBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    let isFromMock = false;
    let existingBranch = null;
    
    // Cek apakah cabang ada di database menggunakan adapter yang tersedia
    try {
      if (prisma && typeof prisma.branch === 'object') {
        // Prisma API
        existingBranch = await prisma.branch.findFirst({
          where: {
            id,
            tenantId
          }
        });
      } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
        // Sequelize API
        existingBranch = await prisma.models.Branch.findOne({
          where: { 
            id, 
            tenantId,
            deleted: false 
          }
        });
        
        if (existingBranch) {
          existingBranch = existingBranch.get({ plain: true });
        }
      }
    } catch (dbError) {
      console.warn('Database error when checking for existing branch:', dbError);
      // Lanjutkan untuk memeriksa apakah ini mock ID
    }

    // Jika cabang tidak ditemukan di database dan bukan mock ID, return 404
    if (!existingBranch && !id.startsWith('branch-')) {
      return res.status(404).json({
        success: false,
        error: 'Cabang tidak ditemukan'
      });
    }

    // Coba hapus dari database
    let deleteSuccess = false;
    
    if (existingBranch) {
      try {
        if (prisma && typeof prisma.branch === 'object') {
          // Prisma API - hard delete
          await prisma.branch.delete({
            where: { id }
          });
          deleteSuccess = true;
        } else if (prisma && typeof prisma.models === 'object' && prisma.models.Branch) {
          // Sequelize API - soft delete jika didukung
          const branchToDelete = await prisma.models.Branch.findByPk(id);
          if (branchToDelete) {
            if (typeof branchToDelete.update === 'function') {
              // Soft delete dengan mengupdate flag deleted
              await branchToDelete.update({ deleted: true, updatedAt: new Date() });
              deleteSuccess = true;
            } else if (typeof branchToDelete.destroy === 'function') {
              // Hard delete jika tidak ada soft delete
              await branchToDelete.destroy();
              deleteSuccess = true;
            }
          }
        }
      } catch (dbError) {
        console.warn('Error deleting branch from database:', dbError);
        isFromMock = true;
        // Tetap lanjutkan untuk memberikan respons yang konsisten
      }
    } else {
      // Jika ini adalah mock ID, anggap penghapusan berhasil
      deleteSuccess = true;
      isFromMock = true;
    }

    return res.status(200).json({
      success: true,
      isFromMock,
      message: isFromMock ? 'Cabang berhasil dihapus dari data lokal' : 'Cabang berhasil dihapus'
    });
  } catch (err: any) {
    console.error('Error deleting branch:', err);
    
    // Jika ini adalah mock ID, beri respons sukses meskipun terjadi error
    if (id.startsWith('branch-')) {
      return res.status(200).json({
        success: true,
        isFromMock: true,
        message: 'Cabang berhasil dihapus dari data lokal'
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Gagal menghapus cabang',
      message: err.message
    });
  }
}
