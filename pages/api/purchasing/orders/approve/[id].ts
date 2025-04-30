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

    // Only managers can approve purchase orders
    if (!['ADMIN', 'MANAGER'].includes(session.user.role as string)) {
      return res.status(403).json({ error: 'Forbidden. Only managers can approve purchase orders.' });
    }

    const tenantId = session.user.tenantId as string;
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid purchase order ID' });
    }
    
    // POST - Approve purchase order
    if (req.method === 'POST') {
      const data = req.body;
      
      if (!data.approvedBy) {
        data.approvedBy = session.user.name || session.user.email;
      }
      
      const approved = true; // This endpoint is for approval
      const updatedOrder = await purchasingService.approvePurchaseOrder(id, data, approved, tenantId);
      return res.status(200).json(updatedOrder);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/orders/approve/[id] API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
