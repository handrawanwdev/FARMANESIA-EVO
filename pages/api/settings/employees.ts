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

type Employee = {
  id: string;
  tenantId: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  branch: string;
  branches?: string[];
  isMultiBranch?: boolean;
  avatar: string;
  status: string;
  joinDate: string;
  username: string;
  password?: string; // tidak dikembalikan dalam response
  updatedAt: Date;
  createdAt: Date;
};

// Data mock untuk fallback jika database tidak tersedia
const mockEmployees: Omit<Employee, 'id' | 'tenantId' | 'updatedAt' | 'createdAt' | 'password'>[] = [
  {
    name: 'Dr. Anita Wijaya',
    role: 'Apoteker',
    email: 'anita.w@farmanesia.co.id',
    phone: '081234567890',
    branch: 'Cabang Pusat',
    branches: ['Cabang Pusat'],
    isMultiBranch: false,
    avatar: '/images/avatars/pharmacist-1.jpg',
    status: 'Active',
    joinDate: '2022-08-15',
    username: 'anitaw'
  },
  {
    name: 'Budi Santoso',
    role: 'Asisten Apoteker',
    email: 'budi.s@farmanesia.co.id',
    phone: '081234567891',
    branch: 'Cabang Pusat',
    branches: ['Cabang Pusat', 'Cabang Barat'],
    isMultiBranch: true,
    avatar: '/images/avatars/staff-1.jpg',
    status: 'Active',
    joinDate: '2022-09-01',
    username: 'budis'
  },
  {
    name: 'Citra Dewi',
    role: 'Admin',
    email: 'citra.d@farmanesia.co.id',
    phone: '081234567892',
    branch: 'Cabang Pusat',
    branches: ['Cabang Pusat'],
    isMultiBranch: false,
    avatar: '/images/avatars/admin-1.jpg',
    status: 'Active',
    joinDate: '2022-10-10',
    username: 'citrad'
  },
  {
    name: 'Dodi Permana',
    role: 'Gudang',
    email: 'dodi.p@farmanesia.co.id',
    phone: '081234567893',
    branch: 'Cabang Barat',
    branches: ['Cabang Barat'],
    isMultiBranch: false,
    avatar: '/images/avatars/staff-2.jpg',
    status: 'On Leave',
    joinDate: '2023-01-15',
    username: 'dodip'
  },
  {
    name: 'Eva Susanti',
    role: 'Finance',
    email: 'eva.s@farmanesia.co.id',
    phone: '081234567894',
    branch: 'Cabang Pusat',
    branches: ['Cabang Pusat'],
    isMultiBranch: false,
    avatar: '/images/avatars/finance-1.jpg',
    status: 'Active',
    joinDate: '2023-02-20',
    username: 'evas'
  }
];

/**
 * Handler for employees API
 * Handles CRUD operations for employees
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
    const tenantId = (session.user)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({
        success: false,
        error: 'Tenant ID tidak ditemukan',
      });
    }

    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        // Check for ID parameter for getting a single employee
        if (req.query.id) {
          return await getEmployee(req, res, tenantId, req.query.id as string);
        }
        return await getEmployees(req, res, tenantId);
      case 'POST':
        return await createEmployee(req, res, tenantId);
      case 'PUT':
        if (!req.query.id) {
          return res.status(400).json({ error: 'Employee ID is required' });
        }
        return await updateEmployee(req, res, tenantId, req.query.id as string);
      case 'DELETE':
        if (!req.query.id) {
          return res.status(400).json({ error: 'Employee ID is required' });
        }
        return await deleteEmployee(req, res, tenantId, req.query.id as string);
      default:
        return res.status(405).json({
          success: false,
          error: 'Method tidak diizinkan',
        });
    }
  } catch (err: any) {
    console.error('Error in employee API:', err);
    return res.status(500).json({
      success: false,
      error: 'Terjadi kesalahan pada server',
      message: err.message,
    });
  }
}

/**
 * Mengambil semua karyawan untuk tenant tertentu
 */
async function getEmployees(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    // Karena model Prisma untuk employee belum tersedia, gunakan data mock
    console.log('No employee model found in Prisma, using mock data');
    
    // Generate mock data dengan ID dan tenantId
    const mockedEmployees = mockEmployees.map((emp, index) => ({
      ...emp,
      id: `mock-emp-${index + 1}`,
      tenantId,
      updatedAt: new Date(),
      createdAt: new Date()
    }));
    
    return res.status(200).json({
      success: true,
      isFromMock: true,
      data: mockedEmployees,
      message: 'Data retrieved from mock source. Database integration pending.'
    });
  } catch (err) {
    console.error('Error fetching employees:', err);
    
    // Fallback ke mock data jika terjadi error
    const mockedEmployees = mockEmployees.map((emp, index) => ({
      ...emp,
      id: `mock-emp-${index + 1}`,
      tenantId,
      updatedAt: new Date(),
      createdAt: new Date()
    }));
    
    return res.status(200).json({
      success: true,
      isFromMock: true,
      error: 'Error retrieving data, using mock data',
      data: mockedEmployees
    });
  }
}

/**
 * Mendapatkan informasi satu karyawan berdasarkan ID
 */
async function getEmployee(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    // Karena model employee belum tersedia, cek apakah ID dimulai dengan "mock-emp-"
    if (id.startsWith('mock-emp-')) {
      const index = parseInt(id.replace('mock-emp-', '')) - 1;
      if (index >= 0 && index < mockEmployees.length) {
        const mockEmployee = {
          ...mockEmployees[index],
          id,
          tenantId,
          updatedAt: new Date(),
          createdAt: new Date()
        };
        return res.status(200).json({
          success: true,
          isFromMock: true,
          data: mockEmployee,
          message: 'Data retrieved from mock source. Database integration pending.'
        });
      }
    }
    
    return res.status(404).json({
      success: false,
      error: 'Employee not found'
    });
  } catch (err) {
    console.error('Error fetching employee:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch employee'
    });
  }
}

/**
 * Membuat karyawan baru
 */
async function createEmployee(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const data = req.body;
    
    if (!data || !data.name || !data.role || !data.branch || !data.username) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    // Simulasi pembuatan karyawan dengan data mock
    const newId = `mock-emp-${mockEmployees.length + 1}`;
    const newEmployee = {
      id: newId,
      tenantId,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    // Hapus password dari response
    const { password, ...employeeResponse } = newEmployee;
    
    return res.status(201).json({
      success: true,
      isFromMock: true,
      data: employeeResponse,
      message: 'Employee created successfully (mock data). Database integration pending.'
    });
  } catch (err: any) {
    console.error('Error creating employee:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to create employee',
      message: err.message
    });
  }
}

/**
 * Memperbarui data karyawan
 */
async function updateEmployee(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    const data = req.body;
    
    if (!data) {
      return res.status(400).json({
        success: false,
        error: 'Missing request body'
      });
    }
    
    // Cek apakah ID dimulai dengan "mock-emp-"
    if (id.startsWith('mock-emp-')) {
      const index = parseInt(id.replace('mock-emp-', '')) - 1;
      if (index >= 0 && index < mockEmployees.length) {
        // Simulasi update karyawan
        const updatedEmployee = {
          ...mockEmployees[index],
          ...data,
          id,
          tenantId,
          updatedAt: new Date()
        };
        
        // Hapus password dari response
        const { password, ...employeeResponse } = updatedEmployee;
        
        return res.status(200).json({
          success: true,
          isFromMock: true,
          data: employeeResponse,
          message: 'Employee updated successfully (mock data). Database integration pending.'
        });
      }
    }
    
    return res.status(404).json({
      success: false,
      error: 'Employee not found'
    });
  } catch (err: any) {
    console.error('Error updating employee:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to update employee',
      message: err.message
    });
  }
}

/**
 * Menghapus karyawan
 */
async function deleteEmployee(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    // Cek apakah ID dimulai dengan "mock-emp-"
    if (id.startsWith('mock-emp-')) {
      const index = parseInt(id.replace('mock-emp-', '')) - 1;
      if (index >= 0 && index < mockEmployees.length) {
        // Simulasi hapus karyawan
        return res.status(200).json({
          success: true,
          isFromMock: true,
          message: 'Employee deleted successfully (mock data). Database integration pending.'
        });
      }
    }
    
    return res.status(404).json({
      success: false,
      error: 'Employee not found'
    });
  } catch (err: any) {
    console.error('Error deleting employee:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete employee',
      message: err.message
    });
  }
}
