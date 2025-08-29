import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../auth/[...nextauth]';
import { 
  getPurchasingAnalytics,
  getSupplierAnalytics 
} from '../../../../server/sequelize/adapters/purchasing-adapter';
import logger from '../../../../lib/logger';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    
    if (!session?.user?.id) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized' 
      });
    }

    const tenantId = session.user.tenant_id;

    switch (req.method) {
      case 'GET':
        return await handleGetAnalytics(req, res, tenantId);
      
      default:
        return res.status(405).json({ 
          success: false, 
          error: 'Method not allowed' 
        });
    }
  } catch (error) {
    logger.error('Purchasing analytics API error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}

async function handleGetAnalytics(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const {
      type = 'general',
      supplier_id,
      start_date,
      end_date
    } = req.query;

    const options = {
      startDate: start_date ? new Date(start_date as string) : undefined,
      endDate: end_date ? new Date(end_date as string) : undefined
    };

    let analytics;
    
    if (type === 'supplier' && supplier_id) {
      analytics = await getSupplierAnalytics(tenantId, supplier_id as string, options);
    } else {
      analytics = await getPurchasingAnalytics(tenantId, options);
    }

    return res.status(200).json({
      success: true,
      data: analytics,
      message: 'Analytics retrieved successfully'
    });
  } catch (error) {
    logger.error('Error getting purchasing analytics:', error);
    
    // Fallback to mock analytics data
    const mockAnalytics = {
      totalOrders: 45,
      totalAmount: 125000000,
      ordersByStatus: [
        { status: 'pending', count: 8, total: 25000000 },
        { status: 'approved', count: 12, total: 35000000 },
        { status: 'sent', count: 15, total: 45000000 },
        { status: 'received', count: 8, total: 18000000 },
        { status: 'cancelled', count: 2, total: 2000000 }
      ],
      topSuppliers: [
        {
          supplier_id: '1',
          supplier: {
            id: '1',
            name: 'PT Kimia Farma',
            supplier_code: 'SUP-000001'
          },
          order_count: 15,
          total_amount: 45000000
        },
        {
          supplier_id: '2',
          supplier: {
            id: '2',
            name: 'PT Indofarma',
            supplier_code: 'SUP-000002'
          },
          order_count: 12,
          total_amount: 35000000
        },
        {
          supplier_id: '3',
          supplier: {
            id: '3',
            name: 'PT Pharma Distribusi',
            supplier_code: 'SUP-000003'
          },
          order_count: 10,
          total_amount: 28000000
        }
      ]
    };

    return res.status(200).json({
      success: true,
      data: mockAnalytics,
      message: 'Analytics retrieved successfully (mock data)',
      isMock: true
    });
  }
}
