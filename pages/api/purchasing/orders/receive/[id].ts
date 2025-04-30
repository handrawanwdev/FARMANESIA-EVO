import { NextApiRequest, NextApiResponse } from 'next';
import PurchasingService from '../../../../../services/purchasingService';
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
    
    // POST - Receive items for a purchase order
    if (req.method === 'POST') {
      const data = req.body;
      
      if (!data.items || !data.items.length) {
        return res.status(400).json({ error: 'Invalid request. Items are required.' });
      }
      
      if (!data.receivedBy) {
        data.receivedBy = session.user.name || session.user.email;
      }
      
      if (!data.receivedAt) {
        data.receivedAt = new Date();
      }
      
      const updatedOrder = await purchasingService.receivePurchaseOrder(id, data, tenantId);
      return res.status(200).json(updatedOrder);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/orders/receive/[id] API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
