import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Finance Currency API - Implementasi Sequelize
 * Menyediakan data mata uang dan operasi CRUD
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
      getCurrencies,
      createCurrency,
      updateCurrency,
      deleteCurrency
    } = require('../../../../server/sequelize/adapters/finance-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        // Get currencies dengan filter
        const currencies = await getCurrencies(tenantId);
        
        return res.status(200).json({
          success: true,
          data: currencies,
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'from-red-600 to-orange-500'
          }
        });
      
      case 'POST':
        // Pastikan user memiliki izin untuk membuat mata uang
        if (!['ADMIN', 'MANAGER', 'FINANCE'].includes((session.user as any).role)) {
          return res.status(403).json({
            success: false,
            error: 'Forbidden: You do not have permission to manage currencies'
          });
        }
        
        // Validasi data
        const { code, name, symbol, exchangeRate } = req.body;
        
        if (!code || !name || !exchangeRate) {
          return res.status(400).json({
            success: false,
            error: 'Required fields missing: code, name, exchangeRate'
          });
        }
        
        // Buat mata uang baru
        const currencyData = {
          ...req.body,
          tenantId,
          isDefault: req.body.isDefault || false
        };
        
        const newCurrency = await createCurrency(currencyData, (session.user as any).id);
        
        return res.status(201).json({
          success: true,
          data: newCurrency,
          message: 'Currency created successfully'
        });
      
      case 'PUT':
        // Update mata uang
        const { id } = req.body;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Currency ID is required'
          });
        }
        
        const updatedCurrency = await updateCurrency(
          id,
          req.body,
          (session.user as any).id,
          tenantId
        );
        
        return res.status(200).json({
          success: true,
          data: updatedCurrency,
          message: 'Currency updated successfully'
        });
      
      case 'DELETE':
        const currencyId = req.query.id as string;
        
        if (!currencyId) {
          return res.status(400).json({
            success: false,
            error: 'Currency ID is required'
          });
        }
        
        const deleteResult = await deleteCurrency(currencyId, tenantId);
        
        return res.status(200).json({
          success: true,
          data: deleteResult,
          message: 'Currency deleted successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance currency API:', error);
    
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
