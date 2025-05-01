import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockDashboardData = {
  summary: {
    totalAppointments: 47,
    todayAppointments: 12,
    pendingAppointments: 8,
    completedAppointments: 4,
    totalPatients: 356,
    activePatients: 145,
    todayPatients: 8,
    totalDoctors: 14,
    availableDoctors: 8
  },
  recentAppointments: [
    { id: 'AP001', patientName: 'Ahmad Santoso', doctorName: 'dr. Budi Prakoso, Sp.PD', date: '2025-05-02', time: '09:00', status: 'SCHEDULED', type: 'Konsultasi' },
    { id: 'AP002', patientName: 'Siti Rahayu', doctorName: 'dr. Anita Susanti, Sp.A', date: '2025-05-02', time: '10:30', status: 'WAITING', type: 'Check-up Anak' },
    { id: 'AP003', patientName: 'Rahmad Hidayat', doctorName: 'dr. Denny Wijaya, Sp.JP', date: '2025-05-02', time: '11:15', status: 'IN_PROGRESS', type: 'Periksa Jantung' },
    { id: 'AP004', patientName: 'Maya Indah', doctorName: 'dr. Lisa Permata, Sp.KK', date: '2025-05-02', time: '13:00', status: 'SCHEDULED', type: 'Konsultasi Kulit' },
    { id: 'AP005', patientName: 'Doni Kusuma', doctorName: 'dr. Budi Prakoso, Sp.PD', date: '2025-05-02', time: '14:30', status: 'SCHEDULED', type: 'Medical Check-up' }
  ],
  appointmentsByType: [
    { name: 'Konsultasi', count: 24 },
    { name: 'Medical Check-up', count: 18 },
    { name: 'Pemeriksaan Lab', count: 12 },
    { name: 'Vaksinasi', count: 8 },
    { name: 'Kontrol Rutin', count: 15 },
    { name: 'Prosedur Minor', count: 5 }
  ],
  patientsByGender: [
    { name: 'Laki-laki', value: 162 },
    { name: 'Perempuan', value: 194 }
  ],
  patientsByAge: [
    { name: '0-12', count: 45 },
    { name: '13-18', count: 32 },
    { name: '19-35', count: 108 },
    { name: '36-50', count: 95 },
    { name: '51-65', count: 56 },
    { name: '65+', count: 20 }
  ],
  appointmentsByDoctor: [
    { name: 'dr. Budi Prakoso', count: 12 },
    { name: 'dr. Anita Susanti', count: 8 },
    { name: 'dr. Denny Wijaya', count: 6 },
    { name: 'dr. Lisa Permata', count: 7 },
    { name: 'dr. Rudi Hartono', count: 5 },
    { name: 'dr. Nina Saraswati', count: 9 }
  ],
  isLive: false
};

/**
 * Mengambil data dashboard klinik dari database
 */
async function getDashboardDataFromDatabase() {
  try {
    // Mendapatkan tanggal hari ini
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Menghitung total appointments
    const totalAppointments = await prisma.appointment.count();
    
    // Menghitung appointments hari ini
    const todayAppointments = await prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: today,
          lt: tomorrow
        }
      }
    });
    
    // Menghitung pending appointments hari ini
    const pendingAppointments = await prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: today,
          lt: tomorrow
        },
        status: 'WAITING'
      }
    });
    
    // Menghitung completed appointments hari ini
    const completedAppointments = await prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: today,
          lt: tomorrow
        },
        status: 'COMPLETED'
      }
    });
    
    // Menghitung total patients
    const totalPatients = await prisma.patient.count();
    
    // Menghitung active patients
    const activePatients = await prisma.patient.count({
      where: {
        isActive: true
      }
    });
    
    // Menghitung today patients
    const todayPatients = await prisma.appointment.count({
      where: {
        appointmentDate: {
          gte: today,
          lt: tomorrow
        },
        status: {
          in: ['WAITING', 'IN_PROGRESS', 'COMPLETED']
        }
      },
      select: {
        patientId: true
      },
      distinct: ['patientId']
    });
    
    // Menghitung total doctors
    const totalDoctors = await prisma.doctor.count();
    
    // Menghitung available doctors hari ini
    const availableDoctors = await prisma.doctorSchedule.count({
      where: {
        date: {
          gte: today,
          lt: tomorrow
        },
        isAvailable: true
      },
      select: {
        doctorId: true
      },
      distinct: ['doctorId']
    });
    
    // Mendapatkan recent appointments
    const recentAppointments = await prisma.appointment.findMany({
      where: {
        appointmentDate: {
          gte: today,
          lt: tomorrow
        }
      },
      include: {
        patient: true,
        doctor: true
      },
      orderBy: {
        appointmentTime: 'asc'
      },
      take: 5
    });
    
    const formattedRecentAppointments = recentAppointments.map(appointment => ({
      id: appointment.id,
      patientName: appointment.patient.name,
      doctorName: `dr. ${appointment.doctor.name}${appointment.doctor.specialization ? `, ${appointment.doctor.specialization}` : ''}`,
      date: appointment.appointmentDate.toISOString().split('T')[0],
      time: appointment.appointmentTime.toString().substring(0, 5),
      status: appointment.status,
      type: appointment.type
    }));
    
    // Mendapatkan appointments by type
    const appointmentTypes = await prisma.appointment.groupBy({
      by: ['type'],
      _count: {
        type: true
      }
    });
    
    const appointmentsByType = appointmentTypes.map(type => ({
      name: type.type,
      count: type._count.type
    }));
    
    // Mendapatkan patients by gender
    const patientsByGender = await prisma.patient.groupBy({
      by: ['gender'],
      _count: {
        gender: true
      }
    });
    
    const formattedPatientsByGender = patientsByGender.map(gender => ({
      name: gender.gender === 'MALE' ? 'Laki-laki' : 'Perempuan',
      value: gender._count.gender
    }));
    
    // Mendapatkan patients by age
    // Ini memerlukan kalkulasi di level aplikasi karena data umur dihitung dari tanggal lahir
    
    // Mendapatkan appointments by doctor
    const appointmentsByDoctorData = await prisma.appointment.groupBy({
      by: ['doctorId'],
      _count: {
        id: true
      }
    });
    
    // Mengambil nama dokter
    const doctorNames = await prisma.doctor.findMany({
      select: {
        id: true,
        name: true
      }
    });
    
    const doctorMap = new Map();
    doctorNames.forEach(doctor => {
      doctorMap.set(doctor.id, doctor.name);
    });
    
    const appointmentsByDoctor = appointmentsByDoctorData.map(item => ({
      name: `dr. ${doctorMap.get(item.doctorId) || 'Unknown'}`,
      count: item._count.id
    }));
    
    // Menghitung patients by age berdasarkan tanggal lahir
    const patients = await prisma.patient.findMany({
      select: {
        birthDate: true
      }
    });
    
    const ageGroups = {
      '0-12': 0,
      '13-18': 0,
      '19-35': 0,
      '36-50': 0,
      '51-65': 0,
      '65+': 0
    };
    
    patients.forEach(patient => {
      const birthDate = new Date(patient.birthDate);
      const ageDate = new Date(Date.now() - birthDate.getTime());
      const age = Math.abs(ageDate.getUTCFullYear() - 1970);
      
      if (age <= 12) ageGroups['0-12']++;
      else if (age <= 18) ageGroups['13-18']++;
      else if (age <= 35) ageGroups['19-35']++;
      else if (age <= 50) ageGroups['36-50']++;
      else if (age <= 65) ageGroups['51-65']++;
      else ageGroups['65+']++;
    });
    
    const patientsByAge = Object.entries(ageGroups).map(([name, count]) => ({
      name,
      count
    }));
    
    // Menyusun data untuk dashboard
    return {
      summary: {
        totalAppointments,
        todayAppointments,
        pendingAppointments,
        completedAppointments,
        totalPatients,
        activePatients,
        todayPatients,
        totalDoctors,
        availableDoctors
      },
      recentAppointments: formattedRecentAppointments,
      appointmentsByType,
      patientsByGender: formattedPatientsByGender,
      patientsByAge,
      appointmentsByDoctor,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching clinic dashboard data:', error);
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
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Hanya metode GET yang diizinkan
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Coba ambil data dari database dengan timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );
    
    const dataPromise = getDashboardDataFromDatabase();
    
    // Gunakan Promise.race untuk implementasi timeout
    const dashboardData = await Promise.race([dataPromise, timeoutPromise]);
    
    return res.status(200).json(dashboardData);
  } catch (error) {
    console.error('Error:', error);
    
    // Fallback ke mock data jika terjadi error
    return res.status(200).json(mockDashboardData);
  }
}
