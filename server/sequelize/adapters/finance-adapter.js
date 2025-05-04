'use strict';

const { dbAdapter, prisma, db, USE_SEQUELIZE } = require('./index');
const { Op } = require('sequelize');

/**
 * Adapters untuk modul Finance
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data keuangan
 */

// Mendapatkan ringkasan keuangan untuk dashboard
const getFinanceSummary = async (tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Dapatkan tanggal-tanggal yang dibutuhkan untuk ringkasan
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      
      // Query total pendapatan bulan ini
      const currentMonthIncomeQuery = prisma.financeTransaction.aggregate({
        where: {
          tenantId,
          type: 'INCOME',
          date: {
            gte: startOfMonth,
            lte: now
          }
        },
        _sum: { amount: true }
      });
      
      // Query total pendapatan bulan lalu
      const previousMonthIncomeQuery = prisma.financeTransaction.aggregate({
        where: {
          tenantId,
          type: 'INCOME',
          date: {
            gte: startOfPreviousMonth,
            lte: endOfPreviousMonth
          }
        },
        _sum: { amount: true }
      });
      
      // Query total pengeluaran bulan ini
      const currentMonthExpenseQuery = prisma.financeTransaction.aggregate({
        where: {
          tenantId,
          type: 'EXPENSE',
          date: {
            gte: startOfMonth,
            lte: now
          }
        },
        _sum: { amount: true }
      });
      
      // Query total pengeluaran bulan lalu
      const previousMonthExpenseQuery = prisma.financeTransaction.aggregate({
        where: {
          tenantId,
          type: 'EXPENSE',
          date: {
            gte: startOfPreviousMonth,
            lte: endOfPreviousMonth
          }
        },
        _sum: { amount: true }
      });
      
      // Jalankan semua query secara paralel
      const [
        currentMonthIncome,
        previousMonthIncome,
        currentMonthExpense,
        previousMonthExpense
      ] = await Promise.all([
        currentMonthIncomeQuery,
        previousMonthIncomeQuery,
        currentMonthExpenseQuery,
        previousMonthExpenseQuery
      ]);
      
      // Hitung persentase perubahan
      const incomeChange = previousMonthIncome._sum.amount && previousMonthIncome._sum.amount > 0
        ? ((currentMonthIncome._sum.amount || 0) - (previousMonthIncome._sum.amount || 0)) / previousMonthIncome._sum.amount * 100
        : 0;
        
      const expenseChange = previousMonthExpense._sum.amount && previousMonthExpense._sum.amount > 0
        ? ((currentMonthExpense._sum.amount || 0) - (previousMonthExpense._sum.amount || 0)) / previousMonthExpense._sum.amount * 100
        : 0;
      
      // Hitung laba/rugi
      const currentProfit = (currentMonthIncome._sum.amount || 0) - (currentMonthExpense._sum.amount || 0);
      const previousProfit = (previousMonthIncome._sum.amount || 0) - (previousMonthExpense._sum.amount || 0);
      
      const profitChange = previousProfit && previousProfit !== 0
        ? (currentProfit - previousProfit) / Math.abs(previousProfit) * 100
        : 0;
      
      return {
        income: {
          current: currentMonthIncome._sum.amount || 0,
          previous: previousMonthIncome._sum.amount || 0,
          percentChange: incomeChange
        },
        expense: {
          current: currentMonthExpense._sum.amount || 0,
          previous: previousMonthExpense._sum.amount || 0,
          percentChange: expenseChange
        },
        profit: {
          current: currentProfit,
          previous: previousProfit,
          percentChange: profitChange
        }
      };
    },
    
    // Sequelize implementation
    async () => {
      // Dapatkan tanggal-tanggal yang dibutuhkan untuk ringkasan
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      
      // Query untuk pendapatan bulan ini
      const currentMonthIncomeQuery = db.FinanceTransaction.sum('amount', {
        where: {
          tenantId,
          type: 'INCOME',
          date: {
            [Op.gte]: startOfMonth,
            [Op.lte]: now
          }
        }
      });
      
      // Query untuk pendapatan bulan lalu
      const previousMonthIncomeQuery = db.FinanceTransaction.sum('amount', {
        where: {
          tenantId,
          type: 'INCOME',
          date: {
            [Op.gte]: startOfPreviousMonth,
            [Op.lte]: endOfPreviousMonth
          }
        }
      });
      
      // Query untuk pengeluaran bulan ini
      const currentMonthExpenseQuery = db.FinanceTransaction.sum('amount', {
        where: {
          tenantId,
          type: 'EXPENSE',
          date: {
            [Op.gte]: startOfMonth,
            [Op.lte]: now
          }
        }
      });
      
      // Query untuk pengeluaran bulan lalu
      const previousMonthExpenseQuery = db.FinanceTransaction.sum('amount', {
        where: {
          tenantId,
          type: 'EXPENSE',
          date: {
            [Op.gte]: startOfPreviousMonth,
            [Op.lte]: endOfPreviousMonth
          }
        }
      });
      
      // Jalankan semua query secara paralel
      const [
        currentMonthIncome,
        previousMonthIncome,
        currentMonthExpense,
        previousMonthExpense
      ] = await Promise.all([
        currentMonthIncomeQuery,
        previousMonthIncomeQuery,
        currentMonthExpenseQuery,
        previousMonthExpenseQuery
      ]);
      
      // Pastikan nilai-nilai tidak null
      const currentIncome = currentMonthIncome || 0;
      const previousIncome = previousMonthIncome || 0;
      const currentExpense = currentMonthExpense || 0;
      const previousExpense = previousMonthExpense || 0;
      
      // Hitung persentase perubahan
      const incomeChange = previousIncome > 0
        ? (currentIncome - previousIncome) / previousIncome * 100
        : 0;
        
      const expenseChange = previousExpense > 0
        ? (currentExpense - previousExpense) / previousExpense * 100
        : 0;
      
      // Hitung laba/rugi
      const currentProfit = currentIncome - currentExpense;
      const previousProfit = previousIncome - previousExpense;
      
      const profitChange = previousProfit !== 0
        ? (currentProfit - previousProfit) / Math.abs(previousProfit) * 100
        : 0;
      
      return {
        income: {
          current: currentIncome,
          previous: previousIncome,
          percentChange: incomeChange
        },
        expense: {
          current: currentExpense,
          previous: previousExpense,
          percentChange: expenseChange
        },
        profit: {
          current: currentProfit,
          previous: previousProfit,
          percentChange: profitChange
        }
      };
    }
  );
};

// Mendapatkan daftar transaksi keuangan dengan filtering
const getFinanceTransactions = async (tenantId, limit = 100, offset = 0, filters = {}) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      const where = { tenantId };
      
      // Tambahkan filter
      if (filters.type) {
        where.type = filters.type;
      }
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          gte: new Date(filters.startDate),
          lte: new Date(filters.endDate)
        };
      }
      
      if (filters.categoryId) {
        where.categoryId = filters.categoryId;
      }
      
      if (filters.accountId) {
        where.accountId = filters.accountId;
      }
      
      return prisma.financeTransaction.findMany({
        where,
        include: {
          category: true,
          account: true,
          customer: true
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
      
      // Tambahkan filter
      if (filters.type) {
        where.type = filters.type;
      }
      
      if (filters.startDate && filters.endDate) {
        where.date = {
          [Op.gte]: new Date(filters.startDate),
          [Op.lte]: new Date(filters.endDate)
        };
      }
      
      if (filters.categoryId) {
        where.categoryId = filters.categoryId;
      }
      
      if (filters.accountId) {
        where.accountId = filters.accountId;
      }
      
      return db.FinanceTransaction.findAll({
        where,
        include: [
          { model: db.FinanceCategory, as: 'category' },
          { model: db.FinanceAccount, as: 'account' },
          { model: db.Customer, as: 'customer' }
        ],
        order: [['date', 'DESC']],
        limit,
        offset
      });
    }
  );
};

// Mendapatkan daftar kategori keuangan
const getFinanceCategories = async (tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      return prisma.financeCategory.findMany({
        where: { tenantId },
        orderBy: { name: 'asc' }
      });
    },
    
    // Sequelize implementation
    async () => {
      return db.FinanceCategory.findAll({
        where: { tenantId },
        order: [['name', 'ASC']]
      });
    }
  );
};

// Mendapatkan perbandingan bulanan pendapatan vs pengeluaran
const getIncomeVsExpenseMonthly = async (tenantId) => {
  return dbAdapter(
    // Prisma implementation
    async () => {
      // Dapatkan 6 bulan terakhir
      const now = new Date();
      const months = [];
      const incomeData = [];
      const expenseData = [];
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleString('id-ID', { month: 'short' });
        const year = date.getFullYear();
        months.push(`${monthName} ${year}`);
        
        const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
        const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        // Query untuk pendapatan bulan ini
        const incomeQuery = prisma.financeTransaction.aggregate({
          where: {
            tenantId,
            type: 'INCOME',
            date: {
              gte: startOfMonth,
              lte: endOfMonth
            }
          },
          _sum: { amount: true }
        });
        
        // Query untuk pengeluaran bulan ini
        const expenseQuery = prisma.financeTransaction.aggregate({
          where: {
            tenantId,
            type: 'EXPENSE',
            date: {
              gte: startOfMonth,
              lte: endOfMonth
            }
          },
          _sum: { amount: true }
        });
        
        const [income, expense] = await Promise.all([incomeQuery, expenseQuery]);
        incomeData.push(income._sum.amount || 0);
        expenseData.push(expense._sum.amount || 0);
      }
      
      return {
        months,
        income: incomeData,
        expense: expenseData
      };
    },
    
    // Sequelize implementation
    async () => {
      // Dapatkan 6 bulan terakhir
      const now = new Date();
      const months = [];
      const incomePromises = [];
      const expensePromises = [];
      
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleString('id-ID', { month: 'short' });
        const year = date.getFullYear();
        months.push(`${monthName} ${year}`);
        
        const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
        const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        
        // Query untuk pendapatan bulan ini
        const incomePromise = db.FinanceTransaction.sum('amount', {
          where: {
            tenantId,
            type: 'INCOME',
            date: {
              [Op.gte]: startOfMonth,
              [Op.lte]: endOfMonth
            }
          }
        });
        
        // Query untuk pengeluaran bulan ini
        const expensePromise = db.FinanceTransaction.sum('amount', {
          where: {
            tenantId,
            type: 'EXPENSE',
            date: {
              [Op.gte]: startOfMonth,
              [Op.lte]: endOfMonth
            }
          }
        });
        
        incomePromises.push(incomePromise);
        expensePromises.push(expensePromise);
      }
      
      const incomeResults = await Promise.all(incomePromises);
      const expenseResults = await Promise.all(expensePromises);
      
      const incomeData = incomeResults.map(value => value || 0);
      const expenseData = expenseResults.map(value => value || 0);
      
      return {
        months,
        income: incomeData,
        expense: expenseData
      };
    }
  );
};

module.exports = {
  getFinanceSummary,
  getFinanceTransactions,
  getFinanceCategories,
  getIncomeVsExpenseMonthly
};
