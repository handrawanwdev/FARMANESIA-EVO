import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import logger from '@/server/monitoring/logger';
import integrationAdapter from '@/server/sequelize/adapters/clinic-integration-adapter';

// Mock data yang akan digunakan jika database tidak tersedia
const mockReportsData = {
  visitsByDepartment: [
    { department: 'Poli Umum', count: 245 },
    { department: 'Poli Gigi', count: 132 },
    { department: 'Poli Spesialis', count: 98 },
    { department: 'Laboratorium', count: 64 },
    { department: 'Radiologi', count: 28 },
  ],
  patientDemographics: {
    gender: [
      { gender: 'Laki-laki', count: 283, percentage: 49.9 },
      { gender: 'Perempuan', count: 284, percentage: 50.1 },
    ],
    ageGroups: [
      { group: '0-12', count: 78, percentage: 13.8 },
      { group: '13-17', count: 45, percentage: 7.9 },
      { group: '18-30', count: 124, percentage: 21.9 },
      { group: '31-45', count: 152, percentage: 26.8 },
      { group: '46-60', count: 112, percentage: 19.8 },
      { group: '60+', count: 56, percentage: 9.9 },
    ],
    paymentTypes: [
      { type: 'Umum', count: 385, percentage: 67.9 },
      { type: 'BPJS', count: 168, percentage: 29.6 },
      { type: 'Asuransi', count: 14, percentage: 2.5 },
    ],
  },
  topDiagnoses: [
    { code: 'J06.9', name: 'Infeksi Saluran Pernapasan Akut', count: 87 },
    { code: 'A09', name: 'Gastroenteritis', count: 54 },
    { code: 'M54.5', name: 'Low Back Pain', count: 48 },
    { code: 'J45', name: 'Asma', count: 32 },
    { code: 'E11', name: 'Diabetes Mellitus Tipe 2', count: 29 },
  ],
  topMedicationsPrescribed: [
    { name: 'Paracetamol 500mg', count: 156 },
    { name: 'Amoxicillin 500mg', count: 124 },
    { name: 'Vitamin C 500mg', count: 98 },
    { name: 'Cetirizine 10mg', count: 87 },
    { name: 'Omeprazole 20mg', count: 65 },
  ],
  monthlyVisits: [
    { month: 'Jan', count: 78 },
    { month: 'Feb', count: 82 },
    { month: 'Mar', count: 75 },
    { month: 'Apr', count: 62 },
    { month: 'Mei', count: 68 },
    { month: 'Jun', count: 74 },
  ],
  isFromMock: true
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Periksa autentikasi
    const session = await getServerSession(req, res, authOptions);
    
    // Hanya skip autentikasi untuk development
    if (!session && process.env.NODE_ENV === 'production') {
      logger.warn('Unauthorized access attempt to clinic integration reports API');
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Set request timeout to prevent hanging requests
    const timeoutId = setTimeout(() => {
      logger.warn('Request timeout in clinic integration reports API');
      return res.status(504).json({ message: 'Request timeout' });
    }, 15000); // 15 second timeout

    // Coba dapatkan data dari database
    try {
      logger.info('Fetching reports data for clinic integration');
      
      // Extract tenantId from session or use default for development
      const tenantId = session?.user?.tenantId || process.env.DEFAULT_TENANT_ID || 'default';
      
      // Extract query parameters
      const { type = 'all', startDate, endDate } = req.query;
      const reportType = Array.isArray(type) ? type[0] : type;
      
      // Parse date range if provided
      // Convert to the format expected by the adapter
      const dateRange: { start: Date; end: Date } = {
        start: startDate ? new Date(Array.isArray(startDate) ? startDate[0] : startDate) : new Date(new Date().setDate(new Date().getDate() - 30)), // Default to last 30 days
        end: endDate ? new Date(Array.isArray(endDate) ? endDate[0] : endDate) : new Date()
      };
      
      // Get reports data from adapter based on type
      let reportData;
      if (reportType === 'all') {
        // Get all report types
        const prescriptionData = await integrationAdapter.getClinicReports('prescriptions', dateRange, tenantId);
        const inventoryData = await integrationAdapter.getClinicReports('inventory', dateRange, tenantId);
        const visitData = await integrationAdapter.getClinicReports('visits', dateRange, tenantId);
          
        reportData = {
          prescriptions: prescriptionData,
          inventory: inventoryData,
          visits: visitData
        };
      } else {
        // Get specific report type
        reportData = await integrationAdapter.getClinicReports(reportType, dateRange, tenantId);
      }
      
      // Clear the timeout since we got a response
      clearTimeout(timeoutId);
      
      // Return successful response with report data
      return res.status(200).json({
        ...reportData,
        isFromMock: false,
        reportType
      });
      
    } catch (dbError) {
      logger.error('Error fetching reports data from database', { error: dbError });
      
      // Clear the timeout since we got a response
      clearTimeout(timeoutId);
      
      // Fallback ke mock data jika database tidak tersedia
      return res.status(200).json({
        ...mockReportsData,
        isFromMock: true,
        error: process.env.NODE_ENV !== 'production' ? String(dbError) : undefined
      });
    }
    
  } catch (error) {
    logger.error('Error in clinic reports integration API', { error });
    return res.status(500).json({ message: 'Internal server error', error: String(error) });
  }
}
