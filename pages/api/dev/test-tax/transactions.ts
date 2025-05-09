import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Simple test endpoint for Tax Transactions API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock tax transactions data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-tax/transactions`);
    
    // Return mock data based on the method
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: generateMockTaxTransactionsData(),
          message: 'Test mock tax transactions data',
          isFromMock: true
        });
      
      case 'POST':
        const newTransaction = {
          id: `tax_tx_${Date.now().toString().slice(-5)}`,
          ...req.body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return res.status(201).json({
          success: true,
          data: newTransaction,
          message: 'Tax transaction created successfully',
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
 * Generate mock tax transactions data
 */
function generateMockTaxTransactionsData() {
  return [
    {
      id: 'tax_tx_001',
      taxId: 'tax001',
      taxName: 'PPN',
      type: 'SALES',
      referenceId: 'inv_001',
      referenceName: 'Invoice #INV-20250501-001',
      amount: 110000,
      baseAmount: 1000000,
      rate: 11,
      transactionDate: '2025-05-01T10:30:00.000Z',
      period: '2025-05',
      status: 'UNPAID',
      dueDate: '2025-06-15',
      notes: 'PPN dari penjualan obat',
      createdBy: 'user001',
      createdAt: '2025-05-01T10:30:00.000Z',
      updatedAt: '2025-05-01T10:30:00.000Z',
      tenantId: 'default-tenant'
    },
    {
      id: 'tax_tx_002',
      taxId: 'tax001',
      taxName: 'PPN',
      type: 'PURCHASE',
      referenceId: 'po_001',
      referenceName: 'Purchase Order #PO-20250502-001',
      amount: 55000,
      baseAmount: 500000,
      rate: 11,
      transactionDate: '2025-05-02T14:15:00.000Z',
      period: '2025-05',
      status: 'PAID',
      dueDate: '2025-06-15',
      notes: 'PPN dari pembelian bahan baku',
      createdBy: 'user001',
      createdAt: '2025-05-02T14:15:00.000Z',
      updatedAt: '2025-05-05T09:45:00.000Z',
      tenantId: 'default-tenant'
    },
    {
      id: 'tax_tx_003',
      taxId: 'tax002',
      taxName: 'PPh 23',
      type: 'SERVICE',
      referenceId: 'serv_001',
      referenceName: 'Jasa Konsultan Farmasi - Mei 2025',
      amount: 40000,
      baseAmount: 2000000,
      rate: 2,
      transactionDate: '2025-05-03T11:20:00.000Z',
      period: '2025-05',
      status: 'UNPAID',
      dueDate: '2025-06-10',
      notes: 'PPh dari pembayaran jasa konsultan',
      createdBy: 'user001',
      createdAt: '2025-05-03T11:20:00.000Z',
      updatedAt: '2025-05-03T11:20:00.000Z',
      tenantId: 'default-tenant'
    }
  ];
}
