import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { adminStaffAdapter } from '@/server/sequelize/adapters/admin-staff-adapter';
import type { ExtendedSession } from '@/types/next-auth';

// Mock data untuk detail staff
const mockStaffDetails = {
  "staff-001": {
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
    address: "Jl. Mawar No. 10, Jakarta Selatan"
  },
  "staff-002": {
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
    address: "Jl. Melati No. 15, Jakarta Pusat"
  }
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Cek metode request
  if (req.method !== 'GET' && req.method !== 'PUT' && req.method !== 'DELETE') {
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

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Invalid staff ID' });
  }

  // Handle GET request (detail staff)
  if (req.method === 'GET') {
    const staff = await adminStaffAdapter.getStaffById(id, tenantId);
    
    if (!staff) {
      return res.status(404).json({ 
        success: false,
        error: 'Staff not found' 
      });
    }

    return res.status(200).json({
      success: true,
      data: staff,
      isFromMock: staff.isFromMock
    });
  }
  
  // Handle PUT request (update staff)
  if (req.method === 'PUT') {
    const staffData = req.body;
    
    // Validasi data yang diperlukan
    if (!staffData.name || !staffData.email || !staffData.role || !staffData.department || !staffData.position || !staffData.workLocation) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields' 
      });
    }
    
    try {
      const result = await adminStaffAdapter.updateStaff({ id, ...staffData }, tenantId);
      
      if (!result) {
        return res.status(404).json({ 
          success: false,
          error: 'Staff not found' 
        });
      }
      
      return res.status(200).json({
        success: true,
        data: result,
        message: 'Staff updated successfully',
        isFromMock: result.isFromMock
      });
    } catch (error) {
      if (error.message === 'Staff not found') {
        return res.status(404).json({ 
          success: false,
          error: 'Staff not found' 
        });
      }
      
      if (error.message === 'Email already registered by another staff') {
        return res.status(400).json({ 
          success: false,
          error: 'Email already registered by another staff' 
        });
      }
      
      return res.status(500).json({ 
        success: false,
        error: 'Internal server error' 
      });
    }
  }
  
  // Handle DELETE request (hapus staff)
  if (req.method === 'DELETE') {
    try {
      const result = await adminStaffAdapter.deleteStaff(id, tenantId);
      
      if (!result.success) {
        return res.status(404).json({ 
          success: false,
          error: 'Staff not found' 
        });
      }
      
      return res.status(200).json({
        success: true,
        message: 'Staff deleted successfully',
        isFromMock: result.isFromMock
      });
    } catch (error) {
      if (error.message === 'Staff not found') {
        return res.status(404).json({ 
          success: false,
          error: 'Staff not found' 
        });
      }
      
      return res.status(500).json({ 
        success: false,
        error: 'Internal server error' 
      });
    }
  }
}
