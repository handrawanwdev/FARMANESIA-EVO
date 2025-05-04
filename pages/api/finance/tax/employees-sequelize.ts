import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Finance Tax Employees API - Implementasi Sequelize
 * Menyediakan data pajak karyawan
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  try {
    // Import adapter functions
    const {
      getTaxTransactions,
      createTaxTransaction,
      updateTaxTransaction,
      deleteTaxTransaction
    } = require('../../../../server/sequelize/adapters/tax-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        // Get transactions untuk tipe pajak PAYROLL
        const limit = parseInt(req.query.limit as string) || 10;
        const offset = parseInt(req.query.offset as string) || 0;
        const filters = {
          startDate: req.query.startDate,
          endDate: req.query.endDate,
          status: req.query.status,
          taxId: req.query.taxId,
          type: 'PAYROLL' // Filter hanya pajak karyawan
        };
        
        const transactions = await getTaxTransactions(tenantId, limit, offset, filters);
        
        return res.status(200).json({
          success: true,
          data: transactions,
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'from-red-600 to-orange-500'
          }
        });
      
      case 'POST':
        const { taxId, amount, description, date, employeeId } = req.body;
        
        if (!taxId || !amount || !description || !employeeId) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: taxId, amount, description, employeeId'
          });
        }
        
        // Buat transaksi pajak karyawan baru
        const transactionData = {
          ...req.body,
          tenantId,
          date: date ? new Date(date) : new Date(),
          referenceType: 'EMPLOYEE',
          referenceId: employeeId,
          category: 'PAYROLL'
        };
        
        const newTransaction = await createTaxTransaction(transactionData, (session.user as any).id);
        
        return res.status(201).json({
          success: true,
          data: newTransaction,
          message: 'Employee tax transaction created successfully'
        });
      
      case 'PUT':
        // Update transaksi
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const updatedTransaction = await updateTaxTransaction(
          id,
          req.body,
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedTransaction,
          message: 'Employee tax transaction updated successfully'
        });
      
      case 'DELETE':
        const transactionId = req.query.id as string;
        
        if (!transactionId) {
          return res.status(400).json({
            success: false,
            error: 'Transaction ID is required'
          });
        }
        
        const deleteResult = await deleteTaxTransaction(transactionId, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Employee tax transaction deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance tax employees API:', error);
    
    // Fallback ke mock data untuk GET requests jika database gagal
    if (req.method === 'GET') {
      return res.status(200).json({
        success: true,
        data: generateMockData(),
        isLive: false,
        message: 'Using mock data due to database error',
        theme: {
          primary: '#ef4444',    // Merah
          secondary: '#f97316',  // Oranye
          gradient: 'from-red-600 to-orange-500'
        }
      });
    }
    
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}

/**
 * Generate mock data untuk fallback
 */
function generateMockData() {
  const employees = [
    { id: 'EMP001', name: 'Budi Santoso', position: 'Apoteker' },
    { id: 'EMP002', name: 'Dewi Puspita', position: 'Asisten Apoteker' },
    { id: 'EMP003', name: 'Ahmad Riyadi', position: 'Kasir' },
    { id: 'EMP004', name: 'Siti Aminah', position: 'Admin' },
    { id: 'EMP005', name: 'Rudi Hartono', position: 'Manager' }
  ];
  
  const transactions = Array.from({ length: 10 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));
    
    const taxableAmount = Math.floor(Math.random() * 10000000) + 5000000;
    const taxRate = 5; // PPh 21
    const amount = Math.round(taxableAmount * taxRate / 100);
    
    const status = ['PENDING', 'PAID'][Math.floor(Math.random() * 2)];
    const paidAmount = status === 'PAID' ? amount : 0;
    
    const employee = employees[Math.floor(Math.random() * employees.length)];
    
    return {
      id: `TX-PPH21-${(index + 1).toString().padStart(4, '0')}`,
      date,
      dueDate: new Date(date.getTime() + 30 * 24 * 60 * 60 * 1000),
      taxId: 'TAX-002',
      tax: {
        id: 'TAX-002',
        name: 'PPh 21',
        code: 'PPH21',
        rate: taxRate,
        type: 'PAYROLL'
      },
      referenceId: employee.id,
      referenceType: 'EMPLOYEE',
      referenceNumber: `PAYSLIP-${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`,
      description: `Pajak penghasilan ${employee.name} (${employee.position}) ${date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`,
      taxableAmount,
      amount,
      status,
      paidAmount,
      paidDate: status === 'PAID' ? new Date(date.getTime() + 5 * 24 * 60 * 60 * 1000) : null,
      category: 'PAYROLL',
      employeeData: employee,
      createdAt: date,
      updatedAt: date
    };
  });
  
  const taxes = [
    {
      id: 'TAX-002',
      name: 'PPh 21',
      code: 'PPH21',
      rate: 5,
      type: 'PAYROLL'
    }
  ];

  return {
    transactions,
    totalCount: 35,
    taxes,
    pagination: {
      limit: 10,
      offset: 0,
      totalPages: 4,
      currentPage: 1
    }
  };
}
