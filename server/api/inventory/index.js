const express = require('express');
const router = express.Router();

// Import route handlers
const receiptsRouter = require('./receipts');
const returnsRouter = require('./returns');

// Setup routes
router.use('/receipts', receiptsRouter);
router.use('/returns', returnsRouter);

// Route untuk mendapatkan purchase order yang belum diterima
router.get('/pending-purchase-orders', (req, res) => {
  const { pool } = require('../../database/connection');
  const authMiddleware = require('../../middleware/auth');
  
  // Middleware autentikasi
  authMiddleware(req, res, async () => {
    try {
      const { branchId } = req.query;
      
      // Membangun kondisi WHERE
      let whereClause = "status = 'approved'";
      const params = [];
      
      if (branchId) {
        whereClause += " AND branch_id = ?";
        params.push(branchId);
      }
      
      // Query purchase order yang belum diterima
      const [orders] = await pool.query(
        `SELECT 
          id, po_number, supplier_id, supplier_name, 
          order_date, expected_delivery_date, status,
          subtotal, tax, discount, total, notes,
          created_by, created_at, branch_id
        FROM purchase_orders
        WHERE ${whereClause}
        ORDER BY created_at DESC`,
        params
      );
      
      return res.json({
        success: true,
        data: orders
      });
    } catch (error) {
      console.error('Error fetching pending purchase orders:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch pending purchase orders',
        error: error.message
      });
    }
  });
});

// Route untuk mendapatkan detail purchase order
router.get('/purchase-orders/:id', (req, res) => {
  const { pool } = require('../../database/connection');
  const authMiddleware = require('../../middleware/auth');
  
  // Middleware autentikasi
  authMiddleware(req, res, async () => {
    try {
      const { id } = req.params;
      
      // Query untuk header PO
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
      
      // Query untuk item PO
      const [items] = await pool.query(
        'SELECT * FROM purchase_order_items WHERE purchase_order_id = ?',
        [id]
      );
      
      // Menggabungkan header dan item
      order.items = items;
      
      return res.json({
        success: true,
        data: order
      });
    } catch (error) {
      console.error(`Error fetching purchase order ${req.params.id}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch purchase order',
        error: error.message
      });
    }
  });
});

// Endpoint untuk produk dengan stok
router.get('/stock', (req, res) => {
  const { pool } = require('../../database/connection');
  const authMiddleware = require('../../middleware/auth');
  
  // Middleware autentikasi
  authMiddleware(req, res, async () => {
    try {
      const { productId, batchNumber, branchId } = req.query;
      
      // Jika mencari produk spesifik
      if (productId) {
        let query = `
          SELECT * FROM vw_inventory_product_stock_summary
          WHERE product_id = ?
        `;
        const params = [productId];
        
        if (branchId) {
          query += " AND branch_id = ?";
          params.push(branchId);
        }
        
        const [productStock] = await pool.query(query, params);
        
        // Jika juga mencari batch spesifik
        if (batchNumber) {
          const [batchInfo] = await pool.query(
            `SELECT * FROM inventory_product_batches
            WHERE product_id = ? AND batch_number = ? ${branchId ? 'AND branch_id = ?' : ''}`,
            branchId ? [productId, batchNumber, branchId] : [productId, batchNumber]
          );
          
          return res.json({
            success: true,
            data: {
              product: productStock[0] || null,
              batch: batchInfo[0] || null
            }
          });
        }
        
        // Jika hanya mencari produk tanpa batch spesifik
        const [batches] = await pool.query(
          `SELECT * FROM inventory_product_batches
          WHERE product_id = ? ${branchId ? 'AND branch_id = ?' : ''}
          ORDER BY expiry_date ASC`,
          branchId ? [productId, branchId] : [productId]
        );
        
        return res.json({
          success: true,
          data: {
            product: productStock[0] || null,
            batches
          }
        });
      }
      
      // Jika mencari semua produk (dengan pagination)
      const { page = 1, limit = 20 } = req.query;
      const offset = (page - 1) * limit;
      
      // Query untuk menghitung total
      let countQuery = "SELECT COUNT(*) as total FROM vw_inventory_product_stock_summary";
      let countParams = [];
      
      if (branchId) {
        countQuery += " WHERE branch_id = ?";
        countParams.push(branchId);
      }
      
      const [countResult] = await pool.query(countQuery, countParams);
      const total = countResult[0].total;
      
      // Query untuk data produk
      let dataQuery = `
        SELECT * FROM vw_inventory_product_stock_summary
        ${branchId ? 'WHERE branch_id = ?' : ''}
        ORDER BY product_name ASC
        LIMIT ? OFFSET ?
      `;
      
      const dataParams = branchId 
        ? [branchId, parseInt(limit), parseInt(offset)]
        : [parseInt(limit), parseInt(offset)];
      
      const [products] = await pool.query(dataQuery, dataParams);
      
      return res.json({
        success: true,
        data: products,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      console.error('Error fetching stock data:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch stock data',
        error: error.message
      });
    }
  });
});

module.exports = router;
