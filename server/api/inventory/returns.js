const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../../database/connection');
const authMiddleware = require('../../middleware/auth');
const { logAuditEvent } = require('../../utils/audit-logger');

/**
 * @route   GET /api/inventory/returns
 * @desc    Get all goods returns with filters and pagination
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
      whereClause += 'return_date >= ?';
      params.push(fromDate);
    }
    
    if (toDate) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'return_date <= ?';
      params.push(toDate);
    }
    
    if (searchQuery) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += '(return_number LIKE ? OR supplier_name LIKE ?)';
      const searchTerm = `%${searchQuery}%`;
      params.push(searchTerm, searchTerm);
    }
    
    if (branchId) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'branch_id = ?';
      params.push(branchId);
    }
    
    // Fetch total count for pagination
    const [countResult] = await pool.query(
      `SELECT COUNT(*) as total FROM inventory_goods_returns${whereClause}`,
      params
    );
    const total = countResult[0].total;
    
    // Prepare query parameters for main query
    const queryParams = [...params, parseInt(limit), parseInt(offset)];
    
    // Fetch returns with pagination and filters
    const [returns] = await pool.query(
      `SELECT * FROM inventory_goods_returns${whereClause} 
       ORDER BY ${sortBy} ${sortOrder === 'desc' ? 'DESC' : 'ASC'} 
       LIMIT ? OFFSET ?`,
      queryParams
    );
    
    // Calculate total pages
    const totalPages = Math.ceil(total / limit);
    
    return res.json({
      success: true,
      data: returns,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching goods returns:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch goods returns',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/inventory/returns/:id
 * @desc    Get a single goods return by ID with items
 * @access  Private
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Fetch return header
    const [returns] = await pool.query(
      'SELECT * FROM inventory_goods_returns WHERE id = ?',
      [id]
    );
    
    if (returns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goods return not found'
      });
    }
    
    const returnData = returns[0];
    
    // Fetch return items
    const [items] = await pool.query(
      'SELECT * FROM inventory_return_items WHERE return_id = ?',
      [id]
    );
    
    // Fetch audit logs
    const [auditLogs] = await pool.query(
      'SELECT * FROM inventory_return_audit_logs WHERE entity_id = ? ORDER BY timestamp DESC',
      [id]
    );
    
    // Fetch related receipt if exists
    if (returnData.receipt_id) {
      const [receipts] = await pool.query(
        'SELECT * FROM inventory_goods_receipts WHERE id = ?',
        [returnData.receipt_id]
      );
      if (receipts.length > 0) {
        returnData.receipt = receipts[0];
      }
    }
    
    // Construct response with items
    returnData.items = items;
    returnData.auditLogs = auditLogs;
    
    return res.json({
      success: true,
      data: returnData
    });
  } catch (error) {
    console.error('Error fetching goods return:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch goods return',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/inventory/returns
 * @desc    Create a new goods return
 * @access  Private
 */
router.post('/', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const {
      returnNumber,
      receiptId,
      supplierId,
      supplierName,
      returnDate,
      status,
      subtotal,
      tax,
      total,
      reason,
      notes,
      items,
      branchId,
      branchName
    } = req.body;
    
    // Validate input
    if (!returnNumber || !supplierId || !supplierName || !items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    // Generate ID if not provided
    const id = req.body.id || uuidv4();
    
    // Insert return header
    await connection.query(
      `INSERT INTO inventory_goods_returns (
        id, return_number, receipt_id, supplier_id, supplier_name,
        return_date, status, subtotal, tax, total,
        reason, notes, created_by, created_at, updated_at,
        branch_id, branch_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?, ?)`,
      [
        id, returnNumber, receiptId || null, supplierId, supplierName,
        returnDate || new Date(), status || 'draft', subtotal || 0, tax || 0, total || 0,
        reason || null, notes || null, req.user.id, branchId || null, branchName || null
      ]
    );
    
    // Process integration with related modules
    const integrationStatus = {
      inventory: false,
      stockMovement: false,
      errors: {}
    };
    
    // Insert return items
    for (const item of items) {
      const itemId = item.id || uuidv4();
      
      await connection.query(
        `INSERT INTO inventory_return_items (
          id, return_id, product_id, product_name, product_sku,
          batch, expiry_date, quantity, unit_price, subtotal,
          tax_percentage, tax_amount, total, reason, receipt_item_id,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          itemId, id, item.productId, item.productName, item.productSku || null,
          item.batch, item.expiryDate, item.quantity, item.unitPrice, item.subtotal,
          item.taxPercentage || null, item.taxAmount || null, item.total, 
          item.reason || null, item.receiptItemId || null
        ]
      );
    }
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'create',
      'return',
      id,
      `Created goods return: ${returnNumber}`,
      {
        returnNumber,
        supplierId,
        supplierName,
        totalItems: items.length,
        total
      },
      req.ip,
      branchId
    );
    
    // Update inventory and related modules if status is 'complete'
    if (status === 'complete') {
      try {
        // Update inventory stock
        for (const item of items) {
          await updateInventoryStock(connection, id, item, branchId);
        }
        integrationStatus.inventory = true;
        
        // Create stock movements
        await createStockMovements(connection, id, returnNumber, items, req.user.id, branchId);
        integrationStatus.stockMovement = true;
      } catch (error) {
        console.error('Integration error:', error);
        
        // Record which integrations failed
        if (!integrationStatus.inventory) {
          integrationStatus.errors.inventory = error.message;
        }
        if (!integrationStatus.stockMovement) {
          integrationStatus.errors.stockMovement = error.message;
        }
      }
    }
    
    // Commit transaction
    await connection.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Goods return created successfully',
      data: {
        id,
        returnNumber
      },
      integration: integrationStatus
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error creating goods return:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create goods return',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * @route   PUT /api/inventory/returns/:id
 * @desc    Update a goods return
 * @access  Private
 */
router.put('/:id', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const { id } = req.params;
    const {
      returnNumber,
      receiptId,
      supplierId,
      supplierName,
      returnDate,
      status,
      subtotal,
      tax,
      total,
      reason,
      notes,
      items,
      branchId,
      branchName
    } = req.body;
    
    // Check if return exists
    const [existingReturns] = await connection.query(
      'SELECT * FROM inventory_goods_returns WHERE id = ?',
      [id]
    );
    
    if (existingReturns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goods return not found'
      });
    }
    
    const existingReturn = existingReturns[0];
    
    // Check if return can be updated (only draft or pending can be updated)
    if (!['draft', 'pending'].includes(existingReturn.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update return with status: ${existingReturn.status}`
      });
    }
    
    // Update return header
    await connection.query(
      `UPDATE inventory_goods_returns SET
        return_number = ?,
        receipt_id = ?,
        supplier_id = ?,
        supplier_name = ?,
        return_date = ?,
        status = ?,
        subtotal = ?,
        tax = ?,
        total = ?,
        reason = ?,
        notes = ?,
        updated_at = NOW(),
        branch_id = ?,
        branch_name = ?
      WHERE id = ?`,
      [
        returnNumber || existingReturn.return_number,
        receiptId || existingReturn.receipt_id,
        supplierId || existingReturn.supplier_id,
        supplierName || existingReturn.supplier_name,
        returnDate || existingReturn.return_date,
        status || existingReturn.status,
        subtotal || existingReturn.subtotal,
        tax || existingReturn.tax,
        total || existingReturn.total,
        reason || existingReturn.reason,
        notes || existingReturn.notes,
        branchId || existingReturn.branch_id,
        branchName || existingReturn.branch_name,
        id
      ]
    );
    
    // Process integration with related modules
    const integrationStatus = {
      inventory: false,
      stockMovement: false,
      errors: {}
    };
    
    // Handle items update if provided
    if (items && items.length > 0) {
      // Delete existing items
      await connection.query(
        'DELETE FROM inventory_return_items WHERE return_id = ?',
        [id]
      );
      
      // Insert updated items
      for (const item of items) {
        const itemId = item.id || uuidv4();
        
        await connection.query(
          `INSERT INTO inventory_return_items (
            id, return_id, product_id, product_name, product_sku,
            batch, expiry_date, quantity, unit_price, subtotal,
            tax_percentage, tax_amount, total, reason, receipt_item_id,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            itemId, id, item.productId, item.productName, item.productSku || null,
            item.batch, item.expiryDate, item.quantity, item.unitPrice, item.subtotal,
            item.taxPercentage || null, item.taxAmount || null, item.total, 
            item.reason || null, item.receiptItemId || null
          ]
        );
      }
    }
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'update',
      'return',
      id,
      `Updated goods return: ${returnNumber || existingReturn.return_number}`,
      {
        returnNumber: returnNumber || existingReturn.return_number,
        status: status || existingReturn.status,
        previousStatus: existingReturn.status,
        total: total || existingReturn.total
      },
      req.ip,
      branchId || existingReturn.branch_id
    );
    
    // If status changed to 'complete', process additional integrations
    if (status === 'complete' && existingReturn.status !== 'complete') {
      try {
        // Get the latest items
        const [currentItems] = await connection.query(
          'SELECT * FROM inventory_return_items WHERE return_id = ?',
          [id]
        );
        
        // Update inventory stock
        for (const item of currentItems) {
          await updateInventoryStock(connection, id, item, branchId || existingReturn.branch_id);
        }
        integrationStatus.inventory = true;
        
        // Create stock movements
        await createStockMovements(
          connection, 
          id, 
          returnNumber || existingReturn.return_number, 
          currentItems, 
          req.user.id, 
          branchId || existingReturn.branch_id
        );
        integrationStatus.stockMovement = true;
      } catch (error) {
        console.error('Integration error:', error);
        
        // Record which integrations failed
        if (!integrationStatus.inventory) {
          integrationStatus.errors.inventory = error.message;
        }
        if (!integrationStatus.stockMovement) {
          integrationStatus.errors.stockMovement = error.message;
        }
      }
    }
    
    // Commit transaction
    await connection.commit();
    
    return res.json({
      success: true,
      message: 'Goods return updated successfully',
      data: { id },
      integration: integrationStatus
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error updating goods return:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update goods return',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * @route   DELETE /api/inventory/returns/:id
 * @desc    Cancel a goods return (soft delete)
 * @access  Private
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const { id } = req.params;
    
    // Check if return exists
    const [existingReturns] = await connection.query(
      'SELECT * FROM inventory_goods_returns WHERE id = ?',
      [id]
    );
    
    if (existingReturns.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goods return not found'
      });
    }
    
    const existingReturn = existingReturns[0];
    
    // Check if return can be cancelled (only draft, pending or approved can be cancelled)
    if (!['draft', 'pending', 'approved'].includes(existingReturn.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel return with status: ${existingReturn.status}`
      });
    }
    
    // Update return status to 'cancelled'
    await connection.query(
      `UPDATE inventory_goods_returns SET
        status = 'cancelled',
        updated_at = NOW()
      WHERE id = ?`,
      [id]
    );
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'cancel',
      'return',
      id,
      `Cancelled goods return: ${existingReturn.return_number}`,
      {
        returnNumber: existingReturn.return_number,
        previousStatus: existingReturn.status
      },
      req.ip,
      existingReturn.branch_id
    );
    
    // Commit transaction
    await connection.commit();
    
    return res.json({
      success: true,
      message: 'Goods return cancelled successfully'
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error cancelling goods return:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to cancel goods return',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * Helper function to update inventory stock for returns
 */
async function updateInventoryStock(connection, returnId, item, branchId) {
  // Check if batch exists
  const [existingBatches] = await connection.query(
    'SELECT * FROM inventory_product_batches WHERE product_id = ? AND batch_number = ? AND branch_id = ?',
    [item.product_id || item.productId, item.batch, branchId]
  );
  
  if (existingBatches.length > 0) {
    // Update existing batch (subtract quantity)
    await connection.query(
      `UPDATE inventory_product_batches SET
        current_quantity = GREATEST(current_quantity - ?, 0),
        updated_at = NOW()
      WHERE product_id = ? AND batch_number = ? AND branch_id = ?`,
      [item.quantity, item.product_id || item.productId, item.batch, branchId]
    );
  } else {
    // Log error if batch doesn't exist
    console.error(`Batch ${item.batch} for product ${item.product_id || item.productId} not found in branch ${branchId}`);
  }
}

/**
 * Helper function to create stock movements for returns
 */
async function createStockMovements(connection, returnId, returnNumber, items, userId, branchId) {
  for (const item of items) {
    // Get current stock balance
    const [stockResult] = await connection.query(
      'SELECT SUM(current_quantity) as balance FROM inventory_product_batches WHERE product_id = ? AND branch_id = ?',
      [item.product_id || item.productId, branchId]
    );
    
    const balance = stockResult[0]?.balance || 0;
    
    // Insert stock movement
    await connection.query(
      `INSERT INTO inventory_stock_movements (
        id, product_id, movement_type, quantity, balance, source_id,
        source_type, reference_number, batch, expiry_date, created_by, branch_id
      ) VALUES (UUID(), ?, 'out', ?, ?, ?, 'return', ?, ?, ?, ?, ?)`,
      [
        item.product_id || item.productId,
        item.quantity,
        balance,
        returnId,
        returnNumber,
        item.batch,
        item.expiry_date || item.expiryDate,
        userId,
        branchId
      ]
    );
  }
}

module.exports = router;
