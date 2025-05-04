import { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { getUserSchedules } from '@/server/sequelize/adapters/schedule-adapter';
import { createBridge } from '../bridge';

// Handler untuk mengambil jadwal user berdasarkan ID
async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session || !session.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Pastikan ada tenantId
  const tenantId = (session.user as any).tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  // Ambil id user dari URL
  const { id } = req.query;
  
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    
    // Parameter tambahan
    const { 
      startDate, 
      endDate, 
      limit = '100', 
      offset = '0' 
    } = req.query;
    
    // Konversi parameter ke format yang benar
    const startDateObj = startDate ? new Date(startDate as string) : null;
    const endDateObj = endDate ? new Date(endDate as string) : null;
    const limitNum = parseInt(limit as string);
    const offsetNum = parseInt(offset as string);
    
    // Ambil jadwal user
    const result = await getUserSchedules(
      id,
      tenantId,
      startDateObj,
      endDateObj,
      limitNum,
      offsetNum
    );
    
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Error in user schedules API:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error.message 
    });
  }
}

// Gunakan pola bridge untuk mendukung Prisma dan Sequelize
export default createBridge(handler);
