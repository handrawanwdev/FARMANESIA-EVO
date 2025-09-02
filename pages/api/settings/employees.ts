import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { settingsAdapter } from '@/server/sequelize/adapters/settings-adapter';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'employees-api' });

// Extended user interface to include tenantId
interface ExtendedUser {
  id: string;
  name?: string;
  email?: string;
  image?: string;
  tenantId: string;
  role?: string;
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
    // Attempt to get user session
    const session = await getServerSession(req, res, authOptions) as SessionWithUser | null;
    
    // Default tenant ID and role for development
    let tenantId = 'default-tenant-id';
    let userRole = 'ADMIN';
    
    // If authenticated, use actual session data
    if (session && session.user) {
      tenantId = session.user.tenantId;
      userRole = session.user.role as string || 'USER';
      
      // In production, enforce authentication
      if (process.env.NODE_ENV === 'production' && !tenantId) {
        return res.status(400).json({
          success: false,
          error: 'Tenant ID tidak ditemukan',
        });
      }
    } else {
      // Log warning about unauthenticated access
      apiLogger.warn('Employees API accessed without authentication - using default tenant ID');
      
      // In production, reject unauthenticated requests
      if (process.env.NODE_ENV === 'production') {
        return res.status(401).json({
          success: false,
          error: 'Anda harus login untuk mengakses API ini',
        });
      }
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
    // Use the new settings adapter
    const employees = await settingsAdapter.getEmployees(tenantId);
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = employees.length > 0 && employees[0].id.startsWith('emp-');
    
    apiLogger.info(`Retrieved ${employees.length} employees`, { isFromMock });
    
    return res.status(200).json({
      success: true,
      isFromMock,
      data: employees,
      message: isFromMock ? 'Data retrieved from mock source' : 'Data retrieved successfully'
    });
  } catch (err) {
    apiLogger.error('Error in getEmployees handler:', err);
    
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve employees',
      message: err instanceof Error ? err.message : 'Unknown error'
    });
  }
}

/**
 * Mendapatkan informasi satu karyawan berdasarkan ID
 */
async function getEmployee(req: NextApiRequest, res: NextApiResponse, tenantId: string, id: string) {
  try {
    // Use the new settings adapter
    const employee = await settingsAdapter.getEmployee(tenantId, id);
    
    // If employee not found, return 404
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = employee.id.startsWith('emp-');
    
    apiLogger.info(`Retrieved employee with ID ${id}`, { isFromMock });
    
    return res.status(200).json({
      success: true,
      isFromMock,
      data: employee,
      message: isFromMock ? 'Data retrieved from mock source' : 'Data retrieved successfully'
    });
  } catch (err) {
    apiLogger.error('Error in getEmployee handler:', err);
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
    
    // Validate required fields
    if (!data || !data.name || !data.role || !data.username) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    // Use the new settings adapter
    const newEmployee = await settingsAdapter.createEmployee(tenantId, data);
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = newEmployee.id.startsWith('emp-');
    
    apiLogger.info(`Created new employee with name: ${data.name}`, { isFromMock });
    
    // Ensure password is not returned in response
    const { password, ...employeeResponse } = newEmployee as any;
    
    return res.status(201).json({
      success: true,
      isFromMock,
      data: employeeResponse,
      message: isFromMock ? 
        'Employee created successfully (mock data)' : 
        'Employee created successfully'
    });
  } catch (err: any) {
    apiLogger.error('Error in createEmployee handler:', err);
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
    
    // Use the new settings adapter
    const updatedEmployee = await settingsAdapter.updateEmployee(tenantId, id, data);
    
    // If employee not found, return 404
    if (!updatedEmployee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
    // Check if data is from mock (based on ID pattern)
    const isFromMock = updatedEmployee.id.startsWith('emp-');
    
    apiLogger.info(`Updated employee with ID: ${id}`, { isFromMock });
    
    // Ensure password is not returned in response
    const { password, ...employeeResponse } = updatedEmployee as any;
    
    return res.status(200).json({
      success: true,
      isFromMock,
      data: employeeResponse,
      message: isFromMock ? 
        'Employee updated successfully (mock data)' : 
        'Employee updated successfully'
    });
  } catch (err: any) {
    apiLogger.error('Error in updateEmployee handler:', err);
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
    // Use the new settings adapter
    const deleted = await settingsAdapter.deleteEmployee(tenantId, id);
    
    // If employee not found, return 404
    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
    // Check if this was a mock operation (based on ID pattern)
    const isFromMock = id.startsWith('emp-');
    
    apiLogger.info(`Deleted employee with ID: ${id}`, { isFromMock });
    
    return res.status(200).json({
      success: true,
      isFromMock,
      message: isFromMock ? 
        'Employee deleted successfully (mock data)' : 
        'Employee deleted successfully'
    });
  } catch (err: any) {
    apiLogger.error('Error in deleteEmployee handler:', err);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete employee',
      message: err.message
    });
  }
}
