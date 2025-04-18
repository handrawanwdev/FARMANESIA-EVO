import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';

// Sample purchase orders data with red-orange theme color indicators for statuses (used as fallback when database is unavailable)
const mockPurchaseOrders = [
  {
    id: 'PO-20250408-001',
    supplierName: 'PT Kimia Farma',
    supplierId: 'SUP-001',
    orderDate: '2025-04-08T09:15:30',
    expectedDeliveryDate: '2025-04-15T00:00:00',
    totalAmount: 7500000,
    status: 'pending',
    statusColor: '#f97316', // Orange for pending
    paymentStatus: 'unpaid',
    paymentStatusColor: '#ef4444', // Red for unpaid
    createdBy: 'Sinta Wijaya',
    notes: 'Pemesanan stok obat bulanan',
    items: [
      { id: '1', productId: 'PRD-001', productName: 'Paracetamol 500mg', quantity: 1000, price: 1500, total: 1500000 },
      { id: '2', productId: 'PRD-002', productName: 'Amoxicillin 500mg', quantity: 500, price: 3000, total: 1500000 },
      { id: '3', productId: 'PRD-003', productName: 'Vitamin C 1000mg', quantity: 300, price: 5000, total: 1500000 },
      { id: '4', productId: 'PRD-004', productName: 'Loratadine 10mg', quantity: 600, price: 2500, total: 1500000 },
      { id: '5', productId: 'PRD-005', productName: 'Antasida Doen', quantity: 500, price: 3000, total: 1500000 }
    ]
  },
  {
    id: 'PO-20250407-002',
    supplierName: 'PT Medika Sejahtera',
    supplierId: 'SUP-002',
    orderDate: '2025-04-07T13:45:22',
    expectedDeliveryDate: '2025-04-14T00:00:00',
    totalAmount: 9250000,
    status: 'approved',
    statusColor: '#ef4444', // Red for approved to match theme preference
    paymentStatus: 'partial',
    paymentStatusColor: '#fb923c', // Light orange for partial
    createdBy: 'Maya Silvia',
    notes: 'Pemesanan alat kesehatan',
    items: [
      { id: '1', productId: 'PRD-101', productName: 'Masker Medis 3-Ply', quantity: 5000, price: 1000, total: 5000000 },
      { id: '2', productId: 'PRD-102', productName: 'Hand Sanitizer 500ml', quantity: 300, price: 25000, total: 7500000 },
      { id: '3', productId: 'PRD-103', productName: 'Thermometer Digital', quantity: 50, price: 75000, total: 3750000 }
    ]
  },
  {
    id: 'PO-20250406-003',
    supplierName: 'PT Pharma Indonesia',
    supplierId: 'SUP-003',
    orderDate: '2025-04-06T10:30:15',
    expectedDeliveryDate: '2025-04-13T00:00:00',
    totalAmount: 12750000,
    status: 'delivered',
    statusColor: '#a86f3e', // Brown-orange for delivered (maintaining color scheme)
    paymentStatus: 'paid',
    paymentStatusColor: '#a86f3e', // Brown-orange for paid (maintaining color scheme)
    createdBy: 'Rudi Hartono',
    notes: 'Pemesanan obat resep dokter',
    items: [
      { id: '1', productId: 'PRD-201', productName: 'Lansoprazole 30mg', quantity: 300, price: 15000, total: 4500000 },
      { id: '2', productId: 'PRD-202', productName: 'Metformin 500mg', quantity: 500, price: 8000, total: 4000000 },
      { id: '3', productId: 'PRD-203', productName: 'Amlodipine 10mg', quantity: 250, price: 12000, total: 3000000 },
      { id: '4', productId: 'PRD-204', productName: 'Simvastatin 20mg', quantity: 200, price: 9500, total: 1900000 }
    ]
  },
  {
    id: 'PO-20250405-004',
    supplierName: 'PT Kalbe Farma',
    supplierId: 'SUP-004',
    orderDate: '2025-04-05T15:22:45',
    expectedDeliveryDate: '2025-04-12T00:00:00',
    totalAmount: 6850000,
    status: 'cancelled',
    statusColor: '#fb923c', // Light orange for cancelled (maintaining color scheme)
    paymentStatus: 'unpaid',
    paymentStatusColor: '#ef4444', // Red for unpaid
    createdBy: 'Ahmad Ridwan',
    notes: 'Pemesanan dibatalkan karena perubahan kebutuhan',
    items: [
      { id: '1', productId: 'PRD-301', productName: 'Blackmores Vitamin E', quantity: 150, price: 18000, total: 2700000 },
      { id: '2', productId: 'PRD-302', productName: 'Enervon-C Tablet', quantity: 250, price: 12000, total: 3000000 },
      { id: '3', productId: 'PRD-303', productName: 'Sangobion Capsule', quantity: 100, price: 15500, total: 1550000 }
    ]
  }
];

/**
 * API handler for purchase orders endpoints
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Authenticate user
  const user = await authenticateUser(req, res);
  
  // Check authorization for purchase orders
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
    throw new ApiError(403, 'Unauthorized access to purchase orders', 'PERMISSION_ERROR');
  }
  
  if (req.method === 'GET') {
    return handleGetPurchaseOrders(req, res, context);
  } else if (req.method === 'POST') {
    return handleCreatePurchaseOrder(req, res, context);
  } else if (req.method === 'PUT') {
    return handleUpdatePurchaseOrder(req, res, context);
  } else {
    throw new ApiError(405, 'Method not allowed', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * Handle GET requests for purchase orders
 */
async function handleGetPurchaseOrders(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Parse query parameters with validation
  const params = parseQueryParams<{
    id: string;
    supplierId: string;
    status: string;
    paymentStatus: string;
    startDate: string;
    endDate: string;
    limit: number;
    page: number;
  }>(req, {
    id: { type: 'string' },
    supplierId: { type: 'string' },
    status: { type: 'string' },
    paymentStatus: { type: 'string' },
    startDate: { type: 'string' },
    endDate: { type: 'string' },
    limit: { type: 'number', default: 10 },
    page: { type: 'number', default: 1 }
  });

  try {
    // Get specific purchase order by ID if provided
    if (params.id) {
      const purchaseOrder = await getPurchaseOrderById(context, params.id);
      
      if (!purchaseOrder) {
        throw new ApiError(404, 'Purchase order not found', 'NOT_FOUND');
      }
      
      return success(res, purchaseOrder);
    }
    
    // Get purchase orders with filters
    const purchaseOrdersData = await getPurchaseOrders(context, params);
    return success(res, purchaseOrdersData);
  } catch (dbError) {
    console.error('Database error fetching purchase orders:', dbError);
    
    // Fall back to mock data when database is unavailable
    console.warn('Falling back to mock purchase orders data');
    res.setHeader('X-Data-Source', 'fallback');
    
    // Filter mock data based on query parameters
    let filteredOrders = [...mockPurchaseOrders];
    
    // Apply supplier filter
    if (params.supplierId) {
      filteredOrders = filteredOrders.filter(order => order.supplierId === params.supplierId);
    }
    
    // Apply status filter
    if (params.status) {
      filteredOrders = filteredOrders.filter(order => order.status === params.status);
    }
    
    // Apply payment status filter
    if (params.paymentStatus) {
      filteredOrders = filteredOrders.filter(order => order.paymentStatus === params.paymentStatus);
    }
    
    // Apply date filtering if specified
    if (params.startDate && params.endDate) {
      const startDate = new Date(params.startDate);
      const endDate = new Date(params.endDate);
      
      filteredOrders = filteredOrders.filter(order => {
        const orderDate = new Date(order.orderDate);
        return orderDate >= startDate && orderDate <= endDate;
      });
    }
    
    // If specific ID was requested
    if (params.id) {
      const order = filteredOrders.find(o => o.id === params.id);
      
      if (!order) {
        throw new ApiError(404, 'Purchase order not found', 'NOT_FOUND');
      }
      
      return success(res, { ...order, isFallback: true });
    }
    
    // Sort by order date (newest first)
    filteredOrders.sort((a, b) => {
      return new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime();
    });
    
    // Pagination
    const startIndex = (params.page - 1) * params.limit;
    const endIndex = params.page * params.limit;
    const paginatedOrders = filteredOrders.slice(startIndex, endIndex);
    
    // Return filtered fallback data with indicator
    return success(res, {
      orders: paginatedOrders,
      pagination: {
        total: filteredOrders.length,
        page: params.page,
        limit: params.limit,
        totalPages: Math.ceil(filteredOrders.length / params.limit)
      },
      isFallback: true
    });
  }
}

/**
 * Handle POST requests to create purchase order
 */
async function handleCreatePurchaseOrder(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Validate request body
  const { supplierId, supplierName, expectedDeliveryDate, items, notes } = req.body;
  
  if (!supplierId || !supplierName || !items || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(
      400, 
      'Missing required fields: supplierId, supplierName, and items are required', 
      'VALIDATION_ERROR'
    );
  }
  
  // Validate items structure
  for (const item of items) {
    if (!item.productId || !item.productName || !item.quantity || !item.price) {
      throw new ApiError(
        400,
        'Each item must include productId, productName, quantity, and price',
        'VALIDATION_ERROR'
      );
    }
  }
  
  try {
    // Create purchase order in database
    const purchaseOrder = await createPurchaseOrder(context, req.body);
    return success(res, purchaseOrder, 201);
  } catch (dbError) {
    console.error('Database error creating purchase order:', dbError);
    
    // Fall back to mock creation when database is unavailable
    console.warn('Falling back to mock purchase order creation');
    res.setHeader('X-Data-Source', 'fallback');
    
    // Generate a unique ID
    const date = new Date();
    const formattedDate = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
    const id = `PO-${formattedDate}-${String(mockPurchaseOrders.length + 1).padStart(3, '0')}`;
    
    // Calculate total amount from items
    const totalAmount = items.reduce((sum, item) => {
      const itemTotal = (item.quantity || 0) * (item.price || 0);
      return sum + itemTotal;
    }, 0);
    
    // Format items with totals
    const formattedItems = items.map((item, index) => ({
      id: String(index + 1),
      productId: item.productId,
      productName: item.productName,
      quantity: item.quantity,
      price: item.price,
      total: item.quantity * item.price
    }));
    
    // Create mock purchase order
    const newPurchaseOrder = {
      id,
      supplierId,
      supplierName,
      orderDate: date.toISOString(),
      expectedDeliveryDate: expectedDeliveryDate || null,
      totalAmount,
      status: 'pending',
      statusColor: '#f97316', // Orange for pending
      paymentStatus: 'unpaid',
      paymentStatusColor: '#ef4444', // Red for unpaid
      createdBy: context.user?.name || 'System User',
      notes: notes || '',
      items: formattedItems
    };
    
    // Add to mock data
    mockPurchaseOrders.unshift(newPurchaseOrder);
    
    // Return mock purchase order with fallback indicator
    return success(res, { ...newPurchaseOrder, isFallback: true }, 201);
  }
}

/**
 * Handle PUT requests to update purchase order
 */
async function handleUpdatePurchaseOrder(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  const { id, status, paymentStatus, expectedDeliveryDate, notes, items } = req.body;
  
  if (!id) {
    throw new ApiError(400, 'Purchase order ID is required', 'VALIDATION_ERROR');
  }
  
  try {
    // Update purchase order in database
    const updatedPurchaseOrder = await updatePurchaseOrder(context, id, req.body);
    if (!updatedPurchaseOrder) {
      throw new ApiError(404, 'Purchase order not found', 'NOT_FOUND');
    }
    
    return success(res, updatedPurchaseOrder);
  } catch (dbError) {
    console.error('Database error updating purchase order:', dbError);
    
    // Fall back to mock update when database is unavailable
    console.warn('Falling back to mock purchase order update');
    res.setHeader('X-Data-Source', 'fallback');
    
    // Find the purchase order in mock data
    const orderIndex = mockPurchaseOrders.findIndex(o => o.id === id);
    if (orderIndex === -1) {
      throw new ApiError(404, 'Purchase order not found', 'NOT_FOUND');
    }
    
    const existingOrder = mockPurchaseOrders[orderIndex];
    
    // Prepare status and payment status colors - maintaining red-orange theme
    let statusColor = existingOrder.statusColor;
    if (status) {
      switch (status) {
        case 'pending':
          statusColor = '#f97316'; // Orange for pending
          break;
        case 'approved':
          statusColor = '#ef4444'; // Red for approved to match theme preference
          break;
        case 'delivered':
          statusColor = '#a86f3e'; // Brown-orange for delivered (maintaining color scheme)
          break;
        case 'cancelled':
          statusColor = '#fb923c'; // Light orange for cancelled (maintaining color scheme)
          break;
      }
    }
    
    let paymentStatusColor = existingOrder.paymentStatusColor;
    if (paymentStatus) {
      switch (paymentStatus) {
        case 'unpaid':
          paymentStatusColor = '#ef4444'; // Red for unpaid
          break;
        case 'partial':
          paymentStatusColor = '#fb923c'; // Light orange for partial
          break;
        case 'paid':
          paymentStatusColor = '#a86f3e'; // Brown-orange for paid (maintaining color scheme)
          break;
      }
    }
    
    // Calculate total amount from items if items are updated
    let totalAmount = existingOrder.totalAmount;
    let updatedItems = existingOrder.items;
    
    if (items && Array.isArray(items) && items.length > 0) {
      // Validate items structure
      for (const item of items) {
        if (!item.productId || !item.productName || !item.quantity || !item.price) {
          throw new ApiError(
            400,
            'Each item must include productId, productName, quantity, and price',
            'VALIDATION_ERROR'
          );
        }
      }
      
      // Format items with totals
      updatedItems = items.map((item, index) => ({
        id: item.id || String(index + 1),
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
        total: item.quantity * item.price
      }));
      
      // Recalculate total amount
      totalAmount = updatedItems.reduce((sum, item) => sum + item.total, 0);
    }
    
    // Update the purchase order
    const updatedPurchaseOrder = {
      ...existingOrder,
      status: status || existingOrder.status,
      statusColor,
      paymentStatus: paymentStatus || existingOrder.paymentStatus,
      paymentStatusColor,
      expectedDeliveryDate: expectedDeliveryDate || existingOrder.expectedDeliveryDate,
      notes: notes !== undefined ? notes : existingOrder.notes,
      items: updatedItems,
      totalAmount
    };
    
    // Update in mock data
    mockPurchaseOrders[orderIndex] = updatedPurchaseOrder;
    
    // Return updated purchase order with fallback indicator
    return success(res, { ...updatedPurchaseOrder, isFallback: true });
  }
}

/**
 * Get purchase orders from database with filters
 */
async function getPurchaseOrders(context: ApiContext, params: any) {
  const { supplierId, status, paymentStatus, startDate, endDate, limit, page } = params;
  const tenantId = context.tenantId;
  
  // Define filters
  const filters: Record<string, any> = {
    tenant_id: tenantId
  };
  
  // Add filters if provided
  if (supplierId) filters.supplier_id = supplierId;
  if (status) filters.status = status;
  if (paymentStatus) filters.payment_status = paymentStatus;
  
  // Add date range filter if provided
  if (startDate && endDate) {
    filters.order_date = { gte: startDate, lte: endDate };
  }
  
  // Query purchase orders
  const purchaseOrders = await context.db.query<any>(
    'purchase_orders',
    (q) => q.select('*, items:purchase_order_items(*)')
      .match(filters)
      .order('order_date', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)
  );
  
  // Get total count for pagination
  const countResult = await context.db.query<{count: number}>(
    'purchase_orders',
    (q) => q.select('count')
      .match(filters)
  );
  
  const total = countResult[0]?.count ?? 0;
  
  // Format results with red-orange color scheme
  const formattedOrders = purchaseOrders.map((order: any) => ({
    id: order.id,
    supplierId: order.supplier_id,
    supplierName: order.supplier_name,
    orderDate: order.order_date,
    expectedDeliveryDate: order.expected_delivery_date,
    totalAmount: order.total_amount,
    status: order.status,
    statusColor: getStatusColor(order.status),
    paymentStatus: order.payment_status,
    paymentStatusColor: getPaymentStatusColor(order.payment_status),
    createdBy: order.created_by,
    notes: order.notes,
    items: order.items.map((item: any) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      quantity: item.quantity,
      price: item.price,
      total: item.total
    }))
  }));
  
  return {
    orders: formattedOrders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

/**
 * Get specific purchase order by ID
 */
async function getPurchaseOrderById(context: ApiContext, id: string) {
  const tenantId = context.tenantId;
  
  // Query purchase order by ID
  const purchaseOrder = await context.db.getById('purchase_orders', id);
  
  if (!purchaseOrder || purchaseOrder.tenant_id !== tenantId) {
    return null;
  }
  
  // Get order items
  const items = await context.db.query<any>(
    'purchase_order_items',
    (q) => q.select('*')
      .eq('purchase_order_id', id)
      .order('id')
  );
  
  // Format with red-orange color scheme
  return {
    id: purchaseOrder.id,
    supplierId: purchaseOrder.supplier_id,
    supplierName: purchaseOrder.supplier_name,
    orderDate: purchaseOrder.order_date,
    expectedDeliveryDate: purchaseOrder.expected_delivery_date,
    totalAmount: purchaseOrder.total_amount,
    status: purchaseOrder.status,
    statusColor: getStatusColor(purchaseOrder.status),
    paymentStatus: purchaseOrder.payment_status,
    paymentStatusColor: getPaymentStatusColor(purchaseOrder.payment_status),
    createdBy: purchaseOrder.created_by,
    notes: purchaseOrder.notes,
    items: items.map((item: any) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      quantity: item.quantity,
      price: item.price,
      total: item.total
    }))
  };
}

/**
 * Create a new purchase order in the database
 */
async function createPurchaseOrder(context: ApiContext, orderData: any) {
  const { supplierId, supplierName, expectedDeliveryDate, items, notes } = orderData;
  const tenantId = context.tenantId;
  const userId = context.userId;
  
  // Generate unique ID
  const date = new Date();
  const formattedDate = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  
  // Get next ID counter
  const lastOrder = await context.db.query<any>(
    'purchase_orders',
    (q) => q.select('id')
      .order('created_at', { ascending: false })
      .limit(1)
  );
  
  let counter = 1;
  if (lastOrder && lastOrder.length > 0) {
    const lastId = lastOrder[0].id;
    const lastCounter = parseInt(lastId.split('-').pop());
    if (!isNaN(lastCounter)) {
      counter = lastCounter + 1;
    }
  }
  
  const id = `PO-${formattedDate}-${String(counter).padStart(3, '0')}`;
  
  // Calculate total amount from items
  const totalAmount = items.reduce((sum: number, item: any) => {
    const itemTotal = (item.quantity || 0) * (item.price || 0);
    return sum + itemTotal;
  }, 0);
  
  // Get user information
  const user = await context.db.getById('users', userId);
  
  // Prepare purchase order record
  const purchaseOrderRecord = {
    id,
    supplier_id: supplierId,
    supplier_name: supplierName,
    order_date: date.toISOString(),
    expected_delivery_date: expectedDeliveryDate || null,
    total_amount: totalAmount,
    status: 'pending',
    payment_status: 'unpaid',
    tenant_id: tenantId,
    created_by: user ? user.name : 'System User',
    created_at: date.toISOString(),
    updated_at: date.toISOString(),
    notes: notes || ''
  };
  
  // Start transaction
  const { data: purchaseOrderResult, error } = await context.db.transaction(async (trx) => {
    // Insert purchase order
    const newOrder = await trx.insert('purchase_orders', purchaseOrderRecord);
    
    // Insert order items
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const itemTotal = (item.quantity || 0) * (item.price || 0);
      
      await trx.insert('purchase_order_items', {
        purchase_order_id: id,
        product_id: item.productId,
        product_name: item.productName,
        quantity: item.quantity,
        price: item.price,
        total: itemTotal,
        order_index: i + 1,
        tenant_id: tenantId,
        created_at: date.toISOString()
      });
    }
    
    return { purchaseOrder: newOrder, items };
  });
  
  if (error) {
    console.error('Transaction error creating purchase order:', error);
    throw error;
  }
  
  // Format items for response
  const formattedItems = items.map((item: any, index: number) => ({
    id: String(index + 1),
    productId: item.productId,
    productName: item.productName,
    quantity: item.quantity,
    price: item.price,
    total: item.quantity * item.price
  }));
  
  // Format response with red-orange color scheme
  return {
    id,
    supplierId,
    supplierName,
    orderDate: date.toISOString(),
    expectedDeliveryDate: expectedDeliveryDate || null,
    totalAmount,
    status: 'pending',
    statusColor: '#f97316', // Orange for pending
    paymentStatus: 'unpaid',
    paymentStatusColor: '#ef4444', // Red for unpaid
    createdBy: user ? user.name : 'System User',
    notes: notes || '',
    items: formattedItems
  };
}

/**
 * Update a purchase order in the database
 */
async function updatePurchaseOrder(context: ApiContext, id: string, updateData: any) {
  const { status, paymentStatus, expectedDeliveryDate, notes, items } = updateData;
  const tenantId = context.tenantId;
  
  // First check if purchase order exists
  const existingOrder = await context.db.getById('purchase_orders', id);
  if (!existingOrder || existingOrder.tenant_id !== tenantId) {
    return null;
  }
  
  // Prepare update data
  const updateRecord: Record<string, any> = {
    updated_at: new Date().toISOString()
  };
  
  // Add fields if provided
  if (status) updateRecord.status = status;
  if (paymentStatus) updateRecord.payment_status = paymentStatus;
  if (expectedDeliveryDate) updateRecord.expected_delivery_date = expectedDeliveryDate;
  if (notes !== undefined) updateRecord.notes = notes;
  
  // Start transaction if updating items
  if (items && Array.isArray(items) && items.length > 0) {
    const { data: updatedOrder, error } = await context.db.transaction(async (trx) => {
      // Update purchase order record
      await trx.update('purchase_orders', id, updateRecord);
      
      // Delete existing items
      await trx.delete('purchase_order_items', { purchase_order_id: id });
      
      // Calculate new total
      let totalAmount = 0;
      
      // Insert new items
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const itemTotal = (item.quantity || 0) * (item.price || 0);
        totalAmount += itemTotal;
        
        await trx.insert('purchase_order_items', {
          purchase_order_id: id,
          product_id: item.productId,
          product_name: item.productName,
          quantity: item.quantity,
          price: item.price,
          total: itemTotal,
          order_index: i + 1,
          tenant_id: tenantId,
          created_at: new Date().toISOString()
        });
      }
      
      // Update total amount
      await trx.update('purchase_orders', id, { total_amount: totalAmount });
      
      return { id, items, totalAmount };
    });
    
    if (error) {
      console.error('Transaction error updating purchase order:', error);
      throw error;
    }
  } else {
    // Simple update without items
    await context.db.update('purchase_orders', id, updateRecord);
  }
  
  // Get updated purchase order
  return getPurchaseOrderById(context, id);
}

/**
 * Helper function to get status color based on the red-orange theme
 */
function getStatusColor(status: string): string {
  switch (status) {
    case 'pending':
      return '#f97316'; // Orange for pending
    case 'approved':
      return '#ef4444'; // Red for approved to match theme preference
    case 'delivered':
      return '#a86f3e'; // Brown-orange for delivered (maintaining color scheme)
    case 'cancelled':
      return '#fb923c'; // Light orange for cancelled (maintaining color scheme)
    default:
      return '#f97316'; // Default to orange
  }
}

/**
 * Helper function to get payment status color based on the red-orange theme
 */
function getPaymentStatusColor(paymentStatus: string): string {
  switch (paymentStatus) {
    case 'unpaid':
      return '#ef4444'; // Red for unpaid
    case 'partial':
      return '#fb923c'; // Light orange for partial
    case 'paid':
      return '#a86f3e'; // Brown-orange for paid (maintaining color scheme)
    default:
      return '#ef4444'; // Default to red
  }
}

export default withApiHandler(handler);
