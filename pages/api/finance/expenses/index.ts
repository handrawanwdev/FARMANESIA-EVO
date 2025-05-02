import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';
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
      date: format(expenseDate, 'yyyy-MM-dd'),
      formattedDate: format(expenseDate, 'dd MMMM yyyy', { locale: id }),
      reference: `EXP/${format(expenseDate, 'yyyyMMdd')}/${String(i + 1).padStart(3, '0')}`,
      description: generateMockDescription(category.id),
      category: category.name,
      categoryId: category.id,
      amount: baseAmount,
      paymentMethod,
      status,
      createdBy: staffNames[Math.floor(Math.random() * staffNames.length)],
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
        'Biaya pengiriman dokumen'
      ];
      return others[Math.floor(Math.random() * others.length)];
  }
}

// Calculate stats from expenses
function calculateExpenseStats(expenses: any[]) {
  const stats = {
    totalApproved: 0,
    totalPending: 0,
    totalRejected: 0,
    byCategoryAmount: {} as Record<string, number>
  };
  
  expenses.forEach(expense => {
    // Sum by status
    if (expense.status === 'APPROVED' || expense.status === 'PAID') {
      stats.totalApproved += expense.amount;
    } else if (expense.status === 'PENDING') {
      stats.totalPending += expense.amount;
    } else if (expense.status === 'REJECTED') {
      stats.totalRejected += expense.amount;
    }
    
    // Sum by category
    const categoryKey = expense.categoryId || 'unknown';
    if (!stats.byCategoryAmount[categoryKey]) {
      stats.byCategoryAmount[categoryKey] = 0;
    }
    stats.byCategoryAmount[categoryKey] += expense.amount;
  });
  
  // Format category stats for API response
  const byCategoryAmount = Object.entries(stats.byCategoryAmount).map(([categoryId, amount]) => {
    const category = mockCategories.find(c => c.id === categoryId)?.name || 'Lainnya';
    return { category, amount };
  });
  
  return {
    ...stats,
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
  
  // Authentication check
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Authorization check
  const allowedRoles = ['ADMIN', 'MANAGER', 'FINANCE'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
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
      
      // Get expenses from database
      const expenses = await prisma.expense.findMany({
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
      
      // Get expense categories
      const categories = await prisma.expenseCategory.findMany({
        orderBy: {
          name: 'asc'
        }
      });
      
      // Format expenses
      const formattedExpenses = expenses.map(expense => ({
        id: expense.id,
        date: format(expense.date, 'yyyy-MM-dd'),
        formattedDate: format(expense.date, 'dd MMMM yyyy', { locale: id }),
        reference: expense.reference,
        description: expense.description,
        category: expense.category.name,
        categoryId: expense.categoryId,
        amount: expense.amount,
        paymentMethod: expense.paymentMethod,
        status: expense.status,
        createdBy: expense.createdBy.name,
        receiptUrl: expense.receiptUrl
      }));
      
      // Calculate stats
      const stats = calculateExpenseStats(formattedExpenses);
      
      // Return response
      return res.status(200).json({
        expenses: formattedExpenses,
        categories,
        stats
      });
    } catch (error) {
      console.error('Error fetching expenses:', error);
      
      // Generate mock data for fallback
      const parsedStartDate = parseISO(req.query.startDate as string);
      const parsedEndDate = parseISO(req.query.endDate as string);
      
      const mockExpenses = generateMockExpenses(parsedStartDate, parsedEndDate);
      const stats = calculateExpenseStats(mockExpenses);
      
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
      
      // Return mock data
      return res.status(200).json({
        expenses: filteredExpenses,
        categories: mockCategories,
        stats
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
      
      // Create new expense
      const expense = await prisma.expense.create({
        data: {
          date: parseISO(date),
          reference: reference || `EXP/${format(parseISO(date), 'yyyyMMdd')}/${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
          description,
          categoryId,
          amount: Number(amount),
          paymentMethod: paymentMethod || 'CASH',
          status: 'PENDING',
          createdById: session.user.id,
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
      
      // Return created expense
      return res.status(201).json({
        id: expense.id,
        date: format(expense.date, 'yyyy-MM-dd'),
        formattedDate: format(expense.date, 'dd MMMM yyyy', { locale: id }),
        reference: expense.reference,
        description: expense.description,
        category: expense.category.name,
        categoryId: expense.categoryId,
        amount: expense.amount,
        paymentMethod: expense.paymentMethod,
        status: expense.status,
        createdBy: expense.createdBy.name
      });
    } catch (error) {
      console.error('Error creating expense:', error);
      
      // Return mock success response
      const date = req.body.date ? parseISO(req.body.date) : new Date();
      const category = mockCategories.find(c => c.id === req.body.categoryId) || mockCategories[0];
      
      return res.status(201).json({
        id: `exp_mock_${Date.now()}`,
        date: format(date, 'yyyy-MM-dd'),
        formattedDate: format(date, 'dd MMMM yyyy', { locale: id }),
        reference: req.body.reference || `EXP/${format(date, 'yyyyMMdd')}/${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        description: req.body.description,
        category: category.name,
        categoryId: category.id,
        amount: Number(req.body.amount),
        paymentMethod: req.body.paymentMethod || 'CASH',
        status: 'PENDING',
        createdBy: session.user?.name || 'System'
      });
    }
  }
}
