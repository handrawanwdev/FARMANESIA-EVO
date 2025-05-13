import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from "next-auth/next";
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { PatientVisitHistory } from '@/components/clinic/rme/PatientHistoryTimeline';

// Mock data - would be replaced by actual database queries in production
const patientHistoryMock: Record<string, PatientVisitHistory[]> = {
  "2": [
    {
      id: '118',
      date: '2024-11-22',
      doctor: 'dr. Budi Rahardjo',
      diagnosis: 'Gastritis',
      diagnosisCode: 'K29.7',
      medications: [
        { name: 'Omeprazole', dose: '20mg' },
        { name: 'Antasida', dose: '10ml' }
      ],
      vitalSigns: {
        bloodPressure: '120/80',
        heartRate: '72',
        temperature: '36.8'
      },
      notes: 'Pasien mengeluh nyeri ulu hati sejak 2 hari yang lalu. Diperburuk dengan konsumsi makanan pedas.'
    },
    {
      id: '94',
      date: '2024-08-05',
      doctor: 'dr. Citra Dewi',
      diagnosis: 'Artritis',
      diagnosisCode: 'M13.9',
      medications: [
        { name: 'Meloxicam', dose: '15mg' },
        { name: 'Glucosamine', dose: '500mg' }
      ],
      labResults: [
        { name: 'Asam Urat', result: '6.2 mg/dL', normalRange: '3.5-7.2', isAbnormal: false },
        { name: 'LED', result: '22 mm/jam', normalRange: '<20', isAbnormal: true }
      ],
      vitalSigns: {
        bloodPressure: '130/85',
        heartRate: '78',
        temperature: '36.5'
      }
    },
    {
      id: '81',
      date: '2024-05-17',
      doctor: 'dr. Anisa Wijaya, Sp.PD',
      diagnosis: 'Hipertensi',
      diagnosisCode: 'I10',
      medications: [
        { name: 'Amlodipine', dose: '5mg' }
      ],
      vitalSigns: {
        bloodPressure: '150/95',
        heartRate: '82',
        temperature: '36.6'
      },
      notes: 'Pasien diedukasi mengenai diet rendah garam dan pentingnya olahraga teratur.'
    },
    {
      id: '65',
      date: '2023-12-03',
      doctor: 'dr. Hadi Suwanto',
      diagnosis: 'Dermatitis Kontak',
      diagnosisCode: 'L23.9',
      medications: [
        { name: 'Hydrocortisone cream', dose: '1%' },
        { name: 'Cetirizine', dose: '10mg' }
      ],
      vitalSigns: {
        bloodPressure: '125/75',
        heartRate: '70',
        temperature: '36.7'
      }
    },
    {
      id: '42',
      date: '2023-07-18',
      doctor: 'dr. Budi Rahardjo',
      diagnosis: 'Infeksi Saluran Pernapasan Akut',
      diagnosisCode: 'J06.9',
      medications: [
        { name: 'Paracetamol', dose: '500mg' },
        { name: 'Ambroxol', dose: '30mg' }
      ],
      vitalSigns: {
        bloodPressure: '110/70',
        heartRate: '90',
        temperature: '38.2'
      },
      labResults: [
        { name: 'Leukosit', result: '12.500/μL', normalRange: '4.500-11.000', isAbnormal: true }
      ]
    }
  ],
  "4": [
    {
      id: '119',
      date: '2025-01-05',
      doctor: 'dr. Citra Dewi',
      diagnosis: 'Diabetes Mellitus Tipe 2',
      diagnosisCode: 'E11.9',
      medications: [
        { name: 'Metformin', dose: '500mg' }
      ],
      labResults: [
        { name: 'Gula Darah Puasa', result: '165 mg/dL', normalRange: '70-100', isAbnormal: true },
        { name: 'HbA1C', result: '7.5%', normalRange: '<6.5%', isAbnormal: true }
      ]
    }
  ]
};

// Handler for GET /api/klinik/patient/[id]/history
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Check if method is GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify authentication (optional in development)
    const session = await getServerSession(req, res, authOptions);
    if (!session && process.env.NODE_ENV === 'production') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get patient ID from URL
    const { id } = req.query;
    const patientId = Array.isArray(id) ? id[0] : id;

    if (!patientId) {
      return res.status(400).json({ error: 'Patient ID is required' });
    }

    // Get history data
    let historyData: PatientVisitHistory[] = [];
    let isFromMock = true;

    try {
      // In real app, this would fetch from database
      // Example: historyData = await prisma.patientVisit.findMany({...})
      
      // For now, use mock data
      historyData = patientHistoryMock[patientId] || [];
    } catch (error) {
      console.error('Database error fetching patient history:', error);
      // Fallback to mock data if database fails
      historyData = patientHistoryMock[patientId] || [];
      isFromMock = true;
    }

    // Sort by date (newest first)
    historyData.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return res.status(200).json({
      success: true,
      data: historyData,
      isFromMock,
      patientId
    });
  } catch (error) {
    console.error('Error in patient history endpoint:', error);
    return res.status(500).json({
      error: 'Failed to fetch patient history',
      details: process.env.NODE_ENV === 'development' ? error : undefined
    });
  }
}
