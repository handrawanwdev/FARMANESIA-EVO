import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { Op, Sequelize } from 'sequelize';
import db from '@/models';
import type { ExtendedSession } from '@/types/next-auth';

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
    const totalAppointments = await db.Appointment.count();
    
    // Menghitung appointments hari ini
    const todayAppointments = await db.Appointment.count({
      where: {
        appointmentDate: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        }
      }
    });
    
    // Menghitung pending appointments hari ini
    const pendingAppointments = await db.Appointment.count({
      where: {
        appointmentDate: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        },
        status: 'WAITING'
      }
    });
    
    // Menghitung completed appointments hari ini
    const completedAppointments = await db.Appointment.count({
      where: {
        appointmentDate: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        },
        status: 'COMPLETED'
      }
    });
    
    // Menghitung total patients
    const totalPatients = await db.Patient.count();
    
    // Menghitung active patients
    const activePatients = await db.Patient.count({
      where: {
        isActive: true
      }
    });
    
    // Menghitung today patients
    const todayPatientsQuery = await db.Appointment.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('patientId')), 'patientId']
      ],
      where: {
        appointmentDate: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        },
        status: {
          [Op.in]: ['WAITING', 'IN_PROGRESS', 'COMPLETED']
        }
      }
    });
    
    const todayPatients = todayPatientsQuery.length;
    
    // Menghitung total doctors
    const totalDoctors = await db.User.count({
      where: {
        role: 'DOCTOR'
      }
    });
    
    // Menghitung available doctors hari ini
    const availableDoctorsQuery = await db.DoctorSchedule.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('doctorId')), 'doctorId']
      ],
      where: {
        date: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        },
        isAvailable: true
      }
    });
    
    const availableDoctors = availableDoctorsQuery.length;
    
    // Mendapatkan recent appointments
    const recentAppointments = await db.Appointment.findAll({
      where: {
        appointmentDate: {
          [Op.gte]: today,
          [Op.lt]: tomorrow
        }
      },
      include: [
        { model: db.Patient, as: 'patient' },
        { model: db.User, as: 'doctor' }
      ],
      order: [['appointmentTime', 'ASC']],
      limit: 5
    });
    
    const formattedRecentAppointments = recentAppointments.map(appointment => {
      const plainAppointment = appointment.get({ plain: true });
      return {
        id: plainAppointment.id,
        patientName: plainAppointment.patient?.name || 'Unknown',
        doctorName: plainAppointment.doctor ? 
          `dr. ${plainAppointment.doctor.name}${plainAppointment.doctor.specialization ? `, ${plainAppointment.doctor.specialization}` : ''}` : 
          'Unknown',
        date: plainAppointment.appointmentDate ? new Date(plainAppointment.appointmentDate).toISOString().split('T')[0] : '',
        time: plainAppointment.appointmentTime ? plainAppointment.appointmentTime.toString().substring(0, 5) : '',
        status: plainAppointment.status,
        type: plainAppointment.type
      };
    });
    
    // Mendapatkan appointments by type
    const appointmentTypesQuery = await db.sequelize.query(
      `SELECT type, COUNT(*) as count FROM Appointments GROUP BY type`,
      { type: db.sequelize.QueryTypes.SELECT }
    );
    
    const appointmentsByType = appointmentTypesQuery.map((type: any) => ({
      name: type.type,
      count: parseInt(type.count, 10)
    }));
    
    // Mendapatkan patients by gender
    const patientsByGenderQuery = await db.sequelize.query(
      `SELECT gender, COUNT(*) as count FROM Patients GROUP BY gender`,
      { type: db.sequelize.QueryTypes.SELECT }
    );
    
    const formattedPatientsByGender = patientsByGenderQuery.map((gender: any) => ({
      name: gender.gender === 'MALE' ? 'Laki-laki' : 'Perempuan',
      value: parseInt(gender.count, 10)
    }));
    
    // Mendapatkan appointments by doctor
    const appointmentsByDoctorQuery = await db.sequelize.query(
      `SELECT doctorId, COUNT(*) as count FROM Appointments GROUP BY doctorId`,
      { type: db.sequelize.QueryTypes.SELECT }
    );
    
    // Mengambil nama dokter
    const doctorNames = await db.User.findAll({
      where: { role: 'DOCTOR' },
      attributes: ['id', 'name']
    });
    
    const doctorMap = new Map();
    doctorNames.forEach((doctor: any) => {
      doctorMap.set(doctor.id, doctor.get('name'));
    });
    
    const appointmentsByDoctor = appointmentsByDoctorQuery.map((item: any) => ({
      name: `dr. ${doctorMap.get(item.doctorId) || 'Unknown'}`,
      count: parseInt(item.count, 10)
    }));
    
    // Menghitung patients by age berdasarkan tanggal lahir
    const patients = await db.Patient.findAll({
      attributes: ['birthdate']
    });
    
    const ageGroups = {
      '0-12': 0,
      '13-18': 0,
      '19-35': 0,
      '36-50': 0,
      '51-65': 0,
      '65+': 0
    };
    
    patients.forEach((patient) => {
      const patientData = patient.get({ plain: true });
      if (!patientData.birthdate) return;
      
      const birthDate = new Date(patientData.birthdate);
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
  const session = await getServerSession(req, res, authOptions) as ExtendedSession | null;
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Cek jika user memiliki izin akses
  const allowedRoles = ['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'CLINICIAN'];
  if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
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
