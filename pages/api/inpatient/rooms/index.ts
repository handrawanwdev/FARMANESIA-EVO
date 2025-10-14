import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { Room } from '@/types/inpatient';

// Mock data for rooms
const mockRooms: Room[] = [
  {
    id: 'room-1',
    number: '101',
    name: 'Ruang Melati 1',
    type: 'standard',
    capacity: 4,
    occupiedBeds: 2,
    availableBeds: 2,
    facilities: ['AC', 'TV', 'Kamar Mandi Dalam'],
    status: 'active'
  },
  {
    id: 'room-2',
    number: '102',
    name: 'Ruang Melati 2',
    type: 'vip',
    capacity: 2,
    occupiedBeds: 1,
    availableBeds: 1,
    facilities: ['AC', 'TV', 'Kulkas', 'Sofa', 'Kamar Mandi Dalam'],
    status: 'active'
  },
  {
    id: 'room-3',
    number: '103',
    name: 'Ruang Mawar 1',
    type: 'icu',
    capacity: 6,
    occupiedBeds: 4,
    availableBeds: 2,
    facilities: ['Ventilator', 'Monitor Jantung', 'Defibrillator', 'AC'],
    status: 'active'
  },
  {
    id: 'room-4',
    number: '104',
    name: 'Ruang Isolasi 1',
    type: 'isolation',
    capacity: 1,
    occupiedBeds: 0,
    availableBeds: 1,
    facilities: ['Tekanan Negatif', 'HEPA Filter', 'Airlock'],
    status: 'maintenance'
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    switch (req.method) {
      case 'GET':
        return handleGetRooms(req, res);
      case 'POST':
        return handleCreateRoom(req, res);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
  } catch (error) {
    console.error('Inpatient rooms API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetRooms(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { type, status } = req.query;
    
    let filteredRooms = [...mockRooms];
    
    // Filter by room type
    if (type && typeof type === 'string') {
      filteredRooms = filteredRooms.filter(room => room.type === type);
    }
    
    // Filter by status
    if (status && typeof status === 'string') {
      filteredRooms = filteredRooms.filter(room => room.status === status);
    }
    
    return res.status(200).json({
      success: true,
      data: filteredRooms,
      meta: {
        total: filteredRooms.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch rooms',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleCreateRoom(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { number, name, type, capacity, facilities } = req.body;
    
    // Validate required fields
    if (!number || !name || !type || !capacity) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['number', 'name', 'type', 'capacity']
      });
    }
    
    // Check if room number already exists
    const existingRoom = mockRooms.find(room => room.number === number);
    if (existingRoom) {
      return res.status(409).json({ 
        error: 'Room number already exists',
        roomNumber: number
      });
    }
    
    // Create new room
    const newRoom: Room = {
      id: `room-${Date.now()}`,
      number,
      name,
      type,
      capacity,
      occupiedBeds: 0,
      availableBeds: capacity,
      facilities: facilities || [],
      status: 'active'
    };
    
    // In a real implementation, this would be saved to database
    mockRooms.push(newRoom);
    
    return res.status(201).json({
      success: true,
      data: newRoom,
      message: 'Room created successfully'
    });
  } catch (error) {
    console.error('Error creating room:', error);
    return res.status(500).json({ 
      error: 'Failed to create room',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
