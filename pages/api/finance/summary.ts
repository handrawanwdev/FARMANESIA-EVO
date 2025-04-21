import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);
    
    // Ensure user has access to financial data (ADMIN, MANAGER can access)
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Anda tidak memiliki akses untuk data keuangan', 403);
    }
    if (req.method !== 'GET') {
      return error(res, 'Metode tidak diperbolehkan', 405);
    }
    
    // Get parameters from query
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    const period = req.query.period as string || 'month';
    const branch = req.query.branch as string || 'all';

    // Generate mock financial data for dashboard
    // These values would normally come from database queries
    const totalIncome = 875000000; 
    const totalExpenses = 620000000;
    const netProfit = totalIncome - totalExpenses;
    const cashOnHand = 150000000;
    const bankBalance = 350000000;
    const inventoryValue = 450000000;
    const accountsReceivable = 75000000;
    const accountsPayable = 45000000;
    const assetValue = cashOnHand + bankBalance + inventoryValue;

    // Mock transaction data
    const mockTransactions = [
      { id: 'tx1', date: new Date(), description: 'Penjualan Obat Resep', category: 'Pendapatan', amount: 12500000, type: 'income', status: 'completed' },
      { id: 'tx2', date: new Date(), description: 'Pembelian Inventory', category: 'Pengeluaran', amount: 8500000, type: 'expense', status: 'completed' },
      { id: 'tx3', date: new Date(), description: 'Konsultasi Dokter', category: 'Pendapatan', amount: 2000000, type: 'income', status: 'completed' },
      { id: 'tx4', date: new Date(), description: 'Biaya Operasional', category: 'Pengeluaran', amount: 3500000, type: 'expense', status: 'completed' },
      { id: 'tx5', date: new Date(), description: 'Penjualan OTC', category: 'Pendapatan', amount: 7500000, type: 'income', status: 'completed' },
    ];

    // Mock invoices data
    const mockUnpaidInvoices = [
      { id: 'inv1', supplierName: 'PT Pharma Utama', totalAmount: 15000000, paidAmount: 5000000, dueDate: new Date() },
      { id: 'inv2', supplierName: 'CV Medika Sejahtera', totalAmount: 8000000, paidAmount: 4000000, dueDate: new Date() },
      { id: 'inv3', supplierName: 'PT Kimia Farma', totalAmount: 12000000, paidAmount: 0, dueDate: new Date() },
    ];

    // Format unpaid invoices
    const formattedUnpaidInvoices = mockUnpaidInvoices.map((invoice) => ({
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

    // Mock branches
    const branches = [
      { id: 'branch-1', name: 'Cabang Pusat' },
      { id: 'branch-2', name: 'Cabang Utara' },
      { id: 'branch-3', name: 'Cabang Selatan' }
    ];

    // Chart data
    const invoiceDebtData = {
      labels: ['Lunas', 'Belum Lunas', 'Jatuh Tempo'],
      values: [12, 5, 2]
    };

    const partialPaymentData = {
      labels: ['Obat Resep', 'OTC', 'Konsultasi', 'Alat Kesehatan', 'Lainnya'],
      values: [35, 25, 15, 10, 5]
    };

    // Create response data object with field names that match what the dashboard expects
    const responseData = {
      // These fields match what the dashboard component is looking for
      totalRevenue: totalIncome, // Dashboard expects totalRevenue
      totalIncome: totalIncome,
      totalExpenses: totalExpenses,
      netProfit: netProfit,
      totalAssets: assetValue, // Dashboard expects totalAssets
      cashOnHand: cashOnHand,
      accountsReceivable: accountsReceivable,
      accountsPayable: accountsPayable,
      inventoryValue: inventoryValue,
      
      // Add revenueByCategory which the dashboard pie chart depends on
      revenueByCategory: {
        prescription: Math.round(totalIncome * 0.6), // 60% from prescriptions
        otc: Math.round(totalIncome * 0.25), // 25% from OTC medications
        consultation: Math.round(totalIncome * 0.1), // 10% from consultations
        other: Math.round(totalIncome * 0.05) // 5% from other sources
      },
      
      // Chart data
      invoiceDebtData: invoiceDebtData,
      partialPaymentData: partialPaymentData,
      
      // Period and branch information
      period: period,
      branch: branch === 'all' ? 'Semua Cabang' : branch,
      branches: [
        { id: 'all', name: 'Semua Cabang' },
        ...branches
      ],
      
      // Transactions and invoices
      recentTransactions: mockTransactions.map(tx => ({
        id: tx.id,
        date: tx.date,
        description: tx.description,
        category: tx.category,
        amount: tx.amount,
        type: tx.type,
        status: tx.status
      })),
      unpaidInvoices: formattedUnpaidInvoices,
      
      // Monthly data for charts
      monthlySummary: {
        income: [40000000, 52000000, 60000000, 65000000, 70000000, 78000000],
        expense: [30000000, 40000000, 45000000, 50000000, 55000000, 60000000]
      }
    };

    return success(res, responseData);
  } catch (err) {
    console.error('Error in finance summary endpoint:', err);
    return error(res, 'Terjadi kesalahan saat memuat data keuangan', 500);
  }
}

export default withApiHandler(handler);
