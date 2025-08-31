import type { NextApiRequest, NextApiResponse } from 'next';
import PurchasingAdapter from '../../../lib/adapters/purchasing-adapter';

const purchasingAdapter = new PurchasingAdapter();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { method } = req;

    switch (method) {
      case 'GET':
        return handleGetPurchaseOrders(req, res);
      case 'POST':
        return handleCreatePurchaseOrder(req, res);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ 
          success: false, 
          message: `Method ${method} not allowed` 
        });
    }
  } catch (error: any) {
    console.error('Purchase Orders API Error:', error);
    return res.status(500).json({ 
      success: false, 
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleGetPurchaseOrders(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { 
      status,
      supplierId,
      dateFrom,
      dateTo,
      page = '1',
      limit = '25'
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    const filters = {
      status: status as string,
      supplierId: supplierId as string,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      page: pageNum,
      limit: limitNum
    };

    const result = await purchasingAdapter.getPurchaseOrders(filters);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: result.message || 'Failed to fetch purchase orders'
      });
    }

    return res.status(200).json({
      success: true,
      data: result.data?.items || [],
      pagination: result.data?.pagination || {
        total: 0,
        page: pageNum,
        limit: limitNum,
        totalPages: 0
      },
      message: 'Purchase orders retrieved successfully'
    });

  } catch (error: any) {
    console.error('Get Purchase Orders Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch purchase orders',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}

async function handleCreatePurchaseOrder(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { supplierId, items, expectedDeliveryDate, notes, createdBy } = req.body;

    // Validate required fields
    if (!supplierId || !items || !Array.isArray(items) || items.length === 0 || !createdBy) {
      return res.status(400).json({
        success: false,
        message: 'Supplier ID, items, and created by are required'
      });
    }

    const purchaseOrderData = {
      supplierId,
      items,
      expectedDate: expectedDeliveryDate,
      notes,
      createdBy
    };

    const result = await purchasingAdapter.createPurchaseOrder(purchaseOrderData);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message || 'Failed to create purchase order'
      });
    }

    return res.status(201).json({
      success: true,
      data: result.data,
      message: 'Purchase order created successfully'
    });

  } catch (error: any) {
    console.error('Create Purchase Order Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create purchase order',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}
