import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { Bed } from '@/types/inpatient';

// Mock data for beds
const mockBeds: Bed[] = [
  {
    id: 'bed-1',
    roomId: 'room-1',
    number: 'A1',
    type: 'standard',
    position: 'window',
    status: 'occupied',
    patientId: 'patient-1',
    admissionId: 'admission-1',
    equipment: ['Monitor', 'Infus Stand'],
    notes: null
  },
  {
    id: 'bed-2',
    roomId: 'room-1',
    number: 'A2',
    type: 'standard',
    position: 'door',
    status: 'available',
    patientId: null,
    admissionId: null,
    equipment: ['Monitor'],
    notes: null
  },
  {
    id: 'bed-3',
    roomId: 'room-1',
    number: 'B1',
    type: 'standard',
    position: 'middle',
    status: 'occupied',
    patientId: 'patient-2',
    admissionId: 'admission-2',
    equipment: ['Monitor', 'Infus Stand', 'Oksigen'],
    notes: 'Pasien memerlukan observasi ketat'
  },
  {
    id: 'bed-4',
    roomId: 'room-1',
    number: 'B2',
    type: 'standard',
    position: 'window',
    status: 'cleaning',
    patientId: null,
    admissionId: null,
    equipment: ['Monitor'],
    notes: 'Sedang dibersihkan setelah pasien pulang'
  },
  {
    id: 'bed-5',
    roomId: 'room-2',
    number: 'VIP1',
    type: 'electric',
    position: 'window',
    status: 'occupied',
    patientId: 'patient-3',
    admissionId: 'admission-3',
    equipment: ['Monitor', 'TV', 'Kulkas', 'Sofa'],
    notes: null
  },
  {
    id: 'bed-6',
    roomId: 'room-2',
    number: 'VIP2',
    type: 'electric',
    position: 'door',
    status: 'available',
    patientId: null,
    admissionId: null,
    equipment: ['Monitor', 'TV', 'Kulkas'],
    notes: null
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
        return handleGetBeds(req, res);
      case 'POST':
        return handleCreateBed(req, res);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
  } catch (error) {
    console.error('Inpatient beds API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetBeds(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { roomId, status, type } = req.query;
    
    let filteredBeds = [...mockBeds];
    
    // Filter by room ID
    if (roomId && typeof roomId === 'string') {
      filteredBeds = filteredBeds.filter(bed => bed.roomId === roomId);
    }
    
    // Filter by status
    if (status && typeof status === 'string') {
      filteredBeds = filteredBeds.filter(bed => bed.status === status);
    }
    
    // Filter by type
    if (type && typeof type === 'string') {
      filteredBeds = filteredBeds.filter(bed => bed.type === type);
    }
    
    return res.status(200).json({
      success: true,
      data: filteredBeds,
      meta: {
        total: filteredBeds.length,
        available: filteredBeds.filter(bed => bed.status === 'available').length,
        occupied: filteredBeds.filter(bed => bed.status === 'occupied').length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching beds:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch beds',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleCreateBed(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { roomId, number, type, position, equipment } = req.body;
    
    // Validate required fields
    if (!roomId || !number || !type || !position) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['roomId', 'number', 'type', 'position']
      });
    }
    
    // Check if bed number already exists in the room
    const existingBed = mockBeds.find(bed => bed.roomId === roomId && bed.number === number);
    if (existingBed) {
      return res.status(409).json({ 
        error: 'Bed number already exists in this room',
        roomId,
        bedNumber: number
      });
    }
    
    // Create new bed
    const newBed: Bed = {
      id: `bed-${Date.now()}`,
      roomId,
      number,
      type,
      position,
      status: 'available',
      patientId: null,
      admissionId: null,
      equipment: equipment || [],
      notes: null
    };
    
    // In a real implementation, this would be saved to database
    mockBeds.push(newBed);
    
    return res.status(201).json({
      success: true,
      data: newBed,
      message: 'Bed created successfully'
    });
  } catch (error) {
    console.error('Error creating bed:', error);
    return res.status(500).json({ 
      error: 'Failed to create bed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
