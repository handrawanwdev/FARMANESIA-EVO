import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { createLogger } from '../../../lib/logger-factory';
import {
  createPurchaseOrder,
  getPurchaseOrders,
  getPurchaseOrderById,
  updatePurchaseOrderStatus
} from '../../../server/sequelize/adapters/purchasing-adapter';

const logger = createLogger('api/purchasing/purchase-orders');

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const childLogger = logger.child({ method: req.method, url: req.url });
  
  try {
    // Authentication check
    const session = await getServerSession(req, res, authOptions);
    if (!session?.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication required' 
      });
    }

    const { method } = req;
    const tenantId = req.headers['x-tenant-id'] as string || 'default';
    const userId = session.user.id;

    childLogger.info('Processing request', { method, tenantId, userId });

    switch (method) {
      case 'GET':
        return handleGetPurchaseOrders(req, res, tenantId, childLogger);
      case 'POST':
        return handleCreatePurchaseOrder(req, res, tenantId, userId || '', childLogger);
      case 'PUT':
        return handleUpdatePurchaseOrder(req, res, tenantId, userId || '', childLogger);
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        return res.status(405).json({ 
          success: false, 
          message: `Method ${method} not allowed` 
        });
    }
  } catch (error: any) {
    childLogger.error('Purchase Orders API Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleGetPurchaseOrders(req: NextApiRequest, res: NextApiResponse, tenantId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { 
      status,
      supplierId,
      startDate,
      endDate,
      search,
      page = '1',
      limit = '20',
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 20));

    const options = {
      page: pageNum,
      limit: limitNum,
      status: status as string,
      supplierId: supplierId as string,
      startDate: startDate as string,
      endDate: endDate as string,
      search: search as string,
      sortBy: sortBy as string,
      sortOrder: sortOrder as string
    };

    logger.info('Fetching purchase orders', { options });

    const result = await Promise.race([
      getPurchaseOrders(tenantId, options),
      timeoutPromise
    ]) as any;

    logger.info('Purchase orders fetched successfully', { 
      count: result.purchaseOrders?.length || 0,
      total: result.pagination?.total || 0
    });

    return res.status(200).json({
      success: true,
      data: result.purchaseOrders || [],
      pagination: result.pagination || {
        page: pageNum,
        limit: limitNum,
        total: 0,
        totalPages: 0
      },
      message: 'Purchase orders retrieved successfully',
      isFromMock: false
    });

  } catch (error: any) {
    logger.error('Get Purchase Orders Error:', error);
    
    // Fallback to mock data
    const mockData = generateMockPurchaseOrders();
    
    return res.status(200).json({
      success: true,
      data: mockData.purchaseOrders,
      pagination: mockData.pagination,
      message: 'Purchase orders retrieved successfully (mock data)',
      isFromMock: true
    });
  }
}

async function handleCreatePurchaseOrder(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { supplier_id, items, expected_delivery_date, notes, priority = 'medium' } = req.body;

    // Input validation
    const validationErrors = [];
    if (!supplier_id) validationErrors.push('Supplier ID is required');
    if (!items || !Array.isArray(items) || items.length === 0) {
      validationErrors.push('Items array is required and must not be empty');
    }

    // Validate items
    if (items && Array.isArray(items)) {
      items.forEach((item, index) => {
        if (!item.product_id) validationErrors.push(`Item ${index + 1}: Product ID is required`);
        if (!item.quantity || item.quantity <= 0) validationErrors.push(`Item ${index + 1}: Valid quantity is required`);
        if (!item.unit_price || item.unit_price < 0) validationErrors.push(`Item ${index + 1}: Valid unit price is required`);
      });
    }

    if (validationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validationErrors
      });
    }

    const purchaseOrderData = {
      supplier_id,
      items,
      expected_delivery_date,
      notes,
      priority,
      status: 'draft'
    };

    logger.info('Creating purchase order', { supplierId: supplier_id, itemCount: items.length });

    const result = await Promise.race([
      createPurchaseOrder(tenantId, purchaseOrderData, userId),
      timeoutPromise
    ]) as any;

    logger.info('Purchase order created successfully', { orderId: result?.id });

    return res.status(201).json({
      success: true,
      data: result,
      message: 'Purchase order created successfully'
    });

  } catch (error: any) {
    logger.error('Create Purchase Order Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create purchase order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleUpdatePurchaseOrder(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string, logger: any) {
  const timeoutPromise = new Promise((_, reject) => 
    setTimeout(() => reject(new Error('Database operation timeout')), 10000)
  );

  try {
    const { id } = req.query;
    const { status, reason } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Purchase order ID is required'
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    const validStatuses = ['draft', 'pending', 'approved', 'sent', 'partial_received', 'received', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    logger.info('Updating purchase order status', { orderId: id, newStatus: status });

    const result = await Promise.race([
      updatePurchaseOrderStatus(tenantId, id as string, status, userId, reason),
      timeoutPromise
    ]) as any;

    logger.info('Purchase order status updated successfully', { orderId: id, status });

    return res.status(200).json({
      success: true,
      data: result,
      message: 'Purchase order status updated successfully'
    });

  } catch (error: any) {
    logger.error('Update Purchase Order Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update purchase order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

// Mock data generator for fallback
function generateMockPurchaseOrders() {
  const mockOrders = [
    {
      id: 'po-001',
      po_number: 'PO-2025-000001',
      supplier: {
        id: 'sup-001',
        name: 'PT Kimia Farma Tbk',
        supplier_code: 'SUP-000001'
      },
      order_date: new Date().toISOString(),
      expected_delivery_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'pending',
      priority: 'high',
      total_amount: 15750000,
      currency: 'IDR',
      creator: {
        id: 'user-001',
        name: 'Manager Purchasing',
        email: 'manager@farmanesia.com'
      },
      created_at: new Date().toISOString()
    },
    {
      id: 'po-002',
      po_number: 'PO-2025-000002',
      supplier: {
        id: 'sup-002',
        name: 'PT Kalbe Farma Tbk',
        supplier_code: 'SUP-000002'
      },
      order_date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      expected_delivery_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'approved',
      priority: 'medium',
      total_amount: 8500000,
      currency: 'IDR',
      creator: {
        id: 'user-001',
        name: 'Manager Purchasing',
        email: 'manager@farmanesia.com'
      },
      created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  return {
    purchaseOrders: mockOrders,
    pagination: {
      page: 1,
      limit: 20,
      total: mockOrders.length,
      totalPages: 1
    }
  };
}
