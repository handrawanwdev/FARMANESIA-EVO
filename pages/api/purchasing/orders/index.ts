import { NextApiRequest, NextApiResponse } from 'next';
import PurchasingService from '../../../../services/purchasingService';
import { getServerSession } from 'next-auth';

const purchasingService = new PurchasingService();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate
    const session = await getServerSession(req, res);
    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tenantId = session.user.tenantId as string;
    
    // GET - List purchase orders
    if (req.method === 'GET') {
      // Parse query parameters
      const { status, supplierId, fromDate, toDate, search } = req.query;

      const filters: any = {};
      if (status) filters.status = status;
      if (supplierId) filters.supplierId = supplierId as string;
      if (fromDate) filters.fromDate = new Date(fromDate as string);
      if (toDate) filters.toDate = new Date(toDate as string);
      if (search) filters.search = search as string;

      const purchaseOrders = await purchasingService.getPurchaseOrders(tenantId, filters);
      return res.status(200).json(purchaseOrders);
    }
    
    // POST - Create new purchase order
    if (req.method === 'POST') {
      const data = req.body;
      
      if (!data.supplierId || !data.items || !data.items.length) {
        return res.status(400).json({ error: 'Invalid request data. Required fields missing.' });
      }
      
      const purchaseOrder = await purchasingService.createPurchaseOrder(data, tenantId);
      return res.status(201).json(purchaseOrder);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/orders API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
