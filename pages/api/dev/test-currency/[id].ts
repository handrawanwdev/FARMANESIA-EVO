import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * DEVELOPMENT ONLY - Simple test endpoint for Currency API by ID
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock currency data for testing specific currencies
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    const { id } = req.query;
    console.log(`[DEV TEST] ${req.method} request to test-currency/${id}`);
    
    // Get currency mock data
    const mockCurrencies = generateMockCurrencies();
    const currency = mockCurrencies.find(c => c.id === id) || null;
    
    if (!currency) {
      return res.status(404).json({
        success: false,
        error: 'Currency not found',
        isFromMock: true
      });
    }
    
    // Return mock data based on the method
    switch (req.method) {
      case 'GET':
        return res.status(200).json({
          success: true,
          data: currency,
          message: 'Test mock data',
          isFromMock: true
        });
      
      case 'PUT':
        const updatedCurrency = {
          ...currency,
          ...req.body,
          updatedAt: new Date().toISOString()
        };
        
        return res.status(200).json({
          success: true,
          data: updatedCurrency,
          message: 'Currency updated successfully',
          isFromMock: true
        });
      
      case 'DELETE':
        // Check if we're trying to delete the default currency
        if (currency.isDefault) {
          return res.status(400).json({
            success: false,
            error: 'Cannot delete the default currency',
            isFromMock: true
          });
        }
        
        return res.status(200).json({
          success: true,
          message: 'Currency deleted successfully',
          isFromMock: true
        });
      
      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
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
