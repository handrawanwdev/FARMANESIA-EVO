import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import prisma from '@/lib/prismaClient';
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
    // Try to get employees from database using Sequelize adapter
    let employees = [];
    let isFromMock = false;
    
    try {
      // Attempt to get data from database
      employees = await prisma.employee.findMany({
        where: { tenantId }
      });
      
      apiLogger.info(`Retrieved ${employees.length} employees from database`);
      
      // If no employees found, fallback to mock data
      if (employees.length === 0) {
        apiLogger.warn('No employees found in database, using mock data as fallback');
        isFromMock = true;
        
        // Generate mock data with ID and tenantId
        employees = mockEmployees.map((emp, index) => ({
          ...emp,
          id: `mock-emp-${index + 1}`,
          tenantId,
          updatedAt: new Date(),
          createdAt: new Date()
        }));
      }
    } catch (error) {
      // If database query fails, log error and use mock data
      apiLogger.error('Error fetching employees from database:', error);
      isFromMock = true;
      
      // Generate mock data with ID and tenantId
      employees = mockEmployees.map((emp, index) => ({
        ...emp,
        id: `mock-emp-${index + 1}`,
        tenantId,
        updatedAt: new Date(),
        createdAt: new Date()
      }));
    }
    
    return res.status(200).json({
      success: true,
      isFromMock,
      data: employees,
      message: isFromMock ? 'Data retrieved from mock source' : 'Data retrieved successfully'
    });
  } catch (err) {
    apiLogger.error('Error in getEmployees handler:', err);
    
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
    let employee = null;
    let isFromMock = false;
    
    // Try to get employee from database using Sequelize adapter
    try {
      // First check if ID starts with "mock-emp-" which indicates mock data
      if (id.startsWith('mock-emp-')) {
        const index = parseInt(id.replace('mock-emp-', '')) - 1;
        if (index >= 0 && index < mockEmployees.length) {
          employee = {
            ...mockEmployees[index],
            id,
            tenantId,
            updatedAt: new Date(),
            createdAt: new Date()
          };
          isFromMock = true;
        }
      } else {
        // Try to get employee from database
        employee = await prisma.employee.findUnique({
          where: { id, tenantId }
        });
        
        apiLogger.info(`Retrieved employee with ID ${id} from database`);
      }
    } catch (error) {
      // If database query fails, log error and try fallback to mock
      apiLogger.error('Error fetching employee from database:', error);
      
      // Check if this could be a mock ID
      if (id.startsWith('mock-emp-')) {
        const index = parseInt(id.replace('mock-emp-', '')) - 1;
        if (index >= 0 && index < mockEmployees.length) {
          employee = {
            ...mockEmployees[index],
            id,
            tenantId,
            updatedAt: new Date(),
            createdAt: new Date()
          };
          isFromMock = true;
        }
      }
    }
    
    // If employee not found, return 404
    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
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
    
    let newEmployee = null;
    let isFromMock = false;
    
    try {
      // Try to create employee in database using Sequelize adapter
      newEmployee = await prisma.employee.create({
        data: {
          ...data,
          tenantId
        }
      });
      
      apiLogger.info(`Created new employee with name: ${data.name}`);
    } catch (error) {
      // If database operation fails, create mock employee
      apiLogger.error('Error creating employee in database:', error);
      isFromMock = true;
      
      // Create mock employee data
      const newId = `mock-emp-${mockEmployees.length + 1}`;
      newEmployee = {
        id: newId,
        tenantId,
        ...data,
        createdAt: new Date(),
        updatedAt: new Date()
      };
    }
    
    // Ensure password is not returned in response
    if (newEmployee) {
      const { password, ...employeeResponse } = newEmployee as any;
      
      return res.status(201).json({
        success: true,
        isFromMock,
        data: employeeResponse,
        message: isFromMock ? 
          'Employee created successfully (mock data)' : 
          'Employee created successfully'
      });
    } else {
      // Handle unexpected case where employee creation failed
      return res.status(500).json({
        success: false,
        error: 'Failed to create employee'
      });
    }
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
    
    let updatedEmployee = null;
    let isFromMock = false;
    
    try {
      // First check if this is a mock ID
      if (id.startsWith('mock-emp-')) {
        const index = parseInt(id.replace('mock-emp-', '')) - 1;
        if (index >= 0 && index < mockEmployees.length) {
          // Update mock employee
          updatedEmployee = {
            ...mockEmployees[index],
            ...data,
            id,
            tenantId,
            updatedAt: new Date()
          };
          isFromMock = true;
        }
      } else {
        // Try to update real employee in database
        await prisma.employee.update({
          where: { id, tenantId },
          data
        });
        
        // Fetch updated employee to return in response
        updatedEmployee = await prisma.employee.findUnique({
          where: { id, tenantId }
        });
        
        apiLogger.info(`Updated employee with ID: ${id}`);
      }
    } catch (error) {
      // If database operation fails but it's a mock ID, still try to provide mock response
      apiLogger.error('Error updating employee in database:', error);
      
      if (id.startsWith('mock-emp-')) {
        const index = parseInt(id.replace('mock-emp-', '')) - 1;
        if (index >= 0 && index < mockEmployees.length) {
          updatedEmployee = {
            ...mockEmployees[index],
            ...data,
            id,
            tenantId,
            updatedAt: new Date()
          };
          isFromMock = true;
        }
      }
    }
    
    // If employee not found, return 404
    if (!updatedEmployee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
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
    let deletedEmployee = null;
    let isFromMock = false;
    
    try {
      // First check if this is a mock ID
      if (id.startsWith('mock-emp-')) {
        const index = parseInt(id.replace('mock-emp-', '')) - 1;
        if (index >= 0 && index < mockEmployees.length) {
          // Simulated delete of mock employee
          // In a real app, we might track which mock employees have been "deleted"
          deletedEmployee = { id };
          isFromMock = true;
        }
      } else {
        // Try to delete real employee from database
        // First get the employee to return its info after deletion
        deletedEmployee = await prisma.employee.findUnique({
          where: { id, tenantId }
        });
        
        if (deletedEmployee) {
          // Delete the employee
          await prisma.employee.delete({
            where: { id, tenantId }
          });
          
          apiLogger.info(`Deleted employee with ID: ${id}`);
        }
      }
    } catch (error) {
      // If database operation fails but it's a mock ID, still try to provide mock response
      apiLogger.error('Error deleting employee from database:', error);
      
      if (id.startsWith('mock-emp-')) {
        const index = parseInt(id.replace('mock-emp-', '')) - 1;
        if (index >= 0 && index < mockEmployees.length) {
          deletedEmployee = { id };
          isFromMock = true;
        }
      }
    }
    
    // If employee not found, return 404
    if (!deletedEmployee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }
    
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
