import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { 
  getUserScheduleExchangeRequests, 
  getUserScheduleExchangeResponses 
} from '@/server/sequelize/adapters/schedule-adapter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Pastikan ada tenantId dan userId
  const tenantId = session.user.tenantId;
  const userId = session.user.id;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    
    // Ambil tipe dari query parameter
    const { type, status, limit, offset } = req.query;
    
    // Berdasarkan tipe, ambil permintaan atau respons
    if (type === 'requests') {
      // Permintaan yang dibuat oleh user (sebagai requester)
      const result = await getUserScheduleExchangeRequests(
        userId,
        tenantId,
        status as string || null,
        parseInt(limit as string) || 100,
        parseInt(offset as string) || 0
      );
      
      return res.status(200).json(result);
    } else if (type === 'responses') {
      // Permintaan yang diterima oleh user (sebagai requestee)
      const result = await getUserScheduleExchangeResponses(
        userId,
        tenantId,
        status as string || null,
        parseInt(limit as string) || 100,
        parseInt(offset as string) || 0
      );
      
      return res.status(200).json(result);
    } else {
      // Tipe tidak valid
      return res.status(400).json({ error: 'Invalid type, must be "requests" or "responses"' });
    }
  } catch (error) {
    console.error('Error in schedule exchanges user API:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}
