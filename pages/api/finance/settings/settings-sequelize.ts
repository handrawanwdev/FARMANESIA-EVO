import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Finance Settings API - Implementasi Sequelize
 * Endpoint untuk mendapatkan dan mengupdate pengaturan keuangan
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
      getFinanceSettings, 
      updateFinanceSettings 
    } = require('../../../../server/sequelize/adapters/finance-settings-adapter');
    
    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        const settings = await getFinanceSettings(tenantId);
        
        return res.status(200).json({
          success: true,
          data: settings,
          theme: {
            primary: '#ef4444',    // Merah
            secondary: '#f97316',  // Oranye
            gradient: 'from-red-600 to-orange-500'
          }
        });
      
      case 'PUT':
        if (!req.body) {
          return res.status(400).json({
            success: false,
            error: 'Request body is required'
          });
        }
        
        const updatedSettings = await updateFinanceSettings(
          tenantId,
          req.body,
          (session.user as any).id
        );
        
        return res.status(200).json({
          success: true,
          data: updatedSettings,
          message: 'Finance settings updated successfully'
        });
      
      default:
        res.setHeader('Allow', ['GET', 'PUT']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    console.error('Error in finance settings API:', error);
    
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message
    });
  }
}
