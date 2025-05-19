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
const mockPatients = {
  patients: [
    {
      id: 'PAT001',
      name: 'Ahmad Santoso',
      gender: 'MALE',
      birthDate: '1980-05-15',
      phoneNumber: '081234567890',
      email: 'ahmad.santoso@gmail.com',
      address: 'Jl. Mawar No. 10, Jakarta Selatan',
      bloodType: 'O+',
      registrationDate: '2024-11-10',
      medicalRecordNumber: 'MRN00123',
      emergencyContact: 'Siti Santoso (Istri) - 081234567891',
      isActive: true,
      lastVisit: '2025-04-20'
    },
    {
      id: 'PAT002',
      name: 'Siti Rahayu',
      gender: 'FEMALE',
      birthDate: '1992-08-22',
      phoneNumber: '081234567892',
      email: 'siti.rahayu@gmail.com',
      address: 'Jl. Melati No. 5, Jakarta Pusat',
      bloodType: 'A+',
      registrationDate: '2024-12-05',
      medicalRecordNumber: 'MRN00124',
      emergencyContact: 'Budi Rahayu (Suami) - 081234567893',
      isActive: true,
      lastVisit: '2025-05-01'
    },
    {
      id: 'PAT003',
      name: 'Budi Pratama',
      gender: 'MALE',
      birthDate: '1975-03-10',
      phoneNumber: '081234567894',
      email: 'budi.pratama@gmail.com',
      address: 'Jl. Anggrek No. 7, Jakarta Barat',
      bloodType: 'B+',
      registrationDate: '2025-01-15',
      medicalRecordNumber: 'MRN00125',
      emergencyContact: 'Dewi Pratama (Istri) - 081234567895',
      isActive: true,
      lastVisit: '2025-04-28'
    },
    {
      id: 'PAT004',
      name: 'Dewi Anggraini',
      gender: 'FEMALE',
      birthDate: '1988-11-28',
      phoneNumber: '081234567896',
      email: 'dewi.anggraini@gmail.com',
      address: 'Jl. Dahlia No. 12, Jakarta Utara',
      bloodType: 'AB+',
      registrationDate: '2025-02-03',
      medicalRecordNumber: 'MRN00126',
      emergencyContact: 'Agus Anggraini (Suami) - 081234567897',
      isActive: true,
      lastVisit: '2025-04-30'
    },
    {
      id: 'PAT005',
      name: 'Rudi Hermawan',
      gender: 'MALE',
      birthDate: '1965-07-18',
      phoneNumber: '081234567898',
      email: 'rudi.hermawan@gmail.com',
      address: 'Jl. Cempaka No. 9, Jakarta Timur',
      bloodType: 'O-',
      registrationDate: '2025-02-20',
      medicalRecordNumber: 'MRN00127',
      emergencyContact: 'Nina Hermawan (Istri) - 081234567899',
      isActive: false,
      lastVisit: '2025-03-15'
    }
  ],
  pagination: {
    total: 156,
    page: 1,
    limit: 20,
    totalPages: 8
  },
  isLive: false
};

/**
 * Mengambil daftar pasien dari database menggunakan Sequelize
 */
async function getPatientsFromDatabase(query: any) {
  try {
    const { search, page = 1, limit = 20, tab = 'allPatients' } = query;
    const pageNumber = parseInt(page as string);
    const limitNumber = parseInt(limit as string);
    const offset = (pageNumber - 1) * limitNumber;
    
    // Menyiapkan filter berdasarkan search term
    const whereClause: any = {};
    
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { medicalRecordNumber: { [Op.iLike]: `%${search}%` } },
        { phoneNumber: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    // Menyiapkan filter berdasarkan tab yang aktif
    if (tab === 'activePatients') {
      whereClause.status = 'active';
    } else if (tab === 'recentPatients') {
      // Mengurutkan berdasarkan kunjungan terakhir
      whereClause.lastVisitDate = { [Op.ne]: null };
    }
    
    // Menghitung total pasien
    const total = await db.Patient.count({
      where: whereClause
    });
    
    // Pengaturan pengurutan
    let order = [['name', 'ASC']];
    if (tab === 'recentPatients') {
      order = [['lastVisitDate', 'DESC']];
    }
    
    // Mengambil data pasien
    const patients = await db.Patient.findAll({
      where: whereClause,
      order,
      offset,
      limit: limitNumber,
      include: [{
        model: db.MedicalRecord,
        as: 'medicalRecords',
        limit: 1,
        order: [['visitDate', 'DESC']],
        required: false
      }]
    });
    
    // Menghitung total halaman
    const totalPages = Math.ceil(total / limitNumber);
    
    // Format data untuk response
    const formattedPatients = patients.map((patient: any) => {
      const patientJson = patient.toJSON();
      return {
        id: patientJson.id,
        name: patientJson.name,
        gender: patientJson.gender,
        birthDate: patientJson.dateOfBirth,
        phoneNumber: patientJson.phone,
        email: patientJson.email,
        address: patientJson.address,
        bloodType: patientJson.bloodType,
        registrationDate: patientJson.registrationDate,
        medicalRecordNumber: patientJson.medicalRecordNumber,
        emergencyContact: `${patientJson.emergencyContactName} (${patientJson.emergencyContactRelation}) - ${patientJson.emergencyContactPhone}`,
        isActive: patientJson.status === 'active',
        lastVisit: patientJson.lastVisitDate
      };
    });
    
    return {
      patients: formattedPatients,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      },
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching patients:', error);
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
  if (!allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Menangani metode GET - Mengambil daftar pasien
  if (req.method === 'GET') {
    try {
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getPatientsFromDatabase(req.query);
      
      // Gunakan Promise.race untuk implementasi timeout
      const patientsData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(patientsData);
    } catch (error) {
      console.error('Error:', error);
      
      // Fallback ke mock data jika terjadi error
      return res.status(200).json(mockPatients);
    }
  }
  
  // Menangani metode POST - Membuat pasien baru
  if (req.method === 'POST') {
    try {
      const { 
        name, 
        gender, 
        birthDate, 
        phoneNumber, 
        email, 
        address, 
        bloodType, 
        emergencyContact 
      } = req.body;
      
      // Validasi input
      if (!name || !gender || !birthDate || !phoneNumber) {
        return res.status(400).json({ 
          message: 'Data tidak lengkap. Nama, jenis kelamin, tanggal lahir, dan nomor telepon wajib diisi.' 
        });
      }
      
      // Generate nomor rekam medis
      const countPatients = await db.Patient.count();
      const newMedicalRecordNumber = `MRN${String(countPatients + 1).padStart(5, '0')}`;
      
      // Buat pasien baru
      const newPatient = await db.Patient.create({
        name,
        gender,
        dateOfBirth: new Date(birthDate),
        phone: phoneNumber,
        email,
        address,
        bloodType,
        medicalRecordNumber: newMedicalRecordNumber,
        emergencyContactName: emergencyContact.split(' - ')[0] || '',
        emergencyContactPhone: emergencyContact.split(' - ')[1] || '',
        emergencyContactRelation: 'Family',
        registrationDate: new Date(),
        status: 'active',
        tenantId: session.user.tenantId || 'default'
      });
      
      return res.status(201).json(newPatient);
    } catch (error) {
      console.error('Error creating patient:', error);
      return res.status(500).json({ message: 'Gagal membuat data pasien baru.' });
    }
  }
  
  // Jika metode tidak didukung
  return res.status(405).json({ message: 'Method not allowed' });
}
