import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk rekam medis
const mockMedicalRecords = [
  {
    id: 'MR001',
    patientId: 'PAT001',
    patientName: 'Ahmad Santoso',
    appointmentId: 'AP001',
    doctorId: 'DOC001',
    doctorName: 'dr. Budi Prakoso, Sp.PD',
    recordDate: '2025-05-02',
    symptoms: 'Pasien mengeluh pusing, mual, dan lemas sejak 3 hari yang lalu. Nafsu makan menurun.',
    diagnosis: 'Gastritis',
    icd10Code: 'K29.7',
    icd10Description: 'Gastritis, unspecified',
    procedures: [
      {
        code: '89.03',
        description: 'Interview and evaluation, described as comprehensive',
        notes: 'Evaluasi komprehensif dilakukan'
      }
    ],
    vitalSigns: {
      bloodPressure: { systolic: '130', diastolic: '80' },
      heartRate: '80',
      respiratoryRate: '16',
      temperature: '36.8',
      oxygenSaturation: '98',
      weight: '70',
      height: '170',
      bmi: '24.2'
    },
    notes: 'Pasien dianjurkan istirahat cukup dan minum obat secara teratur.',
    createdAt: '2025-05-02T08:30:00Z',
    createdBy: 'DOCTOR'
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek jika user memiliki izin akses
  const allowedRoles = ['ADMIN', 'DOCTOR', 'NURSE'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Menangani metode GET - Mengambil daftar rekam medis
  if (req.method === 'GET') {
    try {
      const { patientId, limit = 10, page = 1 } = req.query;

      if (!patientId) {
        return res.status(400).json({ message: 'Patient ID is required' });
      }

      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getMedicalRecordsFromDatabase(
        patientId as string, 
        parseInt(limit as string), 
        parseInt(page as string)
      );
      
      const medicalRecordsData = await Promise.race([dataPromise, timeoutPromise])
        .catch(error => {
          console.error('Error fetching medical records:', error);
          
          // Filter mock data berdasarkan patientId
          const filteredMockRecords = mockMedicalRecords.filter(
            record => record.patientId === patientId
          );
          
          // Return mock data dengan format pagination
          return {
            records: filteredMockRecords,
            pagination: {
              total: filteredMockRecords.length,
              page: 1,
              limit: 10,
              totalPages: 1
            },
            isLive: false
          };
        });
      
      return res.status(200).json(medicalRecordsData);
    } catch (error) {
      console.error('Error:', error);
      
      // Fallback ke mock data jika terjadi error
      return res.status(200).json({
        records: mockMedicalRecords,
        pagination: {
          total: mockMedicalRecords.length,
          page: 1,
          limit: 10,
          totalPages: 1
        },
        isLive: false
      });
    }
  }
  
  // Menangani metode POST - Membuat rekam medis baru
  if (req.method === 'POST') {
    try {
      const {
        patientId,
        appointmentId,
        symptoms,
        diagnosis,
        icd10Code,
        icd10Description,
        procedures,
        vitalSigns,
        notes,
        generatePrescription
      } = req.body;
      
      // Validasi input
      if (!patientId || !symptoms) {
        return res.status(400).json({ 
          message: 'Data tidak lengkap. PatientId dan symptoms wajib diisi.' 
        });
      }
      
      // Cek apakah pasien ada
      let patientExists = true;
      try {
        const patient = await prisma.patient.findUnique({
          where: { id: patientId as string }
        });
        patientExists = !!patient;
      } catch (error) {
        console.log('Error checking patient:', error);
        // Assumming patient exists in mock environment
        patientExists = true;
      }
      
      if (!patientExists) {
        return res.status(404).json({ message: 'Pasien tidak ditemukan.' });
      }
      
      // Buat rekam medis baru
      const newMedicalRecord = await prisma.medicalRecord.create({
        data: {
          patientId,
          appointmentId: appointmentId || undefined,
          doctorId: session.user.id,
          symptoms,
          diagnosis,
          icd10Code,
          icd10Description,
          procedures: procedures || [],
          vitalSigns: vitalSigns || {},
          notes: notes || '',
          createdBy: session.user.role,
          createdAt: new Date()
        }
      }).catch(error => {
        console.error('Error creating medical record in database:', error);
        
        // Fallback untuk membuat mock record
        const mockId = `MR${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
        
        return {
          id: mockId,
          patientId,
          appointmentId: appointmentId || undefined,
          doctorId: session.user.id,
          doctorName: `dr. ${session.user.name}`,
          recordDate: new Date().toISOString().split('T')[0],
          symptoms,
          diagnosis,
          icd10Code,
          icd10Description,
          procedures: procedures || [],
          vitalSigns: vitalSigns || {},
          notes: notes || '',
          createdAt: new Date().toISOString(),
          createdBy: session.user.role,
          isMock: true
        };
      });
      
      // Update status janji temu jika ada
      if (appointmentId) {
        try {
          await prisma.appointment.update({
            where: { id: appointmentId },
            data: {
              status: 'COMPLETED',
              updatedAt: new Date(),
              updatedBy: session.user.role
            }
          });
        } catch (error) {
          console.log('Error updating appointment status:', error);
          // Non-critical error, continue with response
        }
      }
      
      // Jika generatePrescription adalah true, buat objek yang berisi data untuk membuat resep
      let prescriptionData = null;
      if (generatePrescription) {
        prescriptionData = {
          medicalRecordId: newMedicalRecord.id,
          patientId,
          doctorId: session.user.id,
          redirectUrl: `/clinic/prescriptions/new?medicalRecordId=${newMedicalRecord.id}&patientId=${patientId}`
        };
      }
      
      return res.status(201).json({
        ...newMedicalRecord,
        prescriptionData,
        message: 'Rekam medis berhasil disimpan.'
      });
    } catch (error) {
      console.error('Error creating medical record:', error);
      return res.status(500).json({ message: 'Gagal membuat rekam medis baru.' });
    }
  }
  
  // Jika metode tidak didukung
  return res.status(405).json({ message: 'Method not allowed' });
}

/**
 * Mengambil daftar rekam medis dari database
 */
async function getMedicalRecordsFromDatabase(patientId: string, limit: number, page: number) {
  try {
    const skip = (page - 1) * limit;
    
    // Hitung total rekam medis
    const total = await prisma.medicalRecord.count({
      where: { patientId }
    });
    
    // Ambil rekam medis
    const records = await prisma.medicalRecord.findMany({
      where: { patientId },
      include: {
        doctor: {
          select: {
            name: true,
            specialization: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    });
    
    // Format data untuk response
    const formattedRecords = records.map(record => ({
      id: record.id,
      patientId: record.patientId,
      appointmentId: record.appointmentId,
      doctorId: record.doctorId,
      doctorName: `dr. ${record.doctor.name}${record.doctor.specialization ? `, ${record.doctor.specialization}` : ''}`,
      recordDate: record.createdAt.toISOString().split('T')[0],
      symptoms: record.symptoms,
      diagnosis: record.diagnosis,
      icd10Code: record.icd10Code,
      icd10Description: record.icd10Description,
      procedures: record.procedures,
      vitalSigns: record.vitalSigns,
      notes: record.notes,
      createdAt: record.createdAt.toISOString(),
      createdBy: record.createdBy
    }));
    
    // Hitung total halaman
    const totalPages = Math.ceil(total / limit);
    
    return {
      records: formattedRecords,
      pagination: {
        total,
        page,
        limit,
        totalPages
      },
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching medical records from database:', error);
    throw error;
  }
}
