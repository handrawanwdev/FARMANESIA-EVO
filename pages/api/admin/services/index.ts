import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { adminServicesAdapter } from '@/server/sequelize/adapters/admin-services-adapter';

// Define session type locally
interface ExtendedSession {
  user?: {
    id?: string;
    name?: string;
    email?: string;
    role?: string;
    tenantId?: string;
  };
  expires: string;
}

// Mock data untuk layanan
const mockServices = [
  {
    id: 'serv_consultation_general',
    name: 'Konsultasi Dokter Umum',
    description: 'Konsultasi dengan dokter umum untuk keluhan kesehatan umum',
    category: 'Konsultasi',
    price: 50000,
    duration: 15,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_consultation_specialist',
    name: 'Konsultasi Dokter Spesialis',
    description: 'Konsultasi dengan dokter spesialis',
    category: 'Konsultasi',
    price: 150000,
    duration: 30,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_medical_checkup_basic',
    name: 'Medical Check Up Dasar',
    description: 'Pemeriksaan kesehatan dasar termasuk tekanan darah, gula darah, dan kolesterol',
    category: 'Pemeriksaan',
    price: 200000,
    duration: 60,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_injection',
    name: 'Suntik / Injeksi',
    description: 'Layanan suntik obat sesuai resep dokter',
    category: 'Tindakan',
    price: 25000,
    duration: 10,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_wound_care_simple',
    name: 'Perawatan Luka Ringan',
    description: 'Perawatan dan pembersihan luka ringan',
    category: 'Tindakan',
    price: 50000,
    duration: 20,
    isActive: true,
    requiredRole: 'NURSE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_wound_care_complex',
    name: 'Perawatan Luka Kompleks',
    description: 'Perawatan luka yang membutuhkan penanganan khusus',
    category: 'Tindakan',
    price: 100000,
    duration: 30,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_lab_blood',
    name: 'Tes Darah Lengkap',
    description: 'Pemeriksaan darah lengkap termasuk hemoglobin, sel darah, dan fungsi organ',
    category: 'Laboratorium',
    price: 150000,
    duration: 15,
    isActive: true,
    requiredRole: 'LAB_TECHNICIAN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_lab_urine',
    name: 'Tes Urin Lengkap',
    description: 'Pemeriksaan urin lengkap',
    category: 'Laboratorium',
    price: 75000,
    duration: 10,
    isActive: true,
    requiredRole: 'LAB_TECHNICIAN',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_delivery',
    name: 'Pengantaran Obat',
    description: 'Layanan pengantaran obat ke alamat pasien',
    category: 'Lainnya',
    price: 15000,
    duration: 0,
    isActive: true,
    requiredRole: 'PHARMACY',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_doctor_fee',
    name: 'Jasa Dokter',
    description: 'Jasa dokter untuk resep dan pengobatan',
    category: 'Administrasi',
    price: 50000,
    duration: 0,
    isActive: true,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_admin',
    name: 'Biaya Administrasi',
    description: 'Biaya administrasi untuk pelayanan klinik',
    category: 'Administrasi',
    price: 10000,
    duration: 0,
    isActive: true,
    requiredRole: 'CASHIER',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'serv_telemedicine',
    name: 'Telemedicine',
    description: 'Konsultasi dokter jarak jauh via video call',
    category: 'Konsultasi',
    price: 75000,
    duration: 15,
    isActive: false,
    requiredRole: 'DOCTOR',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Method validation
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      error: 'Method not allowed',
      message: 'Only GET and POST methods are allowed'
    });
  }
  
  try {
    // Authentication check
    const session = await getServerSession(req, res, authOptions) as ExtendedSession;
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }
    
    // Authorization check
    const allowedRoles = ['ADMIN', 'MANAGER'];
    if (!allowedRoles.includes(session.user.role as string)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
    }
    
    const tenantId = session.user.tenantId;
    
    // Handle GET request - List all services
    if (req.method === 'GET') {
      console.log('[admin-services] Fetching services list', { 
        userId: session.user.id, 
        tenantId 
      });
      
      const { category, isActive, requiredRole } = req.query;
      const filters = {
        category: category as string,
        isActive: isActive ? isActive === 'true' : undefined,
        requiredRole: requiredRole as string
      };
      
      const result = await adminServicesAdapter.getServices(filters, tenantId);
      
      return res.status(200).json({
        success: true,
        services: result.data,
        isFromMock: result.isFromMock,
        timestamp: new Date().toISOString()
      });
    }
    
    // Handle POST request - Create a new service
    if (req.method === 'POST') {
      console.log('[admin-services] Creating new service', { 
        userId: session.user.id, 
        tenantId 
      });
      
      const { 
        name, 
        description, 
        category, 
        price, 
        duration, 
        requiredRole,
        isActive = true 
      } = req.body;
      
      // Validate required fields
      if (!name || !category || price === undefined) {
        return res.status(400).json({ 
          success: false, 
          error: 'Validation failed',
          message: 'Name, category, and price are required'
        });
      }
      
      const serviceData = {
        name,
        description,
        category,
        price: Number(price),
        duration: duration ? Number(duration) : null,
        requiredRole,
        isActive: Boolean(isActive)
      };
      
      const result = await adminServicesAdapter.createService(serviceData, tenantId);
      
      return res.status(201).json({
        success: true,
        data: result.data,
        isFromMock: result.isFromMock,
        timestamp: new Date().toISOString()
      });
    }
    
  } catch (error: any) {
    console.error('[admin-services] Error in services endpoint', { 
      error: error.message,
      stack: error.stack 
    });
    
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to process request',
      isFromMock: false,
      timestamp: new Date().toISOString()
    });
  }
}
