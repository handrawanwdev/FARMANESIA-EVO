import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]';
import createLoggerFactory from '../../../../lib/logger-factory';

const logger = createLoggerFactory().child({ module: 'purchasing-supplier-analytics-api' });

// Type definition sesuai dengan session Next-Auth di aplikasi
interface SessionUser {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  tenantId: string;
}

interface Session {
  user: SessionUser;
  expires: string;
}

// Mock data sebagai fallback jika database query gagal
const mockSupplierAnalytics = [
  {
    id: 'sa001',
    supplierId: 'sup001',
    supplierName: 'PT Kimia Farma',
    totalOrders: 28,
    totalAmount: 18750000,
    onTimeDelivery: 25,
    lateDelivery: 3,
    qualityIssues: 1,
    performanceScore: 92,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'sa002',
    supplierId: 'sup002',
    supplierName: 'PT Phapros',
    totalOrders: 23,
    totalAmount: 15620000,
    onTimeDelivery: 20,
    lateDelivery: 3,
    qualityIssues: 2,
    performanceScore: 89,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'sa003',
    supplierId: 'sup003',
    supplierName: 'PT Kalbe Farma',
    totalOrders: 31,
    totalAmount: 23750000,
    onTimeDelivery: 29,
    lateDelivery: 2,
    qualityIssues: 1,
    performanceScore: 95,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'sa004',
    supplierId: 'sup004',
    supplierName: 'PT Dexa Medica',
    totalOrders: 18,
    totalAmount: 12500000,
    onTimeDelivery: 15,
    lateDelivery: 3,
    qualityIssues: 2,
    performanceScore: 85,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'sa005',
    supplierId: 'sup005',
    supplierName: 'PT Sanbe Farma',
    totalOrders: 25,
    totalAmount: 16800000,
    onTimeDelivery: 22,
    lateDelivery: 3,
    qualityIssues: 1,
    performanceScore: 91,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate
    const session = await getServerSession(req, res, authOptions) as Session | null;
    if (!session || !session.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const tenantId = session.user.tenantId;
    
    // GET - Get supplier analytics
    if (req.method === 'GET') {
      const { supplierId } = req.query;
      
      try {
        // Import adapter functions Sequelize
        const { getSupplierAnalytics } = require('../../../../server/sequelize/adapters/purchasing-adapter');
        
        // Ambil data dari database menggunakan Sequelize
        const analytics = await getSupplierAnalytics(
          tenantId, 
          typeof supplierId === 'string' ? supplierId : undefined
        );
        
        if (analytics && (Array.isArray(analytics) ? analytics.length > 0 : true)) {
          return res.status(200).json({
            success: true,
            data: analytics,
            adapter: 'sequelize'
          });
        } else {
          // Jika tidak ada data dari database, gunakan data mock
          if (supplierId) {
            const mockData = mockSupplierAnalytics.find(s => s.supplierId === supplierId);
            return res.status(200).json({
              success: true,
              data: mockData || null,
              isMock: true
            });
          } else {
            return res.status(200).json({
              success: true,
              data: mockSupplierAnalytics,
              isMock: true
            });
          }
        }
      } catch (error: unknown) {
        console.error('Error fetching supplier analytics:', error);
        
        // Jika terjadi error, gunakan data mock
        if (supplierId) {
          const mockData = mockSupplierAnalytics.find(s => s.supplierId === supplierId);
          return res.status(200).json({
            success: true,
            data: mockData || null,
            isMock: true,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        } else {
          return res.status(200).json({
            success: true,
            data: mockSupplierAnalytics,
            isMock: true,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
    }
    
    // Method not allowed
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error: unknown) {
    console.error('Unexpected error in supplier analytics API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return res.status(500).json({ error: 'Internal server error', details: errorMessage });
  }
}
