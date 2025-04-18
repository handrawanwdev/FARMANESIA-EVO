import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import prisma from '@/lib/prismaClient';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);
    
    // Ensure user has access to financial data (ADMIN, MANAGER can access)
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Anda tidak memiliki akses untuk data keuangan', 403);
    }

    // Only allow GET method for this endpoint
    if (req.method !== 'GET') {
      return error(res, 'Metode tidak diperbolehkan', 405);
    }
    
    // Get tenant ID from user or query
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    const period = req.query.period as string || 'month';
    const branch = req.query.branch as string || 'all';

    // Get real data from database
    // 1. Get transactions from database
    let whereCondition: any = {
      tenantId,
    };

    // Add date filters based on period
    const now = new Date();
    const startDate = new Date();
    
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1); // Default to month
    }

    // Add branch filter if specific branch is selected
    if (branch !== 'all') {
      whereCondition.branch = branch;
    }

    // Add date filter
    whereCondition.transactionDate = {
      gte: startDate,
      lte: now
    };
    
    // Get all financial transactions
    const transactions = await prisma.financeTransaction.findMany({
      where: whereCondition,
      include: {
        category: true,
        account: true,
        customer: true
      }
    });

    // Get all accounts
    const accounts = await prisma.financeAccount.findMany({
      where: {
        tenantId,
        isActive: true
      }
    });

    // Get all branches (using distinct values from transactions)
    const branchesResult = await prisma.financeTransaction.findMany({
      where: {
        tenantId,
        branch: {
          not: null
        }
      },
      distinct: ['branch'],
      select: {
        branch: true
      }
    });

    const branches = branchesResult.map((item: any, index: number) => ({
      id: item.branch || `branch-${index}`,
      name: item.branch || `Cabang ${index + 1}`
    }));
    
    // Calculate financial summary from transactions
    // 1. Calculate total income
    const incomeTransactions = transactions.filter((tx: any) => tx.type === 'income');
    const totalIncome = incomeTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 2. Calculate total expenses
    const expenseTransactions = transactions.filter((tx: any) => tx.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 3. Calculate net profit
    const netProfit = totalIncome - totalExpenses;

    // 4. Get total cash on hand (from cash accounts)
    const cashAccounts = accounts.filter((acc: any) => acc.accountType === 'cash');
    const cashOnHand = cashAccounts.reduce((sum: number, acc: any) => sum + acc.currentBalance, 0);

    // 5. Get total bank balance (from bank accounts)
    const bankAccounts = accounts.filter((acc: any) => acc.accountType === 'bank');
    const bankBalance = bankAccounts.reduce((sum: number, acc: any) => sum + acc.currentBalance, 0);

    // 6. Calculate accounts receivable (pending income)
    const pendingIncomeTransactions = transactions.filter((tx: any) => 
      tx.type === 'income' && tx.status === 'pending'
    );
    const accountsReceivable = pendingIncomeTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 7. Calculate accounts payable (pending expenses)
    const pendingExpenseTransactions = transactions.filter((tx: any) => 
      tx.type === 'expense' && tx.status === 'pending'
    );
    const accountsPayable = pendingExpenseTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 8. Get latest inventory value from products
    const products = await prisma.product.findMany({
      where: { tenantId }
    });
    const inventoryValue = products.reduce((sum: number, product: any) => sum + (product.costPrice * product.stock), 0);

    // 9. Calculate total asset value (cash + bank + inventory)
    const assetValue = cashOnHand + bankBalance + inventoryValue;

    // 10. Get recent transactions (latest 10)
    const recentTransactions = transactions
      .sort((a: any, b: any) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
      .slice(0, 10)
      .map((tx: any) => ({
        id: tx.id,
        date: tx.transactionDate,
        description: tx.description || 'Transaksi Keuangan',
        category: tx.category?.name || (tx.type === 'income' ? 'Pendapatan' : 'Pengeluaran'),
        amount: tx.amount,
        type: tx.type,
        status: tx.status
      }));

    // Create invoice and debt data for charts
    // Generate data for pie chart based on transaction categories
    const categorySummary: {[key: string]: number} = {};
    transactions.forEach((tx: any) => {
      const categoryName = tx.category?.name || (tx.type === 'income' ? 'Pendapatan Lain' : 'Pengeluaran Lain');
      if (!categorySummary[categoryName]) {
        categorySummary[categoryName] = 0;
      }
      categorySummary[categoryName] += tx.amount;
    });

    const invoiceDebtData = {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [
        transactions.filter((tx: any) => tx.status === 'completed').length,
        transactions.filter((tx: any) => tx.status === 'pending').length,
        transactions.filter((tx: any) => tx.status === 'canceled').length
      ]
    };

    const partialPaymentData = {
      labels: Object.keys(categorySummary).slice(0, 5),
      values: Object.values(categorySummary).slice(0, 5)
    };

    // Get latest unpaid invoices
    const unpaidInvoices = await prisma.financeInvoice.findMany({
      where: {
        tenantId,
        status: 'pending'
      },
      take: 5,
      orderBy: {
        dueDate: 'asc'
      }
    });

    // Format unpaid invoices
    const formattedUnpaidInvoices = unpaidInvoices.map((invoice: any) => ({
      id: invoice.id,
      supplier: invoice.supplierName || 'Unknown',
      total: invoice.totalAmount,
      paid: invoice.paidAmount,
      percentage: Math.round((invoice.paidAmount / invoice.totalAmount) * 100),
      dueDate: invoice.dueDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })
    }));

    // Create response data object
    const responseData = {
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
      branches: [
        { id: 'all', name: 'Semua Cabang' },
        ...branches
      ],
      recentTransactions,
      unpaidInvoices: formattedUnpaidInvoices
    };

    return success(res, responseData);
  } catch (err) {
    console.error('Error in finance summary endpoint:', err);
    return error(res, 'Terjadi kesalahan saat memuat data keuangan', 500);
  }
}

    // Only allow GET method for this endpoint
    if (req.method !== 'GET') {
      return error(res, 'Metode tidak diperbolehkan', 405);
    }
    
    // Get tenant ID from user or query
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    const period = req.query.period as string || 'month';
    const branch = req.query.branch as string || 'all';

    // Get real data from database
    // 1. Get transactions from database
    let whereCondition: any = {
      tenantId,
    };

    // Add date filters based on period
    const now = new Date();
    const startDate = new Date();
      
    switch (period) {
      case 'week':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1); // Default to month
    }

    // Add branch filter if specific branch is selected
    if (branch !== 'all') {
      whereCondition.branch = branch;
    }

    // Add date filter
    whereCondition.transactionDate = {
      gte: startDate,
      lte: now
    };
      
    // Get all financial transactions
    const transactions = await prisma.financeTransaction.findMany({
      where: whereCondition,
      include: {
        category: true,
        account: true,
        customer: true
      }
    });

    // Get all accounts
    const accounts = await prisma.financeAccount.findMany({
      where: {
        tenantId,
        isActive: true
      }
    });

    // Get all branches (using distinct values from transactions)
    const branchesResult = await prisma.financeTransaction.findMany({
      where: {
        tenantId,
        branch: {
          not: null
        }
      },
      distinct: ['branch'],
      select: {
        branch: true
      }
    });

    const branches = branchesResult.map((item: any, index: number) => ({
      id: item.branch || `branch-${index}`,
      name: item.branch || `Cabang ${index + 1}`
    }));
  
    // Calculate financial summary from transactions
    // 1. Calculate total income
    const incomeTransactions = transactions.filter((tx: any) => tx.type === 'income');
    const totalIncome = incomeTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 2. Calculate total expenses
    const expenseTransactions = transactions.filter((tx: any) => tx.type === 'expense');
    const totalExpenses = expenseTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 3. Calculate net profit
    const netProfit = totalIncome - totalExpenses;

    // 4. Get total cash on hand (from cash accounts)
    const cashAccounts = accounts.filter((acc: any) => acc.accountType === 'cash');
    const cashOnHand = cashAccounts.reduce((sum: number, acc: any) => sum + acc.currentBalance, 0);

    // 5. Get total bank balance (from bank accounts)
    const bankAccounts = accounts.filter((acc: any) => acc.accountType === 'bank');
    const bankBalance = bankAccounts.reduce((sum: number, acc: any) => sum + acc.currentBalance, 0);

    // 6. Calculate accounts receivable (pending income)
    const pendingIncomeTransactions = transactions.filter((tx: any) => 
      tx.type === 'income' && tx.status === 'pending'
    );
    const accountsReceivable = pendingIncomeTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 7. Calculate accounts payable (pending expenses)
    const pendingExpenseTransactions = transactions.filter((tx: any) => 
      tx.type === 'expense' && tx.status === 'pending'
    );
    const accountsPayable = pendingExpenseTransactions.reduce((sum: number, tx: any) => sum + tx.amount, 0);

    // 8. Get latest inventory value from products
    const products = await prisma.product.findMany({
      where: { tenantId }
    });
    const inventoryValue = products.reduce((sum: number, product: any) => sum + (product.costPrice * product.stock), 0);

    // 9. Calculate total asset value (cash + bank + inventory)
    const assetValue = cashOnHand + bankBalance + inventoryValue;

    // 10. Get recent transactions (latest 10)
    const recentTransactions = transactions
      .sort((a: any, b: any) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
      .slice(0, 10)
      .map((tx: any) => ({
        id: tx.id,
        date: tx.transactionDate,
        description: tx.description || 'Transaksi Keuangan',
        category: tx.category?.name || (tx.type === 'income' ? 'Pendapatan' : 'Pengeluaran'),
        amount: tx.amount,
        type: tx.type,
        status: tx.status
      }));

    // Create invoice and debt data for charts
    // Generate data for pie chart based on transaction categories
    const categorySummary: {[key: string]: number} = {};
    transactions.forEach((tx: any) => {
      const categoryName = tx.category?.name || (tx.type === 'income' ? 'Pendapatan Lain' : 'Pengeluaran Lain');
      if (!categorySummary[categoryName]) {
        categorySummary[categoryName] = 0;
      }
      categorySummary[categoryName] += tx.amount;
    });

    const invoiceDebtData = {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [
        transactions.filter((tx: any) => tx.status === 'completed').length,
        transactions.filter((tx: any) => tx.status === 'pending').length,
        transactions.filter((tx: any) => tx.status === 'canceled').length
      ]
    };

    const partialPaymentData = {
      labels: Object.keys(categorySummary).slice(0, 5),
      values: Object.values(categorySummary).slice(0, 5)
    };

    // Get latest unpaid invoices
    const unpaidInvoices = await prisma.financeInvoice.findMany({
      where: {
        tenantId,
        status: 'pending'
      },
      take: 5,
      orderBy: {
        dueDate: 'asc'
      }
    });

// Format unpaid invoices
const formattedUnpaidInvoices = unpaidInvoices.map((invoice: any) => ({
  id: invoice.id,
  supplier: invoice.supplierName || 'Unknown',
  total: invoice.totalAmount,
  paid: invoice.paidAmount,
  percentage: Math.round((invoice.paidAmount / invoice.totalAmount) * 100),
  dueDate: invoice.dueDate.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}));


}

export default withApiHandler(handler);
