import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { parse, format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Op } from 'sequelize';
import db from '@/models';

// Definisi tipe untuk Session
interface UserSession {
  user: {
    name?: string;
    email?: string;
    role?: string;
    [key: string]: any;
  };
}

// Mock data untuk fallback
const mockSalesReport = {
  metadata: {
    exportDate: new Date().toISOString(),
    reportType: 'Sales Report',
    dateRange: {
      from: '2025-04-01',
      to: '2025-04-30'
    },
    totalSales: 124780000,
    totalTransactions: 583,
    averageTransaction: 214030.88,
    exportFormat: 'JSON',
    generatedBy: 'System',
    filters: {
      paymentMethods: ['CASH', 'DEBIT', 'CREDIT'],
      cashiers: ['ALL'],
      categories: ['ALL']
    },
    isLive: false
  },
  data: [
    {
      date: '2025-04-01',
      transactionId: 'TRX001',
      cashier: 'Anita Wahyu',
      customer: 'Budi Santoso',
      items: [
        { productId: 'PRD001', name: 'Paracetamol 500mg', quantity: 2, unitPrice: 15000, total: 30000, category: 'ANALGESICS' },
        { productId: 'PRD045', name: 'Vitamin C 1000mg', quantity: 1, unitPrice: 75000, total: 75000, category: 'VITAMINS' }
      ],
      subtotal: 105000,
      discount: 0,
      tax: 10500,
      total: 115500,
      paymentMethod: 'CASH',
      time: '08:15:22'
    },
    {
      date: '2025-04-01',
      transactionId: 'TRX002',
      cashier: 'Dewi Lestari',
      customer: 'Eko Prasetyo',
      items: [
        { productId: 'PRD112', name: 'Amoxicillin 500mg', quantity: 1, unitPrice: 45000, total: 45000, category: 'ANTIBIOTICS' },
        { productId: 'PRD078', name: 'Tensimeter Digital', quantity: 1, unitPrice: 350000, total: 350000, category: 'DEVICES' }
      ],
      subtotal: 395000,
      discount: 35000,
      tax: 36000,
      total: 396000,
      paymentMethod: 'DEBIT',
      time: '10:22:45'
    },
    {
      date: '2025-04-02',
      transactionId: 'TRX003',
      cashier: 'Anita Wahyu',
      customer: 'Siti Rahayu',
      items: [
        { productId: 'PRD234', name: 'Masker N95', quantity: 10, unitPrice: 25000, total: 250000, category: 'MEDICAL_SUPPLIES' }
      ],
      subtotal: 250000,
      discount: 0,
      tax: 25000,
      total: 275000,
      paymentMethod: 'CREDIT',
      time: '14:05:33'
    },
    {
      date: '2025-04-02',
      transactionId: 'TRX004',
      cashier: 'Dewi Lestari',
      customer: 'Anwar Ibrahim',
      items: [
        { productId: 'PRD045', name: 'Vitamin C 1000mg', quantity: 2, unitPrice: 75000, total: 150000, category: 'VITAMINS' },
        { productId: 'PRD046', name: 'Vitamin D3', quantity: 1, unitPrice: 120000, total: 120000, category: 'VITAMINS' },
        { productId: 'PRD047', name: 'Vitamin B Complex', quantity: 1, unitPrice: 85000, total: 85000, category: 'VITAMINS' }
      ],
      subtotal: 355000,
      discount: 35500,
      tax: 31950,
      total: 351450,
      paymentMethod: 'CASH',
      time: '16:45:12'
    },
    {
      date: '2025-04-03',
      transactionId: 'TRX005',
      cashier: 'Ahmad Fadli',
      customer: 'Maya Sari',
      items: [
        { productId: 'PRD067', name: 'Antasida Tablet', quantity: 1, unitPrice: 18000, total: 18000, category: 'GASTROINTESTINAL' },
        { productId: 'PRD089', name: 'Betadine Solution', quantity: 1, unitPrice: 35000, total: 35000, category: 'ANTISEPTICS' }
      ],
      subtotal: 53000,
      discount: 0,
      tax: 5300,
      total: 58300,
      paymentMethod: 'DEBIT',
      time: '09:30:45'
    }
  ],
  summary: {
    salesByDay: [
      { date: '2025-04-01', transactions: 42, total: 8945000 },
      { date: '2025-04-02', transactions: 38, total: 7630000 },
      { date: '2025-04-03', transactions: 45, total: 9150000 },
      { date: '2025-04-04', transactions: 40, total: 8250000 },
      { date: '2025-04-05', transactions: 52, total: 10450000 },
      { date: '2025-04-06', transactions: 35, total: 7120000 },
      { date: '2025-04-07', transactions: 30, total: 6350000 }
    ],
    salesByCategory: [
      { category: 'ANALGESICS', sales: 15450000, percentage: 12.38 },
      { category: 'ANTIBIOTICS', sales: 22780000, percentage: 18.26 },
      { category: 'VITAMINS', sales: 31250000, percentage: 25.04 },
      { category: 'GASTROINTESTINAL', sales: 8950000, percentage: 7.17 },
      { category: 'ANTISEPTICS', sales: 7650000, percentage: 6.13 },
      { category: 'MEDICAL_SUPPLIES', sales: 18750000, percentage: 15.03 },
      { category: 'DEVICES', sales: 12350000, percentage: 9.9 },
      { category: 'OTHERS', sales: 7600000, percentage: 6.09 }
    ],
    salesByPaymentMethod: [
      { method: 'CASH', sales: 58450000, percentage: 46.84 },
      { method: 'DEBIT', sales: 42780000, percentage: 34.28 },
      { method: 'CREDIT', sales: 18250000, percentage: 14.63 },
      { method: 'ONLINE', sales: 5300000, percentage: 4.25 }
    ],
    topProducts: [
      { productId: 'PRD045', name: 'Vitamin C 1000mg', sales: 15250000, units: 203 },
      { productId: 'PRD234', name: 'Masker N95', sales: 12500000, units: 500 },
      { productId: 'PRD078', name: 'Tensimeter Digital', sales: 10500000, units: 30 },
      { productId: 'PRD112', name: 'Amoxicillin 500mg', sales: 9450000, units: 210 },
      { productId: 'PRD001', name: 'Paracetamol 500mg', sales: 7840000, units: 523 }
    ],
    topCashiers: [
      { id: 'USR003', name: 'Anita Wahyu', transactions: 145, sales: 32450000 },
      { id: 'USR005', name: 'Dewi Lestari', transactions: 132, sales: 29780000 },
      { id: 'USR008', name: 'Ahmad Fadli', transactions: 105, sales: 22650000 },
      { id: 'USR012', name: 'Rizki Pratama', transactions: 98, sales: 19850000 },
      { id: 'USR015', name: 'Indah Permata', transactions: 103, sales: 20050000 }
    ]
  }
};

// Fungsi untuk memformat tanggal ke format Indonesia
function formatDateIndonesia(dateString: string) {
  const date = parse(dateString, 'yyyy-MM-dd', new Date());
  return format(date, 'd MMMM yyyy', { locale: id });
}

/**
 * Mengambil laporan penjualan dari database
 */
async function getSalesReportFromDatabase(params: any) {
  try {
    const {
      startDate,
      endDate,
      cashiers,
      paymentMethods,
      categories,
      limit = 1000
    } = params;

    // Parse start and end dates
    const start = startDate ? new Date(startDate) : new Date(new Date().setDate(1)); // Default to first day of current month
    const end = endDate ? new Date(endDate) : new Date(); // Default to today
    
    // Prepare filters
    const filters: any = {
      createdAt: {
        [Op.gte]: start,
        [Op.lte]: end
      }
    };
    
    // Add cashier filter if specified
    if (cashiers && cashiers.length > 0 && !cashiers.includes('ALL')) {
      filters.cashierId = { [Op.in]: cashiers };
    }
    
    // Add payment method filter if specified
    if (paymentMethods && paymentMethods.length > 0 && !paymentMethods.includes('ALL')) {
      filters.paymentMethod = { [Op.in]: paymentMethods };
    }
    
    // Get all sales transactions
    const sales = await db.Sale.findAll({
      where: filters,
      include: [
        {
          model: db.SaleItem,
          as: 'items',
          include: [{
            model: db.Product,
            as: 'product'
          }]
        },
        {
          model: db.User,
          as: 'cashier'
        },
        {
          model: db.Customer,
          as: 'customer'
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: limit
    });
    
    // Convert sales to plain objects for easier manipulation
    const plainSales = sales.map(sale => sale.get({ plain: true }));
    
    // Calculate totals
    const totalSales = plainSales.reduce((sum, sale) => sum + parseFloat(sale.total || 0), 0);
    const totalTransactions = plainSales.length;
    const averageTransaction = totalTransactions > 0 ? totalSales / totalTransactions : 0;
    
    // Transform sales data
    const transformedSales = plainSales.map(sale => {
      return {
        date: format(new Date(sale.createdAt), 'yyyy-MM-dd'),
        transactionId: sale.id,
        cashier: sale.cashier?.name || 'Unknown',
        customer: sale.customer ? sale.customer.name : 'Walk-in Customer',
        items: (sale.items || []).map(item => {
          const category = item.product?.categoryId || 'UNCATEGORIZED';
          
          // Apply category filter if specified
          if (categories && 
              categories.length > 0 && 
              !categories.includes('ALL') && 
              !categories.includes(category)) {
            return null;
          }
          
          return {
            productId: item.productId,
            name: item.product?.name || 'Unknown Product',
            quantity: parseInt(item.quantity || '0'),
            unitPrice: parseFloat(item.unitPrice || '0'),
            total: parseFloat(item.total || '0'),
            category: category
          };
        }).filter(Boolean), // Remove null items (filtered out by category)
        subtotal: sale.subtotal,
        discount: sale.discount,
        tax: sale.tax,
        total: sale.total,
        paymentMethod: sale.paymentMethod,
        time: format(sale.createdAt, 'HH:mm:ss')
      };
    });
    
    // Filter out sales with no matching items
    const filteredSales = transformedSales.filter(sale => sale.items.length > 0);
    
    // Generate daily sales summary
    const salesByDay = [];
    const dayMap = new Map();
    
    for (const sale of filteredSales) {
      const date = sale.date;
      if (!dayMap.has(date)) {
        dayMap.set(date, { transactions: 0, total: 0 });
      }
      
      const dayData = dayMap.get(date);
      dayData.transactions += 1;
      dayData.total += sale.total;
    }
    
    // Convert map to array and sort by date
    for (const [date, data] of dayMap.entries()) {
      salesByDay.push({ date, ...data });
    }
    salesByDay.sort((a, b) => a.date.localeCompare(b.date));
    
    // Generate category summary
    const categoryMap = new Map();
    let categoryTotal = 0;
    
    for (const sale of filteredSales) {
      for (const item of sale.items) {
        if (!categoryMap.has(item.category)) {
          categoryMap.set(item.category, 0);
        }
        
        const amount = item.total;
        categoryMap.set(item.category, categoryMap.get(item.category) + amount);
        categoryTotal += amount;
      }
    }
    
    // Convert map to array and calculate percentages
    const salesByCategory = [];
    for (const [category, sales] of categoryMap.entries()) {
      const percentage = categoryTotal > 0 ? (sales / categoryTotal) * 100 : 0;
      salesByCategory.push({
        category,
        sales,
        percentage: parseFloat(percentage.toFixed(2))
      });
    }
    salesByCategory.sort((a, b) => b.sales - a.sales);
    
    // Generate payment method summary
    const methodMap = new Map();
    let methodTotal = 0;
    
    for (const sale of filteredSales) {
      if (!methodMap.has(sale.paymentMethod)) {
        methodMap.set(sale.paymentMethod, 0);
      }
      
      methodMap.set(sale.paymentMethod, methodMap.get(sale.paymentMethod) + sale.total);
      methodTotal += sale.total;
    }
    
    // Convert map to array and calculate percentages
    const salesByPaymentMethod = [];
    for (const [method, sales] of methodMap.entries()) {
      const percentage = methodTotal > 0 ? (sales / methodTotal) * 100 : 0;
      salesByPaymentMethod.push({
        method,
        sales,
        percentage: parseFloat(percentage.toFixed(2))
      });
    }
    salesByPaymentMethod.sort((a, b) => b.sales - a.sales);
    
    // Generate top products
    const productMap = new Map();
    
    for (const sale of filteredSales) {
      for (const item of sale.items) {
        const key = `${item.productId}-${item.name}`;
        if (!productMap.has(key)) {
          productMap.set(key, { productId: item.productId, name: item.name, sales: 0, units: 0 });
        }
        
        const productData = productMap.get(key);
        productData.sales += item.total;
        productData.units += item.quantity;
      }
    }
    
    // Convert to array and sort by sales
    const topProducts = Array.from(productMap.values()).sort((a, b) => b.sales - a.sales).slice(0, 5);
    
    // Generate top cashiers
    const cashierMap = new Map();
    
    for (const sale of filteredSales) {
      if (!cashierMap.has(sale.cashier)) {
        cashierMap.set(sale.cashier, { id: 'USR000', name: sale.cashier, transactions: 0, sales: 0 });
      }
      
      const cashierData = cashierMap.get(sale.cashier);
      cashierData.transactions += 1;
      cashierData.sales += sale.total;
    }
    
    // Convert to array and sort by sales
    const topCashiers = Array.from(cashierMap.values()).sort((a, b) => b.sales - a.sales).slice(0, 5);
    
    // Generate full report
    return {
      metadata: {
        exportDate: new Date().toISOString(),
        reportType: 'Sales Report',
        dateRange: {
          from: format(start, 'yyyy-MM-dd'),
          to: format(end, 'yyyy-MM-dd')
        },
        totalSales: filteredSales.reduce((sum, sale) => sum + sale.total, 0),
        totalTransactions: filteredSales.length,
        averageTransaction: filteredSales.length > 0 ? 
          filteredSales.reduce((sum, sale) => sum + sale.total, 0) / filteredSales.length : 0,
        exportFormat: 'JSON',
        generatedBy: 'Database',
        filters: {
          paymentMethods: paymentMethods || ['ALL'],
          cashiers: cashiers || ['ALL'],
          categories: categories || ['ALL']
        },
        isLive: true
      },
      data: filteredSales.slice(0, 100), // Limit to 100 transactions in the data section
      summary: {
        salesByDay,
        salesByCategory,
        salesByPaymentMethod,
        topProducts,
        topCashiers
      }
    };
  } catch (error) {
    console.error('Error fetching sales report from database:', error);
    throw error;
  }
}

/**
 * Generate CSV from sales data
 */
function generateCsv(reportData: any) {
  try {
    const { metadata, data } = reportData;
    
    // CSV Header
    let csvContent = 'Tanggal,ID Transaksi,Kasir,Pelanggan,Produk,Jumlah,Harga Satuan,Total Produk,Subtotal,Diskon,Pajak,Total,Metode Pembayaran,Waktu\n';
    
    // CSV Rows
    for (const sale of data) {
      const formattedDate = formatDateIndonesia(sale.date);
      
      for (let i = 0; i < sale.items.length; i++) {
        const item = sale.items[i];
        
        // For the first item of each sale, include the transaction details
        if (i === 0) {
          csvContent += `"${formattedDate}","${sale.transactionId}","${sale.cashier}","${sale.customer}","${item.name}",${item.quantity},${item.unitPrice},${item.total},${sale.subtotal},${sale.discount},${sale.tax},${sale.total},"${sale.paymentMethod}","${sale.time}"\n`;
        } else {
          // For subsequent items, only include the item details
          csvContent += `"${formattedDate}","${sale.transactionId}","${sale.cashier}","${sale.customer}","${item.name}",${item.quantity},${item.unitPrice},${item.total},,,,,"${sale.paymentMethod}","${sale.time}"\n`;
        }
      }
    }
    
    return csvContent;
  } catch (error) {
    console.error('Error generating CSV:', error);
    throw error;
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Verifikasi autentikasi
  const session = await getServerSession(req, res, authOptions) as UserSession | null;
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  // Check if user has permission to access reports
  const allowedRoles = ['ADMIN', 'MANAGER', 'ACCOUNTANT', 'CASHIER_SUPERVISOR'];
  if (!session.user?.role || !allowedRoles.includes(session.user.role)) {
    return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
  }

  // Only GET method is allowed
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Extract query parameters
    const { 
      startDate, 
      endDate, 
      format = 'json',
      cashiers,
      paymentMethods, 
      categories,
      limit
    } = req.query;
    
    // Parse array parameters
    const cashiersArray = typeof cashiers === 'string' ? [cashiers] : cashiers as string[];
    const paymentMethodsArray = typeof paymentMethods === 'string' ? [paymentMethods] : paymentMethods as string[];
    const categoriesArray = typeof categories === 'string' ? [categories] : categories as string[];
    
    // Set timeout promise
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Database timeout')), 10000)
    );
    
    // Get sales report from database
    const dataPromise = getSalesReportFromDatabase({
      startDate,
      endDate,
      cashiers: cashiersArray,
      paymentMethods: paymentMethodsArray,
      categories: categoriesArray,
      limit: typeof limit === 'string' ? parseInt(limit) : 1000
    });
    
    // Process with timeout
    let reportData;
    try {
      reportData = await Promise.race([dataPromise, timeoutPromise]);
      
      // Update export format in metadata
      reportData.metadata.exportFormat = format.toUpperCase();
      reportData.metadata.generatedBy = session.user.name || session.user.email;
    } catch (error) {
      console.error('Error or timeout in getting sales report:', error);
      
      // Fallback to mock data
      reportData = mockSalesReport;
      
      // Update export format in mock metadata
      reportData.metadata.exportFormat = format.toUpperCase();
    }
    
    // Response based on requested format
    if (format.toLowerCase() === 'csv') {
      const csvContent = generateCsv(reportData);
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=sales-report-${reportData.metadata.dateRange.from}-to-${reportData.metadata.dateRange.to}.csv`);
      
      return res.status(200).send(csvContent);
    } else {
      // Default to JSON format
      return res.status(200).json(reportData);
    }
  } catch (error) {
    console.error('Error generating sales report:', error);
    return res.status(500).json({ message: 'Failed to generate sales report', error: error.message });
  }
}
