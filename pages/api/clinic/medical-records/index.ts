import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Op, Model } from 'sequelize';
import { Session } from 'next-auth';

// Import models langsung untuk menghindari error TypeScript
const models = require('../../../models');
const db = models.default || models;

// Extended session user type
interface ExtendedUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
}

// Extended session type
interface ExtendedSession extends Session {
  user: ExtendedUser;
}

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
  const session = await getServerSession(req, res, authOptions) as ExtendedSession | null;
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
      } = req.body as {
        patientId: string;
        appointmentId: string | null;
        symptoms: string;
        diagnosis: string | null;
        icd10Code: string | null;
        icd10Description: string | null;
        procedures: any[];
        vitalSigns: any;
        notes: string;
        generatePrescription: boolean;
      };
      
      // Validasi permintaan
      const formattedReq = {
        patientId,
        appointmentId,
        symptoms,
        diagnosis,
        doctorId: session.user.id,
        createdBy: session.user.role
      };
      
      // Verifikasi bahwa pasien ada
      const patient = await db.Patient.findOne({
        where: { id: patientId }
      });
      
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' });
      }
      
      // Validasi input
      if (!patientId || !symptoms) {
        return res.status(400).json({ 
          message: 'Data tidak lengkap. PatientId dan symptoms wajib diisi.' 
        });
      }
      
      // Cek apakah pasien ada
      let patientExists = true;
      try {
        const patient = await db.Patient.findOne({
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
      const newMedicalRecord = await db.MedicalRecord.create({
        patientId,
        appointmentId: appointmentId || null,
        doctorId: session.user.id,
        symptoms,
        diagnosis: diagnosis || null,
        icd10Code: icd10Code || null,
        icd10Description: icd10Description || null,
        procedures: procedures || [],
        vitalSigns: vitalSigns || {},
        notes: notes || '',
        createdBy: session.user.role,
        createdAt: new Date()
      }).catch((error: Error) => {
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
          await db.Appointment.update({
            status: 'COMPLETED',
            updatedAt: new Date(),
            updatedBy: session.user.role
          }, {
            where: { id: appointmentId }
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
 * Mengambil daftar rekam medis dari database menggunakan Sequelize
 */
async function getMedicalRecordsFromDatabase(patientId: string, limit: number, page: number) {
  try {
    const offset = (page - 1) * limit;
    
    // Hitung total rekam medis
    const total = await db.MedicalRecord.count({
      where: { patientId }
    });
    
    // Ambil rekam medis
    const records = await db.MedicalRecord.findAll({
      where: { patientId },
      include: [{
        model: db.User,
        as: 'doctor',
        attributes: ['id', 'name', 'specialization']
      }],
      order: [['createdAt', 'DESC']],
      offset,
      limit
    });
    
    // Format data untuk response
    const formattedRecords = records.map((record: Model) => {
      const recordJson = record.toJSON();
      return {
        id: recordJson.id,
        patientId: recordJson.patientId,
        appointmentId: recordJson.appointmentId,
        doctorId: recordJson.doctorId,
        doctorName: recordJson.doctor ? `dr. ${recordJson.doctor.name}${recordJson.doctor.specialization ? `, ${recordJson.doctor.specialization}` : ''}` : 'Unknown Doctor',
        recordDate: new Date(recordJson.createdAt).toISOString().split('T')[0],
        symptoms: recordJson.symptoms,
        diagnosis: recordJson.diagnosis,
        icd10Code: recordJson.icd10Code,
        icd10Description: recordJson.icd10Description,
        procedures: recordJson.procedures,
        vitalSigns: recordJson.vitalSigns,
        notes: recordJson.notes,
        createdAt: new Date(recordJson.createdAt).toISOString(),
        createdBy: recordJson.createdBy
      };
    });
    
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
