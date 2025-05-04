import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { getScheduleExchanges, createScheduleExchange } from '@/server/sequelize/adapters/schedule-adapter';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Pastikan ada tenantId
  const tenantId = session.user.tenantId;
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  try {
    switch (req.method) {
      case 'GET':
        // Mendapatkan daftar pertukaran jadwal
        const { status, userId, limit, offset } = req.query;
        
        const result = await getScheduleExchanges(
          tenantId, 
          status as string || null,
          userId as string || null,
          parseInt(limit as string) || 100,
          parseInt(offset as string) || 0
        );

        return res.status(200).json(result);

      case 'POST':
        // Membuat permintaan pertukaran jadwal baru
        const { 
          originalScheduleId, 
          proposedScheduleId, 
          requesterId, 
          requesteeId, 
          reason, 
          notes 
        } = req.body;

        // Validasi input
        if (!originalScheduleId || !requesterId || !requesteeId) {
          return res.status(400).json({ 
            error: 'Original schedule ID, requester ID, and requestee ID are required' 
          });
        }

        const exchange = await createScheduleExchange({
          originalScheduleId,
          proposedScheduleId,
          requesterId,
          requesteeId,
          reason,
          notes,
          tenantId
        });

        return res.status(201).json(exchange);

      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error in schedule exchanges API:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}
