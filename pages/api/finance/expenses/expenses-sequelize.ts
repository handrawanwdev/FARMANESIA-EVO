import type { NextApiRequest, NextApiResponse } from 'next';
import { logger } from '@/server/monitoring';
import { 
  parseISO, 
  format, 
  startOfDay, 
  endOfDay 
} from 'date-fns';
import { id } from 'date-fns/locale';

const apiLogger = logger.child({ service: 'finance-expenses-sequelize' });

// Mock categories untuk fallback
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
 * API Handler untuk Expenses dengan implementasi Sequelize
 * @param req NextApiRequest
 * @param res NextApiResponse
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const tenantId = (req as any).tenantId || 'default-tenant';
    const userId = (req as any).userId || 'system';
    
    // Import adapter functions
    const {
      getExpenses,
      getExpenseById,
      createExpense,
      updateExpense,
      deleteExpense,
      getExpenseCategories,
      createExpenseCategory,
      updateExpenseCategory,
      deleteExpenseCategory
    } = require('../../../../server/sequelize/adapters/expense-adapter');

    // Handle berdasarkan HTTP method
    switch (req.method) {
      case 'GET':
        if (req.query.categories === 'true') {
          // Get expense categories
          try {
            const categories = await getExpenseCategories(tenantId);
            return res.status(200).json({
              success: true,
              data: categories,
              isFromMock: false
            });
          } catch (error: any) {
            apiLogger.error({ err: error }, 'Error fetching expense categories from DB');
            // Fallback to mock data
            return res.status(200).json({
              success: true,
              data: mockCategories,
              isFromMock: true,
              message: 'Failed to fetch from database, showing mock data'
            });
          }
        } else {
          // Get expenses
          const limit = parseInt(req.query.limit as string) || 10;
          const offset = parseInt(req.query.offset as string) || 0;
          
          // Process date range
          let startDate, endDate;
          if (req.query.startDate) {
            startDate = parseISO(req.query.startDate as string);
            startDate = startOfDay(startDate);
          }
          
          if (req.query.endDate) {
            endDate = parseISO(req.query.endDate as string);
            endDate = endOfDay(endDate);
          }
          
          const filters = {
            startDate,
            endDate,
            categoryId: req.query.categoryId as string,
            status: req.query.status as string,
            searchQuery: req.query.q as string
          };
          
          try {
            const result = await getExpenses(tenantId, limit, offset, filters);
            
            // Calculate stats
            const stats = calculateExpenseStats(result.expenses);
            
            return res.status(200).json({
              success: true,
              data: {
                expenses: result.expenses,
                pagination: {
                  total: result.total,
                  offset,
                  limit
                },
                stats
              },
              isFromMock: false
            });
          } catch (error: any) {
            apiLogger.error({ err: error }, 'Error fetching expenses from DB');
            
            // Fallback to mock data
            const mockStartDate = startDate || new Date(new Date().setDate(new Date().getDate() - 30));
            const mockEndDate = endDate || new Date();
            
            const mockData = generateMockExpenses(mockStartDate, mockEndDate);
            const mockStats = calculateExpenseStats(mockData);
            
            return res.status(200).json({
              success: true,
              data: {
                expenses: mockData,
                pagination: {
                  total: mockData.length,
                  offset,
                  limit
                },
                stats: mockStats
              },
              isFromMock: true,
              message: 'Failed to fetch from database, showing mock data'
            });
          }
        }
        break;
        
      case 'POST':
        if (req.query.categories === 'true') {
          // Create expense category
          const categoryData = req.body;
          
          try {
            const newCategory = await createExpenseCategory({
              ...categoryData,
              tenantId
            }, userId);
            
            return res.status(201).json({
              success: true,
              data: newCategory,
              isFromMock: false
            });
          } catch (error: any) {
            apiLogger.error({ err: error }, 'Error creating expense category');
            return res.status(500).json({
              success: false,
              error: 'Failed to create expense category',
              details: error.message
            });
          }
        } else {
          // Create new expense
          const expenseData = req.body;
          
          try {
            const newExpense = await createExpense({
              ...expenseData,
              tenantId
            }, userId);
            
            return res.status(201).json({
              success: true,
              data: newExpense,
              isFromMock: false
            });
          } catch (error: any) {
            apiLogger.error({ err: error }, 'Error creating expense');
            return res.status(500).json({
              success: false,
              error: 'Failed to create expense',
              details: error.message
            });
          }
        }
        break;
      
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({
          success: false,
          error: `Method ${req.method} Not Allowed`
        });
    }
  } catch (error: any) {
    apiLogger.error({ err: error }, 'Unexpected error in expenses API');
    return res.status(500).json({
      success: false,
      error: 'Internal Server Error',
      details: error.message
    });
  }
}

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
