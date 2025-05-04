'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { Op } = require('sequelize');

/**
 * Adapters untuk modul Customers
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data pelanggan
 */

// Mendapatkan daftar customer
const getCustomers = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { phone: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } }
        ];
      }
      
      const customers = await prisma.customer.findMany({
        where,
        orderBy: {
          name: 'asc'
        },
        skip: offset,
        take: limit,
        include: {
          transactions: {
            orderBy: {
              createdAt: 'desc'
            },
            take: 5
          }
        }
      });
      
      // Hitung total customer
      const total = await prisma.customer.count({
        where
      });
      
      return {
        customers,
        total,
        hasMore: offset + customers.length < total
      };
    },
    
    // Sequelize implementation
    async () => {
      const where = { tenantId };
      
      if (filters.search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { phone: { [Op.iLike]: `%${filters.search}%` } },
          { email: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }
      
      const customers = await db.Customer.findAll({
        where,
        order: [['name', 'ASC']],
        limit,
        offset,
        include: [
          {
            model: db.Transaction,
            limit: 5,
            order: [['createdAt', 'DESC']]
          }
        ]
      });
      
      // Hitung total customer
      const total = await db.Customer.count({
        where
      });
      
      return {
        customers,
        total,
        hasMore: offset + customers.length < total
      };
    }
  );
};

// Mendapatkan customer berdasarkan ID
const getCustomerById = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.customer.findFirst({
        where: { 
          id,
          tenantId
        },
        include: {
          transactions: {
            orderBy: {
              createdAt: 'desc'
            },
            take: 10,
            include: {
              items: true
            }
          }
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Customer.findOne({
        where: { 
          id,
          tenantId
        },
        include: [
          {
            model: db.Transaction,
            limit: 10,
            order: [['createdAt', 'DESC']],
            include: [
              { model: db.TransactionItem, as: 'items' }
            ]
          }
        ]
      });
    }
  );
};

// Membuat customer baru
const createCustomer = async (customerData) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.customer.create({
        data: customerData
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Customer.create(customerData);
    }
  );
};

// Mengupdate customer
const updateCustomer = async (id, updateData, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.customer.update({
        where: { 
          id,
          tenantId
        },
        data: updateData
      });
    },
    
    // Sequelize implementation
    async () => {
      await db.Customer.update(updateData, {
        where: { 
          id,
          tenantId
        }
      });
      
      return db.Customer.findByPk(id);
    }
  );
};

// Menghapus customer
const deleteCustomer = async (id, tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.customer.delete({
        where: { 
          id,
          tenantId
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      const customer = await db.Customer.findByPk(id);
      if (customer && customer.tenantId === tenantId) {
        await customer.destroy();
        return customer;
      }
      throw new Error('Customer not found or not authorized');
    }
  );
};

// Mendapatkan statistik customer
const getCustomerStatistics = async (tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Total customer
      const totalCustomersQuery = prisma.customer.count({
        where: { tenantId }
      });
      
      // Customer baru bulan ini
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const newCustomersQuery = prisma.customer.count({
        where: {
          tenantId,
          createdAt: {
            gte: startOfMonth
          }
        }
      });
      
      // Customer dengan transaksi terbanyak
      const topCustomersQuery = prisma.customer.findMany({
        where: { tenantId },
        include: {
          _count: {
            select: {
              transactions: true
            }
          },
          transactions: {
            select: {
              total: true
            }
          }
        },
        orderBy: {
          transactions: {
            _count: 'desc'
          }
        },
        take: 5
      });
      
      const [totalCustomers, newCustomers, topCustomers] = await Promise.all([
        totalCustomersQuery,
        newCustomersQuery,
        topCustomersQuery
      ]);
      
      // Format top customers
      const formattedTopCustomers = topCustomers.map(customer => ({
        id: customer.id,
        name: customer.name,
        transactionCount: customer._count.transactions,
        totalSpent: customer.transactions.reduce((sum, tx) => sum + (tx.total || 0), 0)
      }));
      
      return {
        totalCustomers,
        newCustomers,
        topCustomers: formattedTopCustomers
      };
    },
    
    // Sequelize implementation
    async () => {
      // Total customer
      const totalCustomersQuery = db.Customer.count({
        where: { tenantId }
      });
      
      // Customer baru bulan ini
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);
      
      const newCustomersQuery = db.Customer.count({
        where: {
          tenantId,
          createdAt: {
            [Op.gte]: startOfMonth
          }
        }
      });
      
      // Customer dengan transaksi terbanyak
      const topCustomersQuery = db.sequelize.query(`
        SELECT 
          c.id, 
          c.name, 
          COUNT(t.id) as transaction_count,
          SUM(t.total) as total_spent
        FROM 
          customers c
        LEFT JOIN 
          transactions t ON c.id = t.customer_id
        WHERE 
          c.tenant_id = :tenantId
        GROUP BY 
          c.id, c.name
        ORDER BY 
          transaction_count DESC
        LIMIT 5
      `, {
        replacements: { tenantId },
        type: db.sequelize.QueryTypes.SELECT
      });
      
      const [totalCustomers, newCustomers, topCustomers] = await Promise.all([
        totalCustomersQuery,
        newCustomersQuery,
        topCustomersQuery
      ]);
      
      // Format top customers
      const formattedTopCustomers = topCustomers.map(customer => ({
        id: customer.id,
        name: customer.name,
        transactionCount: parseInt(customer.transaction_count) || 0,
        totalSpent: parseFloat(customer.total_spent) || 0
      }));
      
      return {
        totalCustomers,
        newCustomers,
        topCustomers: formattedTopCustomers
      };
    }
  );
};

// Mendapatkan histori belanja customer
const getCustomerPurchaseHistory = async (customerId, tenantId, limit = 20, offset = 0) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.transaction.findMany({
        where: {
          customerId,
          tenantId
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: offset,
        take: limit,
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.Transaction.findAll({
        where: {
          customerId,
          tenantId
        },
        order: [['createdAt', 'DESC']],
        limit,
        offset,
        include: [
          {
            model: db.TransactionItem,
            as: 'items',
            include: [{ model: db.Product }]
          }
        ]
      });
    }
  );
};

// Ekspor semua fungsi
module.exports = {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerStatistics,
  getCustomerPurchaseHistory
};
