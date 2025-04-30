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
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid purchase order ID' });
    }
    
    // GET - Retrieve purchase order by ID
    if (req.method === 'GET') {
      const purchaseOrder = await purchasingService.getPurchaseOrderById(id, tenantId);
      
      if (!purchaseOrder) {
        return res.status(404).json({ error: 'Purchase order not found' });
      }
      
      return res.status(200).json(purchaseOrder);
    }
    
    // PUT - Update purchase order
    if (req.method === 'PUT') {
      const data = req.body;
      const updatedBy = session.user.name || session.user.email;
      
      const updatedOrder = await purchasingService.updatePurchaseOrder(id, data, tenantId, updatedBy);
      return res.status(200).json(updatedOrder);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/orders/[id] API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
