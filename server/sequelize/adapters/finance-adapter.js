'use strict';

const { sequelize, Sequelize } = require('../config/database');
const { Op } = Sequelize;

/**
 * Adapters untuk modul Finance
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data keuangan
 * Menggunakan Sequelize untuk interaksi dengan database
 */

// Model imports
const Transaction = require('../models/transaction');
const TransactionCategory = require('../models/transaction-category');
const BankAccount = require('../models/bank-account');
const User = require('../models/user');

// Mendapatkan ringkasan keuangan untuk dashboard
const getFinanceSummary = async (tenantId) => {
  // Dapatkan tanggal-tanggal yang dibutuhkan untuk ringkasan
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfPreviousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);
  
  // Query total pendapatan bulan ini
  const currentMonthIncomeQuery = Transaction.sum('amount', {
    where: {
      tenantId,
      type: 'INCOME',
      date: {
        [Op.gte]: startOfMonth,
        [Op.lte]: now
      }
    }
  });
  
  // Query total pendapatan bulan lalu
  const previousMonthIncomeQuery = Transaction.sum('amount', {
    where: {
      tenantId,
      type: 'INCOME',
      date: {
        [Op.gte]: startOfPreviousMonth,
        [Op.lte]: endOfPreviousMonth
      }
    }
  });
  
  // Query total pengeluaran bulan ini
  const currentMonthExpenseQuery = Transaction.sum('amount', {
    where: {
      tenantId,
      type: 'EXPENSE',
      date: {
        [Op.gte]: startOfMonth,
        [Op.lte]: now
      }
    }
  });
  
  // Query total pengeluaran bulan lalu
  const previousMonthExpenseQuery = Transaction.sum('amount', {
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
};

// Mendapatkan daftar transaksi keuangan dengan filtering
const getFinanceTransactions = async (tenantId, limit = 100, offset = 0, filters = {}) => {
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
  
  return Transaction.findAll({
    where,
    include: [
      { model: TransactionCategory, as: 'category' },
      { model: BankAccount, as: 'account' },
      { model: User, as: 'customer' }
    ],
    order: [['date', 'DESC']],
    limit,
    offset
  });
};

// Mendapatkan daftar kategori keuangan
const getFinanceCategories = async (tenantId) => {
  return TransactionCategory.findAll({
    where: { tenantId },
    order: [['name', 'ASC']]
  });
};

// Mendapatkan perbandingan bulanan pendapatan vs pengeluaran
const getIncomeVsExpenseMonthly = async (tenantId) => {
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
    const incomePromise = Transaction.sum('amount', {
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
    const expensePromise = Transaction.sum('amount', {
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
};

module.exports = {
  getFinanceSummary,
  getFinanceTransactions,
  getFinanceCategories,
  getIncomeVsExpenseMonthly
};
