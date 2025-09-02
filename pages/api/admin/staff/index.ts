import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { adminStaffAdapter } from '@/server/sequelize/adapters/admin-staff-adapter';
import type { ExtendedSession } from '@/types/next-auth';

// Mock data untuk staff
const mockStaffData = [
  {
    id: "staff-001",
    name: "Dr. Andi Wijaya",
    email: "andi.wijaya@farmanesia.com",
    role: "DOCTOR",
    position: "Dokter Umum Senior",
    department: "CLINICAL",
    workLocation: "GENERAL_CLINIC",
    status: "ACTIVE",
    joinDate: "2024-01-10",
    phoneNumber: "+6281234567890",
    specialization: "GENERAL",
    licenseNumber: "SIP.10.01.1.2.123456",
    biography: "Dokter umum dengan pengalaman 10 tahun dalam praktik medis umum dan gawat darurat.",
  },
  {
    id: "staff-002",
    name: "Dewi Sartika",
    email: "dewi.sartika@farmanesia.com",
    role: "PHARMACIST",
    position: "Apoteker Penanggung Jawab",
    department: "PHARMACY",
    workLocation: "MAIN_PHARMACY",
    status: "ACTIVE",
    joinDate: "2024-02-15",
    phoneNumber: "+6287654321098",
    licenseNumber: "SIPA.10.01.1.2.987654",
  },
  {
    id: "staff-003",
    name: "Budi Santoso",
    email: "budi.santoso@farmanesia.com",
    role: "ADMIN",
    position: "Manajer Operasional",
    department: "MANAGEMENT",
    workLocation: "ADMIN_OFFICE",
    status: "ACTIVE",
    joinDate: "2024-01-05",
    phoneNumber: "+6289876543210",
  },
  {
    id: "staff-004",
    name: "Siti Nurhaliza",
    email: "siti.nurhaliza@farmanesia.com",
    role: "NURSE",
    position: "Kepala Perawat",
    department: "CLINICAL",
    workLocation: "GENERAL_CLINIC",
    status: "ACTIVE",
    joinDate: "2024-01-20",
    phoneNumber: "+6282345678901",
  },
  {
    id: "staff-005",
    name: "Ahmad Hidayat",
    email: "ahmad.hidayat@farmanesia.com",
    role: "CASHIER",
    position: "Kasir Senior",
    department: "FINANCE",
    workLocation: "CASHIER_FRONT",
    status: "ACTIVE",
    joinDate: "2024-02-01",
    phoneNumber: "+6285678901234",
  },
  {
    id: "staff-006",
    name: "Dr. Maya Puspita",
    email: "maya.puspita@farmanesia.com",
    role: "DOCTOR",
    position: "Dokter Spesialis Anak",
    department: "CLINICAL",
    workLocation: "SPECIALIST_CLINIC",
    status: "ACTIVE",
    joinDate: "2024-03-05",
    phoneNumber: "+6281122334455",
    specialization: "PEDIATRICS",
    licenseNumber: "SIP.10.01.1.2.445566",
    biography: "Dokter spesialis anak dengan pengalaman 8 tahun dalam penanganan kesehatan anak dan balita.",
  },
  {
    id: "staff-007",
    name: "Joko Widodo",
    email: "joko.widodo@farmanesia.com",
    role: "INVENTORY_MANAGER",
    position: "Manajer Inventori",
    department: "PHARMACY",
    workLocation: "INVENTORY",
    status: "ACTIVE",
    joinDate: "2024-01-25",
    phoneNumber: "+6283456789012",
  },
  {
    id: "staff-008",
    name: "Ratna Dewi",
    email: "ratna.dewi@farmanesia.com",
    role: "RECEPTIONIST",
    position: "Resepsionis",
    department: "ADMINISTRATION",
    workLocation: "FRONT_DESK",
    status: "ACTIVE",
    joinDate: "2024-02-10",
    phoneNumber: "+6285512345678",
  },
  {
    id: "staff-009",
    name: "Hendra Wijaya",
    email: "hendra.wijaya@farmanesia.com",
    role: "PHARMACIST",
    position: "Apoteker",
    department: "PHARMACY",
    workLocation: "CLINIC_PHARMACY",
    status: "INACTIVE",
    joinDate: "2023-11-01",
    phoneNumber: "+6282233445566",
    licenseNumber: "SIPA.10.01.1.2.112233",
  },
  {
    id: "staff-010",
    name: "Dr. Bambang Suryono",
    email: "bambang.suryono@farmanesia.com",
    role: "DOCTOR",
    position: "Dokter Spesialis Jantung",
    department: "CLINICAL",
    workLocation: "SPECIALIST_CLINIC",
    status: "ACTIVE",
    joinDate: "2024-04-01",
    phoneNumber: "+6281654987321",
    specialization: "CARDIOLOGY",
    licenseNumber: "SIP.10.01.1.2.789123",
    biography: "Dokter spesialis jantung dan pembuluh darah dengan pengalaman 15 tahun di rumah sakit rujukan.",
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
  const session = await getServerSession(req, res, authOptions) as ExtendedSession;
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Cek role yang diizinkan (hanya ADMIN)
  if (session.user?.role !== 'ADMIN') {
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

    const result = await adminStaffAdapter.getAllStaff(filters, tenantId);
    
    return res.status(200).json({
      success: true,
      data: result.staff,
      pagination: result.pagination,
      isFromMock: result.isFromMock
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
      const result = await adminStaffAdapter.createStaff(staffData, tenantId);
      
      if (result.isFromMock) {
        return res.status(201).json({
          success: true,
          data: result,
          message: 'Staff created successfully (mock response)',
          isFromMock: true
        });
      }
      
      return res.status(201).json({
        success: true,
        data: {
          id: result.id,
          name: result.name,
          email: result.email,
          role: result.role,
          position: result.position,
          department: result.department,
          workLocation: result.workLocation,
          status: result.status
        },
        message: 'Staff created successfully',
        tempPassword: result.tempPassword, // For admin notification
        isFromMock: false
      });
    } catch (error) {
      if (error.message === 'Email already registered') {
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
