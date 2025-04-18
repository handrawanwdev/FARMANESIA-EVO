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
async function getFinancialDataFromDatabase(
  tenantId: string,
  period: string,
  branch: string
): Promise<FinancialSummary> {
  try {
    console.log(`Fetching financial data: tenant=${tenantId}, period=${period}, branch=${branch}`);
    
    // Set date range based on period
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
        startDate.setMonth(startDate.getMonth() - 1); // Default to monthly
    }
    
    // Filter by branch
    const branchFilter = branch === 'all' ? {} : { branch };
    
    // Get transactions in the period
    console.log('Fetching transactions...');
    const transactions = await prisma.financeTransaction.findMany({
      where: {
        tenantId,
        transactionDate: {
          gte: startDate,
          lte: endDate
        },
        ...branchFilter
      },
      include: {
        category: true
      }
    });
    
    // Calculate income and expenses
    const totalIncome = transactions
      .filter((t: any) => t.type === 'income')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);
      
    const totalExpenses = transactions
      .filter((t: any) => t.type === 'expense')
      .reduce((sum: number, t: any) => sum + Number(t.amount), 0);
      
    const netProfit = totalIncome - totalExpenses;
    
    // Get invoice data
    console.log('Fetching invoices...');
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
    
    // Calculate accounts receivable and payable
    const accountsReceivable = invoices
      .filter((i: any) => i.type === 'customer' && i.status !== 'paid')
      .reduce((sum: number, i: any) => sum + Number(i.remainingAmount), 0);
      
    const accountsPayable = invoices
      .filter((i: any) => i.type === 'supplier' && i.status !== 'paid')
      .reduce((sum: number, i: any) => sum + Number(i.remainingAmount), 0);
    
    // Get account balances
    console.log('Fetching accounts...');
    const accounts = await prisma.financeAccount.findMany({
      where: { tenantId }
    });
    
    const cashOnHand = accounts
      .filter((a: any) => a.accountType === 'cash')
      .reduce((sum: number, a: any) => sum + Number(a.currentBalance), 0);
      
    const bankAccounts = accounts
      .filter((a: any) => a.accountType === 'bank')
      .reduce((sum: number, a: any) => sum + Number(a.currentBalance), 0);
      
    // Get inventory value from product table (estimate)
    console.log('Calculating inventory value...');
    const inventoryValue = await prisma.product.aggregate({
      _sum: {
        costPrice: true
      },
      where: { tenantId }
    }).then((result: any) => {
      return result._sum?.costPrice || 0;
    });
    
    // Calculate total assets
    const assetValue = cashOnHand + bankAccounts + inventoryValue + accountsReceivable;
    
    // Get transaction categories for distribution
    console.log('Fetching categories...');
    const categories = await prisma.financeCategory.findMany({
      where: { tenantId, type: 'income' }
    });
    
    // Calculate income distribution by category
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
          value: categoryTotal._sum?.amount || 0
        };
      })
    );
    
    // Format recent transactions
    console.log('Formatting recent transactions...');
    const recentTransactions = await prisma.financeTransaction.findMany({
      where: { tenantId },
      orderBy: { transactionDate: 'desc' },
      take: 10,
      include: {
        category: true
      }
    });
    
    // Format unpaid invoices
    console.log('Formatting unpaid invoices...');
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
        category: tx.category?.name || 'Other',
        amount: Number(tx.amount),
        type: tx.type,
        status: tx.status
      })),
      unpaidInvoices: unpaidInvoices.map((inv: any) => ({
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        dueDate: inv.dueDate.toISOString(),
        total: Number(inv.totalAmount),
        paid: Number(inv.paidAmount),
        remaining: Number(inv.remainingAmount),
        supplier: inv.supplierName || inv.customerName || '',
        status: inv.status
      }))
    };
  } catch (err) {
    console.error('Error in getFinancialDataFromDatabase:', err);
    throw err;
  }
}

/**
 * Get invoice debt data from database
 */
async function getInvoiceDebtDataFromDatabase(tenantId: string) {
  try {
    console.log(`Fetching invoice debt data for tenant: ${tenantId}`);
    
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
        Math.round((paidCount / total) * 100) || 0,
        Math.round((unpaidCount / total) * 100) || 0,
        Math.round((overdueCount / total) * 100) || 0
      ]
    };
  } catch (err) {
    console.error('Error in getInvoiceDebtDataFromDatabase:', err);
    throw err;
  }
}

/**
 * Generate fallback financial data that is consistent
 */
function generateFinancialData(tenantId: string, period: string, branch: string): FinancialSummary {
  console.log(`Generating fallback financial data: tenant=${tenantId}, period=${period}, branch=${branch}`);
  
  // Seed to ensure data is consistent for the same tenant and period
  const seed = `${tenantId}-${period}-${branch}`;
  
  const getRandomNumber = (min: number, max: number): number => {
    const seedValue = [...seed].reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const random = Math.sin(seedValue) * 10000;
    return Math.floor((random - Math.floor(random)) * (max - min + 1)) + min;
  };
  
  // Generate financial data with realistic values
  const totalIncome = getRandomNumber(80000, 120000);
  const totalExpenses = getRandomNumber(50000, 90000);
  const netProfit = totalIncome - totalExpenses;
  const accountsReceivable = getRandomNumber(10000, 30000);
  const accountsPayable = getRandomNumber(8000, 25000);
  const cashOnHand = getRandomNumber(5000, 15000);
  const bankAccounts = getRandomNumber(20000, 80000);
  const inventoryValue = getRandomNumber(40000, 90000);
  const assetValue = cashOnHand + bankAccounts + inventoryValue + accountsReceivable;
  const profitMargin = (netProfit / totalIncome) * 100;
  
  // Generate consistent category distribution
  const categoryDistribution = [
    { name: 'Penjualan Resep', value: getRandomNumber(40, 60) },
    { name: 'Penjualan Non-Resep', value: getRandomNumber(20, 40) },
    { name: 'Layanan Konsultasi', value: getRandomNumber(5, 15) },
    { name: 'Lainnya', value: getRandomNumber(1, 10) }
  ];
  
  // Normalize to ensure total is 100%
  const total = categoryDistribution.reduce((sum, item) => sum + item.value, 0);
  categoryDistribution.forEach(item => {
    item.value = (item.value / total) * 100;
  });
  
  // Generate realistic recent transactions
  const transactionTypes = ['income', 'expense'];
  const transactionCategories = ['Penjualan', 'Pembelian', 'Operasional', 'Gaji', 'Lainnya'];
  const transactionStatuses = ['completed', 'pending', 'failed'];
  
  const recentTransactions: FinanceTransaction[] = [];
  for (let i = 0; i < 10; i++) {
    const date = new Date();
    date.setDate(date.getDate() - getRandomNumber(0, 30));
    
    recentTransactions.push({
      id: `tx-${getRandomNumber(1000, 9999)}`,
      date: date.toISOString(),
      description: `Transaksi ${i + 1}`,
      category: transactionCategories[getRandomNumber(0, transactionCategories.length - 1)],
      amount: getRandomNumber(1000, 10000),
      type: transactionTypes[getRandomNumber(0, 1)],
      status: transactionStatuses[getRandomNumber(0, transactionStatuses.length - 1)]
    });
  }
  
  // Sort by date (newest first)
  recentTransactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  // Generate unpaid invoices
  const invoiceStatuses = ['unpaid', 'partial', 'overdue'];
  const suppliers = ['PT Supplier A', 'PT Supplier B', 'PT Supplier C', 'PT Supplier D'];
  
  const unpaidInvoices: UnpaidInvoice[] = [];
  for (let i = 0; i < 5; i++) {
    const total = getRandomNumber(5000, 15000);
    const paid = getRandomNumber(0, Math.floor(total * 0.7));
    const remaining = total - paid;
    
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + getRandomNumber(-10, 30));
    
    unpaidInvoices.push({
      id: `inv-${getRandomNumber(1000, 9999)}`,
      invoiceNumber: `INV/${getRandomNumber(2023, 2024)}/${getRandomNumber(1000, 9999)}`,
      dueDate: dueDate.toISOString(),
      total,
      paid,
      remaining,
      supplier: suppliers[getRandomNumber(0, suppliers.length - 1)],
      status: invoiceStatuses[getRandomNumber(0, invoiceStatuses.length - 1)]
    });
  }
  
  // Sort by due date (closest first)
  unpaidInvoices.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  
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
    profitMargin,
    categoryDistribution,
    recentTransactions,
    unpaidInvoices
  };
}

/**
 * API handler for finance summary endpoint
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  console.log('Finance summary API request received:', req.query);
  
  try {
    // Basic version for testing database connection
    const { period = 'month', branch = 'all', tenantId = 'default' } = req.query;
    
    try {
      // Test database connection first
      console.log('Testing database connection...');
      let dbTest = null;
      
      try {
        // Check if we can connect to the database by making a simple query
        dbTest = await prisma.$queryRaw`SELECT 1 as testConnection`;
        console.log('Database connection successful:', dbTest);
      } catch (connectionError) {
        console.error('Database connection error:', connectionError);
        return error(res, `Database connection error: ${connectionError instanceof Error ? connectionError.message : 'Unknown error'}`, 500);
      }

      // Generate simple fallback data for testing
      const fallbackData = {
        totalIncome: 100000,
        totalExpenses: 50000,
        netProfit: 50000,
        accountsReceivable: 20000,
        accountsPayable: 15000,
        cashOnHand: 10000,
        bankAccounts: 40000,
        inventoryValue: 80000,
        assetValue: 150000,
        profitMargin: 50,
        categoryDistribution: [
          { name: 'Category 1', value: 60 },
          { name: 'Category 2', value: 40 }
        ],
        recentTransactions: [
          {
            id: 'tx-1',
            date: new Date().toISOString(),
            description: 'Test Transaction',
            category: 'Test',
            amount: 1000,
            type: 'income',
            status: 'completed'
          }
        ],
        unpaidInvoices: [
          {
            id: 'inv-1',
            invoiceNumber: 'INV/2023/1001',
            dueDate: new Date().toISOString(),
            total: 5000,
            paid: 0,
            remaining: 5000,
            supplier: 'Test Supplier',
            status: 'unpaid'
          }
        ],
        source: 'test'
      };
      
      // Simple invoice debt data
      const invoiceDebtData = {
        labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
        values: [70, 20, 10]
      };
      
      return success(res, {
        financialData: fallbackData,
        invoiceDebtData,
        recentTransactions: fallbackData.recentTransactions,
        unpaidInvoices: fallbackData.unpaidInvoices,
        debug: {
          query: req.query,
          dbTest
        }
      });
    } catch (dbError) {
      console.error('Database error in finance summary API:', dbError);
      return error(res, `Detailed database error: ${dbError instanceof Error ? dbError.message : 'Unknown error'}`, 500);
    }
  } catch (err) {
    console.error('Error in finance summary endpoint:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return error(res, `Terjadi kesalahan saat memuat data keuangan: ${errorMessage}`, 500);
  }
}

export default withApiHandler(handler);
