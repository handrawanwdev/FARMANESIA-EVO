import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk API Purchase Orders
 * Mengalihkan request ke implementasi Prisma atau Sequelize berdasarkan flag USE_SEQUELIZE
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Parameter untuk pagination dan filtering
    const { 
      limit = 100, 
      offset = 0, 
      supplierId = '',
      status = '',
      startDate = '',
      endDate = '',
      id = '' 
    } = req.query;

    // Cek penggunaan Sequelize
    const useSequelize = process.env.USE_SEQUELIZE === 'true';
    
    if (useSequelize) {
      // Arahkan ke implementasi Sequelize
      console.log('[Purchase Orders API] Menggunakan Sequelize Adapter');
      
      const { getPurchaseOrders, getPurchaseOrderById } = require('../../../../server/sequelize/adapters/purchasing-adapter');
      
      // Jika ID disediakan, dapatkan purchase order berdasarkan ID
      if (id) {
        const purchaseOrder = await getPurchaseOrderById(id, tenantId);
        
        return res.status(200).json({
          purchaseOrder,
          success: true,
          adapter: 'sequelize'
        });
      }
      
      // Jika tidak, dapatkan semua purchase orders dengan filter
      const purchaseOrders = await getPurchaseOrders(
        tenantId, 
        Number(limit), 
        Number(offset), 
        { 
          supplierId: supplierId as string,
          status: status as string,
          startDate: startDate as string,
          endDate: endDate as string
        }
      );
      
      return res.status(200).json({
        purchaseOrders,
        success: true,
        adapter: 'sequelize',
        total: purchaseOrders.length,
        pagination: {
          limit: Number(limit),
          offset: Number(offset),
          hasMore: purchaseOrders.length === Number(limit)
        }
      });
    } else {
      // Arahkan ke implementasi Prisma (default)
      console.log('[Purchase Orders API] Menggunakan Prisma');
      const prismaHandler = require('../orders').default;
      return prismaHandler(req, res);
    }
  } catch (err: any) {
    console.error('Error handling purchase orders request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false,
      purchaseOrders: []
    });
  }
}
