import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Check authentication
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { id: referralId } = req.query;
    
    if (!referralId || typeof referralId !== 'string') {
      return res.status(400).json({ error: 'Invalid referral ID' });
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST']);
      return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }

    return handleBedAssignment(req, res, referralId);
  } catch (error) {
    console.error('Bed assignment API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleBedAssignment(req: NextApiRequest, res: NextApiResponse, referralId: string) {
  try {
    const { roomId, bedId, assignmentNotes } = req.body;
    
    // Validate required fields
    if (!roomId || !bedId) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['roomId', 'bedId']
      });
    }
    
    // In a real implementation, this would:
    // 1. Check if bed is still available
    // 2. Update bed status to occupied
    // 3. Update referral with bed assignment
    // 4. Create inpatient admission record
    // 5. Send notifications to nursing staff
    // 6. Update room occupancy statistics
    
    const assignment = {
      referralId,
      roomId,
      bedId,
      assignedAt: new Date().toISOString(),
      assignedBy: 'current-user-id', // Would come from session
      notes: assignmentNotes || ''
    };
    
    return res.status(200).json({
      success: true,
      data: assignment,
      message: 'Bed assigned successfully'
    });
  } catch (error) {
    console.error('Error assigning bed:', error);
    return res.status(500).json({ 
      error: 'Failed to assign bed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
