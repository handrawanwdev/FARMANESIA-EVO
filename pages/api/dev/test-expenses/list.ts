import type { NextApiRequest, NextApiResponse } from 'next';
import { 
  parseISO, 
  format, 
  startOfDay, 
  endOfDay 
} from 'date-fns';
import { id } from 'date-fns/locale';

/**
 * DEVELOPMENT ONLY - Test endpoint for Expenses List API
 * DO NOT USE IN PRODUCTION
 * 
 * This endpoint returns mock expenses data for testing
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only available in development
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({ error: 'Not found' });
  }
  
  try {
    console.log(`[DEV TEST] ${req.method} request to test-expenses/list`);
    
    // Only allow GET requests
    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({
        success: false,
        error: `Method ${req.method} Not Allowed`
      });
    }
    
    // Get query parameters
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = parseInt(req.query.offset as string) || 0;
    
    // Process date range
    let startDate, endDate;
    if (req.query.startDate) {
      startDate = parseISO(req.query.startDate as string);
      startDate = startOfDay(startDate);
    } else {
      // Default to 30 days ago
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      startDate = startOfDay(startDate);
    }
    
    if (req.query.endDate) {
      endDate = parseISO(req.query.endDate as string);
      endDate = endOfDay(endDate);
    } else {
      // Default to today
      endDate = endOfDay(new Date());
    }
    
    // Generate mock data
    const mockData = generateMockExpenses(startDate, endDate);
    const mockStats = calculateExpenseStats(mockData);
    
    // Apply filters
    let filteredData = [...mockData];
    
    // Filter by category
    if (req.query.categoryId) {
      filteredData = filteredData.filter(expense => expense.category === req.query.categoryId);
    }
    
    // Filter by status
    if (req.query.status) {
      filteredData = filteredData.filter(expense => expense.status === req.query.status);
    }
    
    // Filter by search query
    if (req.query.q) {
      const searchQuery = (req.query.q as string).toLowerCase();
      filteredData = filteredData.filter(expense => 
        expense.description.toLowerCase().includes(searchQuery) || 
        expense.note.toLowerCase().includes(searchQuery)
      );
    }
    
    // Apply pagination
    const totalItems = filteredData.length;
    const paginatedData = filteredData.slice(offset, offset + limit);
    
    // Return response
    return res.status(200).json({
      success: true,
      data: {
        expenses: paginatedData,
        pagination: {
          total: totalItems,
          offset,
          limit
        },
        stats: mockStats
      },
      isFromMock: true,
      message: 'Test mock expenses data'
    });
  } catch (error: any) {
    console.error(`[DEV TEST] Error in test endpoint: ${error.message}`, error);
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    });
  }
}

// Mock categories
const mockCategories = [
  { id: 'cat_supplies', name: 'Persediaan & Inventori', description: 'Pembelian obat, alat medis, dan perlengkapan klinik' },
  { id: 'cat_utilities', name: 'Utilitas', description: 'Listrik, air, internet, telepon' },
  { id: 'cat_rent', name: 'Sewa & Aset', description: 'Sewa gedung, peralatan, dan pemeliharaan aset' },
  { id: 'cat_salary', name: 'Gaji & Bonus', description: 'Gaji karyawan, bonus, tunjangan' },
  { id: 'cat_taxes', name: 'Pajak & Perizinan', description: 'Pajak, biaya perizinan, dan legal' },
  { id: 'cat_marketing', name: 'Marketing', description: 'Iklan, promosi, dan kegiatan marketing' },
  { id: 'cat_services', name: 'Jasa Profesional', description: 'Konsultan, akuntan, dan jasa profesional lainnya' },
  { id: 'cat_others', name: 'Lainnya', description: 'Pengeluaran lain yang tidak masuk kategori di atas' },
];

/**
 * Generate mock expenses data
 */
function generateMockExpenses(startDate: Date, endDate: Date) {
  const mockExpenses = [];
  const dayDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));
  
  // Generate more expenses for longer date ranges
  const count = Math.min(Math.max(dayDiff, 5), 20);
  
  for (let i = 0; i < count; i++) {
    // Random date within range
    const randomDays = Math.floor(Math.random() * dayDiff);
    const expenseDate = new Date(startDate);
    expenseDate.setDate(expenseDate.getDate() + randomDays);
    
    // Random category
    const randomCategoryIndex = Math.floor(Math.random() * mockCategories.length);
    const category = mockCategories[randomCategoryIndex];
    
    // Random amount between 100k - 5M
    const amount = Math.floor(Math.random() * 4900000) + 100000;
    
    // Random status
    const statuses = ['PAID', 'PENDING', 'CANCELLED'];
    const randomStatusIndex = Math.floor(Math.random() * statuses.length);
    const status = statuses[randomStatusIndex];
    
    // Generate description
    const description = generateMockDescription(category.id);
    
    // Create expense
    mockExpenses.push({
      id: `exp_${i + 1}`,
      date: format(expenseDate, 'yyyy-MM-dd'),
      displayDate: format(expenseDate, 'dd MMMM yyyy', { locale: id }),
      amount,
      formattedAmount: new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(amount),
      description,
      category: category.id,
      categoryName: category.name,
      paymentMethod: 'BANK_TRANSFER',
      status,
      attachments: [],
      note: `Catatan pengeluaran #${i + 1}`,
      createdAt: format(expenseDate, "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"),
      updatedAt: format(expenseDate, "yyyy-MM-dd'T'HH:mm:ss.SSSxxx")
    });
  }
  
  // Sort by date (descending)
  return mockExpenses.sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

/**
 * Generate mock description based on category
 */
function generateMockDescription(categoryId: string): string {
  switch (categoryId) {
    case 'cat_supplies':
      const supplies = [
        'Pembelian obat antibiotik',
        'Pembelian alat suntik',
        'Stok masker dan sarung tangan',
        'Pembelian obat analgesik',
        'Restock perlengkapan P3K'
      ];
      return supplies[Math.floor(Math.random() * supplies.length)];
      
    case 'cat_utilities':
      const utilities = [
        'Tagihan listrik bulanan',
        'Tagihan air PDAM',
        'Pembayaran internet',
        'Tagihan telepon kantor',
        'Biaya hosting website'
      ];
      return utilities[Math.floor(Math.random() * utilities.length)];
      
    case 'cat_rent':
      const rent = [
        'Sewa ruangan klinik',
        'Sewa peralatan medis',
        'Maintenance gedung',
        'Servis AC',
        'Perbaikan instalasi listrik'
      ];
      return rent[Math.floor(Math.random() * rent.length)];
      
    case 'cat_salary':
      const salary = [
        'Gaji dokter',
        'Gaji perawat',
        'Gaji staff administrasi',
        'Gaji IT support',
        'Bonus akhir tahun'
      ];
      return salary[Math.floor(Math.random() * salary.length)];
      
    case 'cat_taxes':
      const taxes = [
        'Pajak penghasilan',
        'Pajak bangunan',
        'Biaya perizinan klinik',
        'Perpanjangan izin praktek',
        'Konsultasi pajak'
      ];
      return taxes[Math.floor(Math.random() * taxes.length)];
      
    case 'cat_marketing':
      const marketing = [
        'Iklan di media sosial',
        'Pembuatan brosur',
        'Pemasangan billboard',
        'Sponsorship event kesehatan',
        'Redesign website'
      ];
      return marketing[Math.floor(Math.random() * marketing.length)];
      
    case 'cat_services':
      const services = [
        'Jasa konsultan keuangan',
        'Jasa audit',
        'Jasa pembuatan aplikasi',
        'Konsultasi hukum',
        'Pelatihan staff'
      ];
      return services[Math.floor(Math.random() * services.length)];
      
    default:
      const others = [
        'Sumbangan sosial',
        'Biaya transportasi',
        'Biaya rapat dengan supplier',
        'Konsumsi karyawan',
        'Biaya perjalanan dinas'
      ];
      return others[Math.floor(Math.random() * others.length)];
  }
}

/**
 * Calculate stats from expenses
 */
function calculateExpenseStats(expenses: any[]) {
  let total = 0;
  const categorySummary: Record<string, number> = {};
  const statusSummary: Record<string, number> = {};
  
  expenses.forEach(expense => {
    // Calculate total
    total += expense.amount;
    
    // Calculate by category
    if (categorySummary[expense.category]) {
      categorySummary[expense.category] += expense.amount;
    } else {
      categorySummary[expense.category] = expense.amount;
    }
    
    // Calculate by status
    if (statusSummary[expense.status]) {
      statusSummary[expense.status] += expense.amount;
    } else {
      statusSummary[expense.status] = expense.amount;
    }
  });
  
  // Format category summary
  const formattedCategorySummary = Object.keys(categorySummary).map(key => {
    const category = mockCategories.find(cat => cat.id === key) || { name: key };
    return {
      id: key,
      name: category.name,
      amount: categorySummary[key],
      formattedAmount: new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(categorySummary[key])
    };
  });
  
  // Format status summary
  const formattedStatusSummary = Object.keys(statusSummary).map(key => {
    return {
      status: key,
      amount: statusSummary[key],
      formattedAmount: new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
      }).format(statusSummary[key])
    };
  });
  
  // Format total
  const formattedTotal = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(total);
  
  return {
    total,
    formattedTotal,
    byCategory: formattedCategorySummary,
    byStatus: formattedStatusSummary
  };
}
