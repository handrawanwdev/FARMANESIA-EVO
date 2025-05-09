import { Customer, CustomerPurchaseHistory, CustomerSummary, LoyaltyProgram } from '@/types/customer';
import { dbAdapter, prisma, db, USE_SEQUELIZE } from './index';
import { logger } from '@/server/monitoring';
import { Op } from 'sequelize';

/**
 * Adapters untuk modul Customers
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data pelanggan
 */

// Mendapatkan daftar customer
export const getCustomers = async (tenantId: string, limit = 100, offset = 0, filters: any = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where: any = { tenantId };
      
      if (filters.search) {
        where.OR = [
          { name: { contains: filters.search, mode: 'insensitive' } },
          { phone: { contains: filters.search, mode: 'insensitive' } },
          { email: { contains: filters.search, mode: 'insensitive' } }
        ];
      }

      if (filters.membershipLevel) {
        where.membershipLevel = filters.membershipLevel;
      }

      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive;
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
        hasMore: offset + customers.length < total,
        isFromMock: false
      };
    },
    
    // Sequelize implementation
    async () => {
      const where: any = { tenantId };
      
      if (filters.search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${filters.search}%` } },
          { phone: { [Op.iLike]: `%${filters.search}%` } },
          { email: { [Op.iLike]: `%${filters.search}%` } }
        ];
      }

      if (filters.membershipLevel) {
        where.membershipLevel = filters.membershipLevel;
      }

      if (filters.isActive !== undefined) {
        where.isActive = filters.isActive;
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
        hasMore: offset + customers.length < total,
        isFromMock: false
      };
    }
  );
};

// Mendapatkan customer berdasarkan ID
export const getCustomerById = async (id: string, tenantId: string) => {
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
export const createCustomer = async (customerData: any) => {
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
export const updateCustomer = async (id: string, updateData: any, tenantId: string) => {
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
export const deleteCustomer = async (id: string, tenantId: string) => {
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
      if (!customer) return null;
      
      await db.Customer.destroy({
        where: { 
          id,
          tenantId
        }
      });
      
      return { id };
    }
  );
};

// Mendapatkan statistik customer
export const getCustomerStatistics = async (tenantId: string): Promise<CustomerSummary> => {
  try {
    return await dbAdapter(
      // Prisma implementation
      async () => {
        // Total customers
        const totalCustomers = await prisma.customer.count({
          where: { tenantId }
        });
        
        // Active customers
        const activeCustomers = await prisma.customer.count({
          where: { 
            tenantId,
            isActive: true
          }
        });
        
        // New customers this month
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        
        const newCustomersThisMonth = await prisma.customer.count({
          where: {
            tenantId,
            registrationDate: {
              gte: firstDayOfMonth.toISOString()
            }
          }
        });
        
        // Average purchase value
        const result = await prisma.$queryRaw`
          SELECT AVG(amount) as average
          FROM "Transaction"
          WHERE "tenantId" = ${tenantId}
          AND "createdAt" >= NOW() - INTERVAL '90 days'
        `;
        
        const averagePurchaseValue = result[0]?.average || 0;
        
        // Customer retention rate calculation (returning customers / total customers)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
        const customersWithMultipleTransactions = await prisma.customer.count({
          where: {
            tenantId,
            transactions: {
              some: {
                createdAt: {
                  gte: sixMonthsAgo.toISOString()
                }
              },
              _count: {
                gt: 1
              }
            }
          }
        });
        
        const customerRetentionRate = totalCustomers > 0 
          ? (customersWithMultipleTransactions / totalCustomers) * 100 
          : 0;
        
        // Top spenders
        const topSpenders = await prisma.customer.findMany({
          where: { tenantId },
          orderBy: {
            totalSpent: 'desc'
          },
          take: 5
        });
        
        // Recent customers
        const recentCustomers = await prisma.customer.findMany({
          where: { tenantId },
          orderBy: {
            registrationDate: 'desc'
          },
          take: 5
        });
        
        return {
          totalCustomers,
          activeCustomers,
          newCustomersThisMonth,
          averagePurchaseValue,
          customerRetentionRate,
          topSpenders,
          recentCustomers,
          isFromMock: false
        };
      },
      
      // Sequelize implementation
      async () => {
        // Total customers
        const totalCustomers = await db.Customer.count({
          where: { tenantId }
        });
        
        // Active customers
        const activeCustomers = await db.Customer.count({
          where: { 
            tenantId,
            isActive: true
          }
        });
        
        // New customers this month
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        
        const newCustomersThisMonth = await db.Customer.count({
          where: {
            tenantId,
            registrationDate: {
              [Op.gte]: firstDayOfMonth
            }
          }
        });
        
        // Average purchase value
        const [result] = await db.sequelize.query(`
          SELECT AVG(amount) as average
          FROM "Transactions"
          WHERE "tenantId" = :tenantId
          AND "createdAt" >= NOW() - INTERVAL '90 days'
        `, {
          replacements: { tenantId }
        });
        
        const averagePurchaseValue = result[0]?.average || 0;
        
        // Customer retention rate calculation
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
        const [retentionResult] = await db.sequelize.query(`
          SELECT COUNT(DISTINCT c.id) as returning_customers
          FROM "Customers" c
          JOIN "Transactions" t ON c.id = t."customerId"
          WHERE c."tenantId" = :tenantId
          AND t."createdAt" >= :sixMonthsAgo
          GROUP BY c.id
          HAVING COUNT(t.id) > 1
        `, {
          replacements: { 
            tenantId,
            sixMonthsAgo
          }
        });
        
        const customersWithMultipleTransactions = retentionResult[0]?.returning_customers || 0;
        
        const customerRetentionRate = totalCustomers > 0 
          ? (customersWithMultipleTransactions / totalCustomers) * 100 
          : 0;
        
        // Top spenders
        const topSpenders = await db.Customer.findAll({
          where: { tenantId },
          order: [['totalSpent', 'DESC']],
          limit: 5
        });
        
        // Recent customers
        const recentCustomers = await db.Customer.findAll({
          where: { tenantId },
          order: [['registrationDate', 'DESC']],
          limit: 5
        });
        
        return {
          totalCustomers,
          activeCustomers,
          newCustomersThisMonth,
          averagePurchaseValue,
          customerRetentionRate,
          topSpenders,
          recentCustomers,
          isFromMock: false
        };
      }
    );
  } catch (error) {
    logger.error('Error fetching customer statistics:', error);
    
    // Fall back to mock data
    const { mockCustomerSummary } = await import('@/data/mockCustomers');
    return {
      ...mockCustomerSummary,
      isFromMock: true
    };
  }
};

// Mendapatkan histori belanja customer
export const getCustomerPurchaseHistory = async (
  customerId: string, 
  tenantId: string, 
  limit = 20, 
  offset = 0
): Promise<{ history: CustomerPurchaseHistory[], total: number, hasMore: boolean }> => {
  try {
    return await dbAdapter(
      // Prisma implementation
      async () => {
        const where = { 
          customerId,
          tenantId
        };
        
        const transactions = await prisma.transaction.findMany({
          where,
          orderBy: {
            date: 'desc'
          },
          skip: offset,
          take: limit,
          include: {
            items: true
          }
        });
        
        // Map transactions to CustomerPurchaseHistory format
        const history = transactions.map(t => ({
          id: t.id,
          customerId: t.customerId,
          date: t.date.toISOString(),
          invoiceNumber: t.invoiceNumber,
          totalAmount: t.amount,
          paymentMethod: t.paymentMethod,
          status: t.status,
          items: t.items.map(item => ({
            id: item.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            subtotal: item.subtotal
          }))
        }));
        
        // Get total count
        const total = await prisma.transaction.count({
          where
        });
        
        return {
          history,
          total,
          hasMore: offset + transactions.length < total,
          isFromMock: false
        };
      },
      
      // Sequelize implementation
      async () => {
        const where = { 
          customerId,
          tenantId
        };
        
        const transactions = await db.Transaction.findAll({
          where,
          order: [['date', 'DESC']],
          limit,
          offset,
          include: [
            { model: db.TransactionItem, as: 'items' }
          ]
        });
        
        // Map transactions to CustomerPurchaseHistory format
        const history = transactions.map(t => ({
          id: t.id,
          customerId: t.customerId,
          date: t.date.toISOString(),
          invoiceNumber: t.invoiceNumber,
          totalAmount: t.amount,
          paymentMethod: t.paymentMethod,
          status: t.status,
          items: t.items.map((item: any) => ({
            id: item.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount,
            subtotal: item.subtotal
          }))
        }));
        
        // Get total count
        const total = await db.Transaction.count({
          where
        });
        
        return {
          history,
          total,
          hasMore: offset + transactions.length < total,
          isFromMock: false
        };
      }
    );
  } catch (error) {
    logger.error('Error fetching customer purchase history:', error);
    
    // Fall back to mock data
    const { mockPurchaseHistory } = await import('@/data/mockCustomers');
    const filteredHistory = mockPurchaseHistory.filter(p => p.customerId === customerId);
    
    return {
      history: filteredHistory,
      total: filteredHistory.length,
      hasMore: false,
      isFromMock: true
    };
  }
};

// Mendapatkan program loyalitas
export const getLoyaltyPrograms = async (tenantId: string): Promise<{ programs: LoyaltyProgram[], isFromMock: boolean }> => {
  try {
    return await dbAdapter(
      // Prisma implementation
      async () => {
        const programs = await prisma.loyaltyProgram.findMany({
          where: { 
            tenantId,
            isActive: true
          },
          orderBy: {
            pointsRequired: 'asc'
          }
        });
        
        return {
          programs,
          isFromMock: false
        };
      },
      
      // Sequelize implementation
      async () => {
        const programs = await db.LoyaltyProgram.findAll({
          where: { 
            tenantId,
            isActive: true
          },
          order: [['pointsRequired', 'ASC']]
        });
        
        return {
          programs,
          isFromMock: false
        };
      }
    );
  } catch (error) {
    logger.error('Error fetching loyalty programs:', error);
    
    // Fall back to mock data
    const { mockLoyaltyPrograms } = await import('@/data/mockCustomers');
    return {
      programs: mockLoyaltyPrograms,
      isFromMock: true
    };
  }
};

// Export module
export default {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerStatistics,
  getCustomerPurchaseHistory,
  getLoyaltyPrograms
};
