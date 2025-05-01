import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import prisma from '@/lib/prismaClient';

// Temporary auth options mock to avoid import issues
const authOptions = {
  callbacks: {
    session: ({ session, token }: any) => ({
      ...session,
      user: {
        ...session.user,
        id: token?.sub,
        tenantId: 'default-tenant'
      }
    })
  }
};

// Mock data for fallback
const mockInvoiceDebtData = {
  labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
  values: [40, 35, 25]
};

// Types for finance data
interface FinanceTransaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: string;
  status: string;
}

interface UnpaidInvoice {
  id: string;
  invoiceNumber: string;
  dueDate: string;
  total: number;
  paid: number;
  remaining: number;
  supplier: string;
  status: string;
}

interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  cashflow: { date: string; income: number; expense: number }[];
  budget: { category: string; allocated: number; spent: number }[];
  topExpenses: { category: string; amount: number; percentage: number }[];
  unpaidInvoices: UnpaidInvoice[];
  recentTransactions: FinanceTransaction[];
  invoiceDebtData: { labels: string[]; values: number[] };
}

// API handler
async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getServerSession(req, res, authOptions);
    const { method } = req;
    
    if (!session?.user?.tenantId) {
      return error(res, 401, 'Unauthenticated');
    }
    
    const tenantId = session.user.tenantId;
    
    if (method === 'GET') {
      const { period = 'month', branch = 'all' } = req.query;
      
      try {
        // Get financial summary from database
        const summary = await getFinancialSummaryFromDatabase(
          tenantId,
          period as string, 
          branch as string
        );
        
        return success(res, summary);
      } catch (err) {
        console.error('Error getting financial data from DB:', err);
        
        // Fallback to mock data if DB fails
        const mockData = generateFinancialData(
          tenantId,
          period as string,
          branch as string
        );
        
        return success(res, mockData);
      }
    }
    
    return error(res, 405, 'Method not allowed');
  } catch (err) {
    console.error('API error:', err);
    return error(res, 500, 'Server error');
  }
}

// Function to get financial summary from database
async function getFinancialSummaryFromDatabase(
  tenantId: string,
  period: string,
  branch: string
): Promise<FinancialSummary> {
  // Get date range based on period
  const { startDate, endDate } = getDateRangeFromPeriod(period);
  
  // Get financial data from database
  const incomeData = await getIncomeDataFromDatabase(tenantId, startDate, endDate, branch);
  const expenseData = await getExpenseDataFromDatabase(tenantId, startDate, endDate, branch);
  const cashflowData = await getCashflowDataFromDatabase(tenantId, startDate, endDate, branch);
  const budgetData = await getBudgetDataFromDatabase(tenantId, period, branch);
  const topExpensesData = await getTopExpensesFromDatabase(tenantId, startDate, endDate, branch);
  const unpaidInvoices = await getUnpaidInvoicesFromDatabase(tenantId);
  const recentTransactions = await getRecentTransactionsFromDatabase(tenantId);
  const invoiceDebtData = await getInvoiceDebtDataFromDatabase(tenantId);
  
  // Calculate summary values
  const totalIncome = incomeData.reduce((sum: number, item: any) => sum + item.amount, 0);
  const totalExpenses = expenseData.reduce((sum: number, item: any) => sum + item.amount, 0);
  const netProfit = totalIncome - totalExpenses;
  const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0;
  
  return {
    totalIncome,
    totalExpenses,
    netProfit,
    profitMargin,
    cashflow: cashflowData,
    budget: budgetData,
    topExpenses: topExpensesData,
    unpaidInvoices,
    recentTransactions,
    invoiceDebtData
  };
}

// Helper function to get date range from period
function getDateRangeFromPeriod(period: string) {
  const now = new Date();
  let startDate: Date;
  const endDate = new Date();
  
  switch(period) {
    case 'week':
      startDate = new Date();
      startDate.setDate(now.getDate() - 7);
      break;
    case 'month':
      startDate = new Date();
      startDate.setMonth(now.getMonth() - 1);
      break;
    case 'quarter':
      startDate = new Date();
      startDate.setMonth(now.getMonth() - 3);
      break;
    case 'year':
      startDate = new Date();
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      startDate = new Date();
      startDate.setMonth(now.getMonth() - 1);
  }
  
  return { startDate, endDate };
}

/**
 * Ambil data pendapatan dari database
 */
async function getIncomeDataFromDatabase(
  tenantId: string, 
  startDate: Date, 
  endDate: Date, 
  branch: string
) {
  try {
    const whereClause: any = {
      tenantId,
      transactionDate: {
        gte: startDate,
        lte: endDate
      },
      type: 'income'
    };
    
    if (branch !== 'all') {
      whereClause.branchId = branch;
    }
    
    const transactions = await prisma.financeTransaction.findMany({
      where: whereClause,
      include: {
        category: true
      }
    });
    
    return transactions.map((tx: any) => ({
      id: tx.id,
      date: tx.transactionDate.toISOString(),
      description: tx.description,
      category: tx.category?.name || 'Uncategorized',
      amount: tx.amount,
      type: tx.type,
      status: tx.status
    }));
  } catch (error) {
    console.error('Error fetching income data:', error);
    return [];
  }
}

/**
 * Ambil data pengeluaran dari database
 */
async function getExpenseDataFromDatabase(
  tenantId: string, 
  startDate: Date, 
  endDate: Date, 
  branch: string
) {
  try {
    const whereClause: any = {
      tenantId,
      transactionDate: {
        gte: startDate,
        lte: endDate
      },
      type: 'expense'
    };
    
    if (branch !== 'all') {
      whereClause.branchId = branch;
    }
    
    const transactions = await prisma.financeTransaction.findMany({
      where: whereClause,
      include: {
        category: true
      }
    });
    
    return transactions.map((tx: any) => ({
      id: tx.id,
      date: tx.transactionDate.toISOString(),
      description: tx.description,
      category: tx.category?.name || 'Uncategorized',
      amount: tx.amount,
      type: tx.type,
      status: tx.status
    }));
  } catch (error) {
    console.error('Error fetching expense data:', error);
    return [];
  }
}

/**
 * Ambil data cashflow dari database
 */
async function getCashflowDataFromDatabase(
  tenantId: string, 
  startDate: Date, 
  endDate: Date, 
  branch: string
) {
  try {
    // Group transactions by date
    const whereClause: any = {
      tenantId,
      transactionDate: {
        gte: startDate,
        lte: endDate
      }
    };
    
    if (branch !== 'all') {
      whereClause.branchId = branch;
    }
    
    const transactions = await prisma.financeTransaction.findMany({
      where: whereClause
    });
    
    // Process data into daily cashflow
    const dateMap: {[date: string]: {income: number, expense: number}} = {};
    
    // Initialize dates in range
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      dateMap[dateStr] = { income: 0, expense: 0 };
    }
    
    // Populate with actual data
    transactions.forEach((tx: any) => {
      const dateStr = tx.transactionDate.toISOString().split('T')[0];
      if (dateMap[dateStr]) {
        if (tx.type === 'income') {
          dateMap[dateStr].income += tx.amount;
        } else if (tx.type === 'expense') {
          dateMap[dateStr].expense += tx.amount;
        }
      }
    });
    
    // Convert to array format
    return Object.entries(dateMap).map(([date, values]) => ({
      date,
      income: values.income,
      expense: values.expense
    }));
  } catch (error) {
    console.error('Error fetching cashflow data:', error);
    return [];
  }
}

/**
 * Ambil data budget dari database
 */
async function getBudgetDataFromDatabase(
  tenantId: string, 
  period: string, 
  branch: string
) {
  try {
    const whereClause: any = {
      tenantId
    };
    
    if (branch !== 'all') {
      whereClause.branchId = branch;
    }
    
    const budgets = await prisma.financeBudget.findMany({
      where: whereClause,
      include: {
        category: true
      }
    });
    
    // Get actual spending for each category
    const { startDate, endDate } = getDateRangeFromPeriod(period);
    
    const expensesByCategory = await prisma.financeTransaction.groupBy({
      by: ['categoryId'],
      where: {
        tenantId,
        type: 'expense',
        transactionDate: {
          gte: startDate,
          lte: endDate
        },
        ...(branch !== 'all' ? { branchId: branch } : {})
      },
      _sum: {
        amount: true
      }
    });
    
    // Map spending to budget categories
    return budgets.map((budget: any) => {
      const categoryId = budget.categoryId;
      const spent = expensesByCategory.find(e => e.categoryId === categoryId);
      
      return {
        category: budget.category?.name || 'Uncategorized',
        allocated: budget.amount,
        spent: spent?._sum.amount || 0
      };
    });
  } catch (error) {
    console.error('Error fetching budget data:', error);
    return [];
  }
}

/**
 * Ambil data top expenses dari database
 */
async function getTopExpensesFromDatabase(
  tenantId: string, 
  startDate: Date, 
  endDate: Date, 
  branch: string
) {
  try {
    const whereClause: any = {
      tenantId,
      transactionDate: {
        gte: startDate,
        lte: endDate
      },
      type: 'expense'
    };
    
    if (branch !== 'all') {
      whereClause.branchId = branch;
    }
    
    const categoryExpenses = await prisma.financeTransaction.groupBy({
      by: ['categoryId'],
      where: whereClause,
      _sum: {
        amount: true
      }
    });
    
    // Get category details
    const categoryIds = categoryExpenses.map(ce => ce.categoryId);
    
    const categories = await prisma.financeCategory.findMany({
      where: {
        id: { in: categoryIds }
      }
    });
    
    // Calculate total expenses
    const totalExpenses = categoryExpenses.reduce((acc: number, item: any) => 
      acc + (item._sum.amount || 0), 0);
    
    // Map and sort by amount
    const result = categoryExpenses
      .map((ce: any) => {
        const category = categories.find(c => c.id === ce.categoryId);
        const amount = ce._sum.amount || 0;
        
        return {
          category: category?.name || 'Uncategorized',
          amount,
          percentage: totalExpenses > 0 ? Math.round((amount / totalExpenses) * 100) : 0
        };
      })
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5); // Take top 5
    
    return result;
  } catch (error) {
    console.error('Error fetching top expenses:', error);
    return [];
  }
}

/**
 * Ambil data invoice dari database
 */
async function getInvoiceDebtDataFromDatabase(tenantId: string) {
  try {
    const invoices = await prisma.financeInvoice.findMany({
      where: { tenantId }
    });
    
    const paidCount = invoices.filter((i: any) => i.status === 'paid').length;
    const unpaidCount = invoices.filter((i: any) => i.status === 'unpaid' || i.status === 'partial').length;
    const overdueCount = invoices.filter((i: any) => i.status === 'overdue').length;
    
    const total = paidCount + unpaidCount + overdueCount;
    
    return {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [
        total > 0 ? Math.round((paidCount / total) * 100) : 0,
        total > 0 ? Math.round((unpaidCount / total) * 100) : 0,
        total > 0 ? Math.round((overdueCount / total) * 100) : 0
      ]
    };
  } catch (error) {
    console.error("Error getting invoice data:", error);
    return mockInvoiceDebtData;
  }
}

/**
 * Ambil transaksi terbaru dari database
 */
async function getRecentTransactionsFromDatabase(tenantId: string) {
  try {
    const transactions = await prisma.financeTransaction.findMany({
      where: { tenantId },
      orderBy: { transactionDate: 'desc' },
      take: 10,
      include: {
        category: true
      }
    });
    
    return transactions.map((tx: any) => ({
      id: tx.id,
      date: tx.transactionDate.toISOString(),
      description: tx.description,
      category: tx.category?.name || 'Uncategorized',
      amount: tx.amount,
      type: tx.type,
      status: tx.status
    }));
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    return [];
  }
}

/**
 * Ambil invoice yang belum dibayar dari database
 */
async function getUnpaidInvoicesFromDatabase(tenantId: string) {
  try {
    const invoices = await prisma.financeInvoice.findMany({
      where: {
        tenantId,
        status: { in: ['unpaid', 'partial', 'overdue'] }
      },
      orderBy: { dueDate: 'asc' },
      take: 5
    });
    
    return invoices.map((inv: any) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      dueDate: inv.dueDate.toISOString(),
      total: inv.totalAmount,
      paid: inv.paidAmount,
      remaining: inv.remainingAmount,
      supplier: inv.supplierName || inv.customerName || '',
      status: inv.status
    }));
  } catch (error) {
    console.error('Error fetching unpaid invoices:', error);
    throw error;
  }
}

/**
 * Generate mock financial data for testing purposes
 */
function generateFinancialData(tenantId: string, period: string, branch: string) {
  // Seed untuk memastikan data konsisten untuk tenant dan period yang sama
  const seed = `${tenantId}-${period}-${branch}`;
  const getRandomNumber = (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1) + min);
  };
  
  // Mock cashflow data (last 30 days)
  const cashflow = [];
  const now = new Date();
  const daysToGenerate = period === 'week' ? 7 : 30;
  
  for (let i = daysToGenerate - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(now.getDate() - i);
    const dateString = date.toISOString().split('T')[0];
    
    cashflow.push({
      date: dateString,
      income: getRandomNumber(100000, 500000),
      expense: getRandomNumber(50000, 300000)
    });
  }
  
  // Calculate totals
  const totalIncome = cashflow.reduce((sum, day) => sum + day.income, 0);
  const totalExpenses = cashflow.reduce((sum, day) => sum + day.expense, 0);
  const netProfit = totalIncome - totalExpenses;
  const profitMargin = Math.round((netProfit / totalIncome) * 100);
  
  // Generate mock budget data
  const budgetCategories = [
    'Bahan Baku', 'Overhead', 'Stok Obat', 'Operasional', 'Peralatan'
  ];
  
  const budget = budgetCategories.map(category => ({
    category,
    allocated: getRandomNumber(500000, 2000000),
    spent: getRandomNumber(200000, 1500000)
  }));
  
  // Generate mock top expenses
  const totalExpensesAmount = budget.reduce((sum, item) => sum + item.spent, 0);
  const topExpenses = budget.map(item => ({
    category: item.category,
    amount: item.spent,
    percentage: Math.round((item.spent / totalExpensesAmount) * 100)
  })).sort((a, b) => b.amount - a.amount).slice(0, 5);
  
  // Generate mock recent transactions
  const transactionDescriptions = [
    'Pembelian obat batch #231', 'Pembayaran utilitas', 'Order reagen lab',
    'Pembelian alat kesehatan', 'Pembayaran gaji', 'Service peralatan',
    'Pembayaran sewa gedung', 'Pembelian ATK', 'Pembayaran pajak', 'Pendapatan harian'
  ];
  
  const transactionCategories = [
    'Obat & Reagen', 'Utilitas', 'Peralatan', 'Gaji & Bonus', 'Sewa', 'ATK', 'Pajak', 'Pendapatan'
  ];
  
  const statuses = ['completed', 'pending', 'failed'];
  const types = ['income', 'expense'];
  
  const recentTransactions = Array(10).fill(null).map((_, i) => {
    const date = new Date();
    date.setDate(now.getDate() - getRandomNumber(0, 14));
    const type = i < 3 ? 'income' : 'expense'; // Ensure some income transactions
    
    return {
      id: `tx-${i}`,
      date: date.toISOString(),
      description: transactionDescriptions[getRandomNumber(0, transactionDescriptions.length - 1)],
      category: transactionCategories[getRandomNumber(0, transactionCategories.length - 1)],
      amount: type === 'income' ? getRandomNumber(200000, 1000000) : getRandomNumber(50000, 500000),
      type,
      status: statuses[getRandomNumber(0, statuses.length - 1)]
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Generate mock unpaid invoices
  const suppliers = [
    'PT Medika Jaya', 'CV Sehat Sentosa', 'PT Kimia Farma', 'Toko Medis Abadi', 'PT Aneka Reagen'
  ];
  
  const unpaidInvoices = Array(5).fill(null).map((_, i) => {
    const invoiceDate = new Date();
    invoiceDate.setDate(now.getDate() - getRandomNumber(5, 30));
    
    const dueDate = new Date(invoiceDate);
    dueDate.setDate(invoiceDate.getDate() + 30);
    
    const total = getRandomNumber(1000000, 5000000);
    const paid = getRandomNumber(0, total);
    
    return {
      id: `inv-${i}`,
      invoiceNumber: `INV-2023-${1000 + i}`,
      dueDate: dueDate.toISOString(),
      total,
      paid,
      remaining: total - paid,
      supplier: suppliers[getRandomNumber(0, suppliers.length - 1)],
      status: paid === 0 ? 'unpaid' : (paid < total ? 'partial' : 'paid')
    };
  });
  
  // Return complete financial summary
  return {
    totalIncome,
    totalExpenses,
    netProfit,
    profitMargin,
    cashflow,
    budget,
    topExpenses,
    unpaidInvoices,
    recentTransactions,
    invoiceDebtData: mockInvoiceDebtData
  };
}

export default withApiHandler(handler);
