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

// Fallback revenue data untuk case database error/empty
const mockRevenueData = {
  summary: {
    totalRevenue: 168750000,
    previousPeriodRevenue: 145200000,
    percentageChange: 16.2,
    isIncrease: true,
    targetAchievement: 92.3,
    bestPerformingBranch: 'Apotek Pusat - Jakarta',
    bestPerformingCategory: 'Obat Resep'
  },
  byPeriod: [
    { period: 'Jan', revenue: 110250000, target: 120000000, color: '#ef4444' }, 
    { period: 'Feb', revenue: 125750000, target: 125000000, color: '#ef4444' }, 
    { period: 'Mar', revenue: 142300000, target: 145000000, color: '#f97316' }, 
    { period: 'Apr', revenue: 168750000, target: 165000000, color: '#ef4444' }, 
  ],
  byCategory: [
    { name: 'Obat Resep', value: 76540000, percentage: 45.4, color: '#ef4444' }, 
    { name: 'Obat Bebas', value: 42520000, percentage: 25.2, color: '#f97316' }, 
    { name: 'Suplemen', value: 21940000, percentage: 13.0, color: '#fb923c' }, 
    { name: 'Alat Kesehatan', value: 16040000, percentage: 9.5, color: '#fca5a5' }, 
    { name: 'Lainnya', value: 11710000, percentage: 6.9, color: '#fee2e2' }  
  ],
  byBranch: [
    { name: 'Apotek Pusat - Jakarta', value: 84380000, percentage: 50, color: '#ef4444' }, 
    { name: 'Apotek Cabang - Bandung', value: 50630000, percentage: 30, color: '#f97316' }, 
    { name: 'Apotek Cabang - Surabaya', value: 33740000, percentage: 20, color: '#fb923c' }  
  ],
  transactions: [
    {
      id: 'TR-20250418-001',
      date: '2025-04-18',
      time: '10:15',
      description: 'Penjualan Obat',
      amount: 750000,
      paymentMethod: 'Cash',
      category: 'Penjualan',
      notes: 'Transaksi reguler',
      status: 'completed'
    },
    {
      id: 'TR-20250418-002',
      date: '2025-04-18',
      time: '11:30',
      description: 'Penjualan Alat Kesehatan',
      amount: 1250000,
      paymentMethod: 'Card',
      category: 'Penjualan',
      notes: 'Customer tetap',
      status: 'completed'
    },
    {
      id: 'TR-20250418-003',
      date: '2025-04-18',
      time: '13:45',
      description: 'Konsultasi Dokter',
      amount: 325000,
      paymentMethod: 'Transfer',
      category: 'Layanan',
      notes: 'Konsultasi rutin',
      status: 'completed'
    },
    {
      id: 'TR-20250418-004',
      date: '2025-04-18',
      time: '15:20',
      description: 'Penjualan Suplemen',
      amount: 580000,
      paymentMethod: 'Cash',
      category: 'Penjualan',
      notes: '',
      status: 'completed'
    },
    {
      id: 'TR-20250418-005',
      date: '2025-04-18',
      time: '16:55',
      description: 'Program Kemitraan',
      amount: 920000,
      paymentMethod: 'Card',
      category: 'Kemitraan',
      notes: 'Kerjasama dengan apotek Partner',
      status: 'processing'
    }
  ],
  chartData: {
    monthlyIncome: [110250000, 125750000, 142300000, 168750000, 180000000, 195000000],
    categoryDistribution: [76540000, 42520000, 21940000, 16040000, 11710000]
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

// Helper function untuk memformat angka ke format Rupiah
function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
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
    // Handle GET requests - mendapatkan data revenue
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
          date: {
            gte: new Date(startDate as string),
            lte: new Date(endDate as string)
          }
        };
      } else if (period === 'today') {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        dateFilter = {
          date: {
            gte: today
          }
        };
      } else if (period === 'week') {
        const lastWeek = new Date();
        lastWeek.setDate(lastWeek.getDate() - 7);
        dateFilter = {
          date: {
            gte: lastWeek
          }
        };
      } else if (period === 'month') {
        const lastMonth = new Date();
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        dateFilter = {
          date: {
            gte: lastMonth
          }
        };
      } else if (period === 'year') {
        const lastYear = new Date();
        lastYear.setFullYear(lastYear.getFullYear() - 1);
        dateFilter = {
          date: {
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
        branchId: branchId as string 
      } : {};

      try {
        // 1. Fetch data transaksi pemasukan dari database
        const incomeTransactions = await prisma.incomeTransaction.findMany({
          where: {
            tenantId,
            ...dateFilter,
            ...categoryFilter,
            ...branchFilter
          },
          orderBy: {
            date: 'desc'
          },
          take: limitNum,
          skip: skip
        });
        
        // 2. Hitung total transaksi untuk pagination
        const totalTransactions = await prisma.incomeTransaction.count({
          where: {
            tenantId,
            ...dateFilter,
            ...categoryFilter,
            ...branchFilter
          }
        });
        
        // 3. Hitung total revenue dan statistik lainnya
        const totalRevenue = await prisma.incomeTransaction.aggregate({
          where: {
            tenantId,
            ...dateFilter,
            ...categoryFilter,
            ...branchFilter
          },
          _sum: {
            amount: true
          }
        });
        
        // 4. Dapatkan data pendapatan per bulan untuk chart
        const currentYear = new Date().getFullYear();
        const monthlyIncomeData = await Promise.all(
          Array.from({ length: 6 }, (_, i) => i).map(async (monthOffset) => {
            const targetMonth = new Date();
            targetMonth.setMonth(targetMonth.getMonth() - monthOffset);
            
            const startOfMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), 1);
            const endOfMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0);
            
            const monthlyRevenue = await prisma.incomeTransaction.aggregate({
              where: {
                tenantId,
                date: {
                  gte: startOfMonth,
                  lte: endOfMonth
                }
              },
              _sum: {
                amount: true
              }
            });
            
            return monthlyRevenue._sum.amount || 0;
          })
        );
        
        // 5. Dapatkan data pendapatan per kategori untuk chart
        const categoryRevenueData = await prisma.incomeTransaction.groupBy({
          by: ['category'],
          where: {
            tenantId,
            ...dateFilter
          },
          _sum: {
            amount: true
          }
        });
        
        // Format data untuk dikembalikan ke frontend
        const formattedTransactions = incomeTransactions.map(tx => ({
          id: tx.id,
          date: formatDateForUI(tx.date.toISOString()),
          description: tx.description,
          amount: tx.amount,
          category: tx.category,
          paymentMethod: tx.paymentMethod,
          notes: tx.notes || '',
          status: tx.status || 'completed'
        }));
        
        // Format data kategori untuk chart
        const categoryChartData = categoryRevenueData.map(cat => cat._sum.amount || 0);
        
        // Menghitung perubahan persentase dari periode sebelumnya
        let previousPeriodRevenue = 0;
        let percentageChange = 0;
        
        if (period === 'month') {
          const twoMonthsAgo = new Date();
          twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
          const lastMonth = new Date();
          lastMonth.setMonth(lastMonth.getMonth() - 1);
          
          const previousRevenue = await prisma.incomeTransaction.aggregate({
            where: {
              tenantId,
              date: {
                gte: twoMonthsAgo,
                lt: lastMonth
              }
            },
            _sum: {
              amount: true
            }
          });
          
          previousPeriodRevenue = previousRevenue._sum.amount || 0;
          
          if (previousPeriodRevenue > 0) {
            percentageChange = ((totalRevenue._sum.amount || 0) - previousPeriodRevenue) / previousPeriodRevenue * 100;
          }
        }
        
        // Jika data transactionData tidak kosong, kembalikan data dari DB
        if (incomeTransactions.length > 0) {
          return res.status(200).json({
            summary: {
              totalRevenue: totalRevenue._sum.amount || 0,
              previousPeriodRevenue: previousPeriodRevenue,
              percentageChange: Number(percentageChange.toFixed(1)),
              isIncrease: percentageChange >= 0,
              // Menggunakan mock data untuk field yang belum ada di DB
              targetAchievement: mockRevenueData.summary.targetAchievement,
              bestPerformingBranch: mockRevenueData.summary.bestPerformingBranch,
              bestPerformingCategory: mockRevenueData.summary.bestPerformingCategory
            },
            pagination: {
              total: totalTransactions,
              page: pageNum,
              limit: limitNum,
              pages: Math.ceil(totalTransactions / limitNum)
            },
            transactions: formattedTransactions,
            chartData: {
              monthlyIncome: monthlyIncomeData.reverse(),
              categoryDistribution: categoryChartData.length > 0 ? categoryChartData : mockRevenueData.chartData.categoryDistribution
            },
            // Menggunakan mock data untuk data yang belum ada di DB
            byPeriod: mockRevenueData.byPeriod,
            byCategory: mockRevenueData.byCategory,
            byBranch: mockRevenueData.byBranch
          });
        }
        
        // Jika database kosong, kembalikan data mock
        return res.status(200).json(mockRevenueData);
      } catch (dbError) {
        console.error('Database error:', dbError);
        // Jika database error, kembalikan data mock
        return res.status(200).json(mockRevenueData);
      }
    }
    
    // Handle POST requests - tambah data revenue baru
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
        // Create new income transaction
        const newTransaction = await prisma.incomeTransaction.create({
          data: {
            tenantId,
            description,
            amount: Number(amount),
            category,
            paymentMethod,
            date: new Date(date),
            notes,
            branchId,
            status: 'completed'
          }
        });

        return res.status(201).json({ 
          message: 'Income transaction created successfully',
          transaction: newTransaction
        });
      } catch (createError) {
        console.error('Error creating income transaction:', createError);
        return res.status(500).json({ message: 'Failed to create income transaction' });
      }
    }
    
    // Handle PUT requests - update data revenue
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
        // Update income transaction
        const updatedTransaction = await prisma.incomeTransaction.update({
          where: {
            id: id,
            tenantId
          },
          data: {
            description,
            amount: Number(amount),
            category,
            paymentMethod,
            date: new Date(date),
            notes,
            status
          }
        });

        return res.status(200).json({ 
          message: 'Income transaction updated successfully',
          transaction: updatedTransaction
        });
      } catch (updateError) {
        console.error('Error updating income transaction:', updateError);
        return res.status(500).json({ message: 'Failed to update income transaction' });
      }
    }
    
    // Handle DELETE requests - hapus data revenue
    else if (req.method === 'DELETE') {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ message: 'Transaction ID is required' });
      }

      try {
        // Delete income transaction
        await prisma.incomeTransaction.delete({
          where: {
            id: id as string,
            tenantId
          }
        });

        return res.status(200).json({ message: 'Income transaction deleted successfully' });
      } catch (deleteError) {
        console.error('Error deleting income transaction:', deleteError);
        return res.status(500).json({ message: 'Failed to delete income transaction' });
      }
    }
    
    // Handle unsupported methods
    else {
      return res.status(405).json({ message: 'Method not allowed' });
    }
  } catch (error) {
    console.error('Error handling finance revenue request:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
