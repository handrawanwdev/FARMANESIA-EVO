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
    
    // GET - Get supplier analytics
    if (req.method === 'GET') {
      const { supplierId } = req.query;
      
      const analytics = await purchasingService.getSupplierAnalytics(
        tenantId, 
        typeof supplierId === 'string' ? supplierId : undefined
      );
      
      return res.status(200).json(analytics);
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
    
  } catch (error: any) {
    console.error('Error in purchasing/analytics/suppliers API:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
}
