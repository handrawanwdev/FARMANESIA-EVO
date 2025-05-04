import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

/**
 * Bridge handler untuk API Purchase Orders
 * Implementasi dengan Sequelize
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
      searchQuery = ''
    } = req.query;

    // Import function dari Sequelize adapter
    const { 
      getPurchaseOrders,
      getPurchaseOrderById,
      createPurchaseOrder,
      updatePurchaseOrderStatus
    } = require('../../../../server/sequelize/adapters/purchasing-adapter');

    // Handle berbagai request berdasarkan HTTP method
    if (req.method === 'GET') {
      // Jika ada ID spesifik, ambil satu PO
      if (req.query.id) {
        const purchaseOrder = await getPurchaseOrderById(req.query.id as string, tenantId);
        
        if (!purchaseOrder) {
          return res.status(404).json({ error: 'Purchase order not found' });
        }
        
        return res.status(200).json({
          purchaseOrder,
          success: true,
          adapter: 'sequelize'
        });
      }
      
      // Jika tidak ada ID, ambil daftar PO dengan filter
      const purchaseOrders = await getPurchaseOrders(
        tenantId,
        Number(limit),
        Number(offset),
        {
          supplierId: supplierId as string || undefined,
          status: status as string || undefined,
          startDate: startDate as string || undefined,
          endDate: endDate as string || undefined,
          searchQuery: searchQuery as string || undefined
        }
      );
      
      return res.status(200).json({
        ...purchaseOrders,
        success: true,
        adapter: 'sequelize'
      });
    } else if (req.method === 'POST') {
      // Buat purchase order baru
      const poData = {
        ...req.body,
        tenantId
      };
      
      const purchaseOrder = await createPurchaseOrder(poData);
      
      return res.status(201).json({
        purchaseOrder,
        success: true,
        adapter: 'sequelize'
      });
    } else if (req.method === 'PATCH') {
      // Update status purchase order
      if (!req.query.id) {
        return res.status(400).json({ error: 'Purchase order ID is required' });
      }
      
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: 'Status is required' });
      }
      
      const purchaseOrder = await updatePurchaseOrderStatus(
        req.query.id as string,
        status,
        tenantId
      );
      
      return res.status(200).json({
        purchaseOrder,
        success: true,
        adapter: 'sequelize'
      });
    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err: any) {
    console.error('Error handling purchase orders request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}
