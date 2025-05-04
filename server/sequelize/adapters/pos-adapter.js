'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { Op } = require('sequelize');

/**
 * Adapters untuk modul POS (Kasir)
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data transaksi, produk, dll.
 */

// Mendapatkan semua transaksi untuk tenant tertentu
const getTransactions = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate)
        };
      }
      
      if (filters.paymentMethod) {
        where.paymentMethod = filters.paymentMethod;
      }
      
      if (filters.paymentStatus) {
        where.paymentStatus = filters.paymentStatus;
      }
      
      return prisma.transaction.findMany({
        where,
        include: {
          customer: true,
          transactionItems: {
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
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate)
        };
      }
      
      if (filters.paymentMethod) {
        where.paymentMethod = filters.paymentMethod;
      }
      
      if (filters.paymentStatus) {
        where.paymentStatus = filters.paymentStatus;
      }
      
      return db.Transaction.findAll({
        where,
        include: [
          { 
            model: db.Customer
          },
          {
            model: db.TransactionItem,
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

// Mendapatkan detail transaksi berdasarkan ID
const getTransactionById = async (id) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.transaction.findUnique({
        where: { id },
        include: {
          customer: true,
          transactionItems: {
            include: {
              product: true
            }
          }
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Transaction.findByPk(id, {
        include: [
          { 
            model: db.Customer
          },
          {
            model: db.TransactionItem,
            include: [{ model: db.Product }]
          }
        ]
      });
    }
  );
};

// Membuat transaksi baru
const createTransaction = async (transactionData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Ekstrak items dari data transaksi
      const { items, ...transactionDetails } = transactionData;
      
      return prisma.transaction.create({
        data: {
          ...transactionDetails,
          transactionItems: {
            create: items.map(item => ({
              quantity: item.quantity,
              price: item.price,
              subtotal: item.subtotal,
              discount: item.discount || 0,
              productId: item.productId
            }))
          }
        },
        include: {
          customer: true,
          transactionItems: {
            include: {
              product: true
            }
          }
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      // Sequelize memerlukan transaksi database untuk menjaga konsistensi data
      const transaction = await db.sequelize.transaction();
      
      try {
        const { items, ...transactionDetails } = transactionData;
        
        // Buat transaksi baru
        const newTransaction = await db.Transaction.create(transactionDetails, { transaction });
        
        // Buat item transaksi
        if (items && items.length > 0) {
          const transactionItems = items.map(item => ({
            transactionId: newTransaction.id,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
            discount: item.discount || 0,
            productId: item.productId
          }));
          
          await db.TransactionItem.bulkCreate(transactionItems, { transaction });
        }
        
        // Commit transaksi database
        await transaction.commit();
        
        // Ambil transaksi lengkap dengan relasi
        return db.Transaction.findByPk(newTransaction.id, {
          include: [
            { model: db.Customer },
            {
              model: db.TransactionItem,
              include: [{ model: db.Product }]
            }
          ]
        });
      } catch (error) {
        // Rollback transaksi jika terjadi error
        await transaction.rollback();
        throw error;
      }
    }
  );
};

// Memperbarui status pembayaran transaksi
const updateTransactionPaymentStatus = async (id, paymentStatus) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.transaction.update({
        where: { id },
        data: { paymentStatus }
      });
    },
    
    // Sequelize implementation
    async () => {
      const transaction = await db.Transaction.findByPk(id);
      if (!transaction) {
        throw new Error('Transaction not found');
      }
      
      transaction.paymentStatus = paymentStatus;
      await transaction.save();
      
      return transaction;
    }
  );
};

// Mendapatkan statistik transaksi untuk dashboard
const getTransactionStats = async (tenantId, period = 'daily') => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Logika untuk mendapatkan statistik dengan Prisma
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0));
      
      const totalSalesQuery = prisma.transaction.aggregate({
        where: {
          tenantId,
          date: { gte: startOfDay }
        },
        _sum: { total: true },
        _count: true
      });
      
      const totalTransactionsQuery = prisma.transaction.count({
        where: {
          tenantId,
          date: { gte: startOfDay }
        }
      });
      
      const [totalSales, totalTransactions] = await Promise.all([
        totalSalesQuery,
        totalTransactionsQuery
      ]);
      
      return {
        totalSales: totalSales._sum.total || 0,
        totalTransactions,
        averageTransactionValue: totalTransactions > 0 ? (totalSales._sum.total || 0) / totalTransactions : 0
      };
    },
    
    // Sequelize implementation
    async () => {
      // Logika untuk mendapatkan statistik dengan Sequelize
      const today = new Date();
      const startOfDay = new Date(today.setHours(0, 0, 0, 0));
      
      const transactions = await db.Transaction.findAll({
        where: {
          tenantId,
          date: { [Op.gte]: startOfDay }
        },
        attributes: [
          [db.sequelize.fn('SUM', db.sequelize.col('total')), 'totalSales'],
          [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'totalTransactions']
        ],
        raw: true
      });
      
      const stats = transactions[0] || {};
      
      return {
        totalSales: parseFloat(stats.totalSales || 0),
        totalTransactions: parseInt(stats.totalTransactions || 0),
        averageTransactionValue: stats.totalTransactions > 0 ? parseFloat(stats.totalSales || 0) / parseInt(stats.totalTransactions) : 0
      };
    }
  );
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransactionPaymentStatus,
  getTransactionStats
};
