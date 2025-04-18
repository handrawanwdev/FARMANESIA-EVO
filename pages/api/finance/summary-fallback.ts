import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import prisma from '@/lib/prismaClient';

// API endpoint that returns real invoice payments and transactions while using static data for other parts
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
    
    // Try to get real transaction data from database
    let recentTransactions = [];
    let unpaidInvoices = [];
    
    try {
      // Get real recent transactions from database
      console.log('Fetching real transactions from database...');
      const dbTransactions = await prisma.financeTransaction.findMany({
        where: { tenantId: tenantId as string },
        orderBy: { transactionDate: 'desc' },
        take: 10,
        include: {
          category: true
        }
      });
      
      if (dbTransactions && dbTransactions.length > 0) {
        recentTransactions = dbTransactions.map((tx: any) => ({
          id: tx.id,
          date: tx.transactionDate.toISOString(),
          description: tx.description || '',
          category: tx.category?.name || 'Lainnya',
          amount: Number(tx.amount),
          type: tx.type,
          status: tx.status
        }));
        console.log(`Found ${recentTransactions.length} real transactions`);
      }
      
      // Get real unpaid invoices from database
      console.log('Fetching real invoices from database...');
      const dbInvoices = await prisma.financeInvoice.findMany({
        where: {
          tenantId: tenantId as string,
          status: { in: ['unpaid', 'partial', 'overdue'] }
        },
        orderBy: { dueDate: 'asc' },
        take: 5
      });
      
      if (dbInvoices && dbInvoices.length > 0) {
        unpaidInvoices = dbInvoices.map((inv: any) => ({
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          dueDate: inv.dueDate.toISOString(),
          total: Number(inv.totalAmount),
          paid: Number(inv.paidAmount),
          remaining: Number(inv.remainingAmount),
          supplier: inv.supplierName || inv.customerName || '',
          status: inv.status
        }));
        console.log(`Found ${unpaidInvoices.length} real unpaid invoices`);
      }
    } catch (dbError) {
      console.error('Error fetching real data from database:', dbError);
      // Continue with fallback data if database fetch fails
    }
    
    // Generate static finance data for other parts
    const financialData = {
      totalIncome: 120000,
      totalExpenses: 65000,
      netProfit: 55000,
      accountsReceivable: 25000,
      accountsPayable: 18000,
      cashOnHand: 15000,
      bankAccounts: 45000,
      inventoryValue: 85000,
      assetValue: 170000,
      profitMargin: 45.83,
      categoryDistribution: [
        { name: 'Penjualan Resep', value: 45 },
        { name: 'Penjualan Non-Resep', value: 30 },
        { name: 'Layanan Konsultasi', value: 15 },
        { name: 'Lainnya', value: 10 }
      ],
      recentTransactions: [
        {
          id: 'tx-1001',
          date: new Date().toISOString(),
          description: 'Penjualan Obat Resep',
          category: 'Penjualan',
          amount: 5600,
          type: 'income',
          status: 'completed'
        },
        {
          id: 'tx-1002',
          date: new Date(Date.now() - 86400000).toISOString(), // yesterday
          description: 'Pembelian Stok',
          category: 'Pembelian',
          amount: 12500,
          type: 'expense',
          status: 'completed'
        },
        {
          id: 'tx-1003',
          date: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
          description: 'Penjualan OTC',
          category: 'Penjualan',
          amount: 3250,
          type: 'income',
          status: 'completed'
        },
        {
          id: 'tx-1004',
          date: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
          description: 'Biaya Listrik',
          category: 'Operasional',
          amount: 1800,
          type: 'expense',
          status: 'completed'
        },
        {
          id: 'tx-1005',
          date: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
          description: 'Konsultasi Kesehatan',
          category: 'Layanan',
          amount: 2500,
          type: 'income',
          status: 'completed'
        }
      ],
      unpaidInvoices: [
        {
          id: 'inv-1001',
          invoiceNumber: 'INV/2023/1001',
          dueDate: new Date(Date.now() + 604800000).toISOString(), // due in 7 days
          total: 12500,
          paid: 0,
          remaining: 12500,
          supplier: 'PT Kimia Farma',
          status: 'unpaid'
        },
        {
          id: 'inv-1002',
          invoiceNumber: 'INV/2023/1002',
          dueDate: new Date(Date.now() + 432000000).toISOString(), // due in 5 days
          total: 8750,
          paid: 3000,
          remaining: 5750,
          supplier: 'PT Kalbe Farma',
          status: 'partial'
        },
        {
          id: 'inv-1003',
          invoiceNumber: 'INV/2023/1003',
          dueDate: new Date(Date.now() - 86400000).toISOString(), // overdue by 1 day
          total: 4500,
          paid: 0,
          remaining: 4500,
          supplier: 'PT Phapros',
          status: 'overdue'
        }
      ],
      source: 'static-fallback'
    };

    // Invoice debt data
    const invoiceDebtData = {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [68, 22, 10]
    };

    // Use real data if available, otherwise use fallback data
    return success(res, {
      financialData,
      invoiceDebtData,
      recentTransactions: recentTransactions.length > 0 ? recentTransactions : financialData.recentTransactions,
      unpaidInvoices: unpaidInvoices.length > 0 ? unpaidInvoices : financialData.unpaidInvoices
    });
  } catch (err) {
    console.error('Error in finance fallback endpoint:', err);
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    return error(res, `Terjadi kesalahan saat memuat data keuangan: ${errorMessage}`, 500);
  }
}

export default withApiHandler(handler);
