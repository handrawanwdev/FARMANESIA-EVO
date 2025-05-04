import type { NextApiRequest, NextApiResponse } from 'next';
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
    // Check if user is authenticated
    const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
    
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'Anda harus login untuk mengakses API ini',
      });
    }
    
    // Dapatkan tenantId dari session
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
  try {
    // Karena model Prisma untuk branch belum tersedia, gunakan data mock
    console.log('No branch model found in Prisma, using mock data');
    
    // Generate mock data dengan ID dan tenantId
    const mockedBranches = mockBranches.map((branch, index) => ({
      ...branch,
      id: `mock-branch-${index + 1}`,
      tenantId,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    return res.status(200).json({
      success: true,
      isFromMock: true,
      data: mockedBranches,
      message: 'Data retrieved from mock source. Database integration pending.'
    });
  } catch (err) {
    console.error('Error fetching branches:', err);
    
    // Fallback ke mock data jika terjadi error
    const mockedBranches = mockBranches.map((branch, index) => ({
      ...branch,
      id: `mock-branch-${index + 1}`,
      tenantId,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    return res.status(200).json({
      success: true,
      isFromMock: true,
      error: 'Error retrieving data, using mock data',
      data: mockedBranches
    });
  }
}

/**
 * Mendapatkan informasi satu cabang berdasarkan ID
 */
async function getBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    // Karena model branch belum tersedia, cek apakah ID dimulai dengan "mock-branch-"
    if (id.startsWith('mock-branch-')) {
      const index = parseInt(id.replace('mock-branch-', '')) - 1;
      if (index >= 0 && index < mockBranches.length) {
        const mockBranch = {
          ...mockBranches[index],
          id,
          tenantId,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        return res.status(200).json({
          success: true,
          isFromMock: true,
          data: mockBranch,
          message: 'Data retrieved from mock source. Database integration pending.'
        });
      }
    }
    
    return res.status(404).json({
      success: false,
      error: 'Branch not found'
    });
  } catch (err) {
    console.error('Error fetching branch:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch branch'
    });
  }
}

/**
 * Membuat cabang baru
 */
async function createBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const data = req.body;
    
    if (!data || !data.name || !data.code || !data.address) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    // Simulasi pembuatan cabang dengan data mock
    // Cek apakah kode cabang sudah ada
    const existingBranchIndex = mockBranches.findIndex(branch => branch.code === data.code);
    if (existingBranchIndex >= 0) {
      return res.status(400).json({
        success: false,
        error: 'Branch code already exists'
      });
    }

    const newId = `mock-branch-${mockBranches.length + 1}`;
    const newBranch = {
      id: newId,
      tenantId,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    return res.status(201).json({
      success: true,
      isFromMock: true,
      data: newBranch,
      message: 'Branch created successfully (mock data). Database integration pending.'
    });
  } catch (err: any) {
    console.error('Error creating branch:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to create branch',
      message: err.message
    });
  }
}

/**
 * Memperbarui data cabang
 */
async function updateBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    const data = req.body;
    
    if (!data) {
      return res.status(400).json({
        success: false,
        error: 'Missing request body'
      });
    }
    
    // Cek apakah ID dimulai dengan "mock-branch-"
    if (id.startsWith('mock-branch-')) {
      const index = parseInt(id.replace('mock-branch-', '')) - 1;
      if (index >= 0 && index < mockBranches.length) {
        // Jika code sedang diubah, verifikasi tidak ada duplikat
        if (data.code && data.code !== mockBranches[index].code) {
          const codeExists = mockBranches.some((branch, i) => 
            i !== index && branch.code === data.code
          );
          
          if (codeExists) {
            return res.status(400).json({
              success: false,
              error: 'Branch code already exists'
            });
          }
        }
        
        // Jika ini menjadi cabang pusat, update cabang lain
        let updatedMockBranches = [...mockBranches];
        if (data.isHeadBranch === true && !mockBranches[index].isHeadBranch) {
          updatedMockBranches = mockBranches.map((branch, i) => {
            if (i !== index && branch.isHeadBranch) {
              return { ...branch, isHeadBranch: false };
            }
            return branch;
          });
        }
        
        // Simulasi update cabang
        const updatedBranch = {
          ...mockBranches[index],
          ...data,
          id,
          tenantId,
          updatedAt: new Date()
        };
        
        return res.status(200).json({
          success: true,
          isFromMock: true,
          data: updatedBranch,
          message: 'Branch updated successfully (mock data). Database integration pending.'
        });
      }
    }
    
    return res.status(404).json({
      success: false,
      error: 'Branch not found'
    });
  } catch (err: any) {
    console.error('Error updating branch:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to update branch',
      message: err.message
    });
  }
}

/**
 * Menghapus cabang
 */
async function deleteBranch(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    // Cek apakah ID dimulai dengan "mock-branch-"
    if (id.startsWith('mock-branch-')) {
      const index = parseInt(id.replace('mock-branch-', '')) - 1;
      if (index >= 0 && index < mockBranches.length) {
        // Jangan izinkan penghapusan cabang pusat
        if (mockBranches[index].isHeadBranch) {
          return res.status(400).json({
            success: false,
            error: 'Cannot delete head branch'
          });
        }
        
        // Simulasi hapus cabang
        return res.status(200).json({
          success: true,
          isFromMock: true,
          message: 'Branch deleted successfully (mock data). Database integration pending.'
        });
      }
    }
    
    return res.status(404).json({
      success: false,
      error: 'Branch not found'
    });
  } catch (err: any) {
    console.error('Error deleting branch:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete branch',
      message: err.message
    });
  }
}
