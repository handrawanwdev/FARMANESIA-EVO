import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import * as scheduleAdapter from '@/server/sequelize/adapters/schedule-adapter';

// Definisikan tipe responder untuk memproses respons API
type ApiResponder = (req: NextApiRequest, res: NextApiResponse) => Promise<void>;

/**
 * Bridge untuk API pertukaran jadwal
 * Menggunakan implementasi Sequelize
 * Migrasi dari Prisma ke Sequelize selesai
 */
const createBridge = (apiHandler: ApiResponder): ApiResponder => {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    // Selalu menggunakan Sequelize adapter
    console.log('[Schedule Exchanges API] Menggunakan Sequelize Adapter');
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
  const tenantId = (session.user as any).tenantId as string;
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
      // Operasi pada koleksi pertukaran jadwal
      switch (req.method) {
        case 'GET':
          const { status, user_id, limit = 10, offset = 0 } = req.query;
          
          // Cek jika ini adalah permintaan untuk jadwal user tertentu
          if (user_id) {
            const userId = user_id as string;
            
            // Mendapatkan permintaan pertukaran yang dibuat oleh user
            const myExchanges = await scheduleAdapter.getUserScheduleExchangeRequests(
              userId,
              tenantId,
              status ? status as string : null,
              Number(limit),
              Number(offset)
            );
            
            // Mendapatkan permintaan pertukaran yang ditujukan pada user
            const requestedExchanges = await scheduleAdapter.getUserScheduleExchangeResponses(
              userId,
              tenantId,
              status ? status as string : null,
              Number(limit),
              Number(offset)
            );
            
            return res.status(200).json({ myExchanges, requestedExchanges });
          } else {
            const result = await scheduleAdapter.getScheduleExchanges(
              tenantId, 
              status ? status as string : null,
              null,
              Number(limit),
              Number(offset)
            );

            return res.status(200).json(result);
          }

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
  } catch (err) {
    console.error('Error in schedule exchanges API:', err);
    return res.status(500).json({ 
      error: 'Internal Server Error', 
      message: err instanceof Error ? err.message : 'Unknown error occurred' 
    });
  }
};

export default createBridge(exchangesApiHandler);
