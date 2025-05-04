'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { Op } = require('sequelize');

/**
 * Adapters untuk modul Inventory
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data inventori
 */

// Mendapatkan daftar produk dengan informasi stok
const getProducts = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.category) {
        where.category = filters.category;
      }
      
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { barcode: { contains: filters.search, mode: 'insensitive' } }
        ];
      }
      
      return prisma.product.findMany({
        where,
        include: {
          transactionItems: true
        },
        orderBy: {
          name: 'asc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.category) {
        where.category = filters.category;
      }
      
      if (filters.search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { barcode: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }
      
      return db.Product.findAll({
        where,
        include: [
          { model: db.TransactionItem }
        ],
        order: [['name', 'ASC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan detail produk berdasarkan ID
const getProductById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.product.findFirst({
        where: { 
          id,
          tenantId
        },
        include: {
          transactionItems: true
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Product.findOne({
        where: { 
          id,
          tenantId
        },
        include: [
          { model: db.TransactionItem }
        ]
      });
    }
  );
};

// Mendapatkan daftar batch produk dengan informasi kedaluwarsa
const getInventoryBatches = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.productId) {
        where.productId = filters.productId;
      }
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      // Filter untuk produk yang akan kedaluwarsa dalam X hari
      if (filters.expiryDays) {
        const today = new Date();
        const expiryDate = new Date();
        expiryDate.setDate(today.getDate() + parseInt(filters.expiryDays));
        
        where.expiryDate = {
          gte: today,
          lte: expiryDate
        };
      }
      
      return prisma.inventoryBatch.findMany({
        where,
        include: {
          product: true
        },
        orderBy: {
          expiryDate: 'asc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.productId) {
        where.productId = filters.productId;
      }
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      // Filter untuk produk yang akan kedaluwarsa dalam X hari
      if (filters.expiryDays) {
        const today = new Date();
        const expiryDate = new Date();
        expiryDate.setDate(today.getDate() + parseInt(filters.expiryDays));
        
        where.expiryDate = {
          [Op.gte]: today,
          [Op.lte]: expiryDate
        };
      }
      
      return db.InventoryBatch.findAll({
        where,
        include: [
          { model: db.Product }
        ],
        order: [['expiryDate', 'ASC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan daftar transaksi inventori
const getInventoryTransactions = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.type) {
        where.type = filters.type;
      }
      
      if (filters.productId) {
        where.productId = filters.productId;
      }
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate)
        };
      }
      
      return prisma.inventoryTransaction.findMany({
        where,
        include: {
          product: true,
          batch: true
        },
        orderBy: {
          date: 'desc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.type) {
        where.type = filters.type;
      }
      
      if (filters.productId) {
        where.productId = filters.productId;
      }
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate)
        };
      }
      
      return db.InventoryTransaction.findAll({
        where,
        include: [
          { model: db.Product },
          { model: db.InventoryBatch }
        ],
        order: [['date', 'DESC']],
        limit,
        offset
      });
    }
  );
};

// Membuat transaksi inventori baru (termasuk adjustment)
const createInventoryTransaction = async (transactionData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const { productId, batchId, type, quantity, notes, date, referenceNumber, referenceType, tenantId } = transactionData;
      
      // Buat transaksi inventori
      const transaction = await prisma.inventoryTransaction.create({
        data: {
          productId,
          batchId,
          type,
          quantity,
          notes,
          date: date || new Date(),
          referenceNumber,
          referenceType,
          tenantId
        },
        include: {
          product: true,
          batch: true
        }
      });
      
      // Update stok batch
      if (batchId) {
        const batch = await prisma.inventoryBatch.findUnique({ where: { id: batchId } });
        
        if (batch) {
          let newQuantity = batch.quantity;
          
          if (type === 'STOCK_IN' || type === 'ADJUSTMENT_IN') {
            newQuantity += quantity;
          } else if (type === 'STOCK_OUT' || type === 'ADJUSTMENT_OUT' || type === 'EXPIRY') {
            newQuantity -= quantity;
          }
          
          await prisma.inventoryBatch.update({
            where: { id: batchId },
            data: { quantity: newQuantity }
          });
        }
      }
      
      // Update stok produk
      const product = await prisma.product.findUnique({ where: { id: productId } });
      
      if (product) {
        let newStock = product.stock;
        
        if (type === 'STOCK_IN' || type === 'ADJUSTMENT_IN') {
          newStock += quantity;
        } else if (type === 'STOCK_OUT' || type === 'ADJUSTMENT_OUT' || type === 'EXPIRY') {
          newStock -= quantity;
        }
        
        await prisma.product.update({
          where: { id: productId },
          data: { stock: newStock }
        });
      }
      
      return transaction;
    },
    
    // Sequelize implementation
    async () => {
      const { productId, batchId, type, quantity, notes, date, referenceNumber, referenceType, tenantId } = transactionData;
      
      // Gunakan transaksi database untuk konsistensi data
      const sequelizeTransaction = await db.sequelize.transaction();
      
      try {
        // Buat transaksi inventori
        const inventoryTransaction = await db.InventoryTransaction.create({
          productId,
          batchId,
          type,
          quantity,
          notes,
          date: date || new Date(),
          referenceNumber,
          referenceType,
          tenantId
        }, { transaction: sequelizeTransaction });
        
        // Update stok batch
        if (batchId) {
          const batch = await db.InventoryBatch.findByPk(batchId, { transaction: sequelizeTransaction });
          
          if (batch) {
            let newQuantity = batch.quantity;
            
            if (type === 'STOCK_IN' || type === 'ADJUSTMENT_IN') {
              newQuantity += quantity;
            } else if (type === 'STOCK_OUT' || type === 'ADJUSTMENT_OUT' || type === 'EXPIRY') {
              newQuantity -= quantity;
            }
            
            await batch.update({ quantity: newQuantity }, { transaction: sequelizeTransaction });
          }
        }
        
        // Update stok produk
        const product = await db.Product.findByPk(productId, { transaction: sequelizeTransaction });
        
        if (product) {
          let newStock = product.stock;
          
          if (type === 'STOCK_IN' || type === 'ADJUSTMENT_IN') {
            newStock += quantity;
          } else if (type === 'STOCK_OUT' || type === 'ADJUSTMENT_OUT' || type === 'EXPIRY') {
            newStock -= quantity;
          }
          
          await product.update({ stock: newStock }, { transaction: sequelizeTransaction });
        }
        
        // Commit transaksi
        await sequelizeTransaction.commit();
        
        // Ambil transaksi dengan relasi
        return db.InventoryTransaction.findByPk(inventoryTransaction.id, {
          include: [
            { model: db.Product },
            { model: db.InventoryBatch }
          ]
        });
      } catch (error) {
        // Rollback jika terjadi error
        await sequelizeTransaction.rollback();
        throw error;
      }
    }
  );
};

// Mendapatkan daftar Stock Opname
const getStockOpnameList = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate)
        };
      }
      
      return prisma.inventoryOpname.findMany({
        where,
        include: {
          conductedByUser: true,
          items: {
            include: {
              product: true
            }
          }
        },
        orderBy: {
          date: 'desc'
        },
        skip: offset,
        take: limit
      });
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.status) {
        where.status = filters.status;
      }
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate)
        };
      }
      
      return db.InventoryOpname.findAll({
        where,
        include: [
          { model: db.User, as: 'conductedBy' },
          { 
            model: db.InventoryOpnameItem,
            include: [{ model: db.Product }]
          }
        ],
        order: [['date', 'DESC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan statistik inventori untuk dashboard
const getInventoryStatistics = async (tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Get total products
      const totalProductsQuery = prisma.product.count({
        where: { tenantId }
      });
      
      // Get products with low stock (less than 10)
      const lowStockQuery = prisma.product.count({
        where: {
          tenantId,
          stock: { lt: 10 }
        }
      });
      
      // Get products that will expire in 30 days
      const today = new Date();
      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(today.getDate() + 30);
      
      const expiringProductsQuery = prisma.inventoryBatch.count({
        where: {
          tenantId,
          expiryDate: {
            gte: today,
            lte: thirtyDaysLater
          }
        }
      });
      
      // Get out of stock products
      const outOfStockQuery = prisma.product.count({
        where: {
          tenantId,
          stock: 0
        }
      });
      
      const [totalProducts, lowStock, expiringProducts, outOfStock] = await Promise.all([
        totalProductsQuery,
        lowStockQuery,
        expiringProductsQuery,
        outOfStockQuery
      ]);
      
      return {
        totalProducts,
        lowStock,
        expiringProducts,
        outOfStock
      };
    },
    
    // Sequelize implementation
    async () => {
      // Get total products
      const totalProductsQuery = db.Product.count({
        where: { tenantId }
      });
      
      // Get products with low stock (less than 10)
      const lowStockQuery = db.Product.count({
        where: {
          tenantId,
          stock: { [Op.lt]: 10 }
        }
      });
      
      // Get products that will expire in 30 days
      const today = new Date();
      const thirtyDaysLater = new Date(today);
      thirtyDaysLater.setDate(today.getDate() + 30);
      
      const expiringProductsQuery = db.InventoryBatch.count({
        where: {
          tenantId,
          expiryDate: {
            [Op.gte]: today,
            [Op.lte]: thirtyDaysLater
          }
        }
      });
      
      // Get out of stock products
      const outOfStockQuery = db.Product.count({
        where: {
          tenantId,
          stock: 0
        }
      });
      
      const [totalProducts, lowStock, expiringProducts, outOfStock] = await Promise.all([
        totalProductsQuery,
        lowStockQuery,
        expiringProductsQuery,
        outOfStockQuery
      ]);
      
      return {
        totalProducts,
        lowStock,
        expiringProducts,
        outOfStock
      };
    }
  );
};

module.exports = {
  getProducts,
  getProductById,
  getInventoryBatches,
  getInventoryTransactions,
  createInventoryTransaction,
  getStockOpnameList,
  getInventoryStatistics
};
