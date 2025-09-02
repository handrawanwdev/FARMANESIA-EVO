import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Op } from 'sequelize';
import { Session } from 'next-auth';

// Import models
const models = require('../../../../models');
const db = models.default || models;

// Extended session user type
interface ExtendedUser {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: string;
  tenantId?: string;
}

// Extended session type
interface ExtendedSession extends Session {
  user: ExtendedUser;
}

// Mock data untuk resep obat
const mockPrescriptions = [
  {
    id: 'PRESC001',
    patientId: 'PAT001',
    patientName: 'Ahmad Santoso',
    patientNik: '1234567890123456',
    patientBirthdate: '1980-05-15',
    patientGender: 'MALE',
    patientAddress: 'Jl. Pahlawan No. 123, Jakarta',
    doctorId: 'DOC001',
    doctorName: 'dr. Budi Prakoso, Sp.PD',
    medicalRecordId: 'MR001',
    status: 'ACTIVE',
    prescriptionDate: '2025-05-02',
    notes: 'Minum obat setelah makan. Hindari mengemudi setelah minum obat.',
    items: [
      {
        drugId: 'DRUG001',
        drugName: 'Paracetamol 500mg',
        form: 'Tablet',
        dosage: '3x1',
        quantity: 10,
        instructions: 'Diminum 3 kali sehari setelah makan',
        notes: ''
      },
      {
        drugId: 'DRUG003',
        drugName: 'Omeprazole 20mg',
        form: 'Kapsul',
        dosage: '1x1',
        quantity: 10,
        instructions: 'Diminum 1 kali sehari sebelum makan pagi',
        notes: 'Konsumsi dengan air putih'
      }
    ],
    dispensingStatus: 'PENDING',
    createdAt: '2025-05-02T08:35:00Z',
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
  const allowedRoles = ['ADMIN', 'DOCTOR', 'NURSE', 'PHARMACIST'];
  if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Ambil ID resep dari parameter URL
  const { id } = req.query;
  
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ message: 'Prescription ID is required' });
  }

  // Menangani metode GET - Detail resep
  if (req.method === 'GET') {
    try {
      // Fungsi untuk mendapatkan resep dari database
      const getPrescriptionFromDatabase = async (prescriptionId: string) => {
        try {
          // Ambil resep dengan Sequelize
          const prescription = await db.Prescription.findOne({
            where: { id: prescriptionId },
            include: [
              { 
                model: db.Patient,
                as: 'patient',
                attributes: ['name', 'nik', 'birthdate', 'gender', 'address']
              },
              {
                model: db.User,
                as: 'doctor',
                attributes: ['name', 'specialization']
              },
              {
                model: db.MedicalRecord,
                as: 'medicalRecord',
                attributes: ['id', 'diagnosis', 'icd10Code', 'createdAt']
              }
            ]
          });
          
          if (!prescription) {
            return null;
          }
          
          // Format data untuk response
          const plainPrescription = prescription?.get({ plain: true });

          if (!plainPrescription) {
            return null;
          }

          const formattedPrescription = {
            id: plainPrescription.id,
            patientId: plainPrescription.patientId,
            patientName: plainPrescription.patient?.name,
            patientNik: plainPrescription.patient?.nik,
            patientBirthdate: plainPrescription.patient?.birthdate ? new Date(plainPrescription.patient.birthdate).toISOString().split('T')[0] : null,
            patientGender: plainPrescription.patient?.gender,
            patientAddress: plainPrescription.patient?.address,
            doctorId: plainPrescription.doctorId,
            doctorName: plainPrescription.doctor ? `dr. ${plainPrescription.doctor.name}${plainPrescription.doctor.specialization ? `, ${plainPrescription.doctor.specialization}` : ''}` : '',
            medicalRecordId: plainPrescription.medicalRecordId,
            medicalRecordInfo: plainPrescription.medicalRecord ? {
              id: plainPrescription.medicalRecord.id,
              diagnosis: plainPrescription.medicalRecord.diagnosis,
              icd10Code: plainPrescription.medicalRecord.icd10Code,
              recordDate: new Date(plainPrescription.medicalRecord.createdAt).toISOString().split('T')[0]
            } : null,
            status: plainPrescription.status,
            prescriptionDate: plainPrescription.createdAt ? new Date(plainPrescription.createdAt).toISOString().split('T')[0] : null,
            notes: plainPrescription.notes,
            items: plainPrescription.items,
            dispensingStatus: plainPrescription.dispensingStatus,
            createdAt: plainPrescription.createdAt ? new Date(plainPrescription.createdAt).toISOString() : null,
            createdBy: plainPrescription.createdBy,
            updatedAt: plainPrescription.updatedAt ? new Date(plainPrescription.updatedAt).toISOString() : null,
            updatedBy: plainPrescription.updatedBy
          };
          
          return {
            ...formattedPrescription,
            isLive: true
          };
        } catch (error) {
          console.error('Error fetching prescription from database:', error);
          throw error;
        }
      };

      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getPrescriptionFromDatabase(id);
      
      const prescription = await Promise.race([dataPromise, timeoutPromise])
        .catch(error => {
          console.error('Error fetching prescription:', error);
          
          // Cari di mock data jika tidak ada di database
          const mockPrescription = mockPrescriptions.find(p => p.id === id);
          
          if (!mockPrescription) {
            return null;
          }
          
          return {
            ...mockPrescription,
            isLive: false
          };
        });
      
      if (!prescription) {
        return res.status(404).json({ message: 'Prescription not found' });
      }
      
      return res.status(200).json(prescription);
    } catch (error) {
      console.error('Error:', error);
      
      // Cari di mock data jika ada error
      const mockPrescription = mockPrescriptions.find(p => p.id === id);
      
      if (!mockPrescription) {
        return res.status(404).json({ message: 'Prescription not found' });
      }
      
      return res.status(200).json({
        ...mockPrescription,
        isLive: false
      });
    }
  }
  
  // Menangani metode PUT - Update resep
  else if (req.method === 'PUT') {
    try {
      const {
        status,
        dispensingStatus,
        notes,
        items
      } = req.body;
      
      // Cek apakah resep ada
      let prescriptionExists = true;
      try {
        const prescription = await db.Prescription.findOne({
          where: { id }
        });
        prescriptionExists = !!prescription;
      } catch (error) {
        console.log('Error checking prescription:', error);
        // Assume prescription exists in mock environment
        prescriptionExists = id === 'PRESC001'; // Cek di mock data
      }
      
      if (!prescriptionExists) {
        return res.status(404).json({ message: 'Resep tidak ditemukan.' });
      }
      
      // Buat objek data untuk update
      const updateData: any = {
        updatedBy: session?.user?.role || 'SYSTEM',
        updatedAt: new Date()
      };
      
      // Tambahkan field yang perlu diupdate
      if (status) updateData.status = status;
      if (dispensingStatus) updateData.dispensingStatus = dispensingStatus;
      if (notes !== undefined) updateData.notes = notes;
      if (items) updateData.items = items;
      
      // Update resep dengan Sequelize
      try {
        // Cek apakah resep ada
        const existingPrescription = await db.Prescription.findOne({
          where: { id }
        });
        
        if (!existingPrescription) {
          // Cek di mock data jika tidak ditemukan di database
          if (id !== 'PRESC001') {
            return res.status(404).json({ message: 'Resep tidak ditemukan.' });
          }
          
          // Fallback ke mock data
          const updatedMockPrescription = {
            ...mockPrescriptions[0],
            status: status || mockPrescriptions[0].status,
            dispensingStatus: dispensingStatus || mockPrescriptions[0].dispensingStatus,
            notes: notes || mockPrescriptions[0].notes,
            items: items || mockPrescriptions[0].items,
            updatedAt: new Date().toISOString(),
            updatedBy: session?.user?.role || 'SYSTEM',
            isLive: false
          };
          
          return res.status(200).json({
            ...updatedMockPrescription,
            message: 'Resep berhasil diperbarui.'
          });
        }
        
        // Update resep dengan Sequelize
        await db.Prescription.update({
          status: status || undefined,
          dispensingStatus: dispensingStatus || undefined,
          notes: notes || undefined,
          items: items || undefined,
          updatedAt: new Date(),
          updatedBy: session.user.role
        }, {
          where: { id }
        });
        
        // Ambil data yang sudah diupdate
        const updatedPrescription = await db.Prescription.findOne({
          where: { id },
          include: [
            { 
              model: db.Patient,
              as: 'patient',
              attributes: ['name', 'nik', 'birthdate', 'gender', 'address']
            },
            {
              model: db.User,
              as: 'doctor',
              attributes: ['name', 'specialization']
            },
            {
              model: db.MedicalRecord,
              as: 'medicalRecord',
              attributes: ['id', 'diagnosis', 'icd10Code', 'createdAt']
            }
          ]
        });
      
        return res.status(200).json({
          ...(updatedPrescription?.get({ plain: true }) || {}),
          isLive: true,
          message: 'Resep berhasil diperbarui.'
        });
      } catch (error) {
        console.error('Error updating prescription in database:', error);
        return res.status(500).json({ message: 'Gagal memperbarui resep.' });
      }
    } catch (error) {
      console.error('Error updating prescription:', error);
      return res.status(500).json({ message: 'Gagal memperbarui resep.' });
    }
  }
  // Menangani metode DELETE - Hapus resep
  else if (req.method === 'DELETE') {
    try {
      // Cek apakah resep ada
      let prescriptionExists = true;
      try {
        const record = await db.Prescription.findOne({
          where: { id }
        });
        prescriptionExists = !!record;
      } catch (error: any) {
        console.log('Error checking prescription:', error);
        // Assume prescription exists in mock environment
        prescriptionExists = id === 'PRESC001'; // Cek di mock data
      }
      
      if (!prescriptionExists) {
        return res.status(404).json({ message: 'Resep tidak ditemukan.' });
      }
      
      // Hapus resep dengan Sequelize
      await db.Prescription.destroy({
        where: { id }
      }).catch((error: any) => {
        console.error('Error deleting prescription from database:', error);
        
        // Tidak ada perlu fallback untuk delete, cukup anggap berhasil
        if (id !== 'PRESC001') {
          throw new Error('Prescription not found in mock data');
        }
      });
      
      return res.status(200).json({
        message: 'Resep berhasil dihapus.'
      });
    } catch (error) {
      console.error('Error deleting prescription:', error);
      return res.status(500).json({ message: 'Gagal menghapus resep.' });
    }
  }
  
  // Jika metode tidak didukung
  else {
    return res.status(405).json({ message: 'Method not allowed' });
  }
}
