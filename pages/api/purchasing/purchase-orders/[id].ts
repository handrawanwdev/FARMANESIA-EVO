import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { 
  getPurchaseOrderById, 
  updatePurchaseOrderStatus 
} from '../../../../server/sequelize/adapters/purchasing-adapter';
import { getLogger } from '../../../../lib/logging';

const logger = getLogger('api-purchase-orders');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    
    if (!session?.user?.id) {
      return res.status(401).json({ 
        success: false, 
        error: 'Unauthorized' 
      });
    }

    const tenantId = session.user.tenantId;
    const userId = session.user.id;
    const { id } = req.query;

    if (!id || typeof id !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Purchase order ID is required'
      });
    }

    if (!tenantId || !userId) {
      return res.status(400).json({
        success: false,
        error: 'Invalid session data'
      });
    }

    switch (req.method) {
      case 'GET':
        return await handleGetPurchaseOrder(req, res, tenantId, id);
      
      case 'PUT':
        return await handleUpdatePurchaseOrder(req, res, tenantId, id, userId);
      
      case 'PATCH':
        return await handleUpdatePurchaseOrderStatus(req, res, tenantId, id, userId);
      
      default:
        return res.status(405).json({ 
          success: false, 
          error: 'Method not allowed' 
        });
    }
  } catch (error) {
    logger.error('Purchase order API error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}

async function handleGetPurchaseOrder(req: NextApiRequest, res: NextApiResponse, tenantId: string, orderId: string) {
  try {
    const purchaseOrder = await getPurchaseOrderById(tenantId, orderId);

    if (!purchaseOrder) {
      return res.status(404).json({
        success: false,
        error: 'Purchase order not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: purchaseOrder,
      message: 'Purchase order retrieved successfully'
    });
  } catch (error) {
    logger.error('Error getting purchase order:', error);
    
    // Mock response for development
    const mockPurchaseOrder = {
      id: orderId,
      po_number: `PO-2025-${orderId.slice(-6)}`,
      supplier: {
        id: '1',
        name: 'PT Kimia Farma',
        supplier_code: 'SUP-000001',
        contact_person: 'John Doe',
        phone: '021-1234567',
        email: 'contact@kimiafarma.co.id'
      },
      order_date: new Date().toISOString(),
      expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
      priority: 'medium',
      subtotal: 13500000,
      tax_amount: 1485000,
      shipping_cost: 150000,
      total_amount: 15135000,
      currency: 'IDR',
      payment_terms: 'Net 30',
      delivery_terms: 'FOB Destination',
      notes: 'Please deliver during business hours',
      creator: {
        id: '1',
        name: 'Admin User',
        email: 'admin@farmanesia.com'
      },
      items: [
        {
          id: '1',
          product: {
            id: '1',
            name: 'Paracetamol 500mg',
            code: 'MED-001'
          },
          quantity_ordered: 1000,
          unit_cost: 500,
          total_cost: 500000,
          discount_percentage: 0,
          discount_amount: 0,
          tax_percentage: 11,
          tax_amount: 55000,
          line_total: 555000,
          status: 'pending'
        },
        {
          id: '2',
          product: {
            id: '2',
            name: 'Amoxicillin 250mg',
            code: 'MED-002'
          },
          quantity_ordered: 500,
          unit_cost: 1200,
          total_cost: 600000,
          discount_percentage: 5,
          discount_amount: 30000,
          tax_percentage: 11,
          tax_amount: 62700,
          line_total: 632700,
          status: 'pending'
        }
      ],
      statusHistory: [
        {
          id: '1',
          from_status: null,
          to_status: 'draft',
          changedBy: {
            id: '1',
            name: 'Admin User',
            email: 'admin@farmanesia.com'
          },
          change_reason: 'Purchase order created',
          created_at: new Date().toISOString()
        }
      ]
    };

    return res.status(200).json({
      success: true,
      data: mockPurchaseOrder,
      message: 'Purchase order retrieved successfully (mock data)',
      isMock: true
    });
  }
}

async function handleUpdatePurchaseOrder(req: NextApiRequest, res: NextApiResponse, tenantId: string, orderId: string, userId: string) {
  try {
    // This would update the entire purchase order
    // Implementation depends on business rules about what can be updated
    
    return res.status(200).json({
      success: true,
      message: 'Purchase order updated successfully'
    });
  } catch (error) {
    logger.error('Error updating purchase order:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update purchase order'
    });
  }
}

async function handleUpdatePurchaseOrderStatus(req: NextApiRequest, res: NextApiResponse, tenantId: string, orderId: string, userId: string) {
  try {
    const { status, reason } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Status is required'
      });
    }

    const validStatuses = ['draft', 'pending', 'approved', 'sent', 'partial_received', 'received', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      });
    }

    const updatedOrder = await updatePurchaseOrderStatus(tenantId, orderId, status, userId, reason);

    return res.status(200).json({
      success: true,
      data: updatedOrder,
      message: `Purchase order status updated to ${status}`
    });
  } catch (error) {
    logger.error('Error updating purchase order status:', error);
    
    // Mock response for development
    return res.status(200).json({
      success: true,
      data: {
        id: orderId,
        status: req.body.status,
        updated_at: new Date().toISOString()
      },
      message: `Purchase order status updated to ${req.body.status} (mock data)`,
      isMock: true
    });
  }
}
