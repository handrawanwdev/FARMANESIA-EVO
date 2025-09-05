import { Op, QueryTypes } from 'sequelize';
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

// This function was replaced by the comprehensive analytics functions below
// export async function getSupplierAnalytics(tenantId: string, supplierId: string, options: any = {}) {
//   // ... (rest of the code remains the same)
// }

// Update supplier
export async function updateSupplier(tenantId: string, supplierId: string, updateData: any, userId: string) {
  try {
    const transaction = await db.sequelize.transaction();
    
    try {
      // Check if supplier exists
      const existingSupplier = await Supplier.findOne({
        where: { 
          id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      if (!existingSupplier) {
        await transaction.rollback();
        return null;
      }

      // Update supplier
      const [updatedCount] = await Supplier.update({
        ...updateData,
        updated_by: userId,
        updated_at: new Date()
      }, {
        where: { 
          id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      if (updatedCount === 0) {
        await transaction.rollback();
        return null;
      }

      // Get updated supplier with associations
      const updatedSupplier = await Supplier.findOne({
        where: { 
          id: supplierId, 
          tenant_id: tenantId 
        },
        include: [
          {
            model: SupplierContact,
            as: 'contacts',
            required: false
          }
        ],
        transaction
      });

      await transaction.commit();
      logger.info('Supplier updated successfully', { supplierId, tenantId });
      
      return updatedSupplier;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error updating supplier:', error);
    throw new Error('Failed to update supplier');
  }
}

// Delete supplier
export async function deleteSupplier(tenantId: string, supplierId: string, userId: string) {
  try {
    const transaction = await db.sequelize.transaction();
    
    try {
      // Check if supplier exists
      const existingSupplier = await Supplier.findOne({
        where: { 
          id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      if (!existingSupplier) {
        await transaction.rollback();
        return null;
      }

      // Check for associated purchase orders
      const purchaseOrderCount = await PurchaseOrder.count({
        where: { 
          supplier_id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      if (purchaseOrderCount > 0) {
        await transaction.rollback();
        throw new Error('Cannot delete supplier: supplier has associated purchase orders');
      }

      // Delete associated contacts first
      await SupplierContact.destroy({
        where: { 
          supplier_id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      // Delete supplier products
      await SupplierProduct.destroy({
        where: { 
          supplier_id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      // Delete supplier
      const deletedCount = await Supplier.destroy({
        where: { 
          id: supplierId, 
          tenant_id: tenantId 
        },
        transaction
      });

      if (deletedCount === 0) {
        await transaction.rollback();
        return null;
      }

      await transaction.commit();
      logger.info('Supplier deleted successfully', { supplierId, tenantId });
      
      return { id: supplierId, deleted: true };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error deleting supplier:', error);
    throw error;
  }
}

// Analytics Functions
export async function getSupplierAnalytics(tenantId: string, supplierId?: string) {
  try {
    const whereClause: any = { tenant_id: tenantId };
    if (supplierId) {
      whereClause.supplier_id = supplierId;
    }

    // Get supplier analytics with aggregated data
    const analytics = await db.sequelize.query(`
      SELECT 
        s.id as supplier_id,
        s.name as supplier_name,
        COUNT(DISTINCT po.id) as total_orders,
        COALESCE(SUM(po.total_amount), 0) as total_amount,
        COUNT(CASE WHEN po.delivery_status = 'on_time' THEN 1 END) as on_time_delivery,
        COUNT(CASE WHEN po.delivery_status = 'late' THEN 1 END) as late_delivery,
        COUNT(CASE WHEN po.quality_status = 'issue' THEN 1 END) as quality_issues,
        AVG(CASE WHEN po.response_time IS NOT NULL THEN po.response_time END) as average_response_time,
        MAX(po.created_at) as last_order,
        CASE 
          WHEN COUNT(DISTINCT po.id) = 0 THEN 0
          ELSE (
            (COUNT(CASE WHEN po.delivery_status = 'on_time' THEN 1 END) * 100.0 / NULLIF(COUNT(DISTINCT po.id), 0)) * 0.4 +
            (COUNT(CASE WHEN po.quality_status != 'issue' THEN 1 END) * 100.0 / NULLIF(COUNT(DISTINCT po.id), 0)) * 0.3 +
            (CASE WHEN AVG(po.response_time) <= 2 THEN 100 ELSE GREATEST(0, 100 - (AVG(po.response_time) - 2) * 10) END) * 0.3
          )
        END as performance_score,
        NOW() as created_at,
        NOW() as updated_at
      FROM suppliers s
      LEFT JOIN purchase_orders po ON s.id = po.supplier_id AND po.tenant_id = :tenantId
      WHERE s.tenant_id = :tenantId
      ${supplierId ? 'AND s.id = :supplierId' : ''}
      GROUP BY s.id, s.name
      ORDER BY performance_score DESC, total_amount DESC
    `, {
      replacements: { tenantId, ...(supplierId && { supplierId }) },
      type: QueryTypes.SELECT
    });

    return supplierId ? analytics[0] : analytics;
  } catch (error) {
    logger.error('Error getting supplier analytics:', error);
    throw error;
  }
}

export async function getProductComparison(tenantId: string, productId?: string) {
  try {
    const whereClause = productId ? 'AND p.id = :productId' : '';
    
    // Get product comparison across suppliers
    const comparison = await db.sequelize.query(`
      SELECT 
        p.id as product_id,
        p.name as product_name,
        p.generic_name,
        p.category,
        JSON_AGG(
          JSON_BUILD_OBJECT(
            'supplier_id', s.id,
            'supplier_name', s.name,
            'current_price', sp.current_price,
            'previous_price', sp.previous_price,
            'price_change', 
              CASE 
                WHEN sp.previous_price > 0 THEN 
                  ROUND(((sp.current_price - sp.previous_price) / sp.previous_price * 100)::numeric, 2)
                ELSE 0
              END,
            'last_updated', sp.updated_at,
            'minimum_order_qty', sp.minimum_order_qty,
            'lead_time_days', sp.lead_time_days,
            'availability_status', sp.availability_status,
            'quality_rating', COALESCE(sp.quality_rating, 0),
            'delivery_performance', 
              COALESCE(
                (SELECT 
                  ROUND((COUNT(CASE WHEN po.delivery_status = 'on_time' THEN 1 END) * 100.0 / NULLIF(COUNT(*), 0))::numeric, 1)
                 FROM purchase_orders po 
                 WHERE po.supplier_id = s.id AND po.tenant_id = :tenantId
                ), 0
              )
          ) ORDER BY sp.current_price ASC
        ) as suppliers
      FROM products p
      INNER JOIN supplier_products sp ON p.id = sp.product_id
      INNER JOIN suppliers s ON sp.supplier_id = s.id
      WHERE p.tenant_id = :tenantId 
        AND s.tenant_id = :tenantId 
        AND sp.tenant_id = :tenantId
        AND sp.is_active = true
        ${whereClause}
      GROUP BY p.id, p.name, p.generic_name, p.category
      HAVING COUNT(sp.supplier_id) > 1
      ORDER BY p.name ASC
    `, {
      replacements: { tenantId, ...(productId && { productId }) },
      type: QueryTypes.SELECT
    });

    return productId ? comparison[0] : comparison;
  } catch (error) {
    logger.error('Error getting product comparison:', error);
    throw error;
  }
}

export async function getSupplierPerformanceMetrics(tenantId: string, supplierId: string, dateFrom?: string, dateTo?: string) {
  try {
    const dateFilter = dateFrom && dateTo ? 
      'AND po.created_at BETWEEN :dateFrom AND :dateTo' : '';
    
    const metrics = await db.sequelize.query(`
      SELECT 
        s.id as supplier_id,
        s.name as supplier_name,
        COUNT(DISTINCT po.id) as total_orders,
        COALESCE(SUM(po.total_amount), 0) as total_amount,
        COALESCE(AVG(po.total_amount), 0) as average_order_value,
        COUNT(CASE WHEN po.delivery_status = 'on_time' THEN 1 END) as on_time_deliveries,
        COUNT(CASE WHEN po.delivery_status = 'late' THEN 1 END) as late_deliveries,
        COUNT(CASE WHEN po.quality_status = 'issue' THEN 1 END) as quality_issues,
        COUNT(CASE WHEN po.status = 'cancelled' THEN 1 END) as cancelled_orders,
        COALESCE(AVG(po.response_time), 0) as avg_response_time,
        ROUND(
          (COUNT(CASE WHEN po.delivery_status = 'on_time' THEN 1 END) * 100.0 / 
           NULLIF(COUNT(CASE WHEN po.delivery_status IN ('on_time', 'late') THEN 1 END), 0))::numeric, 2
        ) as on_time_delivery_rate,
        ROUND(
          (COUNT(CASE WHEN po.quality_status != 'issue' THEN 1 END) * 100.0 / 
           NULLIF(COUNT(DISTINCT po.id), 0))::numeric, 2
        ) as quality_rate,
        ROUND(
          (COUNT(CASE WHEN po.status = 'completed' THEN 1 END) * 100.0 / 
           NULLIF(COUNT(DISTINCT po.id), 0))::numeric, 2
        ) as order_fulfillment_rate,
        (
          SELECT JSON_AGG(
            JSON_BUILD_OBJECT(
              'month', TO_CHAR(po2.created_at, 'YYYY-MM'),
              'order_count', COUNT(*),
              'total_amount', SUM(po2.total_amount)
            )
          )
          FROM purchase_orders po2
          WHERE po2.supplier_id = s.id 
            AND po2.tenant_id = :tenantId
            ${dateFilter.replace('po.', 'po2.')}
          GROUP BY TO_CHAR(po2.created_at, 'YYYY-MM')
          ORDER BY TO_CHAR(po2.created_at, 'YYYY-MM')
        ) as monthly_trends
      FROM suppliers s
      LEFT JOIN purchase_orders po ON s.id = po.supplier_id AND po.tenant_id = :tenantId
      WHERE s.tenant_id = :tenantId AND s.id = :supplierId
      ${dateFilter}
      GROUP BY s.id, s.name
    `, {
      replacements: { 
        tenantId, 
        supplierId,
        ...(dateFrom && dateTo && { dateFrom, dateTo })
      },
      type: QueryTypes.SELECT
    });

    return metrics[0];
  } catch (error) {
    logger.error('Error getting supplier performance metrics:', error);
    throw error;
  }
}

export async function getSupplierPriceHistory(tenantId: string, supplierId: string, productId?: string) {
  try {
    const productFilter = productId ? 'AND sp.product_id = :productId' : '';
    
    const priceHistory = await db.sequelize.query(`
      SELECT 
        p.id as product_id,
        p.name as product_name,
        sp.current_price,
        sp.previous_price,
        sp.updated_at as last_updated,
        CASE 
          WHEN sp.previous_price > 0 THEN 
            ROUND(((sp.current_price - sp.previous_price) / sp.previous_price * 100)::numeric, 2)
          ELSE 0
        END as price_change,
        (
          SELECT JSON_AGG(
            JSON_BUILD_OBJECT(
              'date', sph.effective_date,
              'price', sph.price,
              'change_reason', sph.change_reason
            ) ORDER BY sph.effective_date DESC
          )
          FROM supplier_product_price_history sph
          WHERE sph.supplier_product_id = sp.id
            AND sph.tenant_id = :tenantId
          LIMIT 12
        ) as price_history
      FROM supplier_products sp
      INNER JOIN products p ON sp.product_id = p.id
      WHERE sp.supplier_id = :supplierId 
        AND sp.tenant_id = :tenantId
        AND p.tenant_id = :tenantId
        ${productFilter}
      ORDER BY p.name ASC
    `, {
      replacements: { tenantId, supplierId, ...(productId && { productId }) },
      type: QueryTypes.SELECT
    });

    return productId ? priceHistory[0] : priceHistory;
  } catch (error) {
    logger.error('Error getting supplier price history:', error);
    throw error;
  }
}
