import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prismaClient';
import { logger } from '@/server/monitoring';

const apiLogger = logger.child({ service: 'finance-expenses-api' });
import { 
  parseISO, 
  format, 
  startOfDay, 
  endOfDay 
} from 'date-fns';
import { id } from 'date-fns/locale';

// Mock categories for fallback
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

// Generate mock expenses
const generateMockExpenses = (startDate: Date, endDate: Date) => {
  const mockExpenses = [];
  const dayDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));
  
  // Random staff/user names
  const staffNames = [
    'Budi Santoso', 'Dewi Lestari', 'Agus Hidayat', 'Siti Nurhayati', 'Hendra Wijaya'
  ];
  
  // Generate random expenses
  const expenseCount = Math.min(50, Math.max(10, dayDiff * 2)); // 10-50 expenses
  
  for (let i = 0; i < expenseCount; i++) {
    // Random date within range
    const randomDayOffset = Math.floor(Math.random() * (dayDiff + 1));
    const expenseDate = new Date(startDate);
    expenseDate.setDate(expenseDate.getDate() + randomDayOffset);
    
    // Random category
    const category = mockCategories[Math.floor(Math.random() * mockCategories.length)];
    
    // Random status
    const statuses = ['PENDING', 'APPROVED', 'PAID', 'REJECTED'];
    const weights = [0.2, 0.3, 0.4, 0.1]; // 20% pending, 30% approved, 40% paid, 10% rejected
    
    let statusIndex;
    const rand = Math.random();
    let cumulativeWeight = 0;
    
    for (let j = 0; j < weights.length; j++) {
      cumulativeWeight += weights[j];
      if (rand <= cumulativeWeight) {
        statusIndex = j;
        break;
      }
    }
    
    const status = statuses[statusIndex || 0];
    
    // Payment method
    const paymentMethods = ['CASH', 'TRANSFER', 'CARD'];
    const paymentMethod = paymentMethods[Math.floor(Math.random() * paymentMethods.length)];
    
    // Random amount based on category
    let baseAmount = 0;
    switch (category.id) {
      case 'cat_supplies':
        baseAmount = Math.floor(Math.random() * 9000000) + 1000000; // 1-10 juta
        break;
      case 'cat_utilities':
        baseAmount = Math.floor(Math.random() * 4500000) + 500000; // 500rb-5jt
        break;
      case 'cat_rent':
        baseAmount = Math.floor(Math.random() * 15000000) + 5000000; // 5-20jt
        break;
      case 'cat_salary':
        baseAmount = Math.floor(Math.random() * 20000000) + 10000000; // 10-30jt
        break;
      case 'cat_taxes':
        baseAmount = Math.floor(Math.random() * 3000000) + 500000; // 500rb-3.5jt
        break;
      case 'cat_marketing':
        baseAmount = Math.floor(Math.random() * 4500000) + 500000; // 500rb-5jt
        break;
      case 'cat_services':
        baseAmount = Math.floor(Math.random() * 8000000) + 2000000; // 2-10jt
        break;
      default:
        baseAmount = Math.floor(Math.random() * 1000000) + 100000; // 100rb-1.1jt
    }
    
    // Create expense
    mockExpenses.push({
      id: `exp_${i + 1}`,
      date: expenseDate,
      reference: `EXP/${format(expenseDate, 'yyyyMMdd')}/${String(i + 1).padStart(3, '0')}`,
      description: generateMockDescription(category.id),
      category: category,
      categoryId: category.id,
      amount: baseAmount,
      paymentMethod,
      status,
      createdBy: { name: staffNames[Math.floor(Math.random() * staffNames.length)] },
      receiptUrl: Math.random() > 0.3 ? `/mock-receipts/receipt-${i % 5 + 1}.jpg` : undefined // 70% have receipts
    });
  }
  
  // Sort by date (newest first)
  return mockExpenses.sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
};

// Generate mock description based on category
function generateMockDescription(categoryId: string): string {
  switch (categoryId) {
    case 'cat_supplies':
      const supplies = [
        'Pembelian obat generik',
        'Restok antibiotik',
        'Pembelian alat suntik dan infus',
        'Pembelian perlengkapan laboratorium',
        'Restok obat resep',
        'Pembelian alat medis sekali pakai'
      ];
      return supplies[Math.floor(Math.random() * supplies.length)];
    
    case 'cat_utilities':
      const utilities = [
        'Pembayaran listrik bulanan',
        'Tagihan air PDAM',
        'Langganan internet fiber',
        'Tagihan telepon',
        'Biaya penggunaan gas'
      ];
      return utilities[Math.floor(Math.random() * utilities.length)];
    
    case 'cat_rent':
      const rents = [
        'Sewa gedung bulanan',
        'Sewa peralatan medis',
        'Perbaikan AC',
        'Pemeliharaan generator',
        'Sewa kendaraan operasional'
      ];
      return rents[Math.floor(Math.random() * rents.length)];
    
    case 'cat_salary':
      const salaries = [
        'Gaji bulanan staf',
        'Bonus kuartal karyawan',
        'Tunjangan hari raya',
        'Kompensasi lembur',
        'Insentif dokter'
      ];
      return salaries[Math.floor(Math.random() * salaries.length)];
    
    case 'cat_taxes':
      const taxes = [
        'Pajak penghasilan',
        'Pajak bangunan',
        'Perpanjangan izin praktik',
        'Biaya akuntan pajak',
        'Perpanjangan izin operasional klinik'
      ];
      return taxes[Math.floor(Math.random() * taxes.length)];
    
    case 'cat_marketing':
      const marketing = [
        'Iklan di media sosial',
        'Cetak brosur promosi',
        'Sponsorship event kesehatan',
        'Pembaruan papan nama klinik',
        'Program loyalitas pasien'
      ];
      return marketing[Math.floor(Math.random() * marketing.length)];
    
    case 'cat_services':
      const services = [
        'Konsultasi IT',
        'Jasa kebersihan bulanan',
        'Konsultan hukum',
        'Jasa audit keuangan',
        'Konsultan manajemen'
      ];
      return services[Math.floor(Math.random() * services.length)];
    
    default:
      const others = [
        'Biaya transportasi',
        'Konsumsi rapat',
        'Sumbangan',
        'Biaya training karyawan',
        'Perlengkapan kantor'
      ];
      return others[Math.floor(Math.random() * others.length)];
  }
}

// Calculate stats from expenses
function calculateExpenseStats(expenses: any[]) {
  // Total expenses
  const totalAmount = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  
  // Count by status
  const countByStatus: Record<string, number> = {};
  expenses.forEach(expense => {
    countByStatus[expense.status] = (countByStatus[expense.status] || 0) + 1;
  });
  
  // Amount by category
  const byCategoryAmount: Record<string, number> = {};
  expenses.forEach(expense => {
    byCategoryAmount[expense.category] = (byCategoryAmount[expense.category] || 0) + Number(expense.amount);
  });
  
  return {
    totalAmount,
    countByStatus,
    byCategoryAmount
  };
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Method validation
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  // Default values for development environment
  let userId = 'default-user-id';
  let userRole = 'ADMIN';
  let isAuthenticated = false;
  
  // Authentication check
  const session = await getSession({ req });
  
  if (session && session.user) {
    userId = session.user.id as string;
    userRole = session.user.role as string;
    isAuthenticated = true;
    
    // Authorization check in production
    if (process.env.NODE_ENV === 'production') {
      const allowedRoles = ['ADMIN', 'MANAGER', 'FINANCE'];
      if (!allowedRoles.includes(userRole)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }
  } else if (process.env.NODE_ENV === 'production') {
    // In production, require authentication
    return res.status(401).json({ error: 'Unauthorized' });
  } else {
    // In development, allow access without authentication
    apiLogger.warn('Finance Expenses API accessed without authentication - using default values');
  }
  
  // Handle GET request - List expenses
  if (req.method === 'GET') {
    try {
      // Parse query parameters
      const { startDate, endDate, category, status } = req.query;
      
      // Validate date parameters
      if (!startDate || !endDate) {
        return res.status(400).json({ error: 'Start date and end date are required' });
      }
      
      // Parse dates
      const parsedStartDate = startOfDay(parseISO(startDate as string));
      const parsedEndDate = endOfDay(parseISO(endDate as string));
      
      // Get expenses from database with error handling
      let expenses: any[] = [];
      let isFromMock = false;
      
      try {
        // Try to get data from database using Sequelize adapter
        expenses = await prisma.expense.findMany({
          where: {
            date: {
              gte: parsedStartDate,
              lte: parsedEndDate
            },
            ...(category && category !== 'all' ? { categoryId: category as string } : {}),
            ...(status && status !== 'all' ? { status: status as string } : {})
          },
          include: {
            category: true,
            createdBy: {
              select: {
                name: true
              }
            }
          },
          orderBy: {
            date: 'desc'
          }
        });
        
        apiLogger.info(`Retrieved ${expenses.length} expenses from database`);
      } catch (error) {
        // If database query fails, log error and use mock data
        apiLogger.error('Error fetching expenses from database:', error);
        isFromMock = true;
        
        // Generate mock data for fallback
        expenses = generateMockExpenses(parsedStartDate, parsedEndDate);
        
        // Apply filters to mock data if needed
        if (category && category !== 'all') {
          expenses = expenses.filter(exp => exp.categoryId === category);
        }
        
        if (status && status !== 'all') {
          expenses = expenses.filter(exp => exp.status === status);
        }
      }
      
      // If no expenses found, generate mock data
      if (expenses.length === 0) {
        apiLogger.warn('No expenses found for the specified period, using mock data');
        isFromMock = true;
        expenses = generateMockExpenses(parsedStartDate, parsedEndDate);
      }
      
      // Get expense categories with error handling
      let categories: Array<{id: string; name: string; description?: string}> = [];
      try {
        categories = await prisma.expenseCategory.findMany({
          orderBy: {
            name: 'asc'
          }
        });
        apiLogger.info(`Retrieved ${categories.length} expense categories from database`);
      } catch (error) {
        apiLogger.error('Error fetching expense categories:', error);
        // Use mock categories from the adapter's fallback
        categories = mockCategories;
        isFromMock = true;
      }
      
      // Format expenses for response
      const formattedExpenses = expenses.map((expense: any) => ({
        id: expense.id,
        date: format(new Date(expense.date), 'yyyy-MM-dd'),
        formattedDate: format(new Date(expense.date), 'dd MMMM yyyy', { locale: id }),
        reference: expense.reference,
        description: expense.description,
        category: expense.category?.name || 'Unknown',
        categoryId: expense.categoryId,
        amount: expense.amount,
        paymentMethod: expense.paymentMethod,
        status: expense.status,
        createdBy: expense.createdBy?.name || 'System',
        receiptUrl: expense.receiptUrl
      }));
      
      // Calculate stats
      const stats = calculateExpenseStats(formattedExpenses);
      
      // Return response with isFromMock flag
      return res.status(200).json({
        expenses: formattedExpenses,
        categories,
        stats,
        isFromMock
      });
    } catch (error) {
      apiLogger.error('Unexpected error in expense API:', error);
      
      // Generate mock data for fallback
      const parsedStartDate = parseISO(req.query.startDate as string);
      const parsedEndDate = parseISO(req.query.endDate as string);
      
      const mockExpenses = generateMockExpenses(parsedStartDate, parsedEndDate);
      const mockStats = calculateExpenseStats(mockExpenses);
      
      // Filter by category if specified
      let filteredExpenses = mockExpenses;
      if (req.query.category && req.query.category !== 'all') {
        filteredExpenses = mockExpenses.filter(expense => 
          expense.categoryId === req.query.category
        );
      }
      
      // Filter by status if specified
      if (req.query.status && req.query.status !== 'all') {
        filteredExpenses = filteredExpenses.filter(expense => 
          expense.status === req.query.status
        );
      }
      
      return res.status(200).json({
        expenses: filteredExpenses,
        categories: mockCategories,
        stats: mockStats,
        isFromMock: true
      });
    }
  }
  
  // Handle POST request - Create a new expense
  if (req.method === 'POST') {
    try {
      const { date, reference, description, categoryId, amount, paymentMethod } = req.body;
      
      // Validate required fields
      if (!date || !description || !categoryId || !amount) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      
      // Create new expense with error handling
      let expense;
      let isFromMock = false;
      
      try {
        // Prepare data with fallback for user info
        const userName = session?.user?.name || 'System';
        const userId = session?.user?.id || 'default-user';
        
        // Log the attempt to create an expense
        apiLogger.info(`Creating expense: ${description} for ${amount} by ${userName}`);
        
        // Create expense using Sequelize adapter
        expense = await prisma.expense.create({
          data: {
            date: parseISO(date),
            reference: reference || `EXP/${format(parseISO(date), 'yyyyMMdd')}/${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
            description,
            categoryId,
            amount: Number(amount),
            paymentMethod: paymentMethod || 'CASH',
            status: 'PENDING',
            createdById: userId,
          },
          include: {
            category: true,
            createdBy: {
              select: {
                name: true
              }
            }
          }
        });
        
        apiLogger.info(`Successfully created expense with ID: ${expense.id}`);
        
        // Return created expense
        return res.status(201).json({
          id: expense.id,
          date: format(new Date(expense.date), 'yyyy-MM-dd'),
          formattedDate: format(new Date(expense.date), 'dd MMMM yyyy', { locale: id }),
          reference: expense.reference,
          description: expense.description,
          category: expense.category?.name || 'Unknown',
          categoryId: expense.categoryId,
          amount: expense.amount,
          paymentMethod: expense.paymentMethod,
          status: expense.status,
          createdBy: expense.createdBy?.name || userName,
          isFromMock: false
        });
      } catch (dbError) {
        // Log the database error
        apiLogger.error('Error creating expense in database:', dbError);
        isFromMock = true;
      }
      
      // If we reached here with isFromMock=true, it means the database operation failed
      // Generate a mock response instead
      if (isFromMock) {
        // Return mock success response
        const mockDate = date ? parseISO(date) : new Date();
        const mockCategory = mockCategories.find(c => c.id === categoryId) || mockCategories[0];
        
        return res.status(201).json({
          id: `exp_mock_${Date.now()}`,
          date: format(mockDate, 'yyyy-MM-dd'),
          formattedDate: format(mockDate, 'dd MMMM yyyy', { locale: id }),
          reference: reference || `EXP/${format(mockDate, 'yyyyMMdd')}/${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          description: description,
          category: mockCategory.name,
          categoryId: mockCategory.id,
          amount: Number(amount),
          paymentMethod: paymentMethod || 'CASH',
          status: 'PENDING',
          createdBy: session?.user?.name || 'System',
          isFromMock: true
        });
      }
    } catch (error) {
      // Handle any other unexpected errors
      apiLogger.error('Unexpected error creating expense:', error);
      
      // Generate a simple mock response
      const date = req.body?.date ? parseISO(req.body.date) : new Date();
      const category = mockCategories.find(c => c.id === req.body?.categoryId) || mockCategories[0];
      
      return res.status(201).json({
        id: `exp_error_${Date.now()}`,
        date: format(date, 'yyyy-MM-dd'),
        formattedDate: format(date, 'dd MMMM yyyy', { locale: id }),
        reference: req.body?.reference || `EXP/${format(date, 'yyyyMMdd')}/ERR`,
        description: req.body?.description || 'Error created expense',
        category: category.name,
        categoryId: category.id,
        amount: Number(req.body?.amount || 0),
        paymentMethod: req.body?.paymentMethod || 'CASH',
        status: 'ERROR',
        createdBy: 'System',
        isFromMock: true,
        error: 'An unexpected error occurred'
      });
    }
  }
}
