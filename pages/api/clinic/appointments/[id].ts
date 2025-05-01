import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const prisma = new PrismaClient();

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
  const session = await getServerSession(req, res, authOptions);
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
      const existingAppointment = await prisma.appointment.findUnique({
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
        const conflictAppointment = await prisma.appointment.findFirst({
          where: {
            id: { not: id },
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
      const updatedAppointment = await prisma.appointment.update({
        where: { id },
        data: {
          doctorId,
          appointmentDate: new Date(appointmentDate),
          appointmentTime,
          duration: duration || 30,
          type,
          notes: notes || '',
          updatedAt: new Date(),
          updatedBy: session.user.role
        },
        include: {
          patient: true,
          doctor: true
        }
      });
      
      // Format response
      const formattedAppointment = {
        id: updatedAppointment.id,
        patientId: updatedAppointment.patientId,
        patientName: updatedAppointment.patient.name,
        doctorId: updatedAppointment.doctorId,
        doctorName: `dr. ${updatedAppointment.doctor.name}${updatedAppointment.doctor.specialization ? `, ${updatedAppointment.doctor.specialization}` : ''}`,
        appointmentDate: updatedAppointment.appointmentDate.toISOString().split('T')[0],
        appointmentTime: updatedAppointment.appointmentTime.toString().substring(0, 5),
        duration: updatedAppointment.duration,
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
      const existingAppointment = await prisma.appointment.findUnique({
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
      await prisma.appointment.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          updatedAt: new Date(),
          updatedBy: session.user.role
        }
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
 * Mengambil detail janji temu dari database
 */
async function getAppointmentDetail(id: string) {
  try {
    // Cari janji temu berdasarkan ID
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            gender: true,
            birthDate: true,
            phone: true,
            address: true,
            medicalRecordNumber: true
          }
        },
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true,
            phone: true
          }
        },
        medicalRecords: {
          orderBy: { createdAt: 'desc' },
          take: 1
        },
        prescriptions: {
          include: {
            items: true
          }
        }
      }
    });
    
    if (!appointment) {
      throw new Error('Appointment not found');
    }
    
    // Hitung usia pasien dari birthDate
    const age = appointment.patient.birthDate 
      ? Math.floor((new Date().getTime() - new Date(appointment.patient.birthDate).getTime()) / 31536000000) 
      : null;
    
    // Format prescription items jika ada
    const formattedPrescriptions = appointment.prescriptions.map(prescription => ({
      id: prescription.id,
      date: prescription.createdAt.toISOString().split('T')[0],
      items: prescription.items.map(item => ({
        medicine: item.medicine,
        dosage: item.dosage,
        instructions: item.instructions
      }))
    }));
    
    // Format response
    return {
      id: appointment.id,
      patientId: appointment.patientId,
      patientName: appointment.patient.name,
      patientInfo: {
        age: age || 'N/A',
        gender: appointment.patient.gender || 'N/A',
        phone: appointment.patient.phone || 'N/A',
        address: appointment.patient.address || 'N/A',
        medicalRecordNumber: appointment.patient.medicalRecordNumber || 'N/A'
      },
      doctorId: appointment.doctorId,
      doctorName: `dr. ${appointment.doctor.name}${appointment.doctor.specialization ? `, ${appointment.doctor.specialization}` : ''}`,
      doctorInfo: {
        specialization: appointment.doctor.specialization || 'Dokter Umum',
        phone: appointment.doctor.phone || 'N/A'
      },
      appointmentDate: appointment.appointmentDate.toISOString().split('T')[0],
      appointmentTime: appointment.appointmentTime.toString().substring(0, 5),
      duration: appointment.duration,
      type: appointment.type,
      status: appointment.status,
      notes: appointment.notes,
      medicalNotes: appointment.medicalRecords[0]?.notes || '',
      prescriptions: formattedPrescriptions,
      createdAt: appointment.createdAt.toISOString(),
      createdBy: appointment.createdBy,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching appointment detail:', error);
    throw error;
  }
}
