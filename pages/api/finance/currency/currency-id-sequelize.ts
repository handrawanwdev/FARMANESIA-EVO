import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'currency-id-api' });

/**
 * Finance Currency by ID API - Sequelize Implementation
 * Handles GET, PUT, DELETE operations for specific currency
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verify authentication
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Ensure request has tenantId (from session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  // Get currency ID from query
  const { id } = req.query;
  
  if (!id || typeof id !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Invalid currency ID'
    });
  }
  
  try {
    // Import adapter functions
    const {
      getCurrencyById,
      updateCurrency,
      deleteCurrency
    } = require('../../../../server/sequelize/adapters/finance-adapter');
    
    // Check if currency exists and belongs to this tenant
    const currency = await getCurrencyById(id, tenantId);
    
    if (!currency) {
      return res.status(404).json({
        success: false,
        error: 'Currency not found'
      });
    }
    
    // Handle based on HTTP method
    switch (req.method) {
      case 'GET':
        // Return the currency details
        return res.status(200).json({
          success: true,
          data: currency
        });
        
      case 'PUT':
        // Validate input
        const { code, name, symbol, exchangeRate, isDefault } = req.body;
        
        if (!code || !name || !symbol || exchangeRate === undefined) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: code, name, symbol, exchangeRate'
          });
        }
        
        // Update the currency
        const updatedCurrency = await updateCurrency(
          id,
          {
            ...req.body,
            isDefault: isDefault || false
          },
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedCurrency,
          message: 'Currency updated successfully'
        });
        
      case 'DELETE':
        // Don't allow deleting the default currency
        if (currency.isDefault) {
          return res.status(400).json({
            success: false,
            error: 'Cannot delete the default currency'
          });
        }
        
        // Delete the currency
        const deleteResult = await deleteCurrency(id, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Currency deleted successfully'
        });
        
      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false, 
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    apiLogger.error(`Error in currency ID API: ${error.message}`, { error, currencyId: id });
    
    // Handle duplicate currency code error
    if (error.name === 'SequelizeUniqueConstraintError' || error.code === 'P2002') {
      return res.status(409).json({
        success: false,
        error: 'Currency with this code already exists'
      });
    }
    
    // Handle dependency errors when trying to delete
    if (error.message?.includes('being used by payment methods') || 
        error.message?.includes('being used by tax transactions')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    
    // General error
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: 'An unexpected error occurred while processing your request'
    });
  }
}

/**
 * Generate mock data for fallback
 */
function generateMockCurrency(id: string) {
  const currencies = [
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
  
  // Find currency by ID or return the first one as default
  return currencies.find(c => c.id === id) || currencies[0];
}
