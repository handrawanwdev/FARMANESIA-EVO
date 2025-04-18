import type { NextApiRequest, NextApiResponse } from 'next';
import { withApiHandler, success, error } from '@/utils/api-utils';
import { authenticateUser, isAuthorized } from '@/middleware/auth';
import DummyDataGenerator from '@/utils/dummy-data-generator';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);
    
    // Ensure user has access (semua role bisa mengakses chart transaksi)
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST', 'CASHIER', 'STAFF'])) {
      return error(res, 'Anda tidak memiliki akses untuk data transaksi', 403);
    }

    // Only allow GET method for this endpoint
    if (req.method !== 'GET') {
      return error(res, 'Metode tidak diperbolehkan', 405);
    }
    
    // Get period from query (default: week)
    const period = req.query.period as string || 'week';
    
    // Get tenant ID from user or query
    const tenantId = req.query.tenantId as string || user.tenantId || 'default-tenant';
    
    // Generate transaction data (30 transactions adalah cukup untuk chart)
    const generator = new DummyDataGenerator(tenantId);
    const transactions = generator.generateTransactions(30);
    
    // Kelompokkan transaksi berdasarkan tanggal
    const groupedTransactions = groupTransactionsByDate(transactions, period);
    
    // Format data untuk grafik
    const chartData = formatChartData(groupedTransactions, period);
    
    return success(res, chartData);
  } catch (err) {
    console.error('Error generating transaction chart data:', err);
    return error(res, 'Terjadi kesalahan saat membuat data grafik transaksi', 500);
  }
}

// Helper function to group transactions by date
function groupTransactionsByDate(transactions: any[], period: string) {
  const grouped: Record<string, { total: number, penjualan: number, keuntungan: number }> = {};
  const now = new Date();
  
  // Determine date format based on period
  let dateFormat: Intl.DateTimeFormatOptions;
  let dateKey: (date: Date) => string;
  
  if (period === 'week') {
    // Group by day of week for weekly view
    dateFormat = { weekday: 'short', day: 'numeric' };
    dateKey = (date) => {
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 7 ? date.toLocaleDateString('id-ID', dateFormat) : '';
    };
  } else if (period === 'month') {
    // Group by day of month for monthly view
    dateFormat = { day: 'numeric', month: 'short' };
    dateKey = (date) => date.toLocaleDateString('id-ID', dateFormat);
  } else {
    // Group by month for yearly view
    dateFormat = { month: 'short' };
    dateKey = (date) => date.toLocaleDateString('id-ID', dateFormat);
  }
  
  // Group transactions
  transactions.forEach(tx => {
    const txDate = new Date(tx.date);
    const key = dateKey(txDate);
    
    if (!key) return; // Skip if key is empty (transaction too old)
    
    if (!grouped[key]) {
      grouped[key] = { total: 0, penjualan: 0, keuntungan: 0 };
    }
    
    grouped[key].total += tx.total;
    grouped[key].penjualan += tx.subtotal;
    // Estimasi keuntungan sebagai 30% dari subtotal
    grouped[key].keuntungan += tx.subtotal * 0.3;
  });
  
  return grouped;
}

// Helper function to format chart data
function formatChartData(groupedData: Record<string, { total: number, penjualan: number, keuntungan: number }>, period: string) {
  const chartData = [];
  
  // Sort data points by date
  const keys = Object.keys(groupedData);
  
  if (period === 'week') {
    // For weekly view, get the last 7 days
    const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const today = new Date().getDay();
    
    // Generate dates for the past week
    for (let i = 6; i >= 0; i--) {
      const dayIndex = (today - i + 7) % 7;
      const dayName = i === 0 ? 'Hari Ini' : daysOfWeek[dayIndex];
      
      // Find the matching data point
      const dataPoint = keys.find(key => key.includes(dayName));
      
      if (dataPoint && groupedData[dataPoint]) {
        chartData.push({
          name: dayName,
          total: Math.round(groupedData[dataPoint].total),
          penjualan: Math.round(groupedData[dataPoint].penjualan),
          keuntungan: Math.round(groupedData[dataPoint].keuntungan)
        });
      } else {
        // Add empty data point if no data for this day
        chartData.push({
          name: dayName,
          total: 0,
          penjualan: 0,
          keuntungan: 0
        });
      }
    }
  } else if (period === 'month') {
    // For monthly view, get data points for the current month
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    
    // Generate weekly data points
    for (let week = 0; week < 4; week++) {
      const weekStart = week * 7 + 1;
      const weekEnd = Math.min((week + 1) * 7, daysInMonth);
      const weekName = `${weekStart}-${weekEnd} ${today.toLocaleDateString('id-ID', { month: 'short' })}`;
      
      // Calculate totals for this week
      let weekTotal = 0;
      let weekPenjualan = 0;
      let weekKeuntungan = 0;
      
      keys.forEach(key => {
        const dayNum = parseInt(key.split(' ')[0]);
        if (dayNum >= weekStart && dayNum <= weekEnd) {
          weekTotal += groupedData[key].total;
          weekPenjualan += groupedData[key].penjualan;
          weekKeuntungan += groupedData[key].keuntungan;
        }
      });
      
      chartData.push({
        name: weekName,
        total: Math.round(weekTotal),
        penjualan: Math.round(weekPenjualan),
        keuntungan: Math.round(weekKeuntungan)
      });
    }
  } else {
    // For yearly view, get data points for each month
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    
    months.forEach((month, index) => {
      const monthData = keys.filter(key => key.includes(month));
      let monthTotal = 0;
      let monthPenjualan = 0;
      let monthKeuntungan = 0;
      
      monthData.forEach(key => {
        monthTotal += groupedData[key].total;
        monthPenjualan += groupedData[key].penjualan;
        monthKeuntungan += groupedData[key].keuntungan;
      });
      
      chartData.push({
        name: month,
        total: Math.round(monthTotal),
        penjualan: Math.round(monthPenjualan),
        keuntungan: Math.round(monthKeuntungan)
      });
    });
  }
  
  return chartData;
}

export default withApiHandler(handler);
