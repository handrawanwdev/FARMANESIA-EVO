import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import prisma from '@/lib/prismaClient';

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
  accountsReceivable: number;
  accountsPayable: number;
  cashOnHand: number;
  bankAccounts: number;
  inventoryValue: number;
  assetValue: number;
  profitMargin: number;
  categoryDistribution: Array<{name: string, value: number}>;
  recentTransactions: FinanceTransaction[];
  unpaidInvoices: UnpaidInvoice[];
}

/**
 * Get financial data from database using Prisma
 */

// Define interface for financial data
interface FinancialData {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  accountsReceivable: number;
  accountsPayable: number;
  cashOnHand: number;
  bankAccounts: number;
  inventoryValue: number;
  assetValue: number;
  profitMargin: number;
  categoryDistribution: Array<{name: string, value: number}>;
  recentTransactions: Array<{
    id: string;
    date: string;
    description: string;
    category: string;
    amount: number;
    type: string;
    status: string;
  }>;
  unpaidInvoices: Array<{
    id: string;
    invoiceNumber: string;
    dueDate: string;
    total: number;
    paid: number;
    remaining: number;
    supplier: string;
    status: string;
  }>;
  source?: string;
}

/**
 * Ambil data keuangan dari database menggunakan Prisma
 */
async function getFinancialDataFromDatabase(tenantId: string, period: string, branch: string): Promise<FinancialData> {
  try {
    console.log(`Fetching financial data for tenant: ${tenantId}, period: ${period}, branch: ${branch}`);
  // Tentukan rentang waktu berdasarkan periode
  const endDate = new Date();
  let startDate = new Date();
  
  switch(period) {
    case 'week':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case 'month':
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case 'quarter':
      startDate.setMonth(startDate.getMonth() - 3);
      break;
    case 'year':
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    default:
      startDate.setMonth(startDate.getMonth() - 1); // Default ke bulanan
  }
  
  // Filter berdasarkan cabang
  const branchFilter = branch === 'all' ? {} : { branch };
  
  // Ambil transaksi dalam periode
  const transactions = await prisma.financeTransaction.findMany({
    where: {
      tenantId,
      transactionDate: {
        gte: startDate,
        lte: endDate
      },
      ...branchFilter
    }
  });
  
  // Hitung total pendapatan dan pengeluaran
  const totalIncome = transactions
    .filter((t: any) => t.type === 'income')
    .reduce((sum: number, t: any) => sum + t.amount, 0);
    
  const totalExpenses = transactions
    .filter((t: any) => t.type === 'expense')
    .reduce((sum: number, t: any) => sum + t.amount, 0);
    
  const netProfit = totalIncome - totalExpenses;
  
  // Ambil data invoice
  const invoices = await prisma.financeInvoice.findMany({
    where: {
      tenantId,
      invoiceDate: {
        gte: startDate,
        lte: endDate
      },
      ...branchFilter
    }
  });
  
  // Hitung piutang dan hutang
  const accountsReceivable = invoices
    .filter((i: any) => i.type === 'customer' && i.status !== 'paid')
    .reduce((sum: number, i: any) => sum + i.remainingAmount, 0);
    
  const accountsPayable = invoices
    .filter((i: any) => i.type === 'supplier' && i.status !== 'paid')
    .reduce((sum: number, i: any) => sum + i.remainingAmount, 0);
  
  // Ambil data akun
  const accounts = await prisma.financeAccount.findMany({
    where: { tenantId }
  });
  
  const cashOnHand = accounts
    .filter((a: any) => a.accountType === 'cash')
    .reduce((sum: number, a: any) => sum + a.currentBalance, 0);
    
  const bankAccounts = accounts
    .filter((a: any) => a.accountType === 'bank')
    .reduce((sum: number, a: any) => sum + a.currentBalance, 0);
    
  // Ambil nilai inventaris dari tabel product (estimasi)
  const inventoryValue = await prisma.product.aggregate({
    _sum: {
      costPrice: true
    },
    where: { tenantId }
  }).then((result: any) => {
    return result._sum.costPrice || 0;
  });
  
  // Hitung aset total
  const assetValue = cashOnHand + bankAccounts + inventoryValue + accountsReceivable;
  
  // Ambil kategori transaksi untuk distribusi
  const categories = await prisma.financeCategory.findMany({
    where: { tenantId, type: 'income' }
  });
  
  // Hitung distribusi pendapatan berdasarkan kategori
  const categoryDistribution = await Promise.all(
    categories.map(async (category: any) => {
      const categoryTotal = await prisma.financeTransaction.aggregate({
        _sum: { amount: true },
        where: {
          tenantId,
          categoryId: category.id,
          type: 'income',
          transactionDate: {
            gte: startDate,
            lte: endDate
          }
        }
      });
      
      return {
        name: category.name,
        value: categoryTotal._sum.amount || 0
      };
    })
  );
  
  // Format transaksi terbaru
  const recentTransactions = await prisma.financeTransaction.findMany({
    where: { tenantId },
    orderBy: { transactionDate: 'desc' },
    take: 10,
    include: {
      category: true
    }
  });
  
  // Format invoice yang belum dibayar
  const unpaidInvoices = await prisma.financeInvoice.findMany({
    where: {
      tenantId,
      status: { in: ['unpaid', 'partial', 'overdue'] }
    },
    orderBy: { dueDate: 'asc' },
    take: 5
  });
  
  return {
    totalIncome,
    totalExpenses,
    netProfit,
    accountsReceivable,
    accountsPayable,
    cashOnHand,
    bankAccounts,
    inventoryValue,
    assetValue,
    profitMargin: totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0,
    categoryDistribution,
    recentTransactions: recentTransactions.map((tx: any) => ({
      id: tx.id,
      date: tx.transactionDate.toISOString(),
      description: tx.description || '',
      category: tx.category?.name || 'Lainnya',
      amount: tx.amount,
      type: tx.type,
      status: tx.status
    })),
    unpaidInvoices: unpaidInvoices.map((inv: any) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      dueDate: inv.dueDate.toISOString(),
      total: inv.totalAmount,
      paid: inv.paidAmount,
      remaining: inv.remainingAmount,
      supplier: inv.supplierName || inv.customerName || '',
      status: inv.status
    }))
  };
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
}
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
    
    return transactions
      .map((tx: any) => ({
        id: tx.id,
        date: tx.transactionDate.toISOString(),
        description: tx.description || '',
        category: tx.category?.name || 'Lainnya',
        amount: tx.amount,
        type: tx.type,
        status: tx.status
      }));
  } catch (error) {
    console.error('Error fetching recent transactions:', error);
    throw error;
  }
}

/**
 * Ambil invoice yang belum dibayar dari database
 */
async function getUnpaidInvoicesFromDatabase(tenantId: string) {
    remaining: inv.remainingAmount,
  // Seed untuk memastikan data konsisten untuk tenant dan period yang sama
  const seed = `${tenantId}-${period}-${branch}`;
  const getRandomNumber = (min: number, max: number) => {
    // Simple seeded random number generator
    const hash = Array.from(seed).reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const rand = Math.sin(hash) * 10000;
    return Math.floor((rand - Math.floor(rand)) * (max - min + 1)) + min;
  };

  // Generate random values with consistent pattern
  const baseIncome = getRandomNumber(150000000, 200000000);
  const baseExpenses = getRandomNumber(60000000, 90000000);
  const baseReceivable = getRandomNumber(30000000, 50000000);
  const basePayable = getRandomNumber(20000000, 40000000);
  const baseInventory = getRandomNumber(80000000, 120000000);

  // Adjust values based on period
  let periodMultiplier = 1;
  switch (period) {
    case 'week': periodMultiplier = 0.25; break;
    case 'month': periodMultiplier = 1; break;
    case 'quarter': periodMultiplier = 3; break;
    case 'year': periodMultiplier = 12; break;
    default: periodMultiplier = 1;
  }

  // Adjust values based on branch
  const branchMultiplier = branch === 'all' ? 1 : 0.4;

  // Calculate final values
  const totalIncome = Math.floor(baseIncome * periodMultiplier * branchMultiplier);
  const totalExpenses = Math.floor(baseExpenses * periodMultiplier * branchMultiplier);
  const netProfit = totalIncome - totalExpenses;
  const accountsReceivable = Math.floor(baseReceivable * periodMultiplier * branchMultiplier);
  const accountsPayable = Math.floor(basePayable * periodMultiplier * branchMultiplier);
  const inventoryValue = Math.floor(baseInventory * branchMultiplier);
  const cashOnHand = Math.floor(netProfit * 0.6);
  const assetValue = cashOnHand + inventoryValue + Math.floor(accountsReceivable * 0.3);

  // Generate category distribution for charts
  const categoryLabels = ['Obat Resep', 'OTC', 'Alat Kesehatan', 'Kosmetik', 'Suplemen'];
  const categoryValues = categoryLabels.map(() => getRandomNumber(5, 30));
  // Normalize to sum up to 100%
  const total = categoryValues.reduce((a, b) => a + b, 0);
  const normalizedCategoryValues = categoryValues.map(val => Math.floor((val / total) * totalIncome));

  // Generate invoice debt data
  const invoiceDebtData = {
    labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
    values: [getRandomNumber(50, 80), getRandomNumber(15, 30), getRandomNumber(5, 15)]
  };

  // Generate partial payment data
  const partialPaymentData = {
    labels: categoryLabels,
    values: normalizedCategoryValues
  };

  // Generate recent transactions
  const transactionTypes = ['income', 'expense'];
  const incomeCategories = ['Penjualan', 'Konsultasi', 'Layanan'];
  const expenseCategories = ['Supplier', 'Operasional', 'Gaji', 'Sewa'];
  
  const currentDate = new Date();
  const recentTransactions = Array.from({ length: 10 }, (_, i) => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() - i);
    const type = transactionTypes[getRandomNumber(0, 1)];
    const isIncome = type === 'income';
    const categoryList = isIncome ? incomeCategories : expenseCategories;
    const category = categoryList[getRandomNumber(0, categoryList.length - 1)];
    const amount = getRandomNumber(1000000, isIncome ? 5000000 : 3000000);
    
    return {
      id: `TRX-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}-${getRandomNumber(1000, 9999)}`,
      date: date.toISOString(),
      description: isIncome ? 'Penjualan ' + category : 'Pembayaran ' + category,
      category,
      amount,
      type,
      status: 'completed'
    };
  });

  // Generate unpaid invoices
  const suppliers = ['PT Farmasi Utama', 'PT Medika Sejahtera', 'PT Kimia Farma', 'PT Kalbe Farma', 'PT Pharma Indonesia'];
  const unpaidInvoices = Array.from({ length: 5 }, (_, i) => {
    const date = new Date(currentDate);
    date.setDate(date.getDate() + getRandomNumber(5, 30));
    const total = getRandomNumber(15000000, 40000000);
    const paidPercent = getRandomNumber(10, 80);
    const paid = Math.floor(total * (paidPercent / 100));
    
    return {
      id: `INV-${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${getRandomNumber(10, 30)}-${getRandomNumber(1000, 9999)}`,
      supplier: suppliers[getRandomNumber(0, suppliers.length - 1)],
      total,
      paid,
      percentage: paidPercent,
      dueDate: date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    };
  });

  // Generate branches
  const branchesData = [
    { id: 'all', name: 'Semua Cabang' },
    { id: 'pusat', name: 'Cabang Pusat' },
    { id: 'cab-jati', name: 'Cabang Jatinegara' },
    { id: 'cab-tebet', name: 'Cabang Tebet' },
    { id: 'cab-bsd', name: 'Cabang BSD' }
  ];

  return {
    financialData: {
      totalIncome,
      totalExpenses,
      netProfit,
      cashOnHand,
      accountsReceivable,
      accountsPayable,
      assetValue,
      inventoryValue
    },
    invoiceDebtData,
    partialPaymentData,
    period,
    branch: branch === 'all' ? 'Semua Cabang' : branch,
    branches: branchesData,
    recentTransactions,
    unpaidInvoices
  };
};

/**
 * API handler for finance summary data
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('Finance summary API request received:', req.query);
  try {
    // Authenticate user and verify permissions
    const user = await authenticateUser(req);
    if (!user) {
      return error(res, 'Unauthenticated', 401);
    }

    // Check if user has permission for finance module
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Unauthorized', 403);
    }

    const { period = 'month', branch = 'all', tenantId = user.tenantId } = req.query;
    
    try {
      console.log('Attempting to get financial data from database...');
      // Ambil data keuangan dari database
      let financialData;
      try {
        financialData = await getFinancialDataFromDatabase(
          tenantId as string,
          period as string,
          branch as string
        );
        console.log('Successfully retrieved financial data from database');
      } catch (dbDataError) {
        console.error('Error retrieving financial data from database:', dbDataError);
        throw dbDataError;
      }
      
      // Ambil data invoice dari database
      const invoiceData = await getInvoiceDebtDataFromDatabase(tenantId as string);
      
      // Data transaksi terbaru
      const recentTransactions = await getRecentTransactionsFromDatabase(tenantId as string);
      
      // Data invoice yang belum dibayar
      const unpaidInvoices = await getUnpaidInvoicesFromDatabase(tenantId as string);
      
      return success(res, {
        financialData,
        invoiceDebtData: invoiceData,
        recentTransactions,
        unpaidInvoices
      });
    } catch (dbError) {
      console.error('Database error in finance summary API:', dbError);
      
      // Fallback ke data yang digenerate jika database error
      console.log('Generating fallback financial data...');
      const financialData = generateFinancialData(
        tenantId as string, 
        period as string, 
        branch as string
      );
      // Add source to returned data for debugging
      const financialDataWithSource = {
        ...financialData,
        source: 'fallback'
      };
      
      // Generate invoice debt data sebagai fallback
      const invoiceDebtData = {
        labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
        values: [70, 20, 10]
      };
      
      return success(res, {
        financialData: financialDataWithSource,
        invoiceDebtData,
        recentTransactions: financialData.recentTransactions,
        unpaidInvoices: financialData.unpaidInvoices
      });
    }

    // responseData line is not needed as we returned earlier
  } catch (err) {
    console.error('Error in finance summary endpoint:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return error(res, `Terjadi kesalahan saat memuat data keuangan: ${errorMessage}`, 500);
  }
}

export default withApiHandler(handler);
