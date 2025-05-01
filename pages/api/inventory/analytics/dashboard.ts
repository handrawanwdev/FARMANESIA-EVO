import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import prisma from '@/lib/prisma';

// Mock data
const mockStockSummary = {
  totalItems: 42,
  totalValue: 25600000,
  lowStock: 6,
  criticalStock: 2
};

const mockTopDrugs = [
  { name: 'Paracetamol 500mg', count: 120, value: 600000 },
  { name: 'Amoxicillin 500mg', count: 85, value: 1275000 },
  { name: 'Omeprazole 20mg', count: 65, value: 1300000 },
  { name: 'Cetirizine 10mg', count: 45, value: 360000 },
  { name: 'Metformin 500mg', count: 40, value: 560000 }
];

const mockStockAlerts = [
  { id: 'DRUG001', name: 'Paracetamol 500mg', currentStock: 15, minStock: 20, status: 'LOW' },
  { id: 'DRUG003', name: 'Omeprazole 20mg', currentStock: 5, minStock: 15, status: 'CRITICAL' },
  { id: 'DRUG007', name: 'Ibuprofen 400mg', currentStock: 8, minStock: 15, status: 'LOW' },
  { id: 'DRUG010', name: 'Ambroxol 30mg', currentStock: 3, minStock: 10, status: 'CRITICAL' }
];

const mockMonthlyUsage = [
  { month: 'Jan', prescriptions: 45, items: 120 },
  { month: 'Feb', prescriptions: 52, items: 156 },
  { month: 'Mar', prescriptions: 48, items: 130 },
  { month: 'Apr', prescriptions: 70, items: 210 },
  { month: 'May', prescriptions: 65, items: 195 }
];

const mockCategoryDistribution = [
  { name: 'Analgesik', value: 30 },
  { name: 'Antibiotik', value: 25 },
  { name: 'Antihipertensi', value: 15 },
  { name: 'Antidiabetes', value: 10 },
  { name: 'Vitamin', value: 10 },
  { name: 'Lainnya', value: 10 }
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Cek metode request
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Cek autentikasi
  const session = await getSession({ req });
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  // Cek role yang diizinkan
  const allowedRoles = ['ADMIN', 'PHARMACIST', 'INVENTORY_MANAGER'];
  if (!allowedRoles.includes(session.user?.role as string)) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    // Coba akses database untuk data dashboard
    const stockSummary = await getStockSummary();
    const topDrugs = await getTopDrugsData();
    const stockAlerts = await getStockAlerts();
    const monthlyUsage = await getMonthlyUsageData();
    const categoryDistribution = await getCategoryDistribution();

    // Kirim respons dengan data lengkap
    return res.status(200).json({
      stockSummary,
      topDrugs,
      stockAlerts,
      monthlyUsage,
      categoryDistribution,
      isLive: true // Menandakan ini data live, bukan mock
    });
  } catch (error) {
    console.error('Dashboard data error:', error);
    
    // Fallback ke mock data jika terjadi error
    return res.status(200).json({
      stockSummary: mockStockSummary,
      topDrugs: mockTopDrugs,
      stockAlerts: mockStockAlerts,
      monthlyUsage: mockMonthlyUsage,
      categoryDistribution: mockCategoryDistribution,
      isLive: false // Menandakan ini data mock, bukan live
    });
  }
}

// Function untuk mendapatkan ringkasan stok
async function getStockSummary() {
  try {
    // Contoh query dengan prisma (sesuaikan dengan model dan kebutuhan aktual)
    const totalItems = await prisma.drug.count();
    
    const totalValueResult = await prisma.drugInventory.aggregate({
      _sum: {
        currentPrice: true
      }
    });
    const totalValue = totalValueResult._sum.currentPrice || 0;
    
    // Hitung item dengan stok rendah dan kritis
    const lowStockThreshold = 20; // Threshold untuk stok rendah (contoh)
    const criticalStockThreshold = 10; // Threshold untuk stok kritis (contoh)
    
    const lowStockCount = await prisma.drugInventory.count({
      where: {
        currentStock: {
          gt: criticalStockThreshold,
          lte: lowStockThreshold
        }
      }
    });
    
    const criticalStockCount = await prisma.drugInventory.count({
      where: {
        currentStock: {
          lte: criticalStockThreshold
        }
      }
    });
    
    return {
      totalItems,
      totalValue,
      lowStock: lowStockCount,
      criticalStock: criticalStockCount
    };
  } catch (error) {
    console.error('Stock summary error:', error);
    throw error;
  }
}

// Function untuk mendapatkan data 5 obat teratas
async function getTopDrugsData() {
  try {
    // Contoh query untuk mendapatkan 5 obat yang paling sering digunakan dalam resep
    const topDrugs = await prisma.prescriptionItem.groupBy({
      by: ['drugId'],
      _count: {
        _all: true
      },
      orderBy: {
        _count: {
          _all: 'desc'
        }
      },
      take: 5
    });
    
    // Ambil detail obat untuk setiap ID
    const drugDetails = await Promise.all(
      topDrugs.map(async (item) => {
        const drug = await prisma.drug.findUnique({
          where: { id: item.drugId },
          include: {
            inventory: true
          }
        });
        
        return {
          name: drug?.name || 'Unknown Drug',
          count: item._count._all,
          value: (drug?.inventory?.currentPrice || 0) * item._count._all
        };
      })
    );
    
    return drugDetails;
  } catch (error) {
    console.error('Top drugs error:', error);
    throw error;
  }
}

// Function untuk mendapatkan alert stok rendah dan kritis
async function getStockAlerts() {
  try {
    const lowStockThreshold = 20; // Threshold untuk stok rendah (contoh)
    const criticalStockThreshold = 10; // Threshold untuk stok kritis (contoh)
    
    // Ambil data obat dengan stok rendah atau kritis
    const alertDrugs = await prisma.drug.findMany({
      where: {
        inventory: {
          currentStock: {
            lte: lowStockThreshold
          }
        }
      },
      include: {
        inventory: true
      },
      orderBy: {
        inventory: {
          currentStock: 'asc'
        }
      }
    });
    
    // Format data untuk tampilan UI
    return alertDrugs.map(drug => ({
      id: drug.id,
      name: drug.name,
      currentStock: drug.inventory?.currentStock || 0,
      minStock: drug.inventory?.minStockLevel || lowStockThreshold,
      status: (drug.inventory?.currentStock || 0) <= criticalStockThreshold ? 'CRITICAL' : 'LOW'
    }));
  } catch (error) {
    console.error('Stock alerts error:', error);
    throw error;
  }
}

// Function untuk mendapatkan data penggunaan bulanan
async function getMonthlyUsageData() {
  try {
    // Ambil data 5 bulan terakhir
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 5);
    startDate.setDate(1); // Mulai dari tanggal 1
    
    // Dapatkan data jumlah resep dan jumlah item obat per bulan
    const monthlyData = await prisma.prescription.groupBy({
      by: [
        {
          month: {
            datepart: 'month',
            date: 'createdAt'
          }
        },
        {
          year: {
            datepart: 'year',
            date: 'createdAt'
          }
        }
      ],
      _count: {
        id: true
      },
      where: {
        createdAt: {
          gte: startDate
        }
      },
      orderBy: [
        {
          year: {
            datepart: 'year',
            date: 'createdAt'
          }
        },
        {
          month: {
            datepart: 'month',
            date: 'createdAt'
          }
        }
      ]
    });
    
    // Dapatkan juga jumlah item obat untuk setiap bulan
    const monthlyItems = await prisma.prescriptionItem.groupBy({
      by: [
        {
          month: {
            datepart: 'month',
            date: 'createdAt'
          }
        },
        {
          year: {
            datepart: 'year',
            date: 'createdAt'
          }
        }
      ],
      _count: {
        id: true
      },
      where: {
        createdAt: {
          gte: startDate
        }
      },
      orderBy: [
        {
          year: {
            datepart: 'year',
            date: 'createdAt'
          }
        },
        {
          month: {
            datepart: 'month',
            date: 'createdAt'
          }
        }
      ]
    });
    
    // Gabungkan dan format data
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const formattedData = monthlyData.map(item => {
      const monthIndex = item.month - 1;
      const itemsData = monthlyItems.find(
        i => i.month === item.month && i.year === item.year
      );
      
      return {
        month: monthNames[monthIndex],
        year: item.year,
        prescriptions: item._count.id,
        items: itemsData?._count.id || 0
      };
    });
    
    return formattedData;
  } catch (error) {
    console.error('Monthly usage error:', error);
    throw error;
  }
}

// Function untuk mendapatkan distribusi kategori obat
async function getCategoryDistribution() {
  try {
    // Ambil jumlah obat per kategori
    const categoryData = await prisma.drug.groupBy({
      by: ['category'],
      _count: {
        _all: true
      },
      orderBy: {
        _count: {
          _all: 'desc'
        }
      }
    });
    
    // Hitung total obat
    const totalDrugs = await prisma.drug.count();
    
    // Format data untuk diagram
    return categoryData.map(item => ({
      name: item.category || 'Lainnya',
      value: Math.round((item._count._all / totalDrugs) * 100)
    }));
  } catch (error) {
    console.error('Category distribution error:', error);
    throw error;
  }
}
