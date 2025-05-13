import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Simple test endpoint for Tax Payments API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock tax payments data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-tax/payments`);
    
    // Return mock data based on the method
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: generateMockTaxPaymentsData(),
          message: 'Test mock tax payments data',
          isFromMock: true
        });
      
      case 'POST':
        const newPayment = {
          id: `tax_pay_${Date.now().toString().slice(-5)}`,
          ...req.body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return res.status(201).json({
          success: true,
          data: newPayment,
          message: 'Tax payment created successfully',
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
 * Generate mock tax payments data
 */
function generateMockTaxPaymentsData() {
  return [
    {
      id: 'tax_pay_001',
      taxId: 'tax001',
      taxName: 'PPN',
      amount: 1100000,
      paymentDate: '2025-04-15T10:30:00.000Z',
      period: '2025-03',
      status: 'COMPLETED',
      paymentMethod: 'BANK_TRANSFER',
      paymentReference: 'TRF/25/04/0123',
      attachmentUrl: '/uploads/tax/payments/tax_pay_001.pdf',
      notes: 'Pembayaran PPN Maret 2025',
      createdBy: 'user001',
      createdAt: '2025-04-15T10:30:00.000Z',
      updatedAt: '2025-04-15T10:30:00.000Z',
      tenantId: 'default-tenant'
    },
    {
      id: 'tax_pay_002',
      taxId: 'tax002',
      taxName: 'PPh Badan',
      amount: 2500000,
      paymentDate: '2025-04-20T14:15:00.000Z',
      period: '2025-Q1',
      status: 'COMPLETED',
      paymentMethod: 'BANK_TRANSFER',
      paymentReference: 'TRF/25/04/0187',
      attachmentUrl: '/uploads/tax/payments/tax_pay_002.pdf',
      notes: 'Pembayaran PPh Badan Q1 2025',
      createdBy: 'user001',
      createdAt: '2025-04-20T14:15:00.000Z',
      updatedAt: '2025-04-20T14:15:00.000Z',
      tenantId: 'default-tenant'
    },
    {
      id: 'tax_pay_003',
      taxId: 'tax001',
      taxName: 'PPN',
      amount: 980000,
      paymentDate: '2025-05-12T09:45:00.000Z',
      period: '2025-04',
      status: 'COMPLETED',
      paymentMethod: 'BANK_TRANSFER',
      paymentReference: 'TRF/25/05/0042',
      attachmentUrl: '/uploads/tax/payments/tax_pay_003.pdf',
      notes: 'Pembayaran PPN April 2025',
      createdBy: 'user001',
      createdAt: '2025-05-12T09:45:00.000Z',
      updatedAt: '2025-05-12T09:45:00.000Z',
      tenantId: 'default-tenant'
    }
  ];
}
