const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../../database/connection');
const authMiddleware = require('../../middleware/auth');
const { logAuditEvent } = require('../../utils/audit-logger');

/**
 * @route   GET /api/inventory/receipts
 * @desc    Get all goods receipts with filters and pagination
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
      whereClause += 'receipt_date >= ?';
      params.push(fromDate);
    }
    
    if (toDate) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += 'receipt_date <= ?';
      params.push(toDate);
    }
    
    if (searchQuery) {
      whereClause += whereClause ? ' AND ' : ' WHERE ';
      whereClause += '(receipt_number LIKE ? OR supplier_name LIKE ? OR invoice_number LIKE ?)';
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
      `SELECT COUNT(*) as total FROM inventory_goods_receipts${whereClause}`,
      params
    );
    const total = countResult[0].total;
    
    // Prepare query parameters for main query
    const queryParams = [...params, parseInt(limit), parseInt(offset)];
    
    // Fetch receipts with pagination and filters
    const [receipts] = await pool.query(
      `SELECT * FROM inventory_goods_receipts${whereClause} 
       ORDER BY ${sortBy} ${sortOrder === 'desc' ? 'DESC' : 'ASC'} 
       LIMIT ? OFFSET ?`,
      queryParams
    );
    
    // Calculate total pages
    const totalPages = Math.ceil(total / limit);
    
    return res.json({
      success: true,
      data: receipts,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching goods receipts:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch goods receipts',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/inventory/receipts/:id
 * @desc    Get a single goods receipt by ID with items
 * @access  Private
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Fetch receipt header
    const [receipts] = await pool.query(
      'SELECT * FROM inventory_goods_receipts WHERE id = ?',
      [id]
    );
    
    if (receipts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goods receipt not found'
      });
    }
    
    const receipt = receipts[0];
    
    // Fetch receipt items
    const [items] = await pool.query(
      'SELECT * FROM inventory_receipt_items WHERE receipt_id = ?',
      [id]
    );
    
    // Fetch audit logs
    const [auditLogs] = await pool.query(
      'SELECT * FROM inventory_receipt_audit_logs WHERE entity_id = ? ORDER BY timestamp DESC',
      [id]
    );
    
    // Construct response with items
    receipt.items = items;
    receipt.auditLogs = auditLogs;
    
    return res.json({
      success: true,
      data: receipt
    });
  } catch (error) {
    console.error('Error fetching goods receipt:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch goods receipt',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/inventory/receipts
 * @desc    Create a new goods receipt
 * @access  Private
 */
router.post('/', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const {
      receiptNumber,
      purchaseOrderId,
      supplierId,
      supplierName,
      invoiceNumber,
      date,
      dueDate,
      notes,
      status,
      items,
      subtotal,
      tax,
      discount,
      total,
      financeStatus,
      branchId,
      branchName
    } = req.body;
    
    // Validate input
    if (!receiptNumber || !supplierId || !supplierName || !items || !items.length) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }
    
    // Generate ID if not provided
    const id = req.body.id || uuidv4();
    
    // Insert receipt header
    await connection.query(
      `INSERT INTO inventory_goods_receipts (
        id, receipt_number, purchase_order_id, supplier_id, supplier_name,
        invoice_number, receipt_date, due_date, notes, status,
        subtotal, tax, discount, total, 
        created_by, created_at, updated_at, finance_status,
        branch_id, branch_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?, ?, ?)`,
      [
        id, receiptNumber, purchaseOrderId || null, supplierId, supplierName,
        invoiceNumber || null, date, dueDate || null, notes || null, status || 'draft',
        subtotal || 0, tax || 0, discount || 0, total || 0,
        req.user.id, financeStatus || 'pending',
        branchId || null, branchName || null
      ]
    );
    
    // Process integration with related modules
    const integrationStatus = {
      inventory: false,
      stockMovement: false,
      finance: false,
      purchaseOrder: false,
      pos: false,
      invoiceId: null,
      invoiceNumber: null,
      errors: {}
    };
    
    // Insert receipt items
    for (const item of items) {
      const itemId = item.id || uuidv4();
      
      await connection.query(
        `INSERT INTO inventory_receipt_items (
          id, receipt_id, product_id, product_name, product_sku,
          batch, expiry_date, quantity, unit_price, subtotal,
          tax_percentage, tax_amount, discount_percentage, discount_amount, total,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          itemId, id, item.productId, item.productName, item.productSku || null,
          item.batch, item.expiryDate, item.quantity, item.unitPrice, item.subtotal,
          item.taxPercentage || null, item.taxAmount || null, 
          item.discountPercentage || null, item.discountAmount || null, 
          item.total, 
        ]
      );
    }
    
    // Log audit event
    await logAuditEvent(
      connection,
      req.user.id,
      req.user.username,
      'create',
      'receipt',
      id,
      `Created goods receipt: ${receiptNumber}`,
      {
        receiptNumber,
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
        await createStockMovements(connection, id, receiptNumber, items, req.user.id, branchId);
        integrationStatus.stockMovement = true;
        
        // Update purchase order status if applicable
        if (purchaseOrderId) {
          await updatePurchaseOrderStatus(connection, purchaseOrderId, 'received');
          integrationStatus.purchaseOrder = true;
        }
        
        // Create finance invoice if applicable
        if (invoiceNumber) {
          const invoiceId = await createFinanceInvoice(
            connection, 
            id, 
            receiptNumber, 
            invoiceNumber, 
            supplierId, 
            supplierName, 
            date, 
            dueDate, 
            total, 
            req.user.id,
            branchId
          );
          
          integrationStatus.finance = true;
          integrationStatus.invoiceId = invoiceId;
          integrationStatus.invoiceNumber = invoiceNumber;
        }
        
        // Update POS product pricing
        await updateProductPricing(connection, items);
        integrationStatus.pos = true;
      } catch (error) {
        console.error('Integration error:', error);
        
        // Record which integrations failed
        if (!integrationStatus.inventory) {
          integrationStatus.errors.inventory = error.message;
        }
        if (!integrationStatus.stockMovement) {
          integrationStatus.errors.stockMovement = error.message;
        }
        if (purchaseOrderId && !integrationStatus.purchaseOrder) {
          integrationStatus.errors.purchaseOrder = error.message;
        }
        if (invoiceNumber && !integrationStatus.finance) {
          integrationStatus.errors.finance = error.message;
        }
        if (!integrationStatus.pos) {
          integrationStatus.errors.pos = error.message;
        }
      }
    }
    
    // Commit transaction
    await connection.commit();
    
    return res.status(201).json({
      success: true,
      message: 'Goods receipt created successfully',
      data: {
        id,
        receiptNumber
      },
      integration: integrationStatus
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error creating goods receipt:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create goods receipt',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * @route   PUT /api/inventory/receipts/:id
 * @desc    Update a goods receipt
 * @access  Private
 */
router.put('/:id', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const { id } = req.params;
    const {
      receiptNumber,
      purchaseOrderId,
      supplierId,
      supplierName,
      invoiceNumber,
      date,
      dueDate,
      notes,
      status,
      items,
      subtotal,
      tax,
      discount,
      total,
      financeStatus,
      branchId,
      branchName
    } = req.body;
    
    // Check if receipt exists
    const [existingReceipts] = await connection.query(
      'SELECT * FROM inventory_goods_receipts WHERE id = ?',
      [id]
    );
    
    if (existingReceipts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goods receipt not found'
      });
    }
    
    const existingReceipt = existingReceipts[0];
    
    // Check if receipt can be updated (only draft or pending can be updated)
    if (!['draft', 'pending'].includes(existingReceipt.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot update receipt with status: ${existingReceipt.status}`
      });
    }
    
    // Update receipt header
    await connection.query(
      `UPDATE inventory_goods_receipts SET
        receipt_number = ?,
        purchase_order_id = ?,
        supplier_id = ?,
        supplier_name = ?,
        invoice_number = ?,
        receipt_date = ?,
        due_date = ?,
        notes = ?,
        status = ?,
        subtotal = ?,
        tax = ?,
        discount = ?,
        total = ?,
        updated_at = NOW(),
        finance_status = ?,
        branch_id = ?,
        branch_name = ?
      WHERE id = ?`,
      [
        receiptNumber || existingReceipt.receipt_number,
        purchaseOrderId || existingReceipt.purchase_order_id,
        supplierId || existingReceipt.supplier_id,
        supplierName || existingReceipt.supplier_name,
        invoiceNumber || existingReceipt.invoice_number,
        date || existingReceipt.receipt_date,
        dueDate || existingReceipt.due_date,
        notes || existingReceipt.notes,
        status || existingReceipt.status,
        subtotal || existingReceipt.subtotal,
        tax || existingReceipt.tax,
        discount || existingReceipt.discount,
        total || existingReceipt.total,
        financeStatus || existingReceipt.finance_status,
        branchId || existingReceipt.branch_id,
        branchName || existingReceipt.branch_name,
        id
      ]
    );
    
    // Process integration with related modules
    const integrationStatus = {
      inventory: false,
      stockMovement: false,
      finance: false,
      purchaseOrder: false,
      pos: false,
      invoiceId: null,
      invoiceNumber: null,
      errors: {}
    };
    
    // Handle items update if provided
    if (items && items.length > 0) {
      // Delete existing items
      await connection.query(
        'DELETE FROM inventory_receipt_items WHERE receipt_id = ?',
        [id]
      );
      
      // Insert updated items
      for (const item of items) {
        const itemId = item.id || uuidv4();
        
        await connection.query(
          `INSERT INTO inventory_receipt_items (
            id, receipt_id, product_id, product_name, product_sku,
            batch, expiry_date, quantity, unit_price, subtotal,
            tax_percentage, tax_amount, discount_percentage, discount_amount, total,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
          [
            itemId, id, item.productId, item.productName, item.productSku || null,
            item.batch, item.expiryDate, item.quantity, item.unitPrice, item.subtotal,
            item.taxPercentage || null, item.taxAmount || null, 
            item.discountPercentage || null, item.discountAmount || null, 
            item.total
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
      'receipt',
      id,
      `Updated goods receipt: ${receiptNumber || existingReceipt.receipt_number}`,
      {
        receiptNumber: receiptNumber || existingReceipt.receipt_number,
        status: status || existingReceipt.status,
        previousStatus: existingReceipt.status,
        total: total || existingReceipt.total
      },
      req.ip,
      branchId || existingReceipt.branch_id
    );
    
    // If status changed to 'complete', process additional integrations
    if (status === 'complete' && existingReceipt.status !== 'complete') {
      try {
        // Get the latest items
        const [currentItems] = await connection.query(
          'SELECT * FROM inventory_receipt_items WHERE receipt_id = ?',
          [id]
        );
        
        // Update inventory stock
        for (const item of currentItems) {
          await updateInventoryStock(connection, id, item, branchId || existingReceipt.branch_id);
        }
        integrationStatus.inventory = true;
        
        // Create stock movements
        await createStockMovements(
          connection, 
          id, 
          receiptNumber || existingReceipt.receipt_number, 
          currentItems, 
          req.user.id, 
          branchId || existingReceipt.branch_id
        );
        integrationStatus.stockMovement = true;
        
        // Update purchase order status if applicable
        if (purchaseOrderId || existingReceipt.purchase_order_id) {
          await updatePurchaseOrderStatus(
            connection, 
            purchaseOrderId || existingReceipt.purchase_order_id, 
            'received'
          );
          integrationStatus.purchaseOrder = true;
        }
        
        // Create finance invoice if applicable
        const currentInvoiceNumber = invoiceNumber || existingReceipt.invoice_number;
        if (currentInvoiceNumber) {
          const invoiceId = await createFinanceInvoice(
            connection, 
            id, 
            receiptNumber || existingReceipt.receipt_number, 
            currentInvoiceNumber, 
            supplierId || existingReceipt.supplier_id, 
            supplierName || existingReceipt.supplier_name, 
            date || existingReceipt.receipt_date, 
            dueDate || existingReceipt.due_date, 
            total || existingReceipt.total, 
            req.user.id,
            branchId || existingReceipt.branch_id
          );
          
          integrationStatus.finance = true;
          integrationStatus.invoiceId = invoiceId;
          integrationStatus.invoiceNumber = currentInvoiceNumber;
        }
        
        // Update POS product pricing
        await updateProductPricing(connection, currentItems);
        integrationStatus.pos = true;
      } catch (error) {
        console.error('Integration error:', error);
        
        // Record which integrations failed
        if (!integrationStatus.inventory) {
          integrationStatus.errors.inventory = error.message;
        }
        if (!integrationStatus.stockMovement) {
          integrationStatus.errors.stockMovement = error.message;
        }
        if ((purchaseOrderId || existingReceipt.purchase_order_id) && !integrationStatus.purchaseOrder) {
          integrationStatus.errors.purchaseOrder = error.message;
        }
        if ((invoiceNumber || existingReceipt.invoice_number) && !integrationStatus.finance) {
          integrationStatus.errors.finance = error.message;
        }
        if (!integrationStatus.pos) {
          integrationStatus.errors.pos = error.message;
        }
      }
    }
    
    // Commit transaction
    await connection.commit();
    
    return res.json({
      success: true,
      message: 'Goods receipt updated successfully',
      data: { id },
      integration: integrationStatus
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error updating goods receipt:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update goods receipt',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * @route   DELETE /api/inventory/receipts/:id
 * @desc    Cancel a goods receipt (soft delete)
 * @access  Private
 */
router.delete('/:id', authMiddleware, async (req, res) => {
  // Start a transaction
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  
  try {
    const { id } = req.params;
    
    // Check if receipt exists
    const [existingReceipts] = await connection.query(
      'SELECT * FROM inventory_goods_receipts WHERE id = ?',
      [id]
    );
    
    if (existingReceipts.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Goods receipt not found'
      });
    }
    
    const existingReceipt = existingReceipts[0];
    
    // Check if receipt can be cancelled (only draft, pending or approved can be cancelled)
    if (!['draft', 'pending', 'approved'].includes(existingReceipt.status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel receipt with status: ${existingReceipt.status}`
      });
    }
    
    // Update receipt status to 'cancelled'
    await connection.query(
      `UPDATE inventory_goods_receipts SET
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
      'receipt',
      id,
      `Cancelled goods receipt: ${existingReceipt.receipt_number}`,
      {
        receiptNumber: existingReceipt.receipt_number,
        previousStatus: existingReceipt.status
      },
      req.ip,
      existingReceipt.branch_id
    );
    
    // Commit transaction
    await connection.commit();
    
    return res.json({
      success: true,
      message: 'Goods receipt cancelled successfully'
    });
  } catch (error) {
    // Rollback transaction on error
    await connection.rollback();
    
    console.error('Error cancelling goods receipt:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to cancel goods receipt',
      error: error.message
    });
  } finally {
    // Release connection
    connection.release();
  }
});

/**
 * Helper function to update inventory stock
 */
async function updateInventoryStock(connection, receiptId, item, branchId) {
  // Check if batch exists
  const [existingBatches] = await connection.query(
    'SELECT * FROM inventory_product_batches WHERE product_id = ? AND batch_number = ? AND branch_id = ?',
    [item.product_id || item.productId, item.batch, branchId]
  );
  
  if (existingBatches.length > 0) {
    // Update existing batch
    await connection.query(
      `UPDATE inventory_product_batches SET
        current_quantity = current_quantity + ?,
        updated_at = NOW()
      WHERE product_id = ? AND batch_number = ? AND branch_id = ?`,
      [item.quantity, item.product_id || item.productId, item.batch, branchId]
    );
  } else {
    // Insert new batch
    await connection.query(
      `INSERT INTO inventory_product_batches (
        id, product_id, batch_number, expiry_date, initial_quantity,
        current_quantity, unit_price, receipt_id, receipt_date,
        created_at, updated_at, branch_id
      ) VALUES (UUID(), ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), NOW(), ?)`,
      [
        item.product_id || item.productId,
        item.batch,
        item.expiry_date || item.expiryDate,
        item.quantity,
        item.quantity,
        item.unit_price || item.unitPrice,
        receiptId,
        branchId
      ]
    );
  }
}

/**
 * Helper function to create stock movements
 */
async function createStockMovements(connection, receiptId, receiptNumber, items, userId, branchId) {
  for (const item of items) {
    // Get current stock balance
    const [stockResult] = await connection.query(
      'SELECT SUM(current_quantity) as balance FROM inventory_product_batches WHERE product_id = ? AND branch_id = ?',
      [item.product_id || item.productId, branchId]
    );
    
    const balance = stockResult[0]?.balance || item.quantity;
    
    // Insert stock movement
    await connection.query(
      `INSERT INTO inventory_stock_movements (
        id, product_id, movement_type, quantity, balance, source_id,
        source_type, reference_number, batch, expiry_date, created_by, branch_id
      ) VALUES (UUID(), ?, 'in', ?, ?, ?, 'receipt', ?, ?, ?, ?, ?)`,
      [
        item.product_id || item.productId,
        item.quantity,
        balance,
        receiptId,
        receiptNumber,
        item.batch,
        item.expiry_date || item.expiryDate,
        userId,
        branchId
      ]
    );
  }
}

/**
 * Helper function to update purchase order status
 */
async function updatePurchaseOrderStatus(connection, purchaseOrderId, status) {
  await connection.query(
    `UPDATE purchase_orders SET
      status = ?,
      updated_at = NOW()
    WHERE id = ?`,
    [status, purchaseOrderId]
  );
}

/**
 * Helper function to create finance invoice
 */
async function createFinanceInvoice(
  connection, 
  receiptId, 
  receiptNumber, 
  invoiceNumber, 
  supplierId, 
  supplierName, 
  invoiceDate, 
  dueDate, 
  total, 
  userId,
  branchId
) {
  const invoiceId = uuidv4();
  
  await connection.query(
    `INSERT INTO finance_invoices (
      id, invoice_number, reference_id, reference_type, invoice_date,
      due_date, supplier_id, supplier_name, amount, tax,
      discount, total, status, created_by, created_at, updated_at, branch_id
    ) VALUES (?, ?, ?, 'receipt', ?, ?, ?, ?, ?, 0, 0, ?, 'pending', ?, NOW(), NOW(), ?)`,
    [
      invoiceId,
      invoiceNumber,
      receiptId,
      invoiceDate,
      dueDate || invoiceDate,
      supplierId,
      supplierName,
      total,
      total,
      userId,
      branchId
    ]
  );
  
  // Log finance event
  await logAuditEvent(
    connection,
    userId,
    'System',
    'create',
    'invoice',
    invoiceId,
    `Created purchase invoice from goods receipt: ${receiptNumber}`,
    {
      invoiceNumber,
      receiptId,
      receiptNumber,
      total
    },
    '127.0.0.1',
    branchId
  );
  
  return invoiceId;
}

/**
 * Helper function to update product pricing
 */
async function updateProductPricing(connection, items) {
  for (const item of items) {
    const productId = item.product_id || item.productId;
    const purchasePrice = item.unit_price || item.unitPrice;
    
    // Get current selling price
    const [productResult] = await connection.query(
      'SELECT selling_price FROM products WHERE id = ?',
      [productId]
    );
    
    if (productResult.length > 0) {
      const currentSellingPrice = productResult[0].selling_price || 0;
      
      // Calculate suggested selling price (30% markup)
      const suggestedSellingPrice = Math.ceil(purchasePrice * 1.3);
      
      // Update product pricing if new suggested price is higher
      if (suggestedSellingPrice > currentSellingPrice) {
        await connection.query(
          `UPDATE products SET
            purchase_price = ?,
            suggested_selling_price = ?,
            updated_at = NOW()
          WHERE id = ?`,
          [purchasePrice, suggestedSellingPrice, productId]
        );
      } else {
        // Just update purchase price
        await connection.query(
          `UPDATE products SET
            purchase_price = ?,
            updated_at = NOW()
          WHERE id = ?`,
          [purchasePrice, productId]
        );
      }
    }
  }
}

module.exports = router;
