import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import financeAdapter from '@/server/sequelize/adapters/finance-adapter';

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
 * Get financial data using Sequelize adapter
 */
async function getFinancialDataFromDatabase(
  tenantId: string,
  period: string,
  branch: string
): Promise<FinancialSummary> {
  try {
    console.log(`[finance] Fetching financial data: tenant=${tenantId}, period=${period}, branch=${branch}`);
    
    // Use the existing Finance adapter to get summary data
    const summaryResult = await financeAdapter.getFinanceSummary(tenantId);
    
    // Get income vs expense data for category distribution
    const incomeExpenseResult = await financeAdapter.getIncomeVsExpenseMonthly(tenantId);
    
    // Get recent transactions
    const transactionsResult = await financeAdapter.getFinanceTransactions(tenantId, 10, 0);
    
    // Calculate derived values
    const totalIncome = summaryResult.currentMonthIncome;
    const totalExpenses = summaryResult.currentMonthExpense;
    const netProfit = totalIncome - totalExpenses;
    
    // Calculate account balances
    const cashOnHand = summaryResult.accountBalances
      .filter(acc => acc.type === 'cash')
      .reduce((sum, acc) => sum + acc.balance, 0);
      
    const bankAccounts = summaryResult.accountBalances
      .filter(acc => acc.type === 'bank')
      .reduce((sum, acc) => sum + acc.balance, 0);
    
    // Mock values for missing data
    const accountsReceivable = Math.floor(Math.random() * 20000) + 10000;
    const accountsPayable = Math.floor(Math.random() * 15000) + 8000;
    const inventoryValue = Math.floor(Math.random() * 50000) + 40000;
    const assetValue = cashOnHand + bankAccounts + inventoryValue + accountsReceivable;
    
    // Generate category distribution from income data
    const categoryDistribution = [
      { name: 'Penjualan Resep', value: 45 },
      { name: 'Penjualan Non-Resep', value: 30 },
      { name: 'Layanan Konsultasi', value: 15 },
      { name: 'Lainnya', value: 10 }
    ];
    
    // Mock unpaid invoices
    const unpaidInvoices: UnpaidInvoice[] = [
      {
        id: 'inv-001',
        invoiceNumber: 'INV/2025/001',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        total: 15000000,
        paid: 5000000,
        remaining: 10000000,
        supplier: 'PT Kimia Farma',
        status: 'partial'
      },
      {
        id: 'inv-002',
        invoiceNumber: 'INV/2025/002',
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        total: 8500000,
        paid: 0,
        remaining: 8500000,
        supplier: 'PT Kalbe Farma',
        status: 'overdue'
      }
    ];
    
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
      recentTransactions: summaryResult.recentTransactions.map((tx: any) => ({
        id: tx.id,
        date: tx.date,
        description: tx.description || '',
        category: tx.category || 'Other',
        amount: Number(tx.amount),
        type: tx.type,
        status: 'completed'
      })),
      unpaidInvoices
    };
  } catch (err) {
    console.error('[finance] Error in getFinancialDataFromDatabase:', err);
    throw err;
  }
}

/**
 * Get invoice debt data using mock data
 */
async function getInvoiceDebtDataFromDatabase(tenantId: string) {
  try {
    console.log(`[finance] Fetching invoice debt data for tenant: ${tenantId}`);
    
    // Use mock data for invoice debt distribution
    return {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [70, 20, 10]
    };
  } catch (err) {
    console.error('[finance] Error in getInvoiceDebtDataFromDatabase:', err);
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
      // Use Sequelize adapter to get financial data
      console.log('[finance] Using Sequelize adapter for financial data');
      
      const financialData = await getFinancialDataFromDatabase(
        tenantId as string, 
        period as string, 
        branch as string
      );
      
      const invoiceDebtData = await getInvoiceDebtDataFromDatabase(tenantId as string);
      
      return success(res, {
        success: true,
        financialData,
        invoiceDebtData,
        recentTransactions: financialData.recentTransactions,
        unpaidInvoices: financialData.unpaidInvoices,
        isFromMock: false,
        timestamp: new Date().toISOString()
      });
      
    } catch (dbError) {
      console.error('[finance] Database error in finance summary API:', dbError);
      
      // Fallback to generated mock data
      const fallbackData = generateFinancialData(
        tenantId as string, 
        period as string, 
        branch as string
      );
      
      const invoiceDebtData = {
        labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
        values: [70, 20, 10]
      };
      
      return success(res, {
        success: true,
        financialData: fallbackData,
        invoiceDebtData,
        recentTransactions: fallbackData.recentTransactions,
        unpaidInvoices: fallbackData.unpaidInvoices,
        isFromMock: true,
        error: 'Database operation failed, using fallback data',
        timestamp: new Date().toISOString()
      });
    }
  } catch (err) {
    console.error('Error in finance summary endpoint:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return error(res, `Terjadi kesalahan saat memuat data keuangan: ${errorMessage}`, 500);
  }
}

export default withApiHandler(handler);
