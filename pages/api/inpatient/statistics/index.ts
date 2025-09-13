import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { WardStatistics } from '@/types/inpatient';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }

    return handleGetStatistics(req, res);
  } catch (error) {
    console.error('Inpatient statistics API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetStatistics(req: NextApiRequest, res: NextApiResponse) {
  try {
    // In a real implementation, this would calculate from database
    const statistics: WardStatistics = {
      totalRooms: 12,
      totalBeds: 48,
      occupiedBeds: 32,
      availableBeds: 16,
      occupancyRate: 66.7,
      admissionsToday: 5,
      dischargesToday: 3,
      criticalPatients: 2,
      averageLengthOfStay: 4.2
    };
    
    return res.status(200).json({
      success: true,
      data: statistics,
      meta: {
        timestamp: new Date().toISOString(),
        calculatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch statistics',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
