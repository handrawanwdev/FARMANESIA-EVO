import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

interface PayrollRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  position: string;
  period: string;
  baseSalary: number;
  allowances: {
    transport: number;
    meal: number;
    health: number;
    performance: number;
    overtime: number;
  };
  deductions: {
    tax: number;
    bpjs: number;
    loan: number;
    other: number;
  };
  grossSalary: number;
  netSalary: number;
  paymentDate: string;
  paymentStatus: 'pending' | 'paid' | 'cancelled';
  paymentMethod: 'bank_transfer' | 'cash' | 'check';
  bankAccount: string;
  overtimeHours: number;
  leaveDeduction: number;
  bonus: number;
}

// Mock payroll data
const mockPayrollRecords: PayrollRecord[] = [
  {
    id: '1',
    employeeId: 'EMP001',
    employeeName: 'Dr. Sarah Johnson',
    department: 'Pharmacy',
    position: 'Senior Pharmacist',
    period: '2024-12',
    baseSalary: 15000000,
    allowances: {
      transport: 1000000,
      meal: 800000,
      health: 500000,
      performance: 2000000,
      overtime: 750000
    },
    deductions: {
      tax: 1950000,
      bpjs: 600000,
      loan: 0,
      other: 0
    },
    grossSalary: 20050000,
    netSalary: 17500000,
    paymentDate: '2024-12-25',
    paymentStatus: 'paid',
    paymentMethod: 'bank_transfer',
    bankAccount: 'BCA - 1234567890',
    overtimeHours: 15,
    leaveDeduction: 0,
    bonus: 0
  },
  {
    id: '2',
    employeeId: 'EMP002',
    employeeName: 'Ahmad Rizki',
    department: 'Customer Service',
    position: 'Customer Service Representative',
    period: '2024-12',
    baseSalary: 8000000,
    allowances: {
      transport: 600000,
      meal: 500000,
      health: 300000,
      performance: 800000,
      overtime: 400000
    },
    deductions: {
      tax: 780000,
      bpjs: 320000,
      loan: 500000,
      other: 0
    },
    grossSalary: 10600000,
    netSalary: 9000000,
    paymentDate: '2024-12-25',
    paymentStatus: 'paid',
    paymentMethod: 'bank_transfer',
    bankAccount: 'Mandiri - 9876543210',
    overtimeHours: 8,
    leaveDeduction: 0,
    bonus: 0
  },
  {
    id: '3',
    employeeId: 'EMP003',
    employeeName: 'Siti Nurhaliza',
    department: 'Operations',
    position: 'Cashier',
    period: '2024-12',
    baseSalary: 6500000,
    allowances: {
      transport: 500000,
      meal: 400000,
      health: 250000,
      performance: 500000,
      overtime: 0
    },
    deductions: {
      tax: 520000,
      bpjs: 260000,
      loan: 0,
      other: 0
    },
    grossSalary: 8150000,
    netSalary: 7370000,
    paymentDate: '2024-12-25',
    paymentStatus: 'pending',
    paymentMethod: 'bank_transfer',
    bankAccount: 'BNI - 5555666677',
    overtimeHours: 0,
    leaveDeduction: 500000, // Maternity leave adjustment
    bonus: 0
  },
  {
    id: '4',
    employeeId: 'EMP004',
    employeeName: 'Dr. Budi Santoso',
    department: 'Clinical',
    position: 'Clinical Pharmacist',
    period: '2024-12',
    baseSalary: 18000000,
    allowances: {
      transport: 1200000,
      meal: 1000000,
      health: 600000,
      performance: 3000000,
      overtime: 900000
    },
    deductions: {
      tax: 2340000,
      bpjs: 720000,
      loan: 1000000,
      other: 200000
    },
    grossSalary: 24700000,
    netSalary: 20440000,
    paymentDate: '2024-12-25',
    paymentStatus: 'paid',
    paymentMethod: 'bank_transfer',
    bankAccount: 'BCA - 1111222233',
    overtimeHours: 18,
    leaveDeduction: 0,
    bonus: 1000000
  },
  {
    id: '5',
    employeeId: 'EMP005',
    employeeName: 'Maya Indira',
    department: 'Inventory',
    position: 'Inventory Coordinator',
    period: '2024-12',
    baseSalary: 9500000,
    allowances: {
      transport: 700000,
      meal: 600000,
      health: 350000,
      performance: 1000000,
      overtime: 300000
    },
    deductions: {
      tax: 936000,
      bpjs: 380000,
      loan: 0,
      other: 0
    },
    grossSalary: 12450000,
    netSalary: 11134000,
    paymentDate: '2024-12-25',
    paymentStatus: 'pending',
    paymentMethod: 'bank_transfer',
    bankAccount: 'Mandiri - 7777888899',
    overtimeHours: 6,
    leaveDeduction: 0,
    bonus: 0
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
          period,
          page = '1', 
          limit = '10',
          sortBy = 'employeeName',
          sortOrder = 'asc'
        } = query;

        let filteredRecords = [...mockPayrollRecords];

        // Apply filters
        if (search) {
          const searchTerm = search.toString().toLowerCase();
          filteredRecords = filteredRecords.filter(record => 
            record.employeeName.toLowerCase().includes(searchTerm) ||
            record.employeeId.toLowerCase().includes(searchTerm) ||
            record.department.toLowerCase().includes(searchTerm) ||
            record.position.toLowerCase().includes(searchTerm)
          );
        }

        if (department && department !== 'all') {
          filteredRecords = filteredRecords.filter(record => 
            record.department.toLowerCase() === department.toString().toLowerCase()
          );
        }

        if (status && status !== 'all') {
          filteredRecords = filteredRecords.filter(record => record.paymentStatus === status);
        }

        if (period) {
          filteredRecords = filteredRecords.filter(record => record.period === period);
        }

        // Apply sorting
        filteredRecords.sort((a, b) => {
          const aValue = a[sortBy as keyof PayrollRecord];
          const bValue = b[sortBy as keyof PayrollRecord];
          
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
        const paginatedRecords = filteredRecords.slice(startIndex, endIndex);

        // Calculate summary statistics
        const summary = {
          totalRecords: filteredRecords.length,
          totalGrossSalary: filteredRecords.reduce((sum, record) => sum + record.grossSalary, 0),
          totalNetSalary: filteredRecords.reduce((sum, record) => sum + record.netSalary, 0),
          totalDeductions: filteredRecords.reduce((sum, record) => 
            sum + record.deductions.tax + record.deductions.bpjs + record.deductions.loan + record.deductions.other, 0
          ),
          paidRecords: filteredRecords.filter(r => r.paymentStatus === 'paid').length,
          pendingRecords: filteredRecords.filter(r => r.paymentStatus === 'pending').length
        };

        return res.status(200).json({
          success: true,
          data: paginatedRecords,
          summary,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: filteredRecords.length,
            totalPages: Math.ceil(filteredRecords.length / limitNum)
          },
          isFromMock: true
        });

      case 'POST':
        const newPayroll = req.body;
        
        // Basic validation
        if (!newPayroll.employeeId || !newPayroll.period || !newPayroll.baseSalary) {
          return res.status(400).json({ 
            error: 'Missing required fields: employeeId, period, baseSalary' 
          });
        }

        // Calculate gross and net salary
        const allowancesTotal = Object.values(newPayroll.allowances || {}).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);
        const deductionsTotal = Object.values(newPayroll.deductions || {}).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0);
        const grossSalary = newPayroll.baseSalary + allowancesTotal + (newPayroll.bonus || 0);
        const netSalary = grossSalary - deductionsTotal - (newPayroll.leaveDeduction || 0);
        
        const payrollToAdd: PayrollRecord = {
          id: String(mockPayrollRecords.length + 1),
          employeeId: newPayroll.employeeId,
          employeeName: newPayroll.employeeName || 'Unknown Employee',
          department: newPayroll.department || 'General',
          position: newPayroll.position || 'Staff',
          period: newPayroll.period,
          baseSalary: newPayroll.baseSalary,
          allowances: newPayroll.allowances || {
            transport: 0,
            meal: 0,
            health: 0,
            performance: 0,
            overtime: 0
          },
          deductions: newPayroll.deductions || {
            tax: 0,
            bpjs: 0,
            loan: 0,
            other: 0
          },
          grossSalary,
          netSalary,
          paymentDate: newPayroll.paymentDate || new Date().toISOString().split('T')[0],
          paymentStatus: newPayroll.paymentStatus || 'pending',
          paymentMethod: newPayroll.paymentMethod || 'bank_transfer',
          bankAccount: newPayroll.bankAccount || '',
          overtimeHours: newPayroll.overtimeHours || 0,
          leaveDeduction: newPayroll.leaveDeduction || 0,
          bonus: newPayroll.bonus || 0
        };

        // In a real implementation, this would be saved to database
        mockPayrollRecords.push(payrollToAdd);

        return res.status(201).json({
          success: true,
          data: payrollToAdd,
          message: 'Payroll record created successfully'
        });

      case 'PUT':
        const { id } = query;
        const updatedData = req.body;

        if (!id) {
          return res.status(400).json({ error: 'Payroll record ID is required' });
        }

        const recordIndex = mockPayrollRecords.findIndex(record => record.id === id);
        if (recordIndex === -1) {
          return res.status(404).json({ error: 'Payroll record not found' });
        }

        // Recalculate totals if allowances or deductions changed
        const updatedRecord = { ...mockPayrollRecords[recordIndex], ...updatedData };
        const newAllowancesTotal = Object.values(updatedRecord.allowances).reduce((sum, val) => sum + val, 0);
        const newDeductionsTotal = Object.values(updatedRecord.deductions).reduce((sum, val) => sum + val, 0);
        updatedRecord.grossSalary = updatedRecord.baseSalary + newAllowancesTotal + updatedRecord.bonus;
        updatedRecord.netSalary = updatedRecord.grossSalary - newDeductionsTotal - updatedRecord.leaveDeduction;

        mockPayrollRecords[recordIndex] = updatedRecord;

        return res.status(200).json({
          success: true,
          data: updatedRecord,
          message: 'Payroll record updated successfully'
        });

      case 'DELETE':
        const { id: deleteId } = query;

        if (!deleteId) {
          return res.status(400).json({ error: 'Payroll record ID is required' });
        }

        const deleteIndex = mockPayrollRecords.findIndex(record => record.id === deleteId);
        if (deleteIndex === -1) {
          return res.status(404).json({ error: 'Payroll record not found' });
        }

        mockPayrollRecords.splice(deleteIndex, 1);

        return res.status(200).json({
          success: true,
          message: 'Payroll record deleted successfully'
        });

      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({ error: `Method ${method} not allowed` });
    }

  } catch (error) {
    console.error('HR Payroll API Error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
