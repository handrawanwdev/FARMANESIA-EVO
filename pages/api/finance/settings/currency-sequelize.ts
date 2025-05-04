import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Finance Currency API - Implementasi Sequelize
 * Endpoint untuk mendapatkan, menambah, mengupdate, dan menghapus mata uang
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
      saveCurrency,
      deleteCurrency 
    } = require('../../../../server/sequelize/adapters/finance-settings-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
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
        if (!req.body) {
          return res.status(400).json({
            success: false,
            error: 'Request body is required'
          });
        }
        
        if (!req.body.code || !req.body.name) {
          return res.status(400).json({
            success: false,
            error: 'Currency code and name are required'
          });
        }
        
        const currencyData = {
          ...req.body,
          tenantId
        };
        
        const newCurrency = await saveCurrency(
          currencyData,
          (session.user as any).id
        );
        
        return res.status(201).json({
          success: true,
          data: newCurrency,
          message: 'Currency created successfully'
        });
      
      case 'PUT':
        if (!req.body || !req.body.id) {
          return res.status(400).json({
            success: false,
            error: 'Currency ID is required'
          });
        }
        
        const updatedCurrency = await saveCurrency(
          {
            ...req.body,
            tenantId
          },
          (session.user as any).id
        );
        
        return res.status(200).json({
          success: true,
          data: updatedCurrency,
          message: 'Currency updated successfully'
        });
      
      case 'DELETE':
        const id = req.query.id as string;
        
        if (!id) {
          return res.status(400).json({
            success: false,
            error: 'Currency ID is required'
          });
        }
        
        const result = await deleteCurrency(id, tenantId);
        
        return res.status(200).json({
          success: true,
          message: 'Currency deleted successfully',
          data: result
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
    
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}
