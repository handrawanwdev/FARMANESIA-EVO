import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Bridge handler untuk API Schedule
 * Implementasi dengan Sequelize
 */

// Tipe untuk handler API
export type ApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<void | NextApiResponse>;

/**
 * Fungsi untuk membuat bridge antara implementasi Prisma dan Sequelize
 * @param handler Handler API yang akan dibungkus
 */
export function createBridge(handler: ApiHandler): ApiHandler {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      // Selalu gunakan implementasi Sequelize
      console.log('[Schedule API] Menggunakan Sequelize Adapter');
      return handler(req, res);
    } catch (err: any) {
      console.error('Error in bridge handler:', err);
      return res.status(500).json({
        error: 'Internal Server Error',
        message: err.message,
        success: false
      });
    }
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    
    const tenantId = (session?.user as any)?.tenantId;
    const userId = (session?.user as any)?.id;
    
    if (!tenantId) {
      return res.status(400).json({ error: 'Tenant ID is required' });
    }

    // Selalu menggunakan Sequelize
    console.log('[Schedule API] Menggunakan Sequelize Adapter');
    return handleSequelizeRequest(req, res, tenantId, userId);
  } catch (err: any) {
    console.error('Error handling schedule request:', err);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
      success: false
    });
  }
}

// Define types for the adapter functions
interface ScheduleAdapter {
  getSchedules: (tenantId: string, startDate: string, endDate: string, userId: string | null, type: string | null, limit: number, offset: number) => Promise<any>;
  getScheduleById: (id: string, tenantId: string) => Promise<any>;
  createSchedule: (scheduleData: any) => Promise<any>;
  updateSchedule: (id: string, updateData: any, tenantId: string) => Promise<any>;
  deleteSchedule: (id: string, tenantId: string) => Promise<any>;
  getScheduleStatistics: (tenantId: string, period: string) => Promise<any>;
  getUserSchedules: (userId: string, tenantId: string, startDate: string, endDate: string, limit: number, offset: number) => Promise<any>;
}

async function handleSequelizeRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string
) {
  // Import schedule adapter
  const {
    getSchedules,
    getScheduleById,
    createSchedule,
    updateSchedule,
    deleteSchedule,
    getScheduleStatistics,
    getUserSchedules
  }: ScheduleAdapter = require('../../../server/sequelize/adapters/schedule-adapter');

  // Handle based on HTTP method
  if (req.method === 'GET') {
    return handleGetRequest(req, res, tenantId, userId, { 
      getSchedules, 
      getScheduleById, 
      getScheduleStatistics, 
      getUserSchedules 
    });
  } else if (req.method === 'POST') {
    return handlePostRequest(req, res, tenantId, userId, { createSchedule });
  } else if (req.method === 'PUT') {
    return handlePutRequest(req, res, tenantId, userId, { updateSchedule });
  } else if (req.method === 'DELETE') {
    return handleDeleteRequest(req, res, tenantId, userId, { deleteSchedule });
  } else {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
}

async function handleGetRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string,
  { getSchedules, getScheduleById, getScheduleStatistics, getUserSchedules }: Pick<ScheduleAdapter, 'getSchedules' | 'getScheduleById' | 'getScheduleStatistics' | 'getUserSchedules'>
) {
  const { 
    id, 
    start_date, 
    end_date, 
    user_id, 
    type,
    limit = 100, 
    offset = 0, 
    statistics = '',
    my_schedules = ''
  } = req.query;

  // Jika meminta statistik jadwal
  if (statistics === 'true') {
    const period = req.query.period as string || 'week';
    const stats = await getScheduleStatistics(tenantId, period);
    return res.status(200).json({
      ...stats,
      success: true,
      adapter: 'sequelize'
    });
  }

  // Jika meminta jadwal untuk user yang sedang login
  if (my_schedules === 'true') {
    const result = await getUserSchedules(
      userId, 
      tenantId, 
      start_date as string, 
      end_date as string,
      Number(limit), 
      Number(offset)
    );
    
    return res.status(200).json({
      ...result,
      success: true,
      adapter: 'sequelize',
      pagination: {
        limit: Number(limit),
        offset: Number(offset)
      }
    });
  }

  // Jika meminta jadwal spesifik berdasarkan ID
  if (id) {
    const schedule = await getScheduleById(id as string, tenantId);
    
    if (!schedule) {
      return res.status(404).json({ error: 'Schedule not found' });
    }
    
    return res.status(200).json({
      schedule,
      success: true,
      adapter: 'sequelize'
    });
  }

  // Jika meminta daftar jadwal
  const result = await getSchedules(
    tenantId, 
    start_date as string, 
    end_date as string,
    user_id as string || null, 
    type as string || null,
    Number(limit), 
    Number(offset)
  );
  
  return res.status(200).json({
    ...result,
    success: true,
    adapter: 'sequelize',
    pagination: {
      limit: Number(limit),
      offset: Number(offset)
    }
  });
}

async function handlePostRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string,
  { createSchedule }: Pick<ScheduleAdapter, 'createSchedule'>
) {
  const scheduleData = {
    ...req.body,
    tenantId,
    createdBy: userId,
    // Jika tidak ada userId di body, gunakan current user sebagai owner
    userId: req.body.userId || userId
  };
  
  const schedule = await createSchedule(scheduleData);
  
  return res.status(201).json({
    schedule,
    success: true,
    adapter: 'sequelize',
    message: 'Schedule created successfully'
  });
}

async function handlePutRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string,
  { updateSchedule }: Pick<ScheduleAdapter, 'updateSchedule'>
) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Schedule ID is required' });
  }
  
  const updateData = req.body;
  
  const schedule = await updateSchedule(id as string, updateData, tenantId);
  
  return res.status(200).json({
    schedule,
    success: true,
    adapter: 'sequelize',
    message: 'Schedule updated successfully'
  });
}

async function handleDeleteRequest(
  req: NextApiRequest, 
  res: NextApiResponse, 
  tenantId: string,
  userId: string,
  { deleteSchedule }: Pick<ScheduleAdapter, 'deleteSchedule'>
) {
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Schedule ID is required' });
  }
  
  await deleteSchedule(id as string, tenantId);
  
  return res.status(200).json({
    success: true,
    adapter: 'sequelize',
    message: 'Schedule deleted successfully'
  });
}
