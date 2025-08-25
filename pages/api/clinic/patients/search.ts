import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import logger from '@/server/monitoring/logger';
import patientAdapter from '@/server/sequelize/adapters/clinic-patient-adapter';

// Mock data untuk riwayat pasien yang ditemukan
const mockPatientHistory = [
  {
    id: 'VISIT001',
    date: new Date(new Date().setDate(new Date().getDate() - 5)),
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    diagnosis: 'Infeksi Saluran Pernapasan Akut',
    prescriptions: ['Paracetamol 500mg', 'Amoxicillin 500mg', 'Vitamin C 500mg']
  },
  {
    id: 'VISIT002',
    date: new Date(new Date().setDate(new Date().getDate() - 35)),
    polyclinic: 'Poli Umum',
    doctor: 'dr. Bambang Sutrisno',
    diagnosis: 'Gastroenteritis',
    prescriptions: ['Omeprazole 20mg', 'Ondansetron 4mg']
  },
  {
    id: 'VISIT003',
    date: new Date(new Date().setMonth(new Date().getMonth() - 3)),
    polyclinic: 'Poli Gigi',
    doctor: 'drg. Ratna Dewi',
    diagnosis: 'Karies Gigi',
    prescriptions: ['Amoxicillin 500mg', 'Paracetamol 500mg']
  }
];

// Mock data untuk pasien - Pasien dengan NIK/No.RM tertentu
const mockPatient = {
  id: '123',
  name: 'Ahmad Rizky',
  medicalRecordNumber: 'RM-2025-001',
  identityNumber: '3275012504890001',
  birthDate: new Date(1989, 3, 25),
  gender: 'Laki-laki',
  address: 'Jl. Melati No. 10, RT 05/RW 02, Kel. Rawamangun, Kec. Pulogadung, Jakarta Timur',
  phone: '081234567890',
  insuranceType: 'BPJS',
  insuranceNumber: '0001234567890',
  lastVisit: new Date(new Date().setDate(new Date().getDate() - 5)),
  history: mockPatientHistory,
  isFromMock: true
};

/**
 * Mencari pasien berdasarkan NIK atau No. Rekam Medis
 */
async function searchPatientFromDatabase(type: string, term: string) {
  try {
    // Extract tenantId from session or use default for development
    const tenantId = process.env.DEFAULT_TENANT_ID || 'default';
    
    // Use the patient adapter to search for the patient
    const patient = await patientAdapter.searchPatientByIdentifier(type, term, tenantId);
    
    if (!patient) {
      logger.info('Patient not found in database:', { type, term });
      return null;
    }
    
    logger.info('Patient found in database:', { type, term, patientId: patient.id });
    return patient;
  } catch (error) {
    logger.error('Error searching patient from database:', { error, type, term });
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Cek autentikasi (opsional di development, wajib di production)
    const session = await getServerSession(req, res, authOptions);
    
    if (!session && process.env.NODE_ENV === 'production') {
      logger.warn('Unauthorized access attempt to patient search API');
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Set request timeout to prevent hanging requests
    const timeoutId = setTimeout(() => {
      logger.warn('Request timeout in patient search API');
      return res.status(504).json({ message: 'Request timeout' });
    }, 15000); // 15 second timeout

    const { type, term } = req.query;
    
    if (!type || !term || Array.isArray(type) || Array.isArray(term)) {
      return res.status(400).json({ 
        message: 'Invalid parameters',
        details: 'Both type and term are required and must be strings' 
      });
    }
    
    try {
      logger.info('Searching for patient:', { type, term });
      
      const patient = await searchPatientFromDatabase(type as string, term as string);
      
      if (!patient) {
        return res.status(404).json({ 
          message: 'Patient not found',
          isFromMock: true
        });
      }
      
      return res.status(200).json(patient);
    } catch (dbError) {
      logger.error('Database error when searching patient:', { error: dbError });
      
      // Fallback ke data dummy jika database tidak tersedia
      // Ini adalah pola "Data Mock First" yang digunakan di seluruh aplikasi
      
      if (term === '3275012504890001' || term === 'RM-2025-001') {
        logger.warn('Falling back to mock data for patient search');
        return res.status(200).json({ 
          ...mockPatient, 
          isFromMock: true 
        });
      }
      
      return res.status(404).json({ 
        message: 'Patient not found',
        isFromMock: true
      });
    }
  } catch (error) {
    logger.error('Unhandled error in patient search API:', { error });
    return res.status(500).json({ 
      message: 'Internal server error',
      error: String(error)
    });
  }
}
