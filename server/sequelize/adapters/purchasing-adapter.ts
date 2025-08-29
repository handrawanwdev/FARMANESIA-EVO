import { Op } from 'sequelize';
import db from '../../../models';
import logger from '../../../lib/logger';

// Use type-safe model access with fallbacks
const PurchaseOrder = (db as any).PurchaseOrder;
const PurchaseOrderItem = (db as any).PurchaseOrderItem;
const Supplier = (db as any).Supplier;
const PurchaseReceipt = (db as any).PurchaseReceipt;
const PurchaseReceiptItem = (db as any).PurchaseReceiptItem;
const SupplierProduct = (db as any).SupplierProduct;
const SupplierContact = (db as any).SupplierContact;
const PurchaseOrderStatusHistory = (db as any).PurchaseOrderStatusHistory;
const Product = (db as any).Product;
const User = (db as any).User;

// Purchase Orders
export async function createPurchaseOrder(tenantId: string, orderData: any, userId: string) {
  try {
    const transaction = await db.sequelize.transaction();
    
    try {
      // Generate PO number
      const poCount = await PurchaseOrder.count({ 
        where: { tenant_id: tenantId } 
      });
      const poNumber = `PO-${new Date().getFullYear()}-${String(poCount + 1).padStart(6, '0')}`;
      
      // Create purchase order
      const purchaseOrder = await PurchaseOrder.create({
        ...orderData,
        tenant_id: tenantId,
        po_number: poNumber,
        created_by: userId
      }, { transaction });

      // Create purchase order items
      if (orderData.items && orderData.items.length > 0) {
        const items = orderData.items.map((item: any) => ({
          ...item,
          tenant_id: tenantId,
          purchase_order_id: purchaseOrder.id
        }));
        
        await PurchaseOrderItem.bulkCreate(items, { transaction });
      }

      // Create status history
      await PurchaseOrderStatusHistory.create({
        tenant_id: tenantId,
        purchase_order_id: purchaseOrder.id,
        from_status: null,
        to_status: 'draft',
        changed_by: userId,
        change_reason: 'Purchase order created'
      }, { transaction });

      await transaction.commit();
      
      return await getPurchaseOrderById(tenantId, purchaseOrder.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error creating purchase order:', error);
    throw new Error('Failed to create purchase order');
  }
}

export async function getPurchaseOrderById(tenantId: string, orderId: string) {
  try {
    const purchaseOrder = await PurchaseOrder.findOne({
      where: { 
        id: orderId, 
        tenant_id: tenantId 
      },
      include: [
        {
          model: Supplier,
          as: 'supplier'
        },
        {
          model: PurchaseOrderItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product'
            }
          ]
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'name', 'email']
        },
        {
          model: PurchaseOrderStatusHistory,
          as: 'statusHistory',
          include: [
            {
              model: User,
              as: 'changedBy',
              attributes: ['id', 'name', 'email']
            }
          ],
          order: [['created_at', 'DESC']]
        }
      ]
    });

    return purchaseOrder;
  } catch (error) {
    logger.error('Error getting purchase order:', error);
    throw new Error('Failed to get purchase order');
  }
}

export async function getPurchaseOrders(tenantId: string, options: any = {}) {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      supplierId,
      startDate,
      endDate,
      search,
      sortBy = 'created_at',
      sortOrder = 'DESC'
    } = options;

    const offset = (page - 1) * limit;
    const where: any = { tenant_id: tenantId };

    // Apply filters
    if (status) {
      where.status = status;
    }

    if (supplierId) {
      where.supplier_id = supplierId;
    }

    if (startDate && endDate) {
      where.order_date = {
        [Op.between]: [startDate, endDate]
      };
    }

    if (search) {
      where[Op.or] = [
        { po_number: { [Op.iLike]: `%${search}%` } },
        { notes: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: purchaseOrders, count } = await PurchaseOrder.findAndCountAll({
      where,
      include: [
        {
          model: Supplier,
          as: 'supplier'
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        }
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });

    return {
      purchaseOrders,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    logger.error('Error getting purchase orders:', error);
    throw new Error('Failed to get purchase orders');
  }
}

export async function updatePurchaseOrderStatus(
  tenantId: string, 
  orderId: string, 
  newStatus: string, 
  userId: string, 
  reason?: string
) {
  try {
    const transaction = await db.sequelize.transaction();
    
    try {
      const purchaseOrder = await PurchaseOrder.findOne({
        where: { id: orderId, tenant_id: tenantId },
        transaction
      });

      if (!purchaseOrder) {
        throw new Error('Purchase order not found');
      }

      const oldStatus = purchaseOrder.status;

      // Update purchase order status
      await purchaseOrder.update({ 
        status: newStatus,
        ...(newStatus === 'approved' && { approved_by: userId, approved_at: new Date() }),
        ...(newStatus === 'cancelled' && { cancelled_by: userId, cancelled_at: new Date(), cancellation_reason: reason })
      }, { transaction });

      // Create status history
      await PurchaseOrderStatusHistory.create({
        tenant_id: tenantId,
        purchase_order_id: orderId,
        from_status: oldStatus,
        to_status: newStatus,
        changed_by: userId,
        change_reason: reason || `Status changed to ${newStatus}`
      }, { transaction });

      await transaction.commit();
      
      return await getPurchaseOrderById(tenantId, orderId);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error updating purchase order status:', error);
    throw new Error('Failed to update purchase order status');
  }
}

// Suppliers
export async function createSupplier(tenantId: string, supplierData: any, userId: string) {
  try {
    const transaction = await db.sequelize.transaction();
    
    try {
      // Generate supplier code
      const supplierCount = await Supplier.count({ 
        where: { tenant_id: tenantId } 
      });
      const supplierCode = `SUP-${String(supplierCount + 1).padStart(6, '0')}`;

      const supplier = await Supplier.create({
        ...supplierData,
        tenant_id: tenantId,
        supplier_code: supplierCode,
        created_by: userId
      }, { transaction });

      // Create contacts if provided
      if (supplierData.contacts && supplierData.contacts.length > 0) {
        const contacts = supplierData.contacts.map((contact: any) => ({
          ...contact,
          tenant_id: tenantId,
          supplier_id: supplier.id
        }));
        
        await SupplierContact.bulkCreate(contacts, { transaction });
      }

      await transaction.commit();
      
      return await getSupplierById(tenantId, supplier.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error creating supplier:', error);
    throw new Error('Failed to create supplier');
  }
}

export async function getSupplierById(tenantId: string, supplierId: string) {
  try {
    const supplier = await Supplier.findOne({
      where: { 
        id: supplierId, 
        tenant_id: tenantId 
      },
      include: [
        {
          model: SupplierContact,
          as: 'contacts'
        },
        {
          model: SupplierProduct,
          as: 'supplierProducts',
          include: [
            {
              model: Product,
              as: 'product'
            }
          ]
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    return supplier;
  } catch (error) {
    logger.error('Error getting supplier:', error);
    throw new Error('Failed to get supplier');
  }
}

export async function getSuppliers(tenantId: string, options: any = {}) {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      search,
      sortBy = 'name',
      sortOrder = 'ASC'
    } = options;

    const offset = (page - 1) * limit;
    const where: any = { tenant_id: tenantId };

    if (status) {
      where.status = status;
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { company_name: { [Op.iLike]: `%${search}%` } },
        { supplier_code: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const { rows: suppliers, count } = await Supplier.findAndCountAll({
      where,
      include: [
        {
          model: SupplierContact,
          as: 'contacts',
          where: { is_primary: true },
          required: false
        }
      ],
      order: [[sortBy, sortOrder]],
      limit,
      offset
    });

    return {
      suppliers,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      }
    };
  } catch (error) {
    logger.error('Error getting suppliers:', error);
    throw new Error('Failed to get suppliers');
  }
}

// Purchase Receipts
export async function createPurchaseReceipt(tenantId: string, receiptData: any, userId: string) {
  try {
    const transaction = await db.sequelize.transaction();
    
    try {
      // Generate receipt number
      const receiptCount = await PurchaseReceipt.count({ 
        where: { tenant_id: tenantId } 
      });
      const receiptNumber = `RCP-${new Date().getFullYear()}-${String(receiptCount + 1).padStart(6, '0')}`;

      const receipt = await PurchaseReceipt.create({
        ...receiptData,
        tenant_id: tenantId,
        receipt_number: receiptNumber,
        received_by: userId
      }, { transaction });

      // Create receipt items
      if (receiptData.items && receiptData.items.length > 0) {
        const items = receiptData.items.map((item: any) => ({
          ...item,
          tenant_id: tenantId,
          purchase_receipt_id: receipt.id
        }));
        
        await PurchaseReceiptItem.bulkCreate(items, { transaction });

        // Update purchase order item quantities
        for (const item of receiptData.items) {
          await PurchaseOrderItem.increment(
            { quantity_received: item.quantity_received },
            { 
              where: { id: item.purchase_order_item_id },
              transaction 
            }
          );
        }
      }

      await transaction.commit();
      
      return await getPurchaseReceiptById(tenantId, receipt.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error creating purchase receipt:', error);
    throw new Error('Failed to create purchase receipt');
  }
}

export async function getPurchaseReceiptById(tenantId: string, receiptId: string) {
  try {
    const receipt = await PurchaseReceipt.findOne({
      where: { 
        id: receiptId, 
        tenant_id: tenantId 
      },
      include: [
        {
          model: PurchaseOrder,
          as: 'purchaseOrder'
        },
        {
          model: Supplier,
          as: 'supplier'
        },
        {
          model: PurchaseReceiptItem,
          as: 'items',
          include: [
            {
              model: Product,
              as: 'product'
            },
            {
              model: PurchaseOrderItem,
              as: 'purchaseOrderItem'
            }
          ]
        },
        {
          model: User,
          as: 'receiver',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'approver',
          attributes: ['id', 'name', 'email']
        }
      ]
    });

    return receipt;
  } catch (error) {
    logger.error('Error getting purchase receipt:', error);
    throw new Error('Failed to get purchase receipt');
  }
}

// Analytics and Reports
export async function getPurchasingAnalytics(tenantId: string, options: any = {}) {
  try {
    const {
      startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      endDate = new Date()
    } = options;

    // Total purchase orders
    const totalOrders = await PurchaseOrder.count({
      where: {
        tenant_id: tenantId,
        order_date: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    // Total purchase amount
    const totalAmount = await PurchaseOrder.sum('total_amount', {
      where: {
        tenant_id: tenantId,
        order_date: {
          [Op.between]: [startDate, endDate]
        },
        status: { [Op.ne]: 'cancelled' }
      }
    }) || 0;

    // Orders by status
    const ordersByStatus = await PurchaseOrder.findAll({
      where: {
        tenant_id: tenantId,
        order_date: {
          [Op.between]: [startDate, endDate]
        }
      },
      attributes: [
        'status',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
        [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'total']
      ],
      group: ['status'],
      raw: true
    });

    // Top suppliers
    const topSuppliers = await PurchaseOrder.findAll({
      where: {
        tenant_id: tenantId,
        order_date: {
          [Op.between]: [startDate, endDate]
        },
        status: { [Op.ne]: 'cancelled' }
      },
      include: [
        {
          model: Supplier,
          as: 'supplier',
          attributes: ['id', 'name', 'supplier_code']
        }
      ],
      attributes: [
        'supplier_id',
        [db.sequelize.fn('COUNT', db.sequelize.col('PurchaseOrder.id')), 'order_count'],
        [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'total_amount']
      ],
      group: ['supplier_id', 'supplier.id', 'supplier.name', 'supplier.supplier_code'],
      order: [[db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'DESC']],
      limit: 10,
      raw: false
    });

    return {
      totalOrders,
      totalAmount,
      ordersByStatus,
      topSuppliers
    };
  } catch (error) {
    logger.error('Error getting purchasing analytics:', error);
    throw new Error('Failed to get purchasing analytics');
  }
}

export async function getSupplierAnalytics(tenantId: string, supplierId: string, options: any = {}) {
  try {
    const {
      startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
      endDate = new Date()
    } = options;

    // Supplier performance metrics
    const totalOrders = await PurchaseOrder.count({
      where: {
        tenant_id: tenantId,
        supplier_id: supplierId,
        order_date: {
          [Op.between]: [startDate, endDate]
        }
      }
    });

    const totalAmount = await PurchaseOrder.sum('total_amount', {
      where: {
        tenant_id: tenantId,
        supplier_id: supplierId,
        order_date: {
          [Op.between]: [startDate, endDate]
        },
        status: { [Op.ne]: 'cancelled' }
      }
    }) || 0;

    // Average delivery time
    const deliveredOrders = await PurchaseOrder.findAll({
      where: {
        tenant_id: tenantId,
        supplier_id: supplierId,
        status: 'received',
        actual_delivery_date: { [Op.ne]: null },
        order_date: {
          [Op.between]: [startDate, endDate]
        }
      },
      attributes: ['order_date', 'actual_delivery_date'],
      raw: true
    });

    let avgDeliveryTime = 0;
    if (deliveredOrders.length > 0) {
      const totalDeliveryTime = deliveredOrders.reduce((sum: number, order: any) => {
        const orderDate = new Date(order.order_date);
        const deliveryDate = new Date(order.actual_delivery_date);
        return sum + (deliveryDate.getTime() - orderDate.getTime());
      }, 0);
      
      avgDeliveryTime = Math.round(totalDeliveryTime / (deliveredOrders.length * 24 * 60 * 60 * 1000));
    }

    // Monthly order trends
    const monthlyTrends = await PurchaseOrder.findAll({
      where: {
        tenant_id: tenantId,
        supplier_id: supplierId,
        order_date: {
          [Op.between]: [startDate, endDate]
        }
      },
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('order_date')), 'month'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'order_count'],
        [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'total_amount']
      ],
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('order_date'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('order_date')), 'ASC']],
      raw: true
    });

    return {
      totalOrders,
      totalAmount,
      avgDeliveryTime,
      monthlyTrends
    };
  } catch (error) {
    logger.error('Error getting supplier analytics:', error);
    throw new Error('Failed to get supplier analytics');
  }
}
