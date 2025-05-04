import type { NextApiRequest, NextApiResponse } from 'next';
import { attendanceBridgeHandler } from './bridge';
import { parseISO } from 'date-fns';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return attendanceBridgeHandler(req, res, async (adapter, req, res) => {
    const { method } = req;
    
    switch (method) {
      case 'GET':
        await getShiftChanges(adapter, req, res);
        break;
      case 'POST':
        await createShiftChange(adapter, req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${method} Not Allowed`);
    }
  });
}

async function getShiftChanges(adapter: any, req: NextApiRequest, res: NextApiResponse) {
  const { userId, status, startDate, endDate, tenantId } = req.query;
  
  // Validasi parameter
  if (!tenantId) {
    return res.status(400).json({ message: 'tenantId diperlukan' });
  }

  try {
    if (userId) {
      // Mendapatkan perubahan shift berdasarkan user
      const data = await adapter.findShiftChangesByUser(
        tenantId as string,
        userId as string,
        status as string || null
      );
      return res.status(200).json(data);
    } else {
      // Mendapatkan semua perubahan shift
      const data = await adapter.findAllShiftChanges(
        tenantId as string,
        status as string || null,
        startDate ? parseISO(startDate as string) : null,
        endDate ? parseISO(endDate as string) : null
      );
      return res.status(200).json(data);
    }
  } catch (error) {
    console.error('Error getting shift changes:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data perubahan shift', error: (error as Error).message });
  }
}

async function createShiftChange(adapter: any, req: NextApiRequest, res: NextApiResponse) {
  const { userId, originalScheduleId, newScheduleId, reason, tenantId } = req.body;
  
  // Validasi parameter
  if (!userId || !originalScheduleId || !tenantId) {
    return res.status(400).json({ message: 'userId, originalScheduleId, dan tenantId diperlukan' });
  }

  try {
    const shiftChange = await adapter.createShiftChange({
      userId,
      originalScheduleId,
      newScheduleId,
      reason,
      tenantId
    });

    return res.status(201).json(shiftChange);
  } catch (error) {
    console.error('Error creating shift change:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat membuat perubahan shift', error: (error as Error).message });
  }
}
