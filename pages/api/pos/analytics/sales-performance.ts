import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockSalesPerformance = {
  salesSummary: {
    totalSales: 21458500,
    totalTransactions: 842,
    averageTicketSize: 25485,
    comparedToLastMonth: 8.3
  },
  salesByCategory: [
    { category: 'Resep', amount: 12458000, percentage: 58.1, growth: 12.5 },
    { category: 'OTC', amount: 5320500, percentage: 24.8, growth: 8.2 },
    { category: 'Kosmetik', amount: 2415000, percentage: 11.3, growth: 3.5 },
    { category: 'Nutrisi', amount: 1265000, percentage: 5.8, growth: 5.8 }
  ],
  salesByTime: {
    hourly: [
      { hour: '08:00', sales: 954500 },
      { hour: '09:00', sales: 1458000 },
      { hour: '10:00', sales: 2150000 },
      { hour: '11:00', sales: 1854500 },
      { hour: '12:00', sales: 1215000 },
      { hour: '13:00', sales: 1125000 },
      { hour: '14:00', sales: 1745000 },
      { hour: '15:00', sales: 2350000 },
      { hour: '16:00', sales: 2845000 },
      { hour: '17:00', sales: 3125000 },
      { hour: '18:00', sales: 2235000 },
      { hour: '19:00', sales: 1401500 }
    ],
    daily: [
      { day: 'Senin', sales: 3245000 },
      { day: 'Selasa', sales: 2845000 },
      { day: 'Rabu', sales: 3125000 },
      { day: 'Kamis', sales: 2945000 },
      { day: 'Jumat', sales: 3458000 },
      { day: 'Sabtu', sales: 4125000 },
      { day: 'Minggu', sales: 1715500 }
    ]
  },
  paymentMethods: [
    { method: 'Tunai', amount: 5458000, percentage: 25.4 },
    { method: 'Debit', amount: 8725000, percentage: 40.7 },
    { method: 'Credit Card', amount: 4125000, percentage: 19.2 },
    { method: 'QRIS', amount: 3150500, percentage: 14.7 }
  ],
  topSellingProducts: [
    { id: 'PRD001', name: 'Paracetamol 500mg', quantity: 842, revenue: 1684000, growth: 12.5 },
    { id: 'PRD045', name: 'Amoxicillin 500mg', quantity: 523, revenue: 1569000, growth: 8.7 },
    { id: 'PRD112', name: 'Vitamin C 1000mg', quantity: 498, revenue: 1245000, growth: 15.3 },
    { id: 'PRD078', name: 'Antasida Tablet', quantity: 456, revenue: 912000, growth: 5.8 },
    { id: 'PRD234', name: 'Cetrizine 10mg', quantity: 412, revenue: 824000, growth: 9.2 }
  ],
  salesTrend: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    data: [18540000, 19250000, 20120000, 19850000, 21458500]
  },
  cashierPerformance: [
    { cashierId: 'USR001', name: 'Ahmad Rifai', transactions: 312, totalSales: 7854000, avgTicketSize: 25173 },
    { cashierId: 'USR003', name: 'Siti Aisyah', transactions: 285, totalSales: 7125000, avgTicketSize: 25000 },
    { cashierId: 'USR007', name: 'Deni Suparman', transactions: 245, totalSales: 6479500, avgTicketSize: 26447 }
  ],
  isLive: false
};

async function getSalesPerformanceFromDatabase() {
  // Ambil data bulan saat ini
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
  const startOfPreviousMonth = new Date(currentYear, currentMonth - 1, 1);
  const endOfPreviousMonth = new Date(currentYear, currentMonth, 0);

  try {
    // Mendapatkan summary bulan ini
    const currentMonthSales = await prisma.sale.aggregate({
      _sum: { totalAmount: true },
      _count: true,
      where: {
        saleDate: { gte: startOfCurrentMonth }
      }
    });

    // Mendapatkan summary bulan sebelumnya
    const previousMonthSales = await prisma.sale.aggregate({
      _sum: { totalAmount: true },
      where: {
        saleDate: { gte: startOfPreviousMonth, lt: startOfCurrentMonth }
      }
    });

    // Hitung nilai untuk sales summary
    const totalSales = currentMonthSales._sum.totalAmount || 0;
    const totalTransactions = currentMonthSales._count || 0;
    const averageTicketSize = totalTransactions > 0 ? totalSales / totalTransactions : 0;
    
    const previousMonthTotalSales = previousMonthSales._sum.totalAmount || 0;
    const growthPercentage = previousMonthTotalSales > 0 
      ? ((totalSales - previousMonthTotalSales) / previousMonthTotalSales) * 100 
      : 0;

    // Mendapatkan sales by category
    const salesByCategory = await prisma.saleItem.groupBy({
      by: ['productCategory'],
      _sum: { totalPrice: true },
      where: {
        sale: {
          saleDate: { gte: startOfCurrentMonth }
        }
      }
    });

    const previousMonthSalesByCategory = await prisma.saleItem.groupBy({
      by: ['productCategory'],
      _sum: { totalPrice: true },
      where: {
        sale: {
          saleDate: { gte: startOfPreviousMonth, lt: startOfCurrentMonth }
        }
      }
    });

    // Format data kategori
    const formattedSalesByCategory = salesByCategory.map(category => {
      const categoryAmount = category._sum.totalPrice || 0;
      const percentage = totalSales > 0 ? (categoryAmount / totalSales) * 100 : 0;
      
      // Cari data bulan lalu untuk kategori yang sama
      const previousData = previousMonthSalesByCategory.find(
        prev => prev.productCategory === category.productCategory
      );
      
      const previousAmount = previousData?._sum.totalPrice || 0;
      const growth = previousAmount > 0 
        ? ((categoryAmount - previousAmount) / previousAmount) * 100 
        : 0;
      
      return {
        category: category.productCategory,
        amount: categoryAmount,
        percentage,
        growth
      };
    }).sort((a, b) => b.amount - a.amount);

    // Mendapatkan sales by time (hourly)
    const hourlySales = [];
    for (let hour = 8; hour <= 19; hour++) {
      const startHour = new Date();
      startHour.setHours(hour, 0, 0, 0);
      
      const endHour = new Date();
      endHour.setHours(hour, 59, 59, 999);
      
      const salesForHour = await prisma.sale.aggregate({
        _sum: { totalAmount: true },
        where: {
          saleDate: { gte: startOfCurrentMonth },
          saleTime: {
            gte: startHour.toISOString().substring(11, 19),
            lte: endHour.toISOString().substring(11, 19)
          }
        }
      });
      
      hourlySales.push({
        hour: `${hour.toString().padStart(2, '0')}:00`,
        sales: salesForHour._sum.totalAmount || 0
      });
    }

    // Mendapatkan sales by day
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    const dailySales = [];
    
    for (let i = 0; i < 7; i++) {
      const salesForDay = await prisma.sale.aggregate({
        _sum: { totalAmount: true },
        where: {
          saleDate: { gte: startOfCurrentMonth },
          AND: [
            { saleDate: { dayOfWeek: i + 1 } } // Prisma day of week: 1 = Monday, 7 = Sunday
          ]
        }
      });
      
      dailySales.push({
        day: days[i],
        sales: salesForDay._sum.totalAmount || 0
      });
    }

    // Mendapatkan payment methods
    const paymentMethods = await prisma.sale.groupBy({
      by: ['paymentMethod'],
      _sum: { totalAmount: true },
      where: {
        saleDate: { gte: startOfCurrentMonth }
      }
    });

    const formattedPaymentMethods = paymentMethods.map(method => {
      const methodAmount = method._sum.totalAmount || 0;
      const percentage = totalSales > 0 ? (methodAmount / totalSales) * 100 : 0;
      
      return {
        method: method.paymentMethod,
        amount: methodAmount,
        percentage
      };
    }).sort((a, b) => b.amount - a.amount);

    // Mendapatkan top selling products
    const topProducts = await prisma.saleItem.groupBy({
      by: ['productId', 'productName'],
      _sum: { 
        quantity: true,
        totalPrice: true
      },
      where: {
        sale: {
          saleDate: { gte: startOfCurrentMonth }
        }
      },
      orderBy: {
        _sum: {
          totalPrice: 'desc'
        }
      },
      take: 5
    });

    const previousMonthTopProducts = await prisma.saleItem.groupBy({
      by: ['productId'],
      _sum: { totalPrice: true },
      where: {
        sale: {
          saleDate: { gte: startOfPreviousMonth, lt: startOfCurrentMonth }
        }
      }
    });

    const formattedTopProducts = topProducts.map(product => {
      // Cari data bulan lalu untuk produk yang sama
      const previousData = previousMonthTopProducts.find(
        prev => prev.productId === product.productId
      );
      
      const previousRevenue = previousData?._sum.totalPrice || 0;
      const currentRevenue = product._sum.totalPrice || 0;
      
      const growth = previousRevenue > 0 
        ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 
        : 0;
      
      return {
        id: product.productId,
        name: product.productName,
        quantity: product._sum.quantity || 0,
        revenue: currentRevenue,
        growth
      };
    });

    // Mendapatkan sales trend
    const months = Array.from({ length: 5 }, (_, i) => {
      const monthIndex = currentDate.getMonth() - 4 + i;
      // Mengatasi month index negative (tahun sebelumnya)
      return monthIndex < 0 ? { month: monthIndex + 12, year: currentYear - 1 } : { month: monthIndex, year: currentYear };
    });
    
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const salesTrend = {
      labels: [],
      data: []
    };
    
    for (const { month, year } of months) {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      const monthlySales = await prisma.sale.aggregate({
        _sum: { totalAmount: true },
        where: {
          saleDate: {
            gte: startDate,
            lte: endDate
          }
        }
      });
      
      salesTrend.labels.push(monthLabels[month]);
      salesTrend.data.push(monthlySales._sum.totalAmount || 0);
    }

    // Mendapatkan cashier performance
    const cashierPerformance = await prisma.sale.groupBy({
      by: ['cashierId', 'cashierName'],
      _sum: { totalAmount: true },
      _count: true,
      where: {
        saleDate: { gte: startOfCurrentMonth }
      },
      orderBy: {
        _sum: {
          totalAmount: 'desc'
        }
      },
      take: 3
    });

    const formattedCashierPerformance = cashierPerformance.map(cashier => {
      const totalSales = cashier._sum.totalAmount || 0;
      const transactions = cashier._count || 0;
      const avgTicketSize = transactions > 0 ? totalSales / transactions : 0;
      
      return {
        cashierId: cashier.cashierId,
        name: cashier.cashierName,
        transactions,
        totalSales,
        avgTicketSize
      };
    });

    return {
      salesSummary: {
        totalSales,
        totalTransactions,
        averageTicketSize,
        comparedToLastMonth: growthPercentage
      },
      salesByCategory: formattedSalesByCategory,
      salesByTime: {
        hourly: hourlySales,
        daily: dailySales
      },
      paymentMethods: formattedPaymentMethods,
      topSellingProducts: formattedTopProducts,
      salesTrend,
      cashierPerformance: formattedCashierPerformance,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching sales performance analytics:', error);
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
      
      const dataPromise = getSalesPerformanceFromDatabase();
      
      // Gunakan Promise.race untuk menerapkan timeout
      const salesData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(salesData);
    } catch (error) {
      console.error('Error in POS sales performance analytics:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockSalesPerformance);
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
