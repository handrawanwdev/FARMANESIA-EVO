import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { NursingNote } from '@/types/inpatient';

// Mock data for nursing notes
const mockNursingNotes: NursingNote[] = [
  {
    id: 'note-1',
    patientId: 'patient-1',
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    type: 'assessment',
    note: 'Pasien tampak tenang, tidak ada keluhan nyeri. Vital signs dalam batas normal.',
    nurse: 'Ns. Sari'
  },
  {
    id: 'note-2',
    patientId: 'patient-1',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    type: 'intervention',
    note: 'Dilakukan pemasangan infus RL 20 tpm di tangan kiri. Pasien kooperatif.',
    nurse: 'Ns. Dewi'
  },
  {
    id: 'note-3',
    patientId: 'patient-1',
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
    type: 'observation',
    note: 'Pasien masuk ruangan dalam keadaan sadar penuh. Keluhan nyeri perut bagian kanan bawah.',
    nurse: 'Ns. Rina'
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id: patientId } = req.query;
    
    if (!patientId || typeof patientId !== 'string') {
      return res.status(400).json({ error: 'Invalid patient ID' });
    }

    switch (req.method) {
      case 'GET':
        return handleGetNursingNotes(req, res, patientId);
      case 'POST':
        return handleAddNursingNote(req, res, patientId);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
  } catch (error) {
    console.error('Nursing notes API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetNursingNotes(req: NextApiRequest, res: NextApiResponse, patientId: string) {
  try {
    const { type, limit } = req.query;
    
    let patientNotes = mockNursingNotes
      .filter(note => note.patientId === patientId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    // Filter by type if specified
    if (type && typeof type === 'string') {
      patientNotes = patientNotes.filter(note => note.type === type);
    }
    
    // Limit results if specified
    if (limit && typeof limit === 'string') {
      const limitNum = parseInt(limit);
      if (!isNaN(limitNum) && limitNum > 0) {
        patientNotes = patientNotes.slice(0, limitNum);
      }
    }
    
    return res.status(200).json({
      success: true,
      data: patientNotes,
      meta: {
        total: patientNotes.length,
        patientId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching nursing notes:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch nursing notes',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleAddNursingNote(req: NextApiRequest, res: NextApiResponse, patientId: string) {
  try {
    const { type, note, nurse } = req.body;
    
    // Validate required fields
    if (!type || !note || !nurse) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['type', 'note', 'nurse']
      });
    }
    
    // Validate note type
    const validTypes = ['assessment', 'intervention', 'observation', 'medication', 'general'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ 
        error: 'Invalid note type',
        validTypes
      });
    }
    
    // Create new nursing note
    const newNote: NursingNote = {
      id: `note-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      type,
      note,
      nurse
    };
    
    // In a real implementation, this would be saved to database
    mockNursingNotes.push(newNote);
    
    return res.status(201).json({
      success: true,
      data: newNote,
      message: 'Nursing note added successfully'
    });
  } catch (error) {
    console.error('Error adding nursing note:', error);
    return res.status(500).json({ 
      error: 'Failed to add nursing note',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
