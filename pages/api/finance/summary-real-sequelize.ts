import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

/**
 * Finance Summary API - Implementasi Sequelize
 * Menyediakan data ringkasan keuangan untuk dashboard Finance
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Pastikan request memiliki tenantId (dari session)
  const tenantId = (session?.user as any)?.tenantId;
  
  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }
  
  try {
    // Import adapter functions
    const {
      getFinanceSummary,
      getIncomeVsExpenseMonthly
    } = require('../../../server/sequelize/adapters/finance-adapter');
    
    // Handling untuk mode demo (query param 'demo=true')
    if (req.query.demo === 'true') {
      return res.status(200).json({
        success: true,
        data: generateMockData(),
        isLive: false
      });
    }
    
    // Dapatkan data dari database dengan timeout
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 5000)
    );
    
    // Promise untuk mendapatkan data keuangan
    const summaryPromise = getFinanceSummary(tenantId);
    const monthlyPromise = getIncomeVsExpenseMonthly(tenantId);
    
    // Race untuk menerapkan timeout
    try {
      // Ambil data summary & bulanan secara paralel
      const [summary, monthlyData] = await Promise.all([
        Promise.race([summaryPromise, timeoutPromise]),
        Promise.race([monthlyPromise, timeoutPromise])
      ]);
      
      return res.status(200).json({
        success: true,
        data: {
          // Financial Summary Data
          totalIncome: summary.currentMonthIncome || 0,
          totalExpenses: summary.currentMonthExpense || 0,
          netProfit: (summary.currentMonthIncome || 0) - (summary.currentMonthExpense || 0),
          cashOnHand: summary.accountBalances?.find((acc: any) => acc.type === 'CASH')?.balance || 0,
          accountsReceivable: summary.accountBalances?.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0) || 0,
          accountsPayable: 0, // Will be calculated from unpaid invoices
          assetValue: summary.accountBalances?.reduce((sum: number, acc: any) => sum + (acc.balance || 0), 0) || 0,
          inventoryValue: 0, // Will be fetched from inventory module
          
          // Recent Transactions
          recentTransactions: summary.recentTransactions || [],
          
          // Income vs Expense Monthly Data
          incomeVsExpenseMonthly: {
            months: monthlyData.months || [],
            income: monthlyData.income || [],
            expense: monthlyData.expense || []
          },
          
          // Invoice Debt Data (mock for now, will be integrated with invoice module)
          invoiceDebtData: {
            totalUnpaid: 35000000,
            overdueInvoices: 24500000,
            upcomingDue: 17250000,
            totalInvoices: 17,
            overdueCount: 2,
            criticalOverdue: 1
          },
          
          // Partial Payments (mock for now)
          partialPayments: [
            { id: 'pp-1', supplier: 'PT Farmasi Utama', total: 35000000, paid: 21000000, percentage: 60, dueDate: '25 Apr 2025' },
            { id: 'pp-2', supplier: 'PT Medika Sejahtera', total: 24500000, paid: 12250000, percentage: 50, dueDate: '30 Apr 2025' }
          ],
          
          // Unpaid Invoices (mock for now)
          unpaidInvoices: [
            { id: 'ui-1', supplier: 'PT Farmasi Utama', total: 35000000, paid: 21000000, percentage: 60, dueDate: '25 Apr 2025' },
            { id: 'ui-2', supplier: 'PT Medika Sejahtera', total: 24500000, paid: 12250000, percentage: 50, dueDate: '30 Apr 2025' },
            { id: 'ui-3', supplier: 'PT Alkes Indonesia', total: 18750000, paid: 9375000, percentage: 50, dueDate: '05 May 2025' }
          ],
          
          isLive: true
        },
        theme: {
          primary: '#ef4444',    // Merah
          secondary: '#f97316',  // Oranye
          gradient: 'from-red-600 to-orange-500',
          income: '#10b981',     // Hijau untuk income
          expense: '#ef4444',    // Merah untuk expense
          balance: '#6366f1'     // Ungu untuk balance
        }
      });
    } catch (error) {
      console.error('Error fetching finance data:', error);
      // Fallback ke mock data
      return res.status(200).json({
        success: true,
        data: generateMockData(),
        isLive: false,
        error: 'Fallback to mock data due to database timeout or error'
      });
    }
  } catch (error: any) {
    console.error('Error in finance summary API:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      message: error.message,
      data: generateMockData(),
      isLive: false
    });
  }
}

/**
 * Generate mock data untuk fallback
 */
function generateMockData() {
  // Mock income vs expense bulanan
  const months = [];
  const income = [];
  const expense = [];
  
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = date.toLocaleString('id-ID', { month: 'short' });
    const year = date.getFullYear();
    months.push(`${monthName} ${year}`);
    
    // Generate random data
    income.push(Math.floor(Math.random() * 50000000) + 15000000);
    expense.push(Math.floor(Math.random() * 40000000) + 10000000);
  }
  
  return {
    income: {
      current: 45670000,
      previous: 42300000,
      percentChange: 7.9
    },
    expense: {
      current: 32450000,
      previous: 29800000,
      percentChange: 8.9
    },
    balance: {
      current: 13220000,
      previous: 12500000,
      percentChange: 5.8
    },
    recentTransactions: [
      {
        id: 'TX001',
        date: new Date(2025, 4, 3).toISOString(),
        description: 'Pembayaran Invoice #INV-2025-0012',
        amount: 1250000,
        type: 'INCOME',
        category: {
          id: 'CAT001',
          name: 'Penjualan Obat',
          color: '#10b981',
          icon: 'pill'
        }
      },
      {
        id: 'TX002',
        date: new Date(2025, 4, 2).toISOString(),
        description: 'Pembayaran Supplier Kimia Farma',
        amount: 5670000,
        type: 'EXPENSE',
        category: {
          id: 'CAT002',
          name: 'Pembelian Stok',
          color: '#f97316',
          icon: 'shopping-cart'
        }
      },
      {
        id: 'TX003',
        date: new Date(2025, 4, 1).toISOString(),
        description: 'Pembayaran Gaji Karyawan',
        amount: 12500000,
        type: 'EXPENSE',
        category: {
          id: 'CAT003',
          name: 'Gaji',
          color: '#ef4444',
          icon: 'users'
        }
      }
    ],
    topExpenseCategories: [
      {
        id: 'CAT003',
        name: 'Gaji',
        color: '#ef4444',
        icon: 'users',
        amount: 12500000
      },
      {
        id: 'CAT002',
        name: 'Pembelian Stok',
        color: '#f97316',
        icon: 'shopping-cart',
        amount: 9870000
      },
      {
        id: 'CAT004',
        name: 'Biaya Operasional',
        color: '#eab308',
        icon: 'building',
        amount: 3450000
      }
    ],
    bankAccounts: [
      {
        id: 'BANK001',
        name: 'Kas Utama',
        accountNumber: '',
        balance: 15670000,
        bankName: 'Cash',
        color: '#10b981'
      },
      {
        id: 'BANK002',
        name: 'Bank BCA',
        accountNumber: '1234567890',
        balance: 78900000,
        bankName: 'BCA',
        color: '#3b82f6'
      }
    ],
    monthlyData: {
      months,
      income,
      expense,
      theme: {
        primary: '#ef4444',    // Merah
        secondary: '#f97316',  // Oranye
        gradient: 'from-red-600 to-orange-500',
        income: '#10b981',     // Hijau untuk income
        expense: '#ef4444',    // Merah untuk expense
        balance: '#6366f1'     // Ungu untuk balance
      }
    }
  };
}
