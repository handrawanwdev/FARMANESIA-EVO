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
        await getAttendanceLogs(adapter, req, res);
        break;
      case 'POST':
        await createAttendanceLog(adapter, req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).end(`Method ${method} Not Allowed`);
    }
  });
}

async function getAttendanceLogs(adapter: any, req: NextApiRequest, res: NextApiResponse) {
  const { startDate, endDate, userId, summary, tenantId } = req.query;
  
  // Validasi parameter
  if (!startDate || !endDate || !tenantId) {
    return res.status(400).json({ message: 'startDate, endDate, dan tenantId diperlukan' });
  }

  try {
    if (summary === 'true') {
      // Mendapatkan ringkasan kehadiran
      const data = await adapter.getAttendanceSummary(
        tenantId as string,
        parseISO(startDate as string),
        parseISO(endDate as string)
      );
      return res.status(200).json(data);
    } else if (userId) {
      // Mendapatkan log kehadiran per user
      const data = await adapter.findAttendanceLogsByUser(
        tenantId as string,
        userId as string,
        parseISO(startDate as string),
        parseISO(endDate as string)
      );
      return res.status(200).json(data);
    } else {
      // Mendapatkan semua log kehadiran
      const data = await adapter.findAttendanceLogsByDate(
        tenantId as string,
        parseISO(startDate as string),
        parseISO(endDate as string)
      );
      return res.status(200).json(data);
    }
  } catch (error) {
    console.error('Error getting attendance logs:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat mengambil data kehadiran', error: (error as Error).message });
  }
}

async function createAttendanceLog(adapter: any, req: NextApiRequest, res: NextApiResponse) {
  const { userId, scheduleId, date, checkInTime, checkOutTime, scheduledStartTime, scheduledEndTime, status, notes, tenantId } = req.body;
  
  // Validasi parameter
  if (!userId || !date || !tenantId) {
    return res.status(400).json({ message: 'userId, date, dan tenantId diperlukan' });
  }

  try {
    const attendanceLog = await adapter.createAttendanceLog({
      userId,
      scheduleId,
      date: parseISO(date),
      checkInTime: checkInTime ? parseISO(checkInTime) : null,
      checkOutTime: checkOutTime ? parseISO(checkOutTime) : null,
      scheduledStartTime: scheduledStartTime ? parseISO(scheduledStartTime) : null,
      scheduledEndTime: scheduledEndTime ? parseISO(scheduledEndTime) : null,
      status,
      notes,
      tenantId
    });

    return res.status(201).json(attendanceLog);
  } catch (error) {
    console.error('Error creating attendance log:', error);
    return res.status(500).json({ message: 'Terjadi kesalahan saat membuat log kehadiran', error: (error as Error).message });
  }
}
