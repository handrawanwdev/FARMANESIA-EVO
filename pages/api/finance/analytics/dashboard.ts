import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { logger } from '@/server/monitoring';
import { Op, fn, col, literal } from 'sequelize';
import db from '@/models';

// @ts-ignore - Mengabaikan error TypeScript untuk akses model yang dinamis
const Income = db.Income;
// @ts-ignore
const Expense = db.Expense;

const apiLogger = logger.child({ service: 'finance-analytics-dashboard-api' });

// Mock data untuk fallback
const mockDashboardAnalytics = {
  currentMonthSummary: {
    totalIncome: 14578000,
    totalExpense: 11230000,
    netProfit: 3348000,
    profitMargin: 22.97,
    comparedToLastMonth: 3.5
  },
  yearlyTrend: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    income: [12500000, 13200000, 12800000, 13500000, 14200000, 13800000, 14100000, 14500000, 14800000, 14300000, 14700000, 14578000],
    expenses: [10500000, 10800000, 11000000, 10900000, 11100000, 11200000, 11000000, 11300000, 11500000, 11200000, 11400000, 11230000]
  },
  topIncomeCategories: [
    { category: 'Resep', amount: 8245000, percentage: 56.5 },
    { category: 'OTC', amount: 3572000, percentage: 24.5 },
    { category: 'Kosmetik', amount: 1980000, percentage: 13.6 },
    { category: 'Lainnya', amount: 781000, percentage: 5.4 }
  ],
  topExpenseCategories: [
    { category: 'Purchasing', amount: 8120000, percentage: 72.3 },
    { category: 'Operasional', amount: 1850000, percentage: 16.5 },
    { category: 'Marketing', amount: 780000, percentage: 6.9 },
    { category: 'Lainnya', amount: 480000, percentage: 4.3 }
  ],
  recentTransactions: [
    { id: 'TX123451', date: '2025-05-01', description: 'Penjualan Resep', amount: 450000, type: 'income' },
    { id: 'TX123452', date: '2025-05-01', description: 'Pembelian Obat', amount: 1200000, type: 'expense' },
    { id: 'TX123453', date: '2025-04-30', description: 'Penjualan OTC', amount: 325000, type: 'income' },
    { id: 'TX123454', date: '2025-04-29', description: 'Biaya Operasional', amount: 187000, type: 'expense' },
    { id: 'TX123455', date: '2025-04-28', description: 'Penjualan Kosmetik', amount: 234000, type: 'income' }
  ],
  isLive: false
};

async function getDashboardAnalyticsFromDatabase() {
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
        date: {
          [Op.gte]: startOfCurrentMonth,
          [Op.lte]: endOfCurrentMonth
        }
      },
      group: ['category'],
      raw: true
    });

    // Format data kategori pendapatan
    const formattedIncomeByCategory = incomeByCategory.map((item: any) => ({
      category: item.category,
      amount: item.total || 0
    }));

    // Format data kategori pengeluaran
    const formattedExpenseByCategory = expenseByCategory.map((item: any) => ({
      category: item.category,
      amount: item.total || 0
    }));

    // Ambil data transaksi terbaru - menggabungkan pendapatan dan pengeluaran dengan Sequelize
    const recentIncomes = await Income.findAll({
      attributes: ['id', 'date', 'description', 'category', 'amount'],
      order: [['date', 'DESC']],
      limit: 5,
      raw: true
    });
    
    const recentExpenses = await Expense.findAll({
      attributes: ['id', 'date', 'description', 'category', 'amount'],
      order: [['date', 'DESC']],
      limit: 5,
      raw: true
    });
    
    // Gabungkan dan urutkan transaksi terbaru
    const recentTransactions = [...recentIncomes.map((t: any) => ({...t, type: 'income'})), 
                               ...recentExpenses.map((t: any) => ({...t, type: 'expense'}))]
                               .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime())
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

    // Susun data hasil
    return {
      totalRevenue: currentIncome,
      totalExpenses: currentExpense,
      netProfit: currentProfit,
      profitMargin: profitMargin,
      profitChange: profitChange,
      revenueByCategory: formattedIncomeByCategory,
      expensesByCategory: formattedExpenseByCategory,
      recentTransactions: recentTransactions,
      monthlyTrends: monthlyTrends,
      totalAssets: currentIncome * 2.5, // Estimasi aset berdasarkan pendapatan
      isLive: true
    };
  } catch (error) {
    apiLogger.error('Error fetching dashboard analytics:', error);
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  if (req.method === 'GET') {
    try {
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 5000)
      );
      
      const dataPromise = getDashboardAnalyticsFromDatabase();
      
      // Gunakan Promise.race untuk menerapkan timeout
      const dashboardData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(dashboardData);
    } catch (error) {
      apiLogger.error('Error in finance dashboard analytics:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockDashboardAnalytics);
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
