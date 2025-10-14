import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { OutpatientReferral } from '@/types/referral';

// Mock data for referrals
const mockReferrals: OutpatientReferral[] = [
  {
    id: 'ref-1',
    referralNumber: 'REF-2025-001',
    patientId: 'patient-1',
    patientVisitId: 'visit-1',
    referringDoctorId: 'doc-1',
    referringDoctorName: 'dr. Ahmad Wijaya, Sp.PD',
    referralDate: new Date().toISOString(),
    urgency: 'urgent',
    diagnosis: {
      primary: 'Pneumonia',
      secondary: ['Hipertensi', 'Diabetes Mellitus'],
      icdCode: 'J18.9'
    },
    clinicalSummary: 'Pasien datang dengan keluhan sesak napas, demam tinggi, dan batuk produktif. Hasil rontgen menunjukkan infiltrat di paru kanan.',
    reasonForAdmission: 'Memerlukan observasi ketat dan terapi antibiotik intravena',
    requestedRoomType: 'standard',
    estimatedLengthOfStay: 5,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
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
        return handleGetReferrals(req, res);
      case 'POST':
        return handleCreateReferral(req, res);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${req.method} not allowed` });
    }
  } catch (error) {
    console.error('Referral API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetReferrals(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { status, urgency, doctorId, patientId } = req.query;
    
    let filteredReferrals = [...mockReferrals];
    
    // Filter by status
    if (status && typeof status === 'string') {
      filteredReferrals = filteredReferrals.filter(ref => ref.status === status);
    }
    
    // Filter by urgency
    if (urgency && typeof urgency === 'string') {
      filteredReferrals = filteredReferrals.filter(ref => ref.urgency === urgency);
    }
    
    // Filter by doctor
    if (doctorId && typeof doctorId === 'string') {
      filteredReferrals = filteredReferrals.filter(ref => ref.referringDoctorId === doctorId);
    }
    
    // Filter by patient
    if (patientId && typeof patientId === 'string') {
      filteredReferrals = filteredReferrals.filter(ref => ref.patientId === patientId);
    }
    
    return res.status(200).json({
      success: true,
      data: filteredReferrals,
      meta: {
        total: filteredReferrals.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error fetching referrals:', error);
    return res.status(500).json({ 
      error: 'Failed to fetch referrals',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleCreateReferral(req: NextApiRequest, res: NextApiResponse) {
  try {
    const referralData = req.body;
    
    // Validate required fields
    const requiredFields = [
      'patientId', 'patientVisitId', 'referringDoctorId', 'referringDoctorName',
      'urgency', 'diagnosis', 'clinicalSummary', 'reasonForAdmission', 'requestedRoomType'
    ];
    
    for (const field of requiredFields) {
      if (!referralData[field]) {
        return res.status(400).json({ 
          error: 'Missing required field',
          field,
          required: requiredFields
        });
      }
    }
    
    // Generate referral number
    const referralNumber = `REF-${new Date().getFullYear()}-${String(mockReferrals.length + 1).padStart(3, '0')}`;
    
    // Create new referral
    const newReferral: OutpatientReferral = {
      id: `ref-${Date.now()}`,
      referralNumber,
      ...referralData,
      referralDate: new Date().toISOString(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // In a real implementation, this would be saved to database
    mockReferrals.push(newReferral);
    
    return res.status(201).json({
      success: true,
      data: newReferral,
      message: 'Referral created successfully'
    });
  } catch (error) {
    console.error('Error creating referral:', error);
    return res.status(500).json({ 
      error: 'Failed to create referral',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
