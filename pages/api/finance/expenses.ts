import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import prisma from '@/lib/prismaClient';

// Temporary auth options mock to avoid import issues
const authOptions = {
  callbacks: {
    session: ({ session, token }: any) => ({
      ...session,
      user: {
        ...session.user,
        id: token?.sub,
        tenantId: 'default-tenant'
      }
    })
  }
};

// Fallback expense data untuk case database error/empty
const mockExpenseData = {
  summary: {
    totalExpenses: 41900000,
    previousPeriodExpenses: 38500000,
    percentageChange: 8.8,
    isIncrease: true,
    largestCategory: 'Pembelian Produk',
    largestExpense: 'Pembelian Stok Obat'
  },
  byPeriod: [
    { period: 'Jan', expenses: 22300000, budget: 25000000, color: '#f97316' }, 
    { period: 'Feb', expenses: 25100000, budget: 25000000, color: '#f97316' }, 
    { period: 'Mar', expenses: 24500000, budget: 26000000, color: '#f97316' }, 
    { period: 'Apr', expenses: 27800000, budget: 28000000, color: '#f97316' }, 
    { period: 'Mei', expenses: 26200000, budget: 28000000, color: '#f97316' }, 
    { period: 'Jun', expenses: 28300000, budget: 30000000, color: '#f97316' }, 
  ],
  byCategory: [
    { name: 'Pembelian Produk', value: 12500000, percentage: 30.0, color: '#f97316' }, 
    { name: 'Gaji', value: 10700000, percentage: 25.6, color: '#fb923c' }, 
    { name: 'Operasional', value: 4150000, percentage: 9.9, color: '#fdba74' }, 
    { name: 'Pembelian Aset', value: 5500000, percentage: 13.1, color: '#ffedd5' }, 
    { name: 'Marketing', value: 3300000, percentage: 7.8, color: '#fed7aa' }, 
    { name: 'Pajak', value: 4500000, percentage: 10.7, color: '#fff7ed' }, 
    { name: 'Maintenance', value: 1250000, percentage: 2.9, color: '#ffedd5' }, 
  ],
  transactions: [
    {
      id: "EXP-001", 
      date: "27 Mar 2025", 
      description: "Pembelian Stok Obat", 
      amount: 8500000, 
      category: "Pembelian Produk", 
      paymentMethod: "Transfer",
      notes: "Restock obat bulanan",
      status: "completed"
    },
    {
      id: "EXP-002", 
      date: "25 Mar 2025", 
      description: "Gaji Karyawan", 
      amount: 7200000, 
      category: "Gaji", 
      paymentMethod: "Transfer",
      notes: "Gaji karyawan bulan Maret",
      status: "completed"
    },
    {
      id: "EXP-003", 
      date: "24 Mar 2025", 
      description: "Biaya Internet", 
      amount: 750000, 
      category: "Operasional", 
      paymentMethod: "Transfer",
      notes: "Layanan internet 100 Mbps",
      status: "completed"
    },
    {
      id: "EXP-004", 
      date: "22 Mar 2025", 
      description: "Iklan Facebook", 
      amount: 500000, 
      category: "Marketing", 
      paymentMethod: "Card",
      notes: "Kampanye iklan promo vitamin",
      status: "completed"
    },
    {
      id: "EXP-005", 
      date: "20 Mar 2025", 
      description: "Biaya Listrik", 
      amount: 1250000, 
      category: "Operasional", 
      paymentMethod: "Transfer",
      notes: "Tagihan PLN bulan Maret",
      status: "completed"
    }
  ],
  chartData: {
    monthlyExpenses: [22300000, 25100000, 24500000, 27800000, 26200000, 28300000],
    categoryDistribution: [12500000, 10700000, 4150000, 5500000, 3300000, 4500000, 1250000]
  }
};

// Helper function untuk mengubah format tanggal database ke format UI
function formatDateForUI(dateString: string): string {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(date);
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Get session untuk autentikasi
  const session = await getServerSession(req, res, authOptions);
  
  // Uncomment untuk production untuk mengaktifkan autentikasi
  // if (!session) {
  //   return res.status(401).json({ message: 'Unauthorized' });
  // }

  // Tentukan tenant ID (default atau dari session)
  const tenantId = session?.user?.tenantId || 'default-tenant';
  
  try {
    // Handle GET requests - mendapatkan data expense
    if (req.method === 'GET') {
      // Get query parameters
      const { 
        period = 'month', 
        branchId = 'all', 
        startDate, 
        endDate, 
        category = 'all',
        limit = 100,
        page = 1
      } = req.query;
      
      // Parse limit dan page ke number untuk pagination
      const limitNum = Number(limit);
      const pageNum = Number(page);
      const skip = (pageNum - 1) * limitNum;

      // Set date filter berdasarkan period
      let dateFilter: any = {};
      if (startDate && endDate) {
        dateFilter = {
          transactionDate: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string)
          }
        };
      } else if (period === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dateFilter = {
          transactionDate: {
            gte: today
          }
        };
      } else if (period === 'week') {
        const lastWeek = new Date();
        lastWeek.setDate(lastWeek.getDate() - 7);
        dateFilter = {
          transactionDate: {
            gte: lastWeek
          }
        };
      } else if (period === 'month') {
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        dateFilter = {
          transactionDate: {
            gte: lastMonth
          }
        };
      } else if (period === 'year') {
        const lastYear = new Date();
        lastYear.setFullYear(lastYear.getFullYear() - 1);
        dateFilter = {
          transactionDate: {
            gte: lastYear
          }
        };
      }

      // Set category filter jika ada
      const categoryFilter = category !== 'all' ? { 
        category: category as string 
      } : {};
      
      // Set branch filter jika ada
      const branchFilter = branchId !== 'all' ? { 
        branch: branchId as string 
      } : {};

      try {
        // 1. Fetch data transaksi pengeluaran dari database
        const expenseTransactions = await prisma.financeTransaction.findMany({
          where: {
            tenantId,
            type: "expense",
            ...dateFilter,
            ...categoryFilter,
            ...branchFilter
          },
          orderBy: {
            transactionDate: 'desc'
          },
          take: limitNum,
          skip: skip
        });
        
        // 2. Hitung total transaksi untuk pagination
        const totalTransactions = await prisma.financeTransaction.count({
          where: {
            tenantId,
            type: "expense",
            ...dateFilter,
            ...categoryFilter,
            ...branchFilter
          }
        });
        
        // 3. Hitung total expenses dan statistik lainnya
        const totalExpenses = await prisma.financeTransaction.aggregate({
          where: {
            tenantId,
            type: "expense",
            ...dateFilter,
            ...categoryFilter,
            ...branchFilter
          },
          _sum: {
            amount: true
          }
        });
        
        // 4. Dapatkan data pengeluaran per bulan untuk chart
        const currentYear = new Date().getFullYear();
        const monthlyExpenseData = await Promise.all(
          Array.from({ length: 6 }, (_, i) => i).map(async (monthOffset) => {
            const targetMonth = new Date();
            targetMonth.setMonth(targetMonth.getMonth() - monthOffset);
            
            const startOfMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), 1);
            const endOfMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0);
            
            const monthlyExpense = await prisma.financeTransaction.aggregate({
              where: {
                tenantId,
                type: "expense",
                transactionDate: {
                  gte: startOfMonth,
                  lte: endOfMonth
                }
              },
              _sum: {
                amount: true
              }
            });
            
            return monthlyExpense._sum.amount || 0;
          })
        );
        
        // 5. Dapatkan data pengeluaran per kategori untuk chart
        const categoryExpenseData = await prisma.financeTransaction.groupBy({
          by: ['category'],
          where: {
            tenantId,
            type: "expense",
            ...dateFilter
          },
          _sum: {
            amount: true
          }
        });
        
        // Format data untuk dikembalikan ke frontend
        const formattedTransactions = expenseTransactions.map(tx => ({
          id: tx.id,
          date: formatDateForUI(tx.transactionDate.toISOString()),
          description: tx.description,
          amount: tx.amount,
          category: tx.category,
          paymentMethod: tx.paymentMethod,
          notes: tx.notes || '',
          status: tx.status || 'completed'
        }));
        
        // Format data kategori untuk chart
        const categoryChartData = categoryExpenseData.map(cat => cat._sum.amount || 0);
        
        // Menghitung perubahan persentase dari periode sebelumnya
        let previousPeriodExpenses = 0;
        let percentageChange = 0;
        
        if (period === 'month') {
          const twoMonthsAgo = new Date();
          twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
          const lastMonth = new Date();
          lastMonth.setMonth(lastMonth.getMonth() - 1);
          
          const previousExpenses = await prisma.financeTransaction.aggregate({
            where: {
              tenantId,
              type: "expense",
              transactionDate: {
                gte: twoMonthsAgo,
                lt: lastMonth
              }
            },
            _sum: {
              amount: true
            }
          });
          
          previousPeriodExpenses = previousExpenses._sum.amount || 0;
          
          if (previousPeriodExpenses > 0) {
            percentageChange = ((totalExpenses._sum.amount || 0) - previousPeriodExpenses) / previousPeriodExpenses * 100;
          }
        }
        
        // Jika data transactionData tidak kosong, kembalikan data dari DB
        if (expenseTransactions.length > 0) {
          return res.status(200).json({
            summary: {
              totalExpenses: totalExpenses._sum.amount || 0,
              previousPeriodExpenses: previousPeriodExpenses,
              percentageChange: Number(percentageChange.toFixed(1)),
              isIncrease: percentageChange >= 0,
              // Menggunakan mock data untuk field yang belum ada di DB
              largestCategory: mockExpenseData.summary.largestCategory,
              largestExpense: mockExpenseData.summary.largestExpense
            },
            pagination: {
              total: totalTransactions,
              page: pageNum,
              limit: limitNum,
              pages: Math.ceil(totalTransactions / limitNum)
            },
            transactions: formattedTransactions,
            chartData: {
              monthlyExpenses: monthlyExpenseData.reverse(),
              categoryDistribution: categoryChartData.length > 0 ? categoryChartData : mockExpenseData.chartData.categoryDistribution
            },
            // Menggunakan mock data untuk data yang belum ada di DB
            byPeriod: mockExpenseData.byPeriod,
            byCategory: mockExpenseData.byCategory
          });
        }
        
        // Jika database kosong, kembalikan data mock
        return res.status(200).json(mockExpenseData);
      } catch (dbError) {
        console.error('Database error:', dbError);
        // Jika database error, kembalikan data mock
        return res.status(200).json(mockExpenseData);
      }
    }
    
    // Handle POST requests - tambah data expense baru
    else if (req.method === 'POST') {
      const { 
        description, 
        amount, 
        category, 
        paymentMethod, 
        date, 
        notes = '',
        branchId = 'branch-1'
      } = req.body;

      // Validasi input
      if (!description || !amount || !category || !paymentMethod || !date) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      try {
        // Create new expense transaction
        const newTransaction = await prisma.financeTransaction.create({
          data: {
            tenantId,
            description,
            amount: Number(amount),
            type: "expense", // Penting! Ini untuk membedakan dengan transaksi income
            category,
            paymentMethod,
            transactionDate: new Date(date), // Perhatikan nama field sesuai skema: transactionDate bukan date
            notes,
            branch: branchId, // Perhatikan nama field sesuai skema: branch bukan branchId
            status: 'completed'
          }
        });

        return res.status(201).json({ 
          message: 'Expense transaction created successfully',
          transaction: newTransaction
        });
      } catch (createError) {
        console.error('Error creating expense transaction:', createError);
        return res.status(500).json({ message: 'Failed to create expense transaction' });
      }
    }
    
    // Handle PUT requests - update data expense
    else if (req.method === 'PUT') {
      const { 
        id,
        description, 
        amount, 
        category, 
        paymentMethod, 
        date, 
        notes = '',
        status = 'completed'
      } = req.body;

      // Validasi input
      if (!id || !description || !amount || !category || !paymentMethod || !date) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      try {
        // Update expense transaction
        const updatedTransaction = await prisma.financeTransaction.update({
          where: {
            id: id,
            tenantId,
            type: "expense" // Penting untuk memastikan hanya update expense
          },
          data: {
            description,
            amount: Number(amount),
            category,
            paymentMethod,
            transactionDate: new Date(date), // Perhatikan nama field: transactionDate
            notes,
            status
          }
        });

        return res.status(200).json({ 
          message: 'Expense transaction updated successfully',
          transaction: updatedTransaction
        });
      } catch (updateError) {
        console.error('Error updating expense transaction:', updateError);
        return res.status(500).json({ message: 'Failed to update expense transaction' });
      }
    }
    
    // Handle DELETE requests - hapus data expense
    else if (req.method === 'DELETE') {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ message: 'Transaction ID is required' });
      }

      try {
        // Delete expense transaction
        await prisma.financeTransaction.delete({
          where: {
            id: id as string,
            tenantId,
            type: "expense" // Penting untuk memastikan hanya delete expense
          }
        });

        return res.status(200).json({ message: 'Expense transaction deleted successfully' });
      } catch (deleteError) {
        console.error('Error deleting expense transaction:', deleteError);
        return res.status(500).json({ message: 'Failed to delete expense transaction' });
      }
    }
    
    // Handle unsupported methods
    else {
      return res.status(405).json({ message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error handling finance expense request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
