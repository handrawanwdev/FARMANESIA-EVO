import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import logger from '@/lib/logger';

// Mock PPh21 data
const generateMockPPh21Data = () => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  return {
    summary: {
      period: `${currentMonth + 1}/${currentYear}`,
      totalEmployees: 24,
      totalGrossSalary: 180000000,
      totalTaxableIncome: 165000000,
      totalPPh21: 8250000,
      status: 'Belum Dibayar',
      dueDate: '2025-04-10',
      payrollCount: 1
    },
    employees: Array.from({ length: 24 }, (_, i) => ({
      id: `EMP-${String(i + 1).padStart(3, '0')}`,
      employeeId: `E${String(i + 1).padStart(4, '0')}`,
      name: `Karyawan ${i + 1}`,
      position: ['Manager', 'Supervisor', 'Staff', 'Operator'][Math.floor(Math.random() * 4)],
      department: ['Farmasi', 'Administrasi', 'Keuangan', 'Operasional'][Math.floor(Math.random() * 4)],
      grossSalary: Math.floor(Math.random() * 10000000) + 3000000,
      allowances: Math.floor(Math.random() * 2000000) + 500000,
      deductions: Math.floor(Math.random() * 1000000) + 200000,
      taxableIncome: 0,
      pph21Amount: 0,
      netSalary: 0,
      maritalStatus: Math.random() > 0.5 ? 'Menikah' : 'Belum Menikah',
      dependents: Math.floor(Math.random() * 4),
      ptkp: 0,
      status: 'Active'
    })).map(emp => {
      emp.taxableIncome = emp.grossSalary + emp.allowances - emp.deductions;
      emp.ptkp = emp.maritalStatus === 'Menikah' ? 58500000 : 54000000;
      emp.ptkp += emp.dependents * 4500000;
      
      const annualTaxableIncome = Math.max(0, (emp.taxableIncome * 12) - emp.ptkp);
      let annualTax = 0;
      
      // Progressive tax calculation
      if (annualTaxableIncome <= 60000000) {
        annualTax = annualTaxableIncome * 0.05;
      } else if (annualTaxableIncome <= 250000000) {
        annualTax = 3000000 + (annualTaxableIncome - 60000000) * 0.15;
      } else if (annualTaxableIncome <= 500000000) {
        annualTax = 31500000 + (annualTaxableIncome - 250000000) * 0.25;
      } else {
        annualTax = 94000000 + (annualTaxableIncome - 500000000) * 0.30;
      }
      
      emp.pph21Amount = Math.floor(annualTax / 12);
      emp.netSalary = emp.taxableIncome - emp.pph21Amount;
      
      return emp;
    }),
    monthlyReport: Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      monthName: new Date(2025, i, 1).toLocaleDateString('id-ID', { month: 'long' }),
      employeeCount: Math.floor(Math.random() * 5) + 20,
      totalGrossSalary: Math.floor(Math.random() * 50000000) + 150000000,
      totalPPh21: Math.floor(Math.random() * 5000000) + 5000000,
      payrollProcessed: Math.random() > 0.2
    })),
    taxBrackets: [
      { min: 0, max: 60000000, rate: 5, description: 'Sampai dengan Rp 60.000.000' },
      { min: 60000000, max: 250000000, rate: 15, description: 'Di atas Rp 60.000.000 s.d. Rp 250.000.000' },
      { min: 250000000, max: 500000000, rate: 25, description: 'Di atas Rp 250.000.000 s.d. Rp 500.000.000' },
      { min: 500000000, max: null, rate: 30, description: 'Di atas Rp 500.000.000' }
    ]
  };
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const childLogger = logger.child({ 
    endpoint: '/api/finance/tax/pph21',
    method: req.method,
    timestamp: new Date().toISOString()
  });

  try {
    // Get session for authentication
    const session = await getServerSession(req, res, authOptions);
    
    if (!session && process.env.NODE_ENV === 'production') {
      childLogger.warn('Unauthorized access attempt');
      return res.status(401).json({
        success: false,
        error: 'Unauthorized access'
      });
    }

    const { method } = req;

    switch (method) {
      case 'GET':
        return await handleGetPPh21(req, res, childLogger);
      case 'POST':
        return await handleCreatePPh21(req, res, childLogger);
      case 'PUT':
        return await handleUpdatePPh21(req, res, childLogger);
      case 'DELETE':
        return await handleDeletePPh21(req, res, childLogger);
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${method} not allowed`
        });
    }
  } catch (error) {
    childLogger.error('API error:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
}

// GET - Fetch PPh21 data
async function handleGetPPh21(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { 
      period, 
      employeeId, 
      page = '1', 
      limit = '10',
      search = '',
      department,
      status = 'all'
    } = req.query;

    logger.info('Fetching PPh21 data', { 
      period, 
      employeeId, 
      page, 
      limit, 
      search,
      department,
      status
    });

    // Generate mock data
    const mockData = generateMockPPh21Data();
    
    // Filter employees based on query parameters
    let filteredEmployees = mockData.employees;
    
    if (employeeId) {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.employeeId === employeeId
      );
    }
    
    if (department && department !== 'all') {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.department.toLowerCase() === (department as string).toLowerCase()
      );
    }
    
    if (status && status !== 'all') {
      filteredEmployees = filteredEmployees.filter(emp => 
        emp.status.toLowerCase() === (status as string).toLowerCase()
      );
    }
    
    if (search) {
      const searchTerm = (search as string).toLowerCase();
      filteredEmployees = filteredEmployees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm) ||
        emp.employeeId.toLowerCase().includes(searchTerm) ||
        emp.position.toLowerCase().includes(searchTerm) ||
        emp.department.toLowerCase().includes(searchTerm)
      );
    }

    // Pagination
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = pageNum * limitNum;
    const paginatedEmployees = filteredEmployees.slice(startIndex, endIndex);
    
    const totalPages = Math.ceil(filteredEmployees.length / limitNum);

    logger.info(`Retrieved ${paginatedEmployees.length} PPh21 employee records`);

    return res.status(200).json({
      success: true,
      data: {
        summary: mockData.summary,
        employees: paginatedEmployees,
        monthlyReport: mockData.monthlyReport,
        taxBrackets: mockData.taxBrackets,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: filteredEmployees.length,
          totalPages
        }
      },
      isFromMock: true
    });

  } catch (error) {
    logger.error('Error fetching PPh21 data:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to fetch PPh21 data'
    });
  }
}

// POST - Create PPh21 calculation
async function handleCreatePPh21(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const {
      employeeId,
      name,
      position,
      department,
      grossSalary,
      allowances = 0,
      deductions = 0,
      maritalStatus,
      dependents = 0
    } = req.body;

    // Validation
    if (!employeeId || !name || !position || !department || !grossSalary || !maritalStatus) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Calculate PPh21
    const taxableIncome = grossSalary + allowances - deductions;
    const ptkp = maritalStatus === 'Menikah' ? 58500000 : 54000000;
    const totalPtkp = ptkp + (dependents * 4500000);
    
    const annualTaxableIncome = Math.max(0, (taxableIncome * 12) - totalPtkp);
    let annualTax = 0;
    
    // Progressive tax calculation
    if (annualTaxableIncome <= 60000000) {
      annualTax = annualTaxableIncome * 0.05;
    } else if (annualTaxableIncome <= 250000000) {
      annualTax = 3000000 + (annualTaxableIncome - 60000000) * 0.15;
    } else if (annualTaxableIncome <= 500000000) {
      annualTax = 31500000 + (annualTaxableIncome - 250000000) * 0.25;
    } else {
      annualTax = 94000000 + (annualTaxableIncome - 500000000) * 0.30;
    }
    
    const monthlyPPh21 = Math.floor(annualTax / 12);
    const netSalary = taxableIncome - monthlyPPh21;
    
    const newEmployee = {
      id: `EMP-${Date.now()}`,
      employeeId,
      name,
      position,
      department,
      grossSalary: parseInt(grossSalary),
      allowances: parseInt(allowances),
      deductions: parseInt(deductions),
      taxableIncome,
      pph21Amount: monthlyPPh21,
      netSalary,
      maritalStatus,
      dependents: parseInt(dependents),
      ptkp: totalPtkp,
      status: 'Active',
      createdAt: new Date().toISOString()
    };

    logger.info('Created PPh21 calculation', { employeeId: newEmployee.employeeId });

    return res.status(201).json({
      success: true,
      data: newEmployee,
      message: 'PPh21 calculation created successfully'
    });

  } catch (error) {
    logger.error('Error creating PPh21 calculation:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to create PPh21 calculation'
    });
  }
}

// PUT - Update PPh21 calculation
async function handleUpdatePPh21(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { id } = req.query;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Employee ID is required'
      });
    }

    // Recalculate PPh21 if salary data changed
    if (updateData.grossSalary || updateData.allowances || updateData.deductions || 
        updateData.maritalStatus || updateData.dependents !== undefined) {
      
      const grossSalary = updateData.grossSalary || 0;
      const allowances = updateData.allowances || 0;
      const deductions = updateData.deductions || 0;
      const maritalStatus = updateData.maritalStatus || 'Belum Menikah';
      const dependents = updateData.dependents || 0;
      
      const taxableIncome = grossSalary + allowances - deductions;
      const ptkp = maritalStatus === 'Menikah' ? 58500000 : 54000000;
      const totalPtkp = ptkp + (dependents * 4500000);
      
      const annualTaxableIncome = Math.max(0, (taxableIncome * 12) - totalPtkp);
      let annualTax = 0;
      
      // Progressive tax calculation
      if (annualTaxableIncome <= 60000000) {
        annualTax = annualTaxableIncome * 0.05;
      } else if (annualTaxableIncome <= 250000000) {
        annualTax = 3000000 + (annualTaxableIncome - 60000000) * 0.15;
      } else if (annualTaxableIncome <= 500000000) {
        annualTax = 31500000 + (annualTaxableIncome - 250000000) * 0.25;
      } else {
        annualTax = 94000000 + (annualTaxableIncome - 500000000) * 0.30;
      }
      
      updateData.taxableIncome = taxableIncome;
      updateData.pph21Amount = Math.floor(annualTax / 12);
      updateData.netSalary = taxableIncome - updateData.pph21Amount;
      updateData.ptkp = totalPtkp;
    }

    logger.info('Updated PPh21 calculation', { employeeId: id });

    return res.status(200).json({
      success: true,
      data: {
        id,
        ...updateData,
        updatedAt: new Date().toISOString()
      },
      message: 'PPh21 calculation updated successfully'
    });

  } catch (error) {
    logger.error('Error updating PPh21 calculation:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update PPh21 calculation'
    });
  }
}

// DELETE - Delete PPh21 calculation
async function handleDeletePPh21(req: NextApiRequest, res: NextApiResponse, logger: any) {
  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Employee ID is required'
      });
    }

    logger.info('Deleted PPh21 calculation', { employeeId: id });

    return res.status(200).json({
      success: true,
      message: 'PPh21 calculation deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting PPh21 calculation:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to delete PPh21 calculation'
    });
  }
}
