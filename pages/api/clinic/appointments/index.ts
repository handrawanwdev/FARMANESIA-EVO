import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockAppointments = {
  appointments: [
    {
      id: 'AP001',
      patientId: 'PAT001',
      patientName: 'Ahmad Santoso',
      doctorId: 'DOC001',
      doctorName: 'dr. Budi Prakoso, Sp.PD',
      appointmentDate: '2025-05-02',
      appointmentTime: '09:00',
      duration: 30,
      type: 'Konsultasi',
      status: 'SCHEDULED',
      notes: 'Kontrol rutin diabetes',
      createdAt: '2025-04-28T10:15:00Z',
      createdBy: 'RECEPTIONIST'
    },
    {
      id: 'AP002',
      patientId: 'PAT002',
      patientName: 'Siti Rahayu',
      doctorId: 'DOC002',
      doctorName: 'dr. Anita Susanti, Sp.A',
      appointmentDate: '2025-05-02',
      appointmentTime: '10:30',
      duration: 45,
      type: 'Check-up Anak',
      status: 'WAITING',
      notes: 'Imunisasi rutin',
      createdAt: '2025-04-29T09:30:00Z',
      createdBy: 'PARENT'
    },
    {
      id: 'AP003',
      patientId: 'PAT003',
      patientName: 'Rahmad Hidayat',
      doctorId: 'DOC003',
      doctorName: 'dr. Denny Wijaya, Sp.JP',
      appointmentDate: '2025-05-02',
      appointmentTime: '11:15',
      duration: 60,
      type: 'Periksa Jantung',
      status: 'IN_PROGRESS',
      notes: 'Pasien dengan riwayat sakit jantung',
      createdAt: '2025-04-25T14:20:00Z',
      createdBy: 'DOCTOR'
    },
    {
      id: 'AP004',
      patientId: 'PAT004',
      patientName: 'Maya Indah',
      doctorId: 'DOC004',
      doctorName: 'dr. Lisa Permata, Sp.KK',
      appointmentDate: '2025-05-02',
      appointmentTime: '13:00',
      duration: 30,
      type: 'Konsultasi Kulit',
      status: 'SCHEDULED',
      notes: 'Ruam kulit di tangan',
      createdAt: '2025-04-30T16:45:00Z',
      createdBy: 'RECEPTIONIST'
    },
    {
      id: 'AP005',
      patientId: 'PAT005',
      patientName: 'Doni Kusuma',
      doctorId: 'DOC001',
      doctorName: 'dr. Budi Prakoso, Sp.PD',
      appointmentDate: '2025-05-02',
      appointmentTime: '14:30',
      duration: 45,
      type: 'Medical Check-up',
      status: 'SCHEDULED',
      notes: 'Medical check-up tahunan',
      createdAt: '2025-04-27T11:10:00Z',
      createdBy: 'PATIENT'
    },
    {
      id: 'AP006',
      patientId: 'PAT006',
      patientName: 'Indah Permata',
      doctorId: 'DOC005',
      doctorName: 'dr. Rudi Hartono, Sp.THT',
      appointmentDate: '2025-05-03',
      appointmentTime: '09:30',
      duration: 30,
      type: 'Konsultasi THT',
      status: 'SCHEDULED',
      notes: 'Keluhan sakit tenggorokan',
      createdAt: '2025-05-01T08:45:00Z',
      createdBy: 'RECEPTIONIST'
    }
  ],
  pagination: {
    total: 42,
    page: 1,
    limit: 20,
    totalPages: 3
  },
  isLive: false
};

/**
 * Mengambil daftar janji temu dari database
 */
async function getAppointmentsFromDatabase(query: any) {
  try {
    const { 
      search, 
      date, 
      status, 
      doctorId, 
      patientId,
      page = 1, 
      limit = 20 
    } = query;
    
    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const skip = (pageNumber - 1) * limitNumber;
    
    // Menyiapkan filter berdasarkan parameter
    const whereClause: any = {};
    
    if (search) {
      whereClause.OR = [
        {
          patient: {
            name: { contains: search, mode: 'insensitive' }
          }
        },
        {
          doctor: {
            name: { contains: search, mode: 'insensitive' }
          }
        }
      ];
    }
    
    if (date) {
      whereClause.appointmentDate = new Date(date);
    }
    
    if (status) {
      whereClause.status = status;
    }
    
    if (doctorId) {
      whereClause.doctorId = doctorId;
    }
    
    if (patientId) {
      whereClause.patientId = patientId;
    }
    
    // Menghitung total janji temu
    const total = await prisma.appointment.count({
      where: whereClause
    });
    
    // Mengambil data janji temu
    const appointments = await prisma.appointment.findMany({
      where: whereClause,
      include: {
        patient: {
          select: {
            id: true,
            name: true
          }
        },
        doctor: {
          select: {
            id: true,
            name: true,
            specialization: true
          }
        }
      },
      orderBy: [
        { appointmentDate: 'asc' },
        { appointmentTime: 'asc' }
      ],
      skip,
      take: limitNumber
    });
    
    // Transformasi data untuk response
    const formattedAppointments = appointments.map((appointment: any) => ({
      id: appointment.id,
      patientId: appointment.patientId,
      patientName: appointment.patient.name,
      doctorId: appointment.doctorId,
      doctorName: `dr. ${appointment.doctor.name}${appointment.doctor.specialization ? `, ${appointment.doctor.specialization}` : ''}`,
      appointmentDate: appointment.appointmentDate.toISOString().split('T')[0],
      appointmentTime: appointment.appointmentTime.toString().substring(0, 5),
      duration: appointment.duration,
      type: appointment.type,
      status: appointment.status,
      notes: appointment.notes,
      createdAt: appointment.createdAt.toISOString(),
      createdBy: appointment.createdBy
    }));
    
    // Menghitung total halaman
    const totalPages = Math.ceil(total / limitNumber);
    
    return {
      appointments: formattedAppointments,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      },
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching appointments:', error);
    throw error;
  }
}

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
  if (!allowedRoles.includes(session?.user?.role ?? '')) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Menangani metode GET - Mengambil daftar janji temu
  if (req.method === 'GET') {
    try {
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getAppointmentsFromDatabase(req.query);
      
      // Gunakan Promise.race untuk implementasi timeout
      const appointmentsData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(appointmentsData);
    } catch (error) {
      console.error('Error:', error);
      
      // Fallback ke mock data jika terjadi error
      return res.status(200).json(mockAppointments);
    }
  }
  
  // Menangani metode POST - Membuat janji temu baru
  if (req.method === 'POST') {
    try {
      const { 
        patientId, 
        doctorId, 
        appointmentDate, 
        appointmentTime, 
        duration, 
        type, 
        notes 
      } = req.body;
      
      // Validasi input
      if (!patientId || !doctorId || !appointmentDate || !appointmentTime || !type) {
        return res.status(400).json({ 
          message: 'Data tidak lengkap. PatientId, doctorId, appointmentDate, appointmentTime, dan type wajib diisi.' 
        });
      }
      
      // Periksa apakah jadwal dokter tersedia
      const existingAppointment = await prisma.appointment.findFirst({
        where: {
          doctorId,
          appointmentDate: new Date(appointmentDate),
          appointmentTime: appointmentTime,
          status: {
            in: ['SCHEDULED', 'WAITING', 'IN_PROGRESS']
          }
        }
      });
      
      if (existingAppointment) {
        return res.status(409).json({ 
          message: 'Dokter sudah memiliki janji temu pada waktu tersebut.' 
        });
      }
      
      // Periksa ketersediaan jadwal dokter
      const doctorSchedule = await prisma.doctorSchedule.findFirst({
        where: {
          doctorId,
          date: new Date(appointmentDate),
          isAvailable: true
        }
      });
      
      if (!doctorSchedule) {
        return res.status(409).json({ 
          message: 'Dokter tidak tersedia pada tanggal tersebut.' 
        });
      }
      
      // Buat janji temu baru
      const newAppointment = await prisma.appointment.create({
        data: {
          patientId,
          doctorId,
          appointmentDate: new Date(appointmentDate),
          appointmentTime,
          duration: duration || 30, // Default 30 menit jika tidak disebutkan
          type,
          notes: notes || '',
          status: 'SCHEDULED',
          createdBy: session?.user?.role ?? '',
          createdAt: new Date()
        },
        include: {
          patient: true,
          doctor: true
        }
      });
      
      // Format response
      const formattedAppointment = {
        id: newAppointment.id,
        patientId: newAppointment.patientId,
        patientName: newAppointment.patient.name,
        doctorId: newAppointment.doctorId,
        doctorName: `dr. ${newAppointment.doctor.name}${newAppointment.doctor.specialization ? `, ${newAppointment.doctor.specialization}` : ''}`,
        appointmentDate: newAppointment.appointmentDate.toISOString().split('T')[0],
        appointmentTime: newAppointment.appointmentTime.toString().substring(0, 5),
        duration: newAppointment.duration,
        type: newAppointment.type,
        status: newAppointment.status,
        notes: newAppointment.notes,
        createdAt: newAppointment.createdAt.toISOString(),
        createdBy: newAppointment.createdBy
      };
      
      return res.status(201).json(formattedAppointment);
    } catch (error) {
      console.error('Error creating appointment:', error);
      return res.status(500).json({ message: 'Gagal membuat janji temu baru.' });
    }
  }
  
  // Jika metode tidak didukung
  return res.status(405).json({ message: 'Method not allowed' });
}
