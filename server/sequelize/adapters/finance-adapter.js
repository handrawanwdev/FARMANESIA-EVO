'use strict';

const { Op, fn, col, literal } = require('sequelize');
const db = require('../../../models');
const logger = require('../../monitoring').logger.child({ service: 'finance-adapter' });

/**
 * Adapters untuk modul Finance
 * Menyediakan fungsi-fungsi untuk mengakses dan memanipulasi data keuangan
 * Menggunakan Sequelize untuk interaksi dengan database
 */

// Model imports dengan @ts-ignore untuk mengatasi error TypeScript
// @ts-ignore - Mengabaikan error TypeScript untuk akses model yang dinamis
const Transaction = db.Transaction;
// @ts-ignore
const TransactionCategory = db.TransactionCategory;
// @ts-ignore
const BankAccount = db.BankAccount;
// @ts-ignore
const User = db.User;
// @ts-ignore
const Income = db.Income;
// @ts-ignore
const Expense = db.Expense;
// @ts-ignore
const FinancialTransfer = db.FinancialTransfer;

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

/**
 * Mendapatkan analitik dashboard keuangan (full Sequelize implementation)
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @returns {Promise<Object>} Data dashboard keuangan
 */
const getDashboardAnalytics = async (params = {}) => {
  const { tenantId } = params;
  const whereClause = tenantId ? { tenantId } : {};
  
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  
  // Tanggal awal dan akhir bulan ini
  const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
  const endOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0);
  
  // Tanggal awal dan akhir bulan sebelumnya
  const startOfPreviousMonth = new Date(currentYear, currentMonth - 1, 1);
  const endOfPreviousMonth = new Date(currentYear, currentMonth, 0);

  try {
    // Mendapatkan summary pendapatan bulan ini menggunakan Sequelize
    const currentMonthIncomeResult = await Income.findOne({
      attributes: [
        [fn('SUM', col('amount')), 'totalAmount']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.gte]: startOfCurrentMonth,
          [Op.lte]: endOfCurrentMonth
        }
      },
      raw: true
    });

    // Mendapatkan summary pengeluaran bulan ini
    const currentMonthExpenseResult = await Expense.findOne({
      attributes: [
        [fn('SUM', col('amount')), 'totalAmount']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.gte]: startOfCurrentMonth,
          [Op.lte]: endOfCurrentMonth
        }
      },
      raw: true
    });
    
    // Mendapatkan summary pendapatan bulan sebelumnya untuk perbandingan
    const previousMonthIncomeResult = await Income.findOne({
      attributes: [
        [fn('SUM', col('amount')), 'totalAmount']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.gte]: startOfPreviousMonth,
          [Op.lte]: endOfPreviousMonth
        }
      },
      raw: true
    });

    // Mendapatkan summary pengeluaran bulan sebelumnya
    const previousMonthExpenseResult = await Expense.findOne({
      attributes: [
        [fn('SUM', col('amount')), 'totalAmount']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.gte]: startOfPreviousMonth,
          [Op.lte]: endOfPreviousMonth
        }
      },
      raw: true
    });

    // Hitung untung bersih dan persentase perubahan
    const currentIncome = currentMonthIncomeResult?.totalAmount || 0;
    const currentExpense = currentMonthExpenseResult?.totalAmount || 0;
    const previousIncome = previousMonthIncomeResult?.totalAmount || 0;
    const previousExpense = previousMonthExpenseResult?.totalAmount || 0;
    
    const currentProfit = currentIncome - currentExpense;
    const previousProfit = previousIncome - previousExpense;
    const profitMargin = currentIncome > 0 ? (currentProfit / currentIncome) * 100 : 0;
    const profitChange = previousProfit > 0 ? ((currentProfit - previousProfit) / previousProfit) * 100 : 0;

    // Ambil data pendapatan berdasarkan kategori - menggunakan Income Sequelize model
    const incomeByCategory = await Income.findAll({
      attributes: [
        'category',
        [fn('SUM', col('amount')), 'total']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.gte]: startOfCurrentMonth,
          [Op.lte]: endOfCurrentMonth
        }
      },
      group: ['category'],
      raw: true
    });

    // Ambil data pengeluaran berdasarkan kategori - menggunakan Expense Sequelize model
    const expenseByCategory = await Expense.findAll({
      attributes: [
        'category',
        [fn('SUM', col('amount')), 'total']
      ],
      where: {
        ...whereClause,
        date: {
          [Op.gte]: startOfCurrentMonth,
          [Op.lte]: endOfCurrentMonth
        }
      },
      group: ['category'],
      raw: true
    });

    // Format data kategori pendapatan
    const formattedIncomeByCategory = incomeByCategory.map((item) => ({
      category: item.category,
      amount: item.total || 0
    }));

    // Format data kategori pengeluaran
    const formattedExpenseByCategory = expenseByCategory.map((item) => ({
      category: item.category,
      amount: item.total || 0
    }));

    // Ambil data transaksi terbaru - menggabungkan pendapatan dan pengeluaran dengan Sequelize
    const recentIncomes = await Income.findAll({
      attributes: ['id', 'date', 'description', 'category', 'amount'],
      where: whereClause,
      order: [['date', 'DESC']],
      limit: 5,
      raw: true
    });
    
    const recentExpenses = await Expense.findAll({
      attributes: ['id', 'date', 'description', 'category', 'amount'],
      where: whereClause,
      order: [['date', 'DESC']],
      limit: 5,
      raw: true
    });
    
    // Gabungkan dan urutkan transaksi terbaru
    const recentTransactions = [...recentIncomes.map((t) => ({...t, type: 'income'})), 
                             ...recentExpenses.map((t) => ({...t, type: 'expense'}))]
                             .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                             .slice(0, 5);

    // Analisis tren bulanan
    const monthlyTrends = [];
    
    for (let month = 0; month < 12; month++) {
      const startOfMonth = new Date(currentYear, month, 1);
      const endOfMonth = new Date(currentYear, month + 1, 0);

      // Pendapatan bulan tersebut menggunakan Sequelize
      const monthIncomeResult = await Income.findOne({
        attributes: [
          [fn('SUM', col('amount')), 'totalAmount']
        ],
        where: {
          ...whereClause,
          date: {
            [Op.gte]: startOfMonth,
            [Op.lte]: endOfMonth
          }
        },
        raw: true
      });

      // Pengeluaran bulan tersebut menggunakan Sequelize
      const monthExpenseResult = await Expense.findOne({
        attributes: [
          [fn('SUM', col('amount')), 'totalAmount']
        ],
        where: {
          ...whereClause,
          date: {
            [Op.gte]: startOfMonth,
            [Op.lte]: endOfMonth
          }
        },
        raw: true
      });

      monthlyTrends.push({
        month: startOfMonth.toLocaleString('default', { month: 'short' }),
        income: monthIncomeResult?.totalAmount || 0,
        expense: monthExpenseResult?.totalAmount || 0
      });
    }

    return {
      currentMonthSummary: {
        totalIncome: currentIncome,
        totalExpense: currentExpense,
        netProfit: currentProfit,
        profitMargin: profitMargin,
        comparedToLastMonth: profitChange
      },
      yearlyTrend: {
        labels: monthlyTrends.map(item => item.month),
        income: monthlyTrends.map(item => item.income),
        expenses: monthlyTrends.map(item => item.expense)
      },
      topIncomeCategories: formattedIncomeByCategory.map(cat => ({
        ...cat,
        percentage: currentIncome > 0 ? (cat.amount / currentIncome) * 100 : 0
      })),
      topExpenseCategories: formattedExpenseByCategory.map(cat => ({
        ...cat,
        percentage: currentExpense > 0 ? (cat.amount / currentExpense) * 100 : 0
      })),
      recentTransactions,
      isLive: true
    };
  } catch (error) {
    logger.error('Error fetching dashboard analytics:', error);
    throw error;
  }
};

/**
 * Mendapatkan detail transaksi keuangan (Income dan Expense) dengan filtering
 * @param {Object} params - Parameter untuk query
 * @param {string} [params.tenantId] - ID tenant
 * @param {string} [params.type] - Tipe transaksi (income/expense)
 * @param {string} [params.category] - Kategori transaksi
 * @param {Date} [params.startDate] - Tanggal mulai
 * @param {Date} [params.endDate] - Tanggal selesai
 * @param {number} [params.page=1] - Halaman
 * @param {number} [params.limit=20] - Batas per halaman
 * @returns {Promise<Object>} Data transaksi keuangan dengan pagination
 */
const getFinancialTransactions = async (params = {}) => {
  try {
    const {
      tenantId,
      type,
      category,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = params;

    const pageNumber = parseInt(page);
    const limitNumber = parseInt(limit);
    const offset = (pageNumber - 1) * limitNumber;

    // Menyiapkan filter berdasarkan parameter
    const whereClause = {};

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    if (category) {
      whereClause.category = category;
    }

    if (startDate && endDate) {
      whereClause.date = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    } else if (startDate) {
      whereClause.date = {
        [Op.gte]: new Date(startDate)
      };
    } else if (endDate) {
      whereClause.date = {
        [Op.lte]: new Date(endDate)
      };
    }

    let transactions;
    let count;

    // Gunakan model yang sesuai berdasarkan tipe
    if (type === 'income') {
      const result = await Income.findAndCountAll({
        where: whereClause,
        include: [{
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }],
        order: [['date', 'DESC']],
        offset,
        limit: limitNumber,
        distinct: true
      });

      count = result.count;
      transactions = result.rows.map(item => ({
        id: item.id,
        type: 'income',
        date: item.date,
        amount: item.amount,
        category: item.category,
        description: item.description,
        source: item.source,
        paymentMethod: item.paymentMethod,
        createdBy: item.createdBy,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        creator: item.creator
      }));
    } else if (type === 'expense') {
      const result = await Expense.findAndCountAll({
        where: whereClause,
        include: [{
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }],
        order: [['date', 'DESC']],
        offset,
        limit: limitNumber,
        distinct: true
      });

      count = result.count;
      transactions = result.rows.map(item => ({
        id: item.id,
        type: 'expense',
        date: item.date,
        amount: item.amount,
        category: item.category,
        description: item.description,
        recipient: item.recipient,
        paymentMethod: item.paymentMethod,
        createdBy: item.createdBy,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        creator: item.creator
      }));
    } else {
      // Jika tipe tidak disebutkan, ambil keduanya
      const incomePromise = Income.findAndCountAll({
        where: whereClause,
        include: [{
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }],
        order: [['date', 'DESC']],
        distinct: true
      });

      const expensePromise = Expense.findAndCountAll({
        where: whereClause,
        include: [{
          model: User,
          as: 'creator',
          attributes: ['id', 'name']
        }],
        order: [['date', 'DESC']],
        distinct: true
      });

      const [incomeResult, expenseResult] = await Promise.all([incomePromise, expensePromise]);

      const allTransactions = [
        ...incomeResult.rows.map(item => ({
          id: item.id,
          type: 'income',
          date: item.date,
          amount: item.amount,
          category: item.category,
          description: item.description,
          source: item.source,
          paymentMethod: item.paymentMethod,
          createdBy: item.createdBy,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          creator: item.creator
        })),
        ...expenseResult.rows.map(item => ({
          id: item.id,
          type: 'expense',
          date: item.date,
          amount: item.amount,
          category: item.category,
          description: item.description,
          recipient: item.recipient,
          paymentMethod: item.paymentMethod,
          createdBy: item.createdBy,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
          creator: item.creator
        }))
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      count = incomeResult.count + expenseResult.count;
      transactions = allTransactions.slice(offset, offset + limitNumber);
    }

    // Hitung total halaman
    const totalPages = Math.ceil(count / limitNumber);

    return {
      transactions,
      pagination: {
        total: count,
        page: pageNumber,
        limit: limitNumber,
        totalPages
      }
    };
  } catch (error) {
    logger.error('Error fetching financial transactions:', error);
    throw error;
  }
};

module.exports = {
  getFinanceSummary,
  getFinanceTransactions,
  getFinanceCategories,
  getIncomeVsExpenseMonthly,
  getDashboardAnalytics,
  getFinancialTransactions
};
