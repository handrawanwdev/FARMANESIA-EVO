import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Simple test endpoint for Tax Employees API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock tax employees data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-tax/employees`);
    
    // Return mock data based on the method
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: generateMockEmployeeTaxData(),
          message: 'Test mock tax employees data',
          isFromMock: true
        });
      
      case 'POST':
        const newTransaction = {
          id: `tx_emp_${Date.now().toString().slice(-5)}`,
          ...req.body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return res.status(201).json({
          success: true,
          data: newTransaction,
          message: 'Tax employee transaction created successfully',
          isFromMock: true
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error(`[DEV TEST] Error in test endpoint: ${error.message}`, error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    });
  }
}

/**
 * Generate mock tax employees data
 */
function generateMockEmployeeTaxData() {
  return [
    {
      id: 'tx_emp_001',
      employeeId: 'emp_001',
      employeeName: 'Budi Santoso',
      taxId: 'tax001',
      taxName: 'PPh 21',
      amount: 500000,
      period: '2025-05',
      status: 'PENDING',
      dueDate: '2025-06-10',
      notes: 'Pajak penghasilan karyawan bulan Mei 2025',
      paymentDate: null,
      paymentMethod: null,
      paymentReference: null,
      createdAt: '2025-05-01T10:00:00.000Z',
      updatedAt: '2025-05-01T10:00:00.000Z',
      tenantId: 'default-tenant'
    },
    {
      id: 'tx_emp_002',
      employeeId: 'emp_002',
      employeeName: 'Siti Aminah',
      taxId: 'tax001',
      taxName: 'PPh 21',
      amount: 350000,
      period: '2025-05',
      status: 'PAID',
      dueDate: '2025-06-10',
      notes: 'Pajak penghasilan karyawan bulan Mei 2025',
      paymentDate: '2025-05-05T14:30:00.000Z',
      paymentMethod: 'BANK_TRANSFER',
      paymentReference: 'REF123456',
      createdAt: '2025-05-01T10:00:00.000Z',
      updatedAt: '2025-05-05T14:30:00.000Z',
      tenantId: 'default-tenant'
    },
    {
      id: 'tx_emp_003',
      employeeId: 'emp_003',
      employeeName: 'Agus Widodo',
      taxId: 'tax001',
      taxName: 'PPh 21',
      amount: 420000,
      period: '2025-05',
      status: 'PENDING',
      dueDate: '2025-06-10',
      notes: 'Pajak penghasilan karyawan bulan Mei 2025',
      paymentDate: null,
      paymentMethod: null,
      paymentReference: null,
      createdAt: '2025-05-01T10:00:00.000Z',
      updatedAt: '2025-05-01T10:00:00.000Z',
      tenantId: 'default-tenant'
    }
  ];
}
