import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Simple test endpoint for Currency API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock currency data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-currency`);
    
    // Return mock data based on the method
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: generateMockCurrencies(),
          message: 'Test mock data',
          isFromMock: true
        });
      
      case 'POST':
        const newCurrency = {
          id: `CUR${Date.now().toString().slice(-5)}`,
          ...req.body,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        return res.status(201).json({
          success: true,
          data: newCurrency,
          message: 'Currency created successfully',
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
      error: 'Test endpoint error',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

/**
 * Generate mock currency data for testing
 */
function generateMockCurrencies() {
  return [
    {
      id: 'CUR001',
      code: 'IDR',
      name: 'Indonesian Rupiah',
      symbol: 'Rp',
      exchangeRate: 1,
      isDefault: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'CUR002',
      code: 'USD',
      name: 'US Dollar',
      symbol: '$',
      exchangeRate: 15600,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'CUR003',
      code: 'EUR',
      name: 'Euro',
      symbol: '€',
      exchangeRate: 16800,
      isDefault: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];
}
