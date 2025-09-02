import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { analyticsAdapter } from '@/server/sequelize/adapters/analytics-adapter';

// Define session type locally to avoid import issues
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

// Mock data untuk fallback
const mockSummaryData = {
  totalPatients: 342,
  totalPrescriptions: 287,
  totalRevenue: 35750000,
  avgPrescriptionValue: 124600,
  conversionRate: 83.9,
  avgProcessingTime: 17,
};

const mockTimelineData = [
  { date: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(), medicalRecords: 15, prescriptions: 12, invoices: 12 },
  { date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), medicalRecords: 18, prescriptions: 15, invoices: 14 },
  { date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), medicalRecords: 12, prescriptions: 10, invoices: 10 },
  { date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), medicalRecords: 21, prescriptions: 19, invoices: 18 },
  { date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), medicalRecords: 16, prescriptions: 14, invoices: 14 },
  { date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), medicalRecords: 19, prescriptions: 15, invoices: 15 },
  { date: new Date().toISOString(), medicalRecords: 11, prescriptions: 9, invoices: 8 }
];

const mockDiagnosisData = [
  { name: 'ISPA', count: 42, percentage: 14.6 },
  { name: 'Hipertensi', count: 38, percentage: 13.2 },
  { name: 'Diabetes', count: 31, percentage: 10.8 },
  { name: 'Gastritis', count: 27, percentage: 9.4 },
  { name: 'Dermatitis', count: 23, percentage: 8.0 },
  { name: 'Lainnya', count: 126, percentage: 44.0 }
];

const mockRevenueCategoryData = [
  { name: 'Antibiotik', value: 42 },
  { name: 'Analgesik', value: 18 },
  { name: 'Antihipertensi', value: 15 },
  { name: 'Antidiabetes', value: 10 },
  { name: 'Suplemen', value: 8 },
  { name: 'Lainnya', value: 7 }
];

const mockMonthlyTrendData = [
  { month: 'Jan', medicalRecords: 95, prescriptions: 78 },
  { month: 'Feb', medicalRecords: 102, prescriptions: 87 },
  { month: 'Mar', medicalRecords: 118, prescriptions: 96 },
  { month: 'Apr', medicalRecords: 125, prescriptions: 107 },
  { month: 'Mei', medicalRecords: 132, prescriptions: 112 }
];

const mockPrescriptionStatusData = [
  { name: 'Selesai', value: 240 },
  { name: 'Dalam Proses', value: 35 },
  { name: 'Dibatalkan', value: 12 }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Hanya method GET yang diizinkan
  if (req.method !== 'GET') {
    return res.status(405).json({ 
      success: false, 
      error: 'Method not allowed',
      message: 'Only GET method is allowed'
    });
  }

  try {
    // Cek autentikasi
    const session = await getServerSession(req, res, authOptions) as ExtendedSession;
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    // Cek role yang diizinkan
    const allowedRoles = ['ADMIN', 'MANAGER', 'DOCTOR', 'PHARMACIST'];
    if (!allowedRoles.includes(session.user.role as string)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Forbidden',
        message: 'Insufficient permissions'
      });
    }

    // Dapatkan parameter filter
    const { period = '7days' } = req.query;
    const tenantId = session.user.tenantId;

    console.log('[analytics] Fetching clinic-pharmacy analytics', { 
      userId: session.user.id, 
      tenantId, 
      period 
    });

    // Gunakan adapter untuk mendapatkan data analytics
    const result = await analyticsAdapter.getClinicPharmacyAnalytics(
      { period: period as string },
      tenantId
    );

    // Kirim respons dengan data analitik
    return res.status(200).json({
      success: true,
      data: result.data,
      isFromMock: result.isFromMock,
      timestamp: new Date().toISOString()
    });

  } catch (error: any) {
    console.error('[analytics] Error in clinic-pharmacy analytics endpoint', { 
      error: error.message,
      stack: error.stack 
    });
    
    // Fallback ke mock data jika terjadi error
    return res.status(200).json({
      success: true,
      data: {
        summary: mockSummaryData,
        timeline: mockTimelineData,
        diagnosis: mockDiagnosisData,
        revenueCategory: mockRevenueCategoryData,
        monthlyTrend: mockMonthlyTrendData,
        prescriptionStatus: mockPrescriptionStatusData
      },
      isFromMock: true,
      error: 'Database operation failed, using fallback data',
      timestamp: new Date().toISOString()
    });
  }
}
