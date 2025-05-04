import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import * as scheduleAdapter from '@/server/sequelize/adapters/schedule-adapter';

// Definisikan tipe responder untuk memproses respons API
type ApiResponder = (req: NextApiRequest, res: NextApiResponse) => Promise<void>;

// Bridge untuk memanggil implementasi yang tepat berdasarkan flag USE_SEQUELIZE
const createBridge = (apiHandler: ApiResponder): ApiResponder => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // Toggle implementasi dapat dilakukan di sini jika diperlukan
    // Selanjutnya panggil API handler yang sebenarnya
    return apiHandler(req, res);
  };
};

// Handler untuk API pertukaran jadwal
const exchangesApiHandler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getSession({ req });

  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Pastikan ada tenantId
  const tenantId = session.user.tenantId as string;
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  try {
    // Periksa apakah ini adalah operasi untuk satu item atau koleksi
    const { id } = req.query;

    if (id && typeof id === 'string') {
      // Operasi untuk satu item pertukaran jadwal
      switch (req.method) {
        case 'GET':
          const exchange = await scheduleAdapter.getScheduleExchangeById(id, tenantId);
          return res.status(200).json(exchange);

        case 'PATCH':
          const { status, rejectionReason } = req.body;
          
          if (!status) {
            return res.status(400).json({ error: 'Status is required' });
          }
          
          if (!['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].includes(status)) {
            return res.status(400).json({ error: `Invalid status: ${status}` });
          }
          
          const updatedExchange = await scheduleAdapter.updateScheduleExchangeStatus(id, tenantId, { 
            status, 
            rejectionReason 
          });
          
          return res.status(200).json(updatedExchange);

        case 'DELETE':
          const result = await scheduleAdapter.deleteScheduleExchange(id, tenantId);
          return res.status(200).json(result);

        default:
          return res.status(405).json({ error: 'Method not allowed' });
      }
    } else {
      // Operasi untuk koleksi pertukaran jadwal
      switch (req.method) {
        case 'GET':
          const { status, userId, limit, offset } = req.query;
          
          const result = await scheduleAdapter.getScheduleExchanges(
            tenantId, 
            status as string || null,
            userId as string || null,
            parseInt(limit as string) || 100,
            parseInt(offset as string) || 0
          );

          return res.status(200).json(result);

        case 'POST':
          const { 
            originalScheduleId, 
            proposedScheduleId, 
            requesterId, 
            requesteeId, 
            reason, 
            notes 
          } = req.body;

          if (!originalScheduleId || !requesterId || !requesteeId) {
            return res.status(400).json({ 
              error: 'Original schedule ID, requester ID, and requestee ID are required' 
            });
          }

          const newExchange = await scheduleAdapter.createScheduleExchange({
            originalScheduleId,
            proposedScheduleId,
            requesterId,
            requesteeId,
            reason,
            notes,
            tenantId
          });

          return res.status(201).json(newExchange);

        default:
          return res.status(405).json({ error: 'Method not allowed' });
      }
    }
  } catch (error) {
    console.error('Error in schedule exchanges bridge API:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

export default createBridge(exchangesApiHandler);
