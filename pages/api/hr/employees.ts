import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  position: string;
  department: string;
  salary: number;
  status: 'active' | 'inactive' | 'on_leave' | 'terminated';
  hireDate: string;
  birthDate: string;
  address: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  benefits: string[];
  manager: string;
  workLocation: string;
  contractType: 'permanent' | 'contract' | 'internship';
}

// Mock employee data
const mockEmployees: Employee[] = [
  {
    id: '1',
    employeeId: 'EMP001',
    name: 'Dr. Sarah Johnson',
    email: 'sarah.johnson@farmanesia.com',
    phone: '+62812-3456-7890',
    position: 'Senior Pharmacist',
    department: 'Pharmacy',
    salary: 15000000,
    status: 'active',
    hireDate: '2022-01-15',
    birthDate: '1985-06-20',
    address: 'Jl. Sudirman No. 123, Jakarta Selatan',
    emergencyContact: {
      name: 'John Johnson',
      phone: '+62812-9876-5432',
      relationship: 'Spouse'
    },
    benefits: ['Health Insurance', 'BPJS', 'Annual Leave'],
    manager: 'Pharmacy Director',
    workLocation: 'Jakarta Main Branch',
    contractType: 'permanent'
  },
  {
    id: '2',
    employeeId: 'EMP002',
    name: 'Ahmad Rizki',
    email: 'ahmad.rizki@farmanesia.com',
    phone: '+62813-2468-1357',
    position: 'Customer Service Representative',
    department: 'Customer Service',
    salary: 8000000,
    status: 'active',
    hireDate: '2023-03-10',
    birthDate: '1992-11-15',
    address: 'Jl. Thamrin No. 456, Jakarta Pusat',
    emergencyContact: {
      name: 'Siti Rizki',
      phone: '+62813-1357-2468',
      relationship: 'Mother'
    },
    benefits: ['Health Insurance', 'BPJS'],
    manager: 'CS Manager',
    workLocation: 'Jakarta Main Branch',
    contractType: 'permanent'
  },
  {
    id: '3',
    employeeId: 'EMP003',
    name: 'Siti Nurhaliza',
    email: 'siti.nurhaliza@farmanesia.com',
    phone: '+62814-9753-8642',
    position: 'Cashier',
    department: 'Operations',
    salary: 6500000,
    status: 'on_leave',
    hireDate: '2022-08-20',
    birthDate: '1990-04-08',
    address: 'Jl. Gatot Subroto No. 789, Jakarta Selatan',
    emergencyContact: {
      name: 'Budi Nurhaliza',
      phone: '+62814-8642-9753',
      relationship: 'Father'
    },
    benefits: ['Health Insurance', 'BPJS', 'Maternity Leave'],
    manager: 'Operations Manager',
    workLocation: 'Jakarta Branch 2',
    contractType: 'permanent'
  },
  {
    id: '4',
    employeeId: 'EMP004',
    name: 'Dr. Budi Santoso',
    email: 'budi.santoso@farmanesia.com',
    phone: '+62815-1122-3344',
    position: 'Clinical Pharmacist',
    department: 'Clinical',
    salary: 18000000,
    status: 'active',
    hireDate: '2021-05-01',
    birthDate: '1980-12-03',
    address: 'Jl. Kuningan No. 321, Jakarta Selatan',
    emergencyContact: {
      name: 'Maya Santoso',
      phone: '+62815-3344-1122',
      relationship: 'Spouse'
    },
    benefits: ['Health Insurance', 'BPJS', 'Annual Leave', 'Professional Development'],
    manager: 'Clinical Director',
    workLocation: 'Jakarta Clinic',
    contractType: 'permanent'
  },
  {
    id: '5',
    employeeId: 'EMP005',
    name: 'Maya Indira',
    email: 'maya.indira@farmanesia.com',
    phone: '+62816-5566-7788',
    position: 'Inventory Coordinator',
    department: 'Inventory',
    salary: 9500000,
    status: 'active',
    hireDate: '2023-01-15',
    birthDate: '1988-09-25',
    address: 'Jl. Senayan No. 654, Jakarta Pusat',
    emergencyContact: {
      name: 'Rina Indira',
      phone: '+62816-7788-5566',
      relationship: 'Sister'
    },
    benefits: ['Health Insurance', 'BPJS', 'Transportation Allowance'],
    manager: 'Inventory Manager',
    workLocation: 'Jakarta Warehouse',
    contractType: 'contract'
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check role permissions
    const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'PARTNER'];
    if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient permissions' });
    }

    const { method, query } = req;

    switch (method) {
      case 'GET':
        const { 
          search, 
          department, 
          status, 
          page = '1', 
          limit = '10',
          sortBy = 'name',
          sortOrder = 'asc'
        } = query;

        let filteredEmployees = [...mockEmployees];

        // Apply filters
        if (search) {
          const searchTerm = search.toString().toLowerCase();
          filteredEmployees = filteredEmployees.filter(emp => 
            emp.name.toLowerCase().includes(searchTerm) ||
            emp.employeeId.toLowerCase().includes(searchTerm) ||
            emp.email.toLowerCase().includes(searchTerm) ||
            emp.position.toLowerCase().includes(searchTerm)
          );
        }

        if (department && department !== 'all') {
          filteredEmployees = filteredEmployees.filter(emp => 
            emp.department.toLowerCase() === department.toString().toLowerCase()
          );
        }

        if (status && status !== 'all') {
          filteredEmployees = filteredEmployees.filter(emp => emp.status === status);
        }

        // Apply sorting
        filteredEmployees.sort((a, b) => {
          const aValue = a[sortBy as keyof Employee];
          const bValue = b[sortBy as keyof Employee];
          
          if (typeof aValue === 'string' && typeof bValue === 'string') {
            return sortOrder === 'asc' 
              ? aValue.localeCompare(bValue)
              : bValue.localeCompare(aValue);
          }
          
          if (typeof aValue === 'number' && typeof bValue === 'number') {
            return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
          }
          
          return 0;
        });

        // Apply pagination
        const pageNum = parseInt(page.toString());
        const limitNum = parseInt(limit.toString());
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;
        const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);

        return res.status(200).json({
          success: true,
          data: paginatedEmployees,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: filteredEmployees.length,
            totalPages: Math.ceil(filteredEmployees.length / limitNum)
          },
          isFromMock: true
        });

      case 'POST':
        const newEmployee = req.body;
        
        // Basic validation
        if (!newEmployee.name || !newEmployee.email || !newEmployee.position) {
          return res.status(400).json({ 
            error: 'Missing required fields: name, email, position' 
          });
        }

        // Generate new employee ID
        const newEmployeeId = `EMP${String(mockEmployees.length + 1).padStart(3, '0')}`;
        
        const employeeToAdd: Employee = {
          id: String(mockEmployees.length + 1),
          employeeId: newEmployeeId,
          name: newEmployee.name,
          email: newEmployee.email,
          phone: newEmployee.phone || '',
          position: newEmployee.position,
          department: newEmployee.department || 'General',
          salary: newEmployee.salary || 0,
          status: newEmployee.status || 'active',
          hireDate: newEmployee.hireDate || new Date().toISOString().split('T')[0],
          birthDate: newEmployee.birthDate || '',
          address: newEmployee.address || '',
          emergencyContact: newEmployee.emergencyContact || {
            name: '',
            phone: '',
            relationship: ''
          },
          benefits: newEmployee.benefits || [],
          manager: newEmployee.manager || '',
          workLocation: newEmployee.workLocation || '',
          contractType: newEmployee.contractType || 'permanent'
        };

        // In a real implementation, this would be saved to database
        mockEmployees.push(employeeToAdd);

        return res.status(201).json({
          success: true,
          data: employeeToAdd,
          message: 'Employee created successfully'
        });

      case 'PUT':
        const { id } = query;
        const updatedData = req.body;

        if (!id) {
          return res.status(400).json({ error: 'Employee ID is required' });
        }

        const employeeIndex = mockEmployees.findIndex(emp => emp.id === id);
        if (employeeIndex === -1) {
          return res.status(404).json({ error: 'Employee not found' });
        }

        // Update employee data
        mockEmployees[employeeIndex] = {
          ...mockEmployees[employeeIndex],
          ...updatedData,
          id: mockEmployees[employeeIndex].id, // Preserve ID
          employeeId: mockEmployees[employeeIndex].employeeId // Preserve employee ID
        };

        return res.status(200).json({
          success: true,
          data: mockEmployees[employeeIndex],
          message: 'Employee updated successfully'
        });

      case 'DELETE':
        const { id: deleteId } = query;

        if (!deleteId) {
          return res.status(400).json({ error: 'Employee ID is required' });
        }

        const deleteIndex = mockEmployees.findIndex(emp => emp.id === deleteId);
        if (deleteIndex === -1) {
          return res.status(404).json({ error: 'Employee not found' });
        }

        // In a real implementation, you might want to soft delete instead
        mockEmployees.splice(deleteIndex, 1);

        return res.status(200).json({
          success: true,
          message: 'Employee deleted successfully'
        });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }

  } catch (error) {
    console.error('HR Employees API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
