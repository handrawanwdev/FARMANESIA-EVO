// Import Sequelize as a replacement for Prisma
import db from '@/models';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'prisma-adapter' });

// Create an adapter that mimics PrismaClient
const prisma = {
  // Finance operations
  income: {
    findMany: async (params: any) => {
      try {
        return await db.Transaction.findAll({
          where: params?.where || {},
          include: params?.include || [],
          order: params?.orderBy ? [Object.entries(params.orderBy)[0]] : [],
          limit: params?.take || undefined,
          offset: params?.skip || undefined
        });
      } catch (error) {
        apiLogger.error('Error in prisma.income.findMany adapter:', error);
        return [];
      }
    },
    count: async (params: any) => {
      try {
        return await db.Transaction.count({
          where: params?.where || {}
        });
      } catch (error) {
        apiLogger.error('Error in prisma.income.count adapter:', error);
        return 0;
      }
    },
    aggregate: async (params: any) => {
      try {
        if (params?.sum) {
          const result = await db.Transaction.sum(Object.keys(params.sum)[0], {
            where: params?.where || {}
          });
          return { _sum: { [Object.keys(params.sum)[0]]: result || 0 } };
        }
        return { _sum: { amount: 0 } };
      } catch (error) {
        apiLogger.error('Error in prisma.income.aggregate adapter:', error);
        return { _sum: { amount: 0 } };
      }
    }
  },
  expense: {
    findMany: async (params: any) => {
      try {
        return await db.Expense.findAll({
          where: params?.where || {},
          include: params?.include || [],
          order: params?.orderBy ? [Object.entries(params.orderBy)[0]] : [],
          limit: params?.take || undefined,
          offset: params?.skip || undefined
        });
      } catch (error) {
        apiLogger.error('Error in prisma.expense.findMany adapter:', error);
        return [];
      }
    },
    count: async (params: any) => {
      try {
        return await db.Expense.count({
          where: params?.where || {}
        });
      } catch (error) {
        apiLogger.error('Error in prisma.expense.count adapter:', error);
        return 0;
      }
    },
    aggregate: async (params: any) => {
      try {
        if (params?.sum) {
          const result = await db.Expense.sum(Object.keys(params.sum)[0], {
            where: params?.where || {}
          });
          return { _sum: { [Object.keys(params.sum)[0]]: result || 0 } };
        }
        return { _sum: { amount: 0 } };
      } catch (error) {
        apiLogger.error('Error in prisma.expense.aggregate adapter:', error);
        return { _sum: { amount: 0 } };
      }
    }
  },
  bankAccount: {
    findMany: async (params: any) => {
      try {
        return await db.BankAccount.findAll({
          where: params?.where || {},
          include: params?.include || [],
          order: params?.orderBy ? [Object.entries(params.orderBy)[0]] : [],
          limit: params?.take || undefined,
          offset: params?.skip || undefined
        });
      } catch (error) {
        apiLogger.error('Error in prisma.bankAccount.findMany adapter:', error);
        return [];
      }
    },
    aggregate: async (params: any) => {
      try {
        if (params?.sum) {
          const result = await db.BankAccount.sum(Object.keys(params.sum)[0], {
            where: params?.where || {}
          });
          return { _sum: { [Object.keys(params.sum)[0]]: result || 0 } };
        }
        return { _sum: { balance: 0 } };
      } catch (error) {
        apiLogger.error('Error in prisma.bankAccount.aggregate adapter:', error);
        return { _sum: { balance: 0 } };
      }
    }
  },
  // Generic query method as fallback
  $queryRaw: async () => {
    apiLogger.warn('$queryRaw called in prisma adapter - returning empty data');
    return [];
  },
  // Transactions not supported in this adapter
  $transaction: async (operations: any[]) => {
    try {
      const results = [];
      for (const operation of operations) {
        results.push(await operation);
      }
      return results;
    } catch (error) {
      apiLogger.error('Error in prisma.$transaction adapter:', error);
      return [];
    }
  }
};

export default prisma;
