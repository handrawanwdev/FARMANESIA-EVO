import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { 
  getScheduleExchangeById, 
  updateScheduleExchangeStatus, 
  deleteScheduleExchange 
} from '@/server/sequelize/adapters/schedule-adapter';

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

  // Ambil ID dari parameter URL
  const { id } = req.query;
  
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Exchange ID is required' });
  }

  try {
    switch (req.method) {
      case 'GET':
        // Mendapatkan detail pertukaran jadwal berdasarkan ID
        const exchange = await getScheduleExchangeById(id, tenantId);
        return res.status(200).json(exchange);

      case 'PATCH':
        // Memperbarui status pertukaran jadwal
        const { status, rejectionReason } = req.body;
        
        // Validasi input
        if (!status) {
          return res.status(400).json({ error: 'Status is required' });
        }
        
        // Validasi status
        if (!['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
          return res.status(400).json({ error: `Invalid status: ${status}` });
        }
        
        const updatedExchange = await updateScheduleExchangeStatus(id, tenantId, { 
          status, 
          rejectionReason 
        });
        
        return res.status(200).json(updatedExchange);

      case 'DELETE':
        // Menghapus pertukaran jadwal
        const result = await deleteScheduleExchange(id, tenantId);
        return res.status(200).json(result);

      default:
        return res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (error) {
    console.error(`Error in schedule exchange API (ID: ${id}):`, error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}
