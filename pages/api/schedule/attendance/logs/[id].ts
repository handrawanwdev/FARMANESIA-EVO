import type { NextApiRequest, NextApiResponse } from 'next';
import { attendanceBridgeHandler } from '../bridge';
import { parseISO } from 'date-fns';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  return attendanceBridgeHandler(req, res, async (adapter, req, res) => {
    const { 
      query: { id },
      method 
    } = req;
    
    switch (method) {
      case 'GET':
        // Implementasi detail attendance log akan ditambahkan jika diperlukan
        res.status(501).json({ message: 'Not implemented yet' });
        break;
      case 'PUT':
        await updateAttendanceLog(adapter, req, res, id as string);
        break;
      case 'DELETE':
        // Implementasi delete attendance log akan ditambahkan jika diperlukan
        res.status(501).json({ message: 'Not implemented yet' });
        break;
      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
        res.status(405).end(`Method ${method} Not Allowed`);
    }
  });
}

async function updateAttendanceLog(adapter: any, req: NextApiRequest, res: NextApiResponse, id: string) {
  const { checkInTime, checkOutTime, scheduledStartTime, scheduledEndTime, status, notes } = req.body;
  
  if (!id) {
    return res.status(400).json({ message: 'ID diperlukan' });
  }

  try {
    const attendanceLog = await adapter.updateAttendanceLog(id, {
      checkInTime: checkInTime ? parseISO(checkInTime) : undefined,
      checkOutTime: checkOutTime ? parseISO(checkOutTime) : undefined,
      scheduledStartTime: scheduledStartTime ? parseISO(scheduledStartTime) : undefined,
      scheduledEndTime: scheduledEndTime ? parseISO(scheduledEndTime) : undefined,
      status,
      notes
    });

    return res.status(200).json(attendanceLog);
  } catch (error) {
    console.error('Error updating attendance log:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat mengupdate log kehadiran', error: (error as Error).message });
  }
}
