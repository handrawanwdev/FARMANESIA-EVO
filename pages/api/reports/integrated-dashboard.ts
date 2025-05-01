import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockIntegratedDashboard = {
  businessSummary: {
    totalRevenue: 87542000,
    totalExpenses: 62345000,
    netProfit: 25197000,
    profitMargin: 28.8,
    inventoryValue: 143870000,
    accountsReceivable: 12450000,
    accountsPayable: 34780000,
    cashOnHand: 78420000
  },
  performanceIndicators: {
    salesGrowth: 8.3,
    customerGrowth: 12.5,
    inventoryTurnoverRate: 4.2,
    averageOrderValue: 245000,
    operatingExpenseRatio: 18.2,
    grossProfitMargin: 32.5
  },
  modulePerformance: [
    { module: 'POS', transactions: 842, revenue: 21458500, growth: 8.3 },
    { module: 'Inventory', stockValue: 143870000, turnoverRate: 4.2, deadStockValue: 8540000 },
    { module: 'Finance', totalIncome: 14578000, totalExpense: 11230000, profitMargin: 22.97 },
    { module: 'Purchasing', orderCount: 35, orderValue: 62345000, pendingApproval: 4 },
    { module: 'Partner', activePartners: 28, partnerRevenue: 25780000, pendingApplications: 12 }
  ],
  alerts: [
    { type: 'LOW_STOCK', message: '68 produk memiliki stok di bawah minimum', priority: 'HIGH', module: 'Inventory' },
    { type: 'EXPIRING_SOON', message: '23 produk akan kadaluarsa dalam 30 hari', priority: 'HIGH', module: 'Inventory' },
    { type: 'PENDING_APPROVAL', message: '4 pesanan pembelian menunggu persetujuan', priority: 'MEDIUM', module: 'Purchasing' },
    { type: 'PARTNER_APPLICATION', message: '12 aplikasi mitra menunggu review', priority: 'MEDIUM', module: 'Partner' },
    { type: 'CASHFLOW', message: '3 kewajiban pembayaran jatuh tempo minggu ini', priority: 'HIGH', module: 'Finance' }
  ],
  comparisonByModule: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      { label: 'POS', data: [18540000, 19250000, 20120000, 19850000, 21458500] },
      { label: 'Finance', data: [12500000, 13200000, 12800000, 13500000, 14578000] },
      { label: 'Purchasing', data: [54320000, 58750000, 60120000, 61850000, 62345000] },
      { label: 'Partner', data: [18750000, 21320000, 23450000, 24780000, 25780000] }
    ]
  },
  recentActivities: [
    { id: 'ACT001', user: 'Ahmad Rifai', role: 'Cashier', action: 'Completed Sale', details: 'Transaction #TX123451', timestamp: '2025-05-01T15:32:10Z', module: 'POS' },
    { id: 'ACT002', user: 'Siti Aisyah', role: 'Pharmacist', action: 'Updated Stock', details: 'Added 200 units of Paracetamol 500mg', timestamp: '2025-05-01T14:45:22Z', module: 'Inventory' },
    { id: 'ACT003', user: 'Budi Santoso', role: 'Manager', action: 'Approved Purchase', details: 'PO #PO123089', timestamp: '2025-05-01T13:15:08Z', module: 'Purchasing' },
    { id: 'ACT004', user: 'Deni Suparman', role: 'Admin', action: 'Approved Partner', details: 'Apotek Sehat Sentosa', timestamp: '2025-05-01T11:05:45Z', module: 'Partner' },
    { id: 'ACT005', user: 'Maya Pertiwi', role: 'Finance', action: 'Recorded Expense', details: 'Operational Expense - Rp1,850,000', timestamp: '2025-05-01T10:22:30Z', module: 'Finance' }
  ],
  isLive: false
};

async function getIntegratedDashboardFromDatabase() {
  try {
    // Ambil data Business Summary
    
    // Revenue (dari POS dan Partner)
    const totalPOSRevenue = await prisma.sale.aggregate({
      _sum: { totalAmount: true }
    });
    
    const totalPartnerRevenue = await prisma.partnerTransaction.aggregate({
      _sum: { totalAmount: true }
    });
    
    // Expenses (dari Finance dan Purchasing)
    const totalFinanceExpenses = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: { type: 'expense' }
    });
    
    const totalPurchasingExpenses = await prisma.purchaseOrder.aggregate({
      _sum: { totalAmount: true },
      where: { status: 'RECEIVED' }
    });
    
    // Inventory Value
    const inventoryValue = await prisma.product.aggregate({
      _sum: { inventoryValue: true }
    });
    
    // Accounts Receivable & Payable
    const accountsReceivable = await prisma.accountReceivable.aggregate({
      _sum: { amount: true },
      where: { status: 'PENDING' }
    });
    
    const accountsPayable = await prisma.accountPayable.aggregate({
      _sum: { amount: true },
      where: { status: 'PENDING' }
    });
    
    // Cash on Hand
    const cashOnHand = await prisma.cashAccount.aggregate({
      _sum: { balance: true }
    });
    
    // Hitung total nilai dan profit margin
    const totalRevenue = (totalPOSRevenue._sum.totalAmount || 0) + (totalPartnerRevenue._sum.totalAmount || 0);
    const totalExpenses = (totalFinanceExpenses._sum.amount || 0) + (totalPurchasingExpenses._sum.totalAmount || 0);
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    
    // Ambil data Performance Indicators
    
    // Sales Growth
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    const startOfPreviousMonth = new Date(currentYear, currentMonth - 1, 1);
    const endOfPreviousMonth = new Date(currentYear, currentMonth, 0);
    
    const currentMonthSales = await prisma.sale.aggregate({
      _sum: { totalAmount: true },
      where: { saleDate: { gte: startOfCurrentMonth } }
    });
    
    const previousMonthSales = await prisma.sale.aggregate({
      _sum: { totalAmount: true },
      where: { saleDate: { gte: startOfPreviousMonth, lt: startOfCurrentMonth } }
    });
    
    const salesGrowth = previousMonthSales._sum.totalAmount && previousMonthSales._sum.totalAmount > 0 
      ? ((currentMonthSales._sum.totalAmount || 0) - previousMonthSales._sum.totalAmount) / previousMonthSales._sum.totalAmount * 100 
      : 0;
    
    // Customer Growth
    const currentMonthCustomers = await prisma.customer.count({
      where: { createdAt: { gte: startOfCurrentMonth } }
    });
    
    const previousMonthCustomers = await prisma.customer.count({
      where: { createdAt: { gte: startOfPreviousMonth, lt: startOfCurrentMonth } }
    });
    
    const customerGrowth = previousMonthCustomers > 0 
      ? (currentMonthCustomers - previousMonthCustomers) / previousMonthCustomers * 100 
      : 0;
    
    // Inventory Turnover Rate
    const costOfGoodsSold = await prisma.sale.aggregate({
      _sum: { totalCost: true }
    });
    
    const averageInventory = await prisma.inventory.aggregate({
      _avg: { totalValue: true }
    });
    
    const inventoryTurnoverRate = averageInventory._avg.totalValue && averageInventory._avg.totalValue > 0 
      ? (costOfGoodsSold._sum.totalCost || 0) / averageInventory._avg.totalValue 
      : 0;
    
    // Average Order Value
    const totalOrders = await prisma.sale.count();
    const averageOrderValue = totalOrders > 0 
      ? (totalPOSRevenue._sum.totalAmount || 0) / totalOrders 
      : 0;
    
    // Operating Expense Ratio
    const operatingExpenses = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: { 
        type: 'expense',
        category: { in: ['Operasional', 'Marketing', 'Administrasi'] }
      }
    });
    
    const operatingExpenseRatio = totalRevenue > 0 
      ? (operatingExpenses._sum.amount || 0) / totalRevenue * 100 
      : 0;
    
    // Gross Profit Margin
    const grossProfit = totalRevenue - (costOfGoodsSold._sum.totalCost || 0);
    const grossProfitMargin = totalRevenue > 0 
      ? grossProfit / totalRevenue * 100 
      : 0;
    
    // Ambil data ModulePerformance
    
    // POS Performance
    const posTransactions = await prisma.sale.count();
    const posRevenue = totalPOSRevenue._sum.totalAmount || 0;
    const posGrowth = salesGrowth;
    
    // Inventory Performance
    const stockValue = inventoryValue._sum.inventoryValue || 0;
    const turnoverRate = inventoryTurnoverRate;
    
    const deadStock = await prisma.product.aggregate({
      _sum: { inventoryValue: true },
      where: {
        lastSaleDate: {
          lt: new Date(new Date().setDate(new Date().getDate() - 90)) // No sales in last 90 days
        }
      }
    });
    const deadStockValue = deadStock._sum.inventoryValue || 0;
    
    // Finance Performance
    const financeIncome = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: { type: 'income' }
    });
    
    const financeExpense = await prisma.financialTransaction.aggregate({
      _sum: { amount: true },
      where: { type: 'expense' }
    });
    
    const financeProfit = (financeIncome._sum.amount || 0) - (financeExpense._sum.amount || 0);
    const financeProfitMargin = financeIncome._sum.amount && financeIncome._sum.amount > 0 
      ? financeProfit / financeIncome._sum.amount * 100 
      : 0;
    
    // Purchasing Performance
    const purchasingOrderCount = await prisma.purchaseOrder.count();
    const purchasingOrderValue = totalPurchasingExpenses._sum.totalAmount || 0;
    const pendingApprovalOrders = await prisma.purchaseOrder.count({
      where: { status: 'PENDING' }
    });
    
    // Partner Performance
    const activePartners = await prisma.partner.count({
      where: { status: 'ACTIVE' }
    });
    
    const partnerRevenue = totalPartnerRevenue._sum.totalAmount || 0;
    
    const pendingApplications = await prisma.partnerApplication.count({
      where: { status: 'PENDING' }
    });
    
    // Ambil data Alerts
    const alerts = [];
    
    // Low Stock Alert
    const lowStockCount = await prisma.product.count({
      where: {
        currentStock: { lte: prisma.product.fields.minimumStock },
        currentStock: { gt: 0 }
      }
    });
    
    if (lowStockCount > 0) {
      alerts.push({
        type: 'LOW_STOCK',
        message: `${lowStockCount} produk memiliki stok di bawah minimum`,
        priority: 'HIGH',
        module: 'Inventory'
      });
    }
    
    // Expiring Soon Alert
    const currentDate30DaysAhead = new Date();
    currentDate30DaysAhead.setDate(currentDate30DaysAhead.getDate() + 30);
    
    const expiringCount = await prisma.productBatch.count({
      where: {
        expiryDate: { lte: currentDate30DaysAhead, gt: currentDate }
      },
      distinct: ['productId']
    });
    
    if (expiringCount > 0) {
      alerts.push({
        type: 'EXPIRING_SOON',
        message: `${expiringCount} produk akan kadaluarsa dalam 30 hari`,
        priority: 'HIGH',
        module: 'Inventory'
      });
    }
    
    // Pending Approval Alert
    if (pendingApprovalOrders > 0) {
      alerts.push({
        type: 'PENDING_APPROVAL',
        message: `${pendingApprovalOrders} pesanan pembelian menunggu persetujuan`,
        priority: 'MEDIUM',
        module: 'Purchasing'
      });
    }
    
    // Partner Application Alert
    if (pendingApplications > 0) {
      alerts.push({
        type: 'PARTNER_APPLICATION',
        message: `${pendingApplications} aplikasi mitra menunggu review`,
        priority: 'MEDIUM',
        module: 'Partner'
      });
    }
    
    // Cashflow Alert
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const upcomingPayments = await prisma.accountPayable.count({
      where: {
        dueDate: { lte: nextWeek, gt: currentDate },
        status: 'PENDING'
      }
    });
    
    if (upcomingPayments > 0) {
      alerts.push({
        type: 'CASHFLOW',
        message: `${upcomingPayments} kewajiban pembayaran jatuh tempo minggu ini`,
        priority: 'HIGH',
        module: 'Finance'
      });
    }
    
    // Ambil data Comparison By Module
    const months = Array.from({ length: 5 }, (_, i) => {
      const monthIndex = currentDate.getMonth() - 4 + i;
      // Mengatasi month index negative (tahun sebelumnya)
      return monthIndex < 0 ? { month: monthIndex + 12, year: currentYear - 1 } : { month: monthIndex, year: currentYear };
    });
    
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const comparisonByModule = {
      labels: [],
      datasets: [
        { label: 'POS', data: [] },
        { label: 'Finance', data: [] },
        { label: 'Purchasing', data: [] },
        { label: 'Partner', data: [] }
      ]
    };
    
    for (const { month, year } of months) {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      // POS Revenue
      const posMonthlyRevenue = await prisma.sale.aggregate({
        _sum: { totalAmount: true },
        where: {
          saleDate: { gte: startDate, lte: endDate }
        }
      });
      
      // Finance Income
      const financeMonthlyIncome = await prisma.financialTransaction.aggregate({
        _sum: { amount: true },
        where: {
          type: 'income',
          date: { gte: startDate, lte: endDate }
        }
      });
      
      // Purchasing Expense
      const purchasingMonthlyExpense = await prisma.purchaseOrder.aggregate({
        _sum: { totalAmount: true },
        where: {
          orderDate: { gte: startDate, lte: endDate },
          status: { in: ['APPROVED', 'RECEIVED'] }
        }
      });
      
      // Partner Revenue
      const partnerMonthlyRevenue = await prisma.partnerTransaction.aggregate({
        _sum: { totalAmount: true },
        where: {
          transactionDate: { gte: startDate, lte: endDate }
        }
      });
      
      comparisonByModule.labels.push(monthLabels[month]);
      comparisonByModule.datasets[0].data.push(posMonthlyRevenue._sum.totalAmount || 0);
      comparisonByModule.datasets[1].data.push(financeMonthlyIncome._sum.amount || 0);
      comparisonByModule.datasets[2].data.push(purchasingMonthlyExpense._sum.totalAmount || 0);
      comparisonByModule.datasets[3].data.push(partnerMonthlyRevenue._sum.totalAmount || 0);
    }
    
    // Ambil data Recent Activities
    const recentActivities = await prisma.activityLog.findMany({
      select: {
        id: true,
        user: {
          select: {
            name: true,
            role: true
          }
        },
        action: true,
        details: true,
        timestamp: true,
        module: true
      },
      orderBy: {
        timestamp: 'desc'
      },
      take: 5
    });
    
    const formattedActivities = recentActivities.map(activity => {
      return {
        id: activity.id,
        user: activity.user.name,
        role: activity.user.role,
        action: activity.action,
        details: activity.details,
        timestamp: activity.timestamp.toISOString(),
        module: activity.module
      };
    });
    
    return {
      businessSummary: {
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin,
        inventoryValue: inventoryValue._sum.inventoryValue || 0,
        accountsReceivable: accountsReceivable._sum.amount || 0,
        accountsPayable: accountsPayable._sum.amount || 0,
        cashOnHand: cashOnHand._sum.balance || 0
      },
      performanceIndicators: {
        salesGrowth,
        customerGrowth,
        inventoryTurnoverRate,
        averageOrderValue,
        operatingExpenseRatio,
        grossProfitMargin
      },
      modulePerformance: [
        { module: 'POS', transactions: posTransactions, revenue: posRevenue, growth: posGrowth },
        { module: 'Inventory', stockValue, turnoverRate, deadStockValue },
        { module: 'Finance', totalIncome: financeIncome._sum.amount || 0, totalExpense: financeExpense._sum.amount || 0, profitMargin: financeProfitMargin },
        { module: 'Purchasing', orderCount: purchasingOrderCount, orderValue: purchasingOrderValue, pendingApproval: pendingApprovalOrders },
        { module: 'Partner', activePartners, partnerRevenue, pendingApplications }
      ],
      alerts,
      comparisonByModule,
      recentActivities: formattedActivities,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching integrated dashboard data:', error);
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi dan otorisasi
  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // Verifikasi role (hanya admin dan manager yang dapat mengakses)
  if (session.user.role !== 'ADMIN' && session.user.role !== 'MANAGER') {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  if (req.method === 'GET') {
    try {
      // Coba ambil data dari database dengan timeout
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Database timeout')), 8000) // Timeout lebih lama karena query lebih kompleks
      );
      
      const dataPromise = getIntegratedDashboardFromDatabase();
      
      // Gunakan Promise.race untuk menerapkan timeout
      const dashboardData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(dashboardData);
    } catch (error) {
      console.error('Error in integrated dashboard:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockIntegratedDashboard);
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
