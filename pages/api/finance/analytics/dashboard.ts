import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

const prisma = new PrismaClient();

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
  // Ambil data bulan saat ini
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
  const startOfPreviousMonth = new Date(currentYear, currentMonth - 1, 1);

  try {
    // Mendapatkan summary bulan ini
    const currentMonthIncome = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: 'income',
        date: { gte: startOfCurrentMonth }
      }
    });

    const currentMonthExpense = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: 'expense',
        date: { gte: startOfCurrentMonth }
      }
    });
    
    // Mendapatkan summary bulan sebelumnya untuk perbandingan
    const previousMonthIncome = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: 'income',
        date: { gte: startOfPreviousMonth, lt: startOfCurrentMonth }
      }
    });

    const previousMonthExpense = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: {
        type: 'expense',
        date: { gte: startOfPreviousMonth, lt: startOfCurrentMonth }
      }
    });

    // Hitung profit margin dan perbandingan dengan bulan lalu
    const currentIncome = currentMonthIncome._sum.amount || 0;
    const currentExpense = currentMonthExpense._sum.amount || 0;
    const currentProfit = currentIncome - currentExpense;
    const previousProfit = (previousMonthIncome._sum.amount || 0) - (previousMonthExpense._sum.amount || 0);
    
    const profitMargin = currentIncome > 0 ? (currentProfit / currentIncome) * 100 : 0;
    const profitChange = previousProfit > 0 ? ((currentProfit - previousProfit) / previousProfit) * 100 : 0;

    // Ambil data pendapatan berdasarkan kategori
    const incomeByCategory = await prisma.financialTransaction.groupBy({
      by: ['category'],
      _sum: { amount: true },
      where: {
        type: 'income',
        date: { gte: startOfCurrentMonth }
      },
      orderBy: {
        _sum: { amount: 'desc' }
      },
      take: 4
    });

    // Ambil data pengeluaran berdasarkan kategori
    const expenseByCategory = await prisma.financialTransaction.groupBy({
      by: ['category'],
      _sum: { amount: true },
      where: {
        type: 'expense',
        date: { gte: startOfCurrentMonth }
      },
      orderBy: {
        _sum: { amount: 'desc' }
      },
      take: 4
    });

    // Format kategori pendapatan
    const topIncomeCategories = incomeByCategory.map(item => ({
      category: item.category,
      amount: item._sum.amount || 0,
      percentage: ((item._sum.amount || 0) / currentIncome) * 100
    }));

    // Format kategori pengeluaran
    const topExpenseCategories = expenseByCategory.map(item => ({
      category: item.category,
      amount: item._sum.amount || 0,
      percentage: ((item._sum.amount || 0) / currentExpense) * 100
    }));

    // Ambil data transaksi terbaru
    const recentTransactions = await prisma.financialTransaction.findMany({
      select: {
        id: true,
        date: true,
        description: true,
        amount: true,
        type: true
      },
      orderBy: {
        date: 'desc'
      },
      take: 5
    });

    // Ambil data tren tahunan
    const months = Array.from({ length: 12 }, (_, i) => i);
    const yearlyTrendData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      income: [],
      expenses: []
    };

    // Iterasi untuk setiap bulan
    for (const month of months) {
      const startOfMonth = new Date(currentYear, month, 1);
      const endOfMonth = new Date(currentYear, month + 1, 0);

      // Pendapatan bulan tersebut
      const monthIncome = await prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: {
          type: 'income',
          date: { gte: startOfMonth, lte: endOfMonth }
        }
      });

      // Pengeluaran bulan tersebut
      const monthExpense = await prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: {
          type: 'expense',
          date: { gte: startOfMonth, lte: endOfMonth }
        }
      });

      yearlyTrendData.income.push(monthIncome._sum.amount || 0);
      yearlyTrendData.expenses.push(monthExpense._sum.amount || 0);
    }

    return {
      currentMonthSummary: {
        totalIncome: currentIncome,
        totalExpense: currentExpense,
        netProfit: currentProfit,
        profitMargin: profitMargin,
        comparedToLastMonth: profitChange
      },
      yearlyTrend: yearlyTrendData,
      topIncomeCategories,
      topExpenseCategories,
      recentTransactions,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching dashboard analytics:', error);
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
      console.error('Error in finance dashboard analytics:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockDashboardAnalytics);
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
