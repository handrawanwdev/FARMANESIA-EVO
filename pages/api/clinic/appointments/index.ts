import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Op } from 'sequelize';
import db from '@/models';

// Definisikan type untuk User yang diextend dengan field specialization
interface UserWithSpecialization {
  id: string;
  name: string;
  specialization?: string;
}

// Akses model dengan type assertion untuk mengatasi error TypeScript
const Appointment = db.Appointment as any;
const User = db.User as any;
const DoctorSchedule = db.DoctorSchedule as any;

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
 * Mengambil daftar janji temu dari database menggunakan Sequelize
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
    
    const pageNumber = parseInt(page as string);
    const limitNumber = parseInt(limit as string);
    const offset = (pageNumber - 1) * limitNumber;
    
    // Menyiapkan filter berdasarkan parameter
    const whereClause: any = {};
    
    if (date) {
      whereClause.date = new Date(date as string);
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

    // Mencari berdasarkan nama pasien atau dokter
    const includeOptions: any[] = [
      {
        model: User,
        as: 'patient',
        attributes: ['id', 'name']
      },
      {
        model: User,
        as: 'doctor',
        attributes: ['id', 'name', 'specialization']
      }
    ];

    // Tambahan kondisi pencarian jika ada search query
    if (search) {
      includeOptions.forEach(include => {
        include.where = {
          name: {
            [Op.iLike]: `%${search}%`
          }
        };
      });
    }
    
    // Menghitung total janji temu
    const { count, rows: appointments } = await Appointment.findAndCountAll({
      where: whereClause,
      include: includeOptions,
      order: [
        ['date', 'ASC'],
        ['timeSlot', 'ASC']
      ],
      offset,
      limit: limitNumber,
      distinct: true
    });
    
    // Transformasi data untuk response
    const formattedAppointments = appointments.map((appointment: any) => {
      const appointmentDate = appointment.date instanceof Date ? 
        appointment.date.toISOString().split('T')[0] : 
        new Date(appointment.date).toISOString().split('T')[0];

      return {
        id: appointment.id,
        patientId: appointment.patientId,
        patientName: appointment.patient?.name || 'Unknown Patient',
        doctorId: appointment.doctorId,
        doctorName: `dr. ${appointment.doctor?.name || 'Unknown'}${appointment.doctor?.specialization ? `, ${appointment.doctor.specialization}` : ''}`,
        appointmentDate,
        appointmentTime: appointment.timeSlot,
        duration: appointment.duration,
        type: appointment.appointmentType,
        status: appointment.status,
        notes: appointment.notes,
        createdAt: appointment.createdAt.toISOString(),
        createdBy: appointment.createdBy || 'SYSTEM'
      };
    });
    
    // Menghitung total halaman
    const totalPages = Math.ceil(count / limitNumber);
    
    return {
      appointments: formattedAppointments,
      pagination: {
        total: count,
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
  if (!session.user || !allowedRoles.includes(session.user.role as string)) {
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
      
      // Periksa apakah jadwal dokter tersedia menggunakan Sequelize
      const existingAppointment = await Appointment.findOne({
        where: {
          doctorId,
          date: new Date(appointmentDate),
          timeSlot: appointmentTime,
          status: {
            [Op.in]: ['scheduled', 'confirmed', 'in-progress']
          }
        }
      });
      
      if (existingAppointment) {
        return res.status(409).json({ 
          message: 'Dokter sudah memiliki janji temu pada waktu tersebut.' 
        });
      }
      
      // Periksa ketersediaan jadwal dokter
      const doctorSchedule = await DoctorSchedule.findOne({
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
      
      // Dapatkan tenant ID dari user session
      const tenantId = session?.user?.tenantId || 'default-tenant';
      
      // Buat janji temu baru menggunakan Sequelize
      const newAppointment = await Appointment.create({
        patientId,
        doctorId,
        date: new Date(appointmentDate),
        timeSlot: appointmentTime,
        duration: duration || 30, // Default 30 menit jika tidak disebutkan
        appointmentType: type,
        notes: notes || '',
        status: 'scheduled',
        createdBy: session?.user?.role || 'SYSTEM',
        tenantId
      });
      
      // Ambil detail pasien dan dokter
      const patient = await User.findByPk(patientId);
      const doctor = await User.findByPk(doctorId);
      
      // Format response
      const formattedAppointment = {
        id: newAppointment.id,
        patientId: newAppointment.patientId,
        patientName: patient?.name || 'Unknown Patient',
        doctorId: newAppointment.doctorId,
        doctorName: `dr. ${doctor?.name || 'Unknown'}${doctor?.specialization ? `, ${doctor.specialization}` : ''}`,
        appointmentDate: newAppointment.date.toISOString().split('T')[0],
        appointmentTime: newAppointment.timeSlot,
        duration: newAppointment.duration,
        type: newAppointment.appointmentType,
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
