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
    
    // GET - List defecta items
    if (req.method === 'GET') {
      const { status, priority, search } = req.query;
      
      const filters: any = {};
      if (status) filters.status = status;
      if (priority) filters.priority = priority;
      if (search) filters.search = search as string;
      
      const defectaItems = await purchasingService.getDefectaItems(tenantId, filters);
      return res.status(200).json(defectaItems);
    }
    
    // POST - Create new defecta item
    if (req.method === 'POST') {
      const data = req.body;
      
      if (!data.productId || !data.productName) {
        return res.status(400).json({ error: 'Invalid request data. Required fields missing.' });
      }
      
      const defectaItem = await purchasingService.createDefectaItem(data, tenantId);
      return res.status(201).json(defectaItem);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/defecta API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
