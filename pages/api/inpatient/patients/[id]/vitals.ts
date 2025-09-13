import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { VitalSigns } from '@/types/inpatient';

// Mock data for vital signs
const mockVitalSigns: VitalSigns[] = [
  {
    id: 'vital-1',
    patientId: 'patient-1',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    heartRate: 78,
    bloodPressure: { systolic: 120, diastolic: 80 },
    temperature: 36.5,
    respiratoryRate: 16,
    oxygenSaturation: 98,
    recordedBy: 'Ns. Sari'
  },
  {
    id: 'vital-2',
    patientId: 'patient-1',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    heartRate: 82,
    bloodPressure: { systolic: 125, diastolic: 82 },
    temperature: 36.7,
    respiratoryRate: 18,
    oxygenSaturation: 97,
    recordedBy: 'Ns. Dewi'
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
        return handleGetVitalSigns(req, res, patientId);
      case 'POST':
        return handleAddVitalSigns(req, res, patientId);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
  } catch (error) {
    console.error('Patient vitals API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetVitalSigns(req: NextApiRequest, res: NextApiResponse, patientId: string) {
  try {
    const patientVitals = mockVitalSigns
      .filter(vital => vital.patientId === patientId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    
    return res.status(200).json({
      success: true,
      data: patientVitals,
      meta: {
        total: patientVitals.length,
        patientId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching vital signs:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch vital signs',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleAddVitalSigns(req: NextApiRequest, res: NextApiResponse, patientId: string) {
  try {
    const { 
      heartRate, 
      bloodPressure, 
      temperature, 
      respiratoryRate, 
      oxygenSaturation,
      recordedBy 
    } = req.body;
    
    // Validate required fields
    if (!heartRate || !bloodPressure || !temperature || !respiratoryRate || !recordedBy) {
      return res.status(400).json({ 
        error: 'Missing required fields',
        required: ['heartRate', 'bloodPressure', 'temperature', 'respiratoryRate', 'recordedBy']
      });
    }
    
    // Validate blood pressure format
    if (!bloodPressure.systolic || !bloodPressure.diastolic) {
      return res.status(400).json({ 
        error: 'Invalid blood pressure format',
        expected: { systolic: 'number', diastolic: 'number' }
      });
    }
    
    // Create new vital signs record
    const newVitalSigns: VitalSigns = {
      id: `vital-${Date.now()}`,
      patientId,
      timestamp: new Date().toISOString(),
      heartRate,
      bloodPressure,
      temperature,
      respiratoryRate,
      oxygenSaturation: oxygenSaturation || 100,
      recordedBy
    };
    
    // In a real implementation, this would be saved to database
    mockVitalSigns.push(newVitalSigns);
    
    return res.status(201).json({
      success: true,
      data: newVitalSigns,
      message: 'Vital signs recorded successfully'
    });
  } catch (error) {
    console.error('Error adding vital signs:', error);
    return res.status(500).json({ 
      error: 'Failed to record vital signs',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
