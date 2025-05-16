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

// Mock data untuk fallback
const getMockAppointmentDetail = (id: string) => ({
  id,
  patientId: 'PAT001',
  patientName: 'Ahmad Santoso',
  patientInfo: {
    age: 45,
    gender: 'Laki-laki',
    phone: '081234567890',
    address: 'Jl. Merdeka No. 123, Jakarta',
    medicalRecordNumber: 'MRN001234'
  },
  doctorId: 'DOC001',
  doctorName: 'dr. Budi Prakoso, Sp.PD',
  doctorInfo: {
    specialization: 'Spesialis Penyakit Dalam',
    phone: '087654321098'
  },
  appointmentDate: '2025-05-02',
  appointmentTime: '09:00',
  duration: 30,
  type: 'Konsultasi',
  status: 'SCHEDULED',
  notes: 'Kontrol rutin diabetes',
  medicalNotes: '',
  prescriptions: [],
  createdAt: '2025-04-28T10:15:00Z',
  createdBy: 'RECEPTIONIST',
  isLive: false
});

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
  const allowedRoles = ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'];
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Dapatkan ID appointment dari URL
  const { id } = req.query;
  
  if (!id || Array.isArray(id)) {
    return res.status(400).json({ message: 'Invalid appointment ID' });
  }

  // Menangani metode GET - Mengambil detail janji temu
  if (req.method === 'GET') {
    try {
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getAppointmentDetail(id);
      
      // Gunakan Promise.race untuk implementasi timeout
      const appointmentData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(appointmentData);
    } catch (error) {
      console.error('Error:', error);
      
      // Fallback ke mock data jika terjadi error
      return res.status(200).json(getMockAppointmentDetail(id));
    }
  }
  
  // Menangani metode PUT - Memperbarui janji temu
  if (req.method === 'PUT') {
    try {
      const { 
        doctorId, 
        appointmentDate, 
        appointmentTime, 
        duration, 
        type, 
        notes 
      } = req.body;
      
      // Validasi input
      if (!doctorId || !appointmentDate || !appointmentTime || !type) {
        return res.status(400).json({ 
          message: 'Data tidak lengkap. DoctorId, appointmentDate, appointmentTime, dan type wajib diisi.' 
        });
      }
      
      // Periksa apakah janji temu ada
      const existingAppointment = await db.Appointment.findOne({
        where: { id }
      });
      
      if (!existingAppointment) {
        return res.status(404).json({ message: 'Janji temu tidak ditemukan.' });
      }
      
      // Periksa apakah janji temu masih dapat diubah (belum COMPLETED atau CANCELLED)
      if (['COMPLETED', 'CANCELLED'].includes(existingAppointment.status)) {
        return res.status(400).json({ 
          message: 'Janji temu yang sudah selesai atau dibatalkan tidak dapat diubah.' 
        });
      }
      
      // Periksa apakah jadwal dokter tersedia
      if (doctorId !== existingAppointment.doctorId || 
          appointmentDate !== existingAppointment.appointmentDate.toISOString().split('T')[0] ||
          appointmentTime !== existingAppointment.appointmentTime.toString().substring(0, 5)) {
        
        // Cek ketersediaan jadwal hanya jika ada perubahan dokter/waktu
        const conflictAppointment = await db.Appointment.findOne({
          where: {
            id: { [Op.ne]: id },
            doctorId,
            appointmentDate: new Date(appointmentDate),
            appointmentTime: appointmentTime,
            status: {
              in: ['SCHEDULED', 'WAITING', 'IN_PROGRESS']
            }
          }
        });
        
        if (conflictAppointment) {
          return res.status(409).json({ 
            message: 'Dokter sudah memiliki janji temu pada waktu tersebut.' 
          });
        }
      }
      
      // Update janji temu
      const updatedAppointment = await db.Appointment.update({
        doctorId,
        appointmentDate: new Date(appointmentDate),
        appointmentTime,
        duration,
        type,
        notes,
        updatedAt: new Date(),
        updatedBy: session.user.role
      }, {
        where: { id },
        returning: true
      });
      
      // Fetch complete updated appointment with relations
      const completeAppointment = await db.Appointment.findOne({
        where: { id },
        include: [
          {
            model: db.Patient,
            as: 'patient',
            attributes: ['name']
          },
          {
            model: db.User,
            as: 'doctor',
            attributes: ['name', 'specialization']
          }
        ]
      });
      
      // Format response
      const formattedAppointment = {
        id: completeAppointment.id,
        patientId: completeAppointment.patientId,
        patientName: completeAppointment.patient.name,
        doctorId: completeAppointment.doctorId,
        doctorName: `dr. ${completeAppointment.doctor.name}${completeAppointment.doctor.specialization ? `, ${completeAppointment.doctor.specialization}` : ''}`,
        appointmentDate: completeAppointment.appointmentDate.toISOString().split('T')[0],
        appointmentTime: completeAppointment.appointmentTime.toString().substring(0, 5),
        duration: completeAppointment.duration,
        type: completeAppointment.type,
        status: completeAppointment.status,
        notes: completeAppointment.notes,
        createdAt: completeAppointment.createdAt.toISOString(),
        updatedAt: completeAppointment.updatedAt.toISOString(),
        updatedBy: completeAppointment.updatedBy
        type: updatedAppointment.type,
        status: updatedAppointment.status,
        notes: updatedAppointment.notes,
        createdAt: updatedAppointment.createdAt.toISOString(),
        updatedAt: updatedAppointment.updatedAt.toISOString(),
        updatedBy: updatedAppointment.updatedBy
      };
      
      return res.status(200).json(formattedAppointment);
    } catch (error) {
      console.error('Error updating appointment:', error);
      return res.status(500).json({ message: 'Gagal memperbarui janji temu.' });
    }
  }
  
  // Menangani metode DELETE - Membatalkan janji temu
  if (req.method === 'DELETE') {
    try {
      // Periksa apakah janji temu ada
      const existingAppointment = await db.Appointment.findOne({
        where: { id }
      });
      
      if (!existingAppointment) {
        return res.status(404).json({ message: 'Janji temu tidak ditemukan.' });
      }
      
      // Periksa apakah janji temu sudah COMPLETED
      if (existingAppointment.status === 'COMPLETED') {
        return res.status(400).json({ 
          message: 'Janji temu yang sudah selesai tidak dapat dibatalkan.' 
        });
      }
      
      // Update status janji temu menjadi CANCELLED
      await db.Appointment.update({
        status: 'CANCELLED',
        updatedAt: new Date(),
        updatedBy: session.user.role
      }, {
        where: { id }
      });
      
      return res.status(200).json({ 
        message: 'Janji temu berhasil dibatalkan.',
        id,
        status: 'CANCELLED'
      });
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      return res.status(500).json({ message: 'Gagal membatalkan janji temu.' });
    }
  }
  
  // Jika metode tidak didukung
  return res.status(405).json({ message: 'Method not allowed' });
}

/**
 * Mengambil detail janji temu dari database menggunakan Sequelize
 */
async function getAppointmentDetail(id: string) {
  try {
    // Cari janji temu berdasarkan ID
    const appointment = await db.Appointment.findOne({
      where: { id },
      include: [
        {
          model: db.Patient,
          as: 'patient',
          attributes: ['id', 'name', 'gender', 'dateOfBirth', 'phone', 'address', 'medicalRecordNumber']
        },
        {
          model: db.User,
          as: 'doctor',
          attributes: ['id', 'name', 'specialization', 'phone']
        },
        {
          model: db.MedicalRecord,
          as: 'medicalRecords',
          limit: 1,
          order: [['createdAt', 'DESC']],
          required: false
        },
        {
          model: db.Prescription,
          as: 'prescriptions',
          include: [{
            model: db.PrescriptionItem,
            as: 'items'
          }],
          required: false
        }
      ]
    });
    
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    
    // Convert to JSON for easier manipulation
    const appointmentData = appointment.toJSON();
    
    // Hitung usia pasien dari birthDate
    const age = appointmentData.patient.dateOfBirth 
      ? Math.floor((new Date().getTime() - new Date(appointmentData.patient.dateOfBirth).getTime()) / 31536000000) 
      : null;
    
    // Format prescription items jika ada
    const formattedPrescriptions = (appointmentData.prescriptions || []).map((prescription: any) => ({
      id: prescription.id,
      date: new Date(prescription.createdAt).toISOString().split('T')[0],
      items: (prescription.items || []).map((item: any) => ({
        medicine: item.medicine,
        dosage: item.dosage,
        instructions: item.instructions
      }))
    }));
    
    // Format response
    return {
      id: appointmentData.id,
      patientId: appointmentData.patientId,
      patientName: appointmentData.patient.name,
      patientInfo: {
        age: age || 'N/A',
        gender: appointmentData.patient.gender || 'N/A',
        phone: appointmentData.patient.phone || 'N/A',
        address: appointmentData.patient.address || 'N/A',
        medicalRecordNumber: appointmentData.patient.medicalRecordNumber || 'N/A'
      },
      doctorId: appointmentData.doctorId,
      doctorName: `dr. ${appointmentData.doctor.name}${appointmentData.doctor.specialization ? `, ${appointmentData.doctor.specialization}` : ''}`,
      doctorInfo: {
        specialization: appointmentData.doctor.specialization || 'Dokter Umum',
        phone: appointmentData.doctor.phone || 'N/A'
      },
      appointmentDate: new Date(appointmentData.appointmentDate).toISOString().split('T')[0],
      appointmentTime: appointmentData.appointmentTime.toString().substring(0, 5),
      duration: appointmentData.duration,
      type: appointmentData.type,
      status: appointmentData.status,
      notes: appointmentData.notes,
      medicalNotes: appointmentData.medicalRecords && appointmentData.medicalRecords[0] ? appointmentData.medicalRecords[0].notes || '' : '',
      prescriptions: formattedPrescriptions,
      createdAt: new Date(appointmentData.createdAt).toISOString(),
      createdBy: appointmentData.createdBy,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching appointment detail:', error);
    throw error;
  }
}
