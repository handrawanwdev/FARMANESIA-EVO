const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../../database/connection');
const authMiddleware = require('../../middleware/auth');
const { logAuditEvent } = require('../../utils/audit-logger');

/**
 * @route   GET /api/purchasing/orders
 * @desc    Get all purchase orders with filters and pagination
 * @access  Private
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      status, 
      supplierId, 
      fromDate, 
      toDate, 
      searchQuery,
      sortBy = 'created_at',
      sortOrder = 'desc',
      branchId
    } = req.query;
    
    // Calculate offset for pagination
    const offset = (page - 1) * limit;
    
    // Build WHERE clause for filters
    let whereClause = '';
    const params = [];
    
    if (status) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'status = ?';
      params.push(status);
    }
    
    if (supplierId) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'supplier_id = ?';
      params.push(supplierId);
    }
    
    if (fromDate) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'order_date >= ?';
      params.push(fromDate);
    }
    
    if (toDate) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'order_date <= ?';
      params.push(toDate);
    }
    
    if (searchQuery) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += '(po_number LIKE ? OR supplier_name LIKE ? OR notes LIKE ?)';
      const searchTerm = `%${searchQuery}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }
    
    if (branchId) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'branch_id = ?';
      params.push(branchId);
    }
    
    // Fetch total count for pagination
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM purchase_orders${whereClause}`,
      params
    );
    const total = countResult[0].total;
    
    // Prepare query parameters for main query
    const queryParams = [...params, parseInt(limit), parseInt(offset)];
    
    // Fetch purchase orders with pagination and filters
    const [orders] = await pool.query(
      `SELECT * FROM purchase_orders${whereClause} 
       ORDER BY ${sortBy} ${sortOrder === 'desc' ? 'DESC' : 'ASC'} 
       LIMIT ? OFFSET ?`,
      queryParams
    );
    
    // Calculate total pages
    const totalPages = Math.ceil(total / limit);
    
    return res.json({
      success: true,
      data: orders,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching purchase orders:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch purchase orders',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/purchasing/orders/:id
 * @desc    Get a single purchase order by ID with items
 * @access  Private
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Fetch order header
    const [orders] = await pool.query(
      'SELECT * FROM purchase_orders WHERE id = ?',
      [id]
    );
    
    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }
    
    const order = orders[0];
    
    // Fetch order items
    const [items] = await pool.query(
      'SELECT * FROM purchase_order_items WHERE po_id = ?',
      [id]
    );
    
    // Fetch audit logs
    const [auditLogs] = await pool.query(
      'SELECT * FROM audit_logs WHERE entity_id = ? AND entity_type = "purchase_order" ORDER BY timestamp DESC',
      [id]
    );
    
    // Construct response with items
    order.items = items.map(item => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productSku: item.product_sku,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unit_price,
      subtotal: item.subtotal,
      tax: item.tax,
      discount: item.discount,
      total: item.total
    }));
    
    order.auditLogs = auditLogs;
    
    return res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Error fetching purchase order:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch purchase order',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/purchasing/orders
 * @desc    Create a new purchase order
 * @access  Private
 */
router.post('/', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const {
      poNumber,
      supplierId,
      supplierName,
      orderDate,
      expectedDeliveryDate,
      status = 'draft',
      items,
      subtotal,
      tax,
      discount,
      total,
      notes,
      branchId,
      branchName
    } = req.body;
    
    const id = uuidv4();
    
    // Insert purchase order header
    await connection.query(
      `INSERT INTO purchase_orders (
        id, po_number, supplier_id, supplier_name, order_date,
        expected_delivery_date, status, subtotal, tax, discount,
        total, notes, created_by, created_at, updated_at,
        branch_id, branch_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?, ?)`,
      [
        id, poNumber, supplierId, supplierName, orderDate,
        expectedDeliveryDate, status, 
        subtotal || 0, tax || 0, discount || 0, total || 0,
        notes, req.user.id, 
        branchId || null, branchName || null
      ]
    );
    
    // Insert purchase order items
    for (const item of items) {
      await connection.query(
        `INSERT INTO purchase_order_items (
          id, po_id, product_id, product_name, product_sku,
          quantity, unit, unit_price, subtotal, tax,
          discount, total
        ) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, 
          item.productId, 
          item.productName, 
          item.productSku || null, 
          item.quantity, 
          item.unit || 'pcs', 
          item.unitPrice, 
          item.subtotal, 
          item.tax || 0, 
          item.discount || 0, 
          item.total
        ]
      );
    }
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'create',
      'purchase_order',
      id,
      `Created purchase order: ${poNumber}`,
      {
        poNumber,
        supplierId,
        supplierName,
        totalItems: items.length,
        total
      },
      req.ip,
      branchId
    );
    
    // Commit transaction
    await connection.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Purchase order created successfully',
      data: {
        id,
        poNumber
      }
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error creating purchase order:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create purchase order',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * @route   PUT /api/purchasing/orders/:id
 * @desc    Update a purchase order
 * @access  Private
 */
router.put('/:id', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const { id } = req.params;
    const {
      poNumber,
      supplierId,
      supplierName,
      orderDate,
      expectedDeliveryDate,
      status,
      items,
      subtotal,
      tax,
      discount,
      total,
      notes,
      branchId,
      branchName
    } = req.body;
    
    // Update purchase order header
    await connection.query(
      `UPDATE purchase_orders SET
        po_number = ?,
        supplier_id = ?,
        supplier_name = ?,
        order_date = ?,
        expected_delivery_date = ?,
        status = ?,
        subtotal = ?,
        tax = ?,
        discount = ?,
        total = ?,
        notes = ?,
        updated_by = ?,
        updated_at = NOW(),
        branch_id = ?,
        branch_name = ?
      WHERE id = ?`,
      [
        poNumber, 
        supplierId, 
        supplierName, 
        orderDate,
        expectedDeliveryDate, 
        status, 
        subtotal || 0, 
        tax || 0, 
        discount || 0, 
        total || 0,
        notes, 
        req.user.id, 
        branchId || null, 
        branchName || null,
        id
      ]
    );
    
    // Delete existing items
    await connection.query(
      'DELETE FROM purchase_order_items WHERE po_id = ?',
      [id]
    );
    
    // Insert updated items
    for (const item of items) {
      await connection.query(
        `INSERT INTO purchase_order_items (
          id, po_id, product_id, product_name, product_sku,
          quantity, unit, unit_price, subtotal, tax,
          discount, total
        ) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id, 
          item.productId, 
          item.productName, 
          item.productSku || null, 
          item.quantity, 
          item.unit || 'pcs', 
          item.unitPrice, 
          item.subtotal, 
          item.tax || 0, 
          item.discount || 0, 
          item.total
        ]
      );
    }
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'update',
      'purchase_order',
      id,
      `Updated purchase order: ${poNumber}`,
      {
        poNumber,
        supplierId,
        supplierName,
        status,
        totalItems: items.length,
        total
      },
      req.ip,
      branchId
    );
    
    // Commit transaction
    await connection.commit();
    
    return res.json({
      success: true,
      message: 'Purchase order updated successfully',
      data: {
        id,
        poNumber
      }
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error updating purchase order:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update purchase order',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * @route   DELETE /api/purchasing/orders/:id
 * @desc    Delete a purchase order
 * @access  Private
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const { id } = req.params;
    
    // Get PO details for audit log
    const [orders] = await connection.query(
      'SELECT po_number, supplier_name, branch_id FROM purchase_orders WHERE id = ?',
      [id]
    );
    
    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Purchase order not found'
      });
    }
    
    const { po_number, supplier_name, branch_id } = orders[0];
    
    // Delete purchase order items
    await connection.query(
      'DELETE FROM purchase_order_items WHERE po_id = ?',
      [id]
    );
    
    // Delete purchase order header
    await connection.query(
      'DELETE FROM purchase_orders WHERE id = ?',
      [id]
    );
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'delete',
      'purchase_order',
      id,
      `Deleted purchase order: ${po_number}`,
      {
        poNumber: po_number,
        supplierName: supplier_name
      },
      req.ip,
      branch_id
    );
    
    // Commit transaction
    await connection.commit();
    
    return res.json({
      success: true,
      message: 'Purchase order deleted successfully'
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error deleting purchase order:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete purchase order',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

module.exports = router;
