import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

// Import Sequelize models from root models directory
const Employee = require('../../../../models/Employee');
const EmployeeEducation = require('../../../../models/EmployeeEducation');
const EmployeeWorkExperience = require('../../../../models/EmployeeWorkExperience');
const EmployeeCertification = require('../../../../models/EmployeeCertification');
const EmployeeSkill = require('../../../../models/EmployeeSkill');
const User = require('../../../../models/User');

// Mock data untuk staff
const mockStaff = [
  {
    id: '1',
    employeeId: 'EMP001',
    name: 'Dr. Ahmad Wijaya',
    email: 'ahmad.wijaya@farmanesia.com',
    phoneNumber: '+62812345678',
    position: 'Dokter Umum',
    department: 'CLINICAL',
    workLocation: 'GENERAL_CLINIC',
    role: 'DOCTOR',
    status: 'ACTIVE',
    joinDate: '2023-01-15',
    specialization: 'Kedokteran Umum',
    licenseNumber: 'SIP.001/2023',
    userId: null
  },
  {
    id: '2',
    employeeId: 'EMP002',
    name: 'Siti Nurhaliza',
    email: 'siti.nurhaliza@farmanesia.com',
    phoneNumber: '+62812345679',
    position: 'Apoteker',
    department: 'PHARMACY',
    workLocation: 'MAIN_PHARMACY',
    role: 'PHARMACIST',
    status: 'ACTIVE',
    joinDate: '2023-02-01',
    specialization: 'Farmasi Klinis',
    licenseNumber: 'SIPA.002/2023',
    userId: null
  },
  {
    id: '3',
    employeeId: 'EMP003',
    name: 'Budi Santoso',
    email: 'budi.santoso@farmanesia.com',
    phoneNumber: '+62812345680',
    position: 'Kasir',
    department: 'ADMINISTRATION',
    workLocation: 'CASHIER_FRONT',
    role: 'CASHIER',
    status: 'ACTIVE',
    joinDate: '2023-03-10',
    specialization: null,
    licenseNumber: null,
    userId: null
  },
  {
    id: '4',
    employeeId: 'EMP004',
    name: 'Maya Sari',
    email: 'maya.sari@farmanesia.com',
    phoneNumber: '+62812345681',
    position: 'Perawat',
    department: 'CLINICAL',
    workLocation: 'GENERAL_CLINIC',
    role: 'NURSE',
    status: 'ACTIVE',
    joinDate: '2023-04-05',
    specialization: 'Perawatan Umum',
    licenseNumber: 'STR.004/2023',
    userId: null
  },
  {
    id: '5',
    employeeId: 'EMP005',
    name: 'Rizki Pratama',
    email: 'rizki.pratama@farmanesia.com',
    phoneNumber: '+62812345682',
    position: 'Admin Inventory',
    department: 'ADMINISTRATION',
    workLocation: 'INVENTORY',
    role: 'INVENTORY_MANAGER',
    status: 'ACTIVE',
    joinDate: '2023-05-20',
    specialization: null,
    licenseNumber: null,
    userId: null
  },
  {
    id: '6',
    employeeId: 'EMP006',
    name: 'Dr. Sarah Putri',
    email: 'sarah.putri@farmanesia.com',
    phoneNumber: '+6281122334455',
    position: 'Dokter Spesialis Anak',
    department: 'CLINICAL',
    workLocation: 'SPECIALIST_CLINIC',
    role: 'DOCTOR',
    status: 'ACTIVE',
    joinDate: '2024-03-05',
    specialization: 'PEDIATRICS',
    licenseNumber: 'SIP.10.01.1.2.445566',
    userId: null
  },
  {
    id: '7',
    employeeId: 'EMP007',
    name: 'Joko Widodo',
    email: 'joko.widodo@farmanesia.com',
    phoneNumber: '+6283456789012',
    position: 'Manajer Inventori',
    department: 'ADMINISTRATION',
    workLocation: 'INVENTORY',
    role: 'INVENTORY_MANAGER',
    status: 'ACTIVE',
    joinDate: '2024-01-25',
    specialization: null,
    licenseNumber: null,
    userId: null
  },
  {
    id: '8',
    employeeId: 'EMP008',
    name: 'Ratna Dewi',
    email: 'ratna.dewi@farmanesia.com',
    phoneNumber: '+6285512345678',
    position: 'Resepsionis',
    department: 'ADMINISTRATION',
    workLocation: 'FRONT_DESK',
    role: 'RECEPTIONIST',
    status: 'ACTIVE',
    joinDate: '2024-02-10',
    specialization: null,
    licenseNumber: null,
    userId: null
  },
  {
    id: '9',
    employeeId: 'EMP009',
    name: 'Hendra Wijaya',
    email: 'hendra.wijaya@farmanesia.com',
    phoneNumber: '+6282233445566',
    position: 'Apoteker',
    department: 'PHARMACY',
    workLocation: 'CLINIC_PHARMACY',
    role: 'PHARMACIST',
    status: 'INACTIVE',
    joinDate: '2023-11-01',
    specialization: 'Farmasi Klinis',
    licenseNumber: 'SIPA.10.01.1.2.112233',
    userId: null
  },
  {
    id: '10',
    employeeId: 'EMP010',
    name: 'Dr. Bambang Suryono',
    email: 'bambang.suryono@farmanesia.com',
    phoneNumber: '+6281987654321',
    position: 'Dokter Spesialis Jantung',
    department: 'CLINICAL',
    workLocation: 'SPECIALIST_CLINIC',
    role: 'DOCTOR',
    status: 'ACTIVE',
    joinDate: '2024-04-01',
    specialization: 'CARDIOLOGY',
    licenseNumber: 'SIP.10.01.1.2.789123',
    userId: null
  }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Cek metode request
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Cek autentikasi
  const session = await getServerSession(req, res, authOptions) as any;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Cek role yang diizinkan (ADMIN, SUPER_ADMIN, OWNER, MANAGER)
  const allowedRoles = ['ADMIN', 'SUPER_ADMIN', 'OWNER', 'MANAGER'];
  if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const tenantId = session.user?.tenantId;

  // Handle GET request (daftar staff)
  if (req.method === 'GET') {
    const { role, department, status, search, page, limit } = req.query;
    
    const filters = {
      role: role as string,
      department: department as string,
      status: status as string,
      search: search as string,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 50
    };

    try {
      // Try to get staff from database
      const employees = await Employee.findAll({
        include: [
          { model: User, as: 'user' },
          { model: EmployeeEducation, as: 'education' },
          { model: EmployeeWorkExperience, as: 'workExperience' },
          { model: EmployeeCertification, as: 'certifications' },
          { model: EmployeeSkill, as: 'skills' }
        ],
        where: tenantId ? { tenantId } : {}
      });

      if (employees && employees.length > 0) {
        return res.status(200).json({
          success: true,
          data: employees,
          pagination: { total: employees.length, page: 1, limit: 50 },
          isFromMock: false
        });
      }
    } catch (error) {
      console.error('Database error:', error);
    }

    // Fallback to mock data
    return res.status(200).json({
      success: true,
      data: mockStaff,
      pagination: { total: mockStaff.length, page: 1, limit: 50 },
      isFromMock: true
    });
  }
  
  // Handle POST request (tambah staff baru)
  if (req.method === 'POST') {
    const staffData = req.body;
    
    // Validasi data yang diperlukan
    if (!staffData.name || !staffData.email || !staffData.role || !staffData.department || !staffData.position || !staffData.workLocation) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields' 
      });
    }
    
    try {
      // Try to create employee in database
      const newEmployee = await Employee.create({
        employeeId: `EMP${Date.now()}`,
        name: staffData.name,
        email: staffData.email,
        phoneNumber: staffData.phoneNumber,
        position: staffData.position,
        department: staffData.department,
        workLocation: staffData.workLocation,
        role: staffData.role,
        status: staffData.status || 'ACTIVE',
        joinDate: staffData.joinDate || new Date(),
        specialization: staffData.specialization,
        licenseNumber: staffData.licenseNumber,
        tenantId: tenantId
      });

      return res.status(201).json({
        success: true,
        data: newEmployee,
        message: 'Staff created successfully',
        isFromMock: false
      });
    } catch (error: any) {
      if (error?.message === 'Email already registered') {
        return res.status(400).json({ 
          success: false,
          error: 'Email already registered' 
        });
      }
      
      return res.status(500).json({ 
        success: false,
        error: 'Internal server error' 
      });
    }
  }
}
