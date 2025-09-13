import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { BedAvailabilityRequest, BedAvailabilityResponse } from '@/types/referral';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }

    return handleBedAvailabilityCheck(req, res);
  } catch (error) {
    console.error('Bed availability API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleBedAvailabilityCheck(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { roomType, urgency, specialRequirements, genderPreference } = req.body as BedAvailabilityRequest;
    
    // In a real implementation, this would query the database
    // For now, return mock data based on room type
    const mockAvailableBeds = [
      {
        roomId: 'room-1',
        roomName: 'Ruang Melati 1',
        bedId: 'bed-2',
        bedNumber: 'A2',
        roomType: roomType || 'standard',
        facilities: ['AC', 'TV', 'Kamar Mandi Dalam'],
        estimatedCost: roomType === 'vip' ? 750000 : roomType === 'icu' ? 1200000 : 350000
      },
      {
        roomId: 'room-2',
        roomName: 'Ruang Mawar 2',
        bedId: 'bed-6',
        bedNumber: 'B1',
        roomType: roomType || 'standard',
        facilities: ['AC', 'TV', 'Kulkas'],
        estimatedCost: roomType === 'vip' ? 800000 : roomType === 'icu' ? 1300000 : 400000
      }
    ];

    const response: BedAvailabilityResponse = {
      availableBeds: mockAvailableBeds,
      waitingList: mockAvailableBeds.length === 0 ? {
        position: 3,
        estimatedWaitTime: '2-4 jam'
      } : undefined
    };
    
    return res.status(200).json({
      success: true,
      data: response,
      meta: {
        requestedRoomType: roomType,
        urgency,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error checking bed availability:', error);
    return res.status(500).json({ 
      error: 'Failed to check bed availability',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
