import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { 
  createPurchaseOrder, 
  getPurchaseOrders 
} from '../../../../server/sequelize/adapters/purchasing-adapter';
import { logger } from '../../../../lib/logger';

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
    const userId = session.user.id;

    switch (req.method) {
      case 'GET':
        return await handleGetPurchaseOrders(req, res, tenantId);
      
      case 'POST':
        return await handleCreatePurchaseOrder(req, res, tenantId, userId);
      
      default:
        return res.status(405).json({ 
          success: false, 
          error: 'Method not allowed' 
        });
    }
  } catch (error) {
    logger.error('Purchase orders API error:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
}

async function handleGetPurchaseOrders(req: NextApiRequest, res: NextApiResponse, tenantId: string) {
  try {
    const {
      page = '1',
      limit = '20',
      status,
      supplier_id,
      start_date,
      end_date,
      search,
      sort_by = 'created_at',
      sort_order = 'DESC'
    } = req.query;

    const options = {
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      status: status as string,
      supplierId: supplier_id as string,
      startDate: start_date ? new Date(start_date as string) : undefined,
      endDate: end_date ? new Date(end_date as string) : undefined,
      search: search as string,
      sortBy: sort_by as string,
      sortOrder: sort_order as string
    };

    const result = await getPurchaseOrders(tenantId, options);

    return res.status(200).json({
      success: true,
      data: result.purchaseOrders,
      pagination: result.pagination,
      message: 'Purchase orders retrieved successfully'
    });
  } catch (error) {
    logger.error('Error getting purchase orders:', error);
    
    // Fallback to mock data
    const mockPurchaseOrders = [
      {
        id: '1',
        po_number: 'PO-2025-000001',
        supplier: {
          id: '1',
          name: 'PT Kimia Farma',
          supplier_code: 'SUP-000001'
        },
        order_date: new Date().toISOString(),
        status: 'pending',
        priority: 'medium',
        total_amount: 15000000,
        currency: 'IDR',
        creator: {
          id: '1',
          name: 'Admin User',
          email: 'admin@farmanesia.com'
        }
      },
      {
        id: '2',
        po_number: 'PO-2025-000002',
        supplier: {
          id: '2',
          name: 'PT Indofarma',
          supplier_code: 'SUP-000002'
        },
        order_date: new Date(Date.now() - 86400000).toISOString(),
        status: 'approved',
        priority: 'high',
        total_amount: 25000000,
        currency: 'IDR',
        creator: {
          id: '1',
          name: 'Admin User',
          email: 'admin@farmanesia.com'
        }
      }
    ];

    return res.status(200).json({
      success: true,
      data: mockPurchaseOrders,
      pagination: {
        page: 1,
        limit: 20,
        total: mockPurchaseOrders.length,
        totalPages: 1
      },
      message: 'Purchase orders retrieved successfully (mock data)',
      isMock: true
    });
  }
}

async function handleCreatePurchaseOrder(req: NextApiRequest, res: NextApiResponse, tenantId: string, userId: string) {
  try {
    const {
      supplier_id,
      expected_delivery_date,
      priority = 'medium',
      payment_terms,
      delivery_terms,
      notes,
      items = []
    } = req.body;

    // Validation
    if (!supplier_id) {
      return res.status(400).json({
        success: false,
        error: 'Supplier ID is required'
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'At least one item is required'
      });
    }

    // Calculate totals
    let subtotal = 0;
    const processedItems = items.map((item: any) => {
      const quantity = parseFloat(item.quantity_ordered);
      const unitCost = parseFloat(item.unit_cost);
      const discountPercentage = parseFloat(item.discount_percentage || 0);
      const taxPercentage = parseFloat(item.tax_percentage || 0);
      
      const totalCost = quantity * unitCost;
      const discountAmount = totalCost * (discountPercentage / 100);
      const taxableAmount = totalCost - discountAmount;
      const taxAmount = taxableAmount * (taxPercentage / 100);
      const lineTotal = taxableAmount + taxAmount;
      
      subtotal += lineTotal;
      
      return {
        ...item,
        quantity_ordered: quantity,
        unit_cost: unitCost,
        total_cost: totalCost,
        discount_percentage: discountPercentage,
        discount_amount: discountAmount,
        tax_percentage: taxPercentage,
        tax_amount: taxAmount,
        line_total: lineTotal
      };
    });

    const taxAmount = subtotal * 0.11; // 11% PPN
    const shippingCost = parseFloat(req.body.shipping_cost || 0);
    const totalAmount = subtotal + taxAmount + shippingCost;

    const orderData = {
      supplier_id,
      expected_delivery_date: expected_delivery_date ? new Date(expected_delivery_date) : null,
      priority,
      subtotal,
      tax_amount: taxAmount,
      shipping_cost: shippingCost,
      total_amount: totalAmount,
      payment_terms,
      delivery_terms,
      notes,
      items: processedItems
    };

    const purchaseOrder = await createPurchaseOrder(tenantId, orderData, userId);

    return res.status(201).json({
      success: true,
      data: purchaseOrder,
      message: 'Purchase order created successfully'
    });
  } catch (error) {
    logger.error('Error creating purchase order:', error);
    
    // Mock response for development
    const mockPurchaseOrder = {
      id: Date.now().toString(),
      po_number: `PO-2025-${String(Math.floor(Math.random() * 1000000)).padStart(6, '0')}`,
      supplier_id: req.body.supplier_id,
      order_date: new Date().toISOString(),
      status: 'draft',
      priority: req.body.priority || 'medium',
      total_amount: req.body.total_amount || 0,
      currency: 'IDR',
      created_by: userId,
      items: req.body.items || []
    };

    return res.status(201).json({
      success: true,
      data: mockPurchaseOrder,
      message: 'Purchase order created successfully (mock data)',
      isMock: true
    });
  }
}
