import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import logger from '@/server/monitoring/logger';
import integrationAdapter from '@/server/sequelize/adapters/clinic-integration-adapter';

// Mock data yang akan digunakan jika database tidak tersedia
const mockInventoryData = {
  totalProducts: 324,
  lowStockProducts: 15,
  expiringProducts: 8,
  categoriesCount: 12,
  recentMovements: [
    { id: '1', productName: 'Paracetamol', quantity: 10, type: 'OUT', department: 'Klinik Umum', date: new Date() },
    { id: '2', productName: 'Amoxicillin', quantity: 5, type: 'OUT', department: 'Klinik Gigi', date: new Date() },
    { id: '3', productName: 'Vitamin C', quantity: 3, type: 'OUT', department: 'Klinik Umum', date: new Date() },
  ],
  topPrescribedProducts: [
    { id: '1', name: 'Paracetamol', count: 45, stock: 89 },
    { id: '2', name: 'Amoxicillin', count: 32, stock: 25 },
    { id: '3', name: 'Vitamin C', count: 28, stock: 120 },
    { id: '4', name: 'Cetirizine', count: 24, stock: 45 },
    { id: '5', name: 'Omeprazole', count: 18, stock: 36 },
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
      logger.warn('Unauthorized access attempt to clinic integration inventory API');
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    // Set request timeout to prevent hanging requests
    const timeoutId = setTimeout(() => {
      logger.warn('Request timeout in clinic integration inventory API');
      return res.status(504).json({ message: 'Request timeout' });
    }, 15000); // 15 second timeout

    try {
      logger.info('Fetching inventory data for clinic integration');
      
      // Extract tenantId from session or use default for development
      const tenantId = session?.user?.tenantId || process.env.DEFAULT_TENANT_ID || 'default';
      
      // Get inventory data using the integration adapter
      const { page = 1, limit = 10 } = req.query;
      const filters: {search?: string; category?: string; status?: string} = {};
      
      // Apply search filters if provided
      if (req.query.search) {
        filters.search = req.query.search as string;
      }
      if (req.query.category) {
        filters.category = req.query.category as string;
      }
      if (req.query.status) {
        filters.status = req.query.status as string;
      }
      
      // Get inventory items from the adapter
      const inventory = await integrationAdapter.getClinicInventory(
        filters,
        { 
          page: parseInt(Array.isArray(page) ? page[0] : page as string, 10) || 1, 
          limit: parseInt(Array.isArray(limit) ? limit[0] : limit as string, 10) || 10 
        },
        tenantId
      );
      
      // Clear the timeout since we got a response
      clearTimeout(timeoutId);
      
      // Return successful response
      return res.status(200).json({
        ...inventory,
        isFromMock: false
      });
      
    } catch (dbError) {
      logger.error('Error fetching inventory data from database', { error: dbError });
      
      // Clear the timeout since we got a response
      clearTimeout(timeoutId);
      
      // Fallback ke mock data jika database tidak tersedia
      return res.status(200).json({
        ...mockInventoryData,
        isFromMock: true,
        error: process.env.NODE_ENV !== 'production' ? String(dbError) : undefined
      });
    }
    
  } catch (error) {
    logger.error('Error in clinic inventory integration API', { error });
    return res.status(500).json({ message: 'Internal server error', error: String(error) });
  }
}
