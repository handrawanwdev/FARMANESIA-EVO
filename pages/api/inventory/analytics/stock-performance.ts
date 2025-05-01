import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';

const prisma = new PrismaClient();

// Mock data untuk fallback
const mockStockPerformance = {
  stockTurnoverRate: {
    overall: 4.2,
    byCategory: [
      { category: 'Antibiotik', rate: 5.7 },
      { category: 'Analgesik', rate: 4.9 },
      { category: 'Vitamin', rate: 3.8 },
      { category: 'Kosmetik', rate: 2.9 },
      { category: 'OTC', rate: 4.5 }
    ],
    historicalData: [
      { month: 'Jan', rate: 3.9 },
      { month: 'Feb', rate: 4.0 },
      { month: 'Mar', rate: 4.1 },
      { month: 'Apr', rate: 4.3 },
      { month: 'May', rate: 4.2 }
    ]
  },
  inventoryHealth: {
    totalProducts: 1547,
    lowStock: 68,
    outOfStock: 12,
    expiringWithin30Days: 23,
    expired: 5,
    optimalStock: 1439
  },
  topPerformingProducts: [
    { id: 'PRD001', name: 'Paracetamol 500mg', turnoverRate: 8.3, profitMargin: 32.5, stockLevel: 'Optimal' },
    { id: 'PRD045', name: 'Amoxicillin 500mg', turnoverRate: 7.5, profitMargin: 35.8, stockLevel: 'Optimal' },
    { id: 'PRD112', name: 'Vitamin C 1000mg', turnoverRate: 6.9, profitMargin: 40.2, stockLevel: 'Optimal' },
    { id: 'PRD078', name: 'Antasida Tablet', turnoverRate: 6.1, profitMargin: 28.7, stockLevel: 'Low' },
    { id: 'PRD234', name: 'Cetrizine 10mg', turnoverRate: 5.8, profitMargin: 31.2, stockLevel: 'Optimal' }
  ],
  poorPerformingProducts: [
    { id: 'PRD987', name: 'Vitamin E 400 IU', turnoverRate: 0.8, profitMargin: 25.4, stockLevel: 'Overstocked', daysInInventory: 145 },
    { id: 'PRD654', name: 'Krim Anti Jerawat', turnoverRate: 1.1, profitMargin: 18.7, stockLevel: 'Overstocked', daysInInventory: 123 },
    { id: 'PRD432', name: 'Suplemen Sendi', turnoverRate: 1.3, profitMargin: 22.1, stockLevel: 'Overstocked', daysInInventory: 110 },
    { id: 'PRD876', name: 'Minyak Telon 60ml', turnoverRate: 1.5, profitMargin: 15.9, stockLevel: 'Overstocked', daysInInventory: 98 },
    { id: 'PRD543', name: 'Sirup Batuk Herbal', turnoverRate: 1.8, profitMargin: 20.3, stockLevel: 'Overstocked', daysInInventory: 85 }
  ],
  stockMovementTrend: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    inflow: [245, 312, 278, 329, 301],
    outflow: [230, 285, 301, 315, 290]
  },
  isLive: false
};

async function getStockPerformanceFromDatabase() {
  try {
    // Ambil data turnover rate
    const totalCostOfGoodsSold = await prisma.sale.aggregate({
      _sum: { totalCost: true }
    });
    
    const averageInventoryValue = await prisma.product.aggregate({
      _avg: { inventoryValue: true },
      _count: true
    });
    
    const totalProducts = averageInventoryValue._count;
    const costOfGoodsSold = totalCostOfGoodsSold._sum.totalCost || 0;
    const avgInventoryValue = (averageInventoryValue._avg.inventoryValue || 0) * totalProducts;
    
    const overallTurnoverRate = avgInventoryValue > 0 ? costOfGoodsSold / avgInventoryValue : 0;
    
    // Ambil data turnover rate berdasarkan kategori
    const categories = await prisma.productCategory.findMany({
      select: { id: true, name: true }
    });
    
    const turnoverByCategory = [];
    for (const category of categories) {
      const categorySales = await prisma.sale.aggregate({
        _sum: { totalCost: true },
        where: {
          product: {
            categoryId: category.id
          }
        }
      });
      
      const categoryInventory = await prisma.product.aggregate({
        _sum: { inventoryValue: true },
        where: {
          categoryId: category.id
        }
      });
      
      const categoryCostOfGoods = categorySales._sum.totalCost || 0;
      const categoryAvgInventory = categoryInventory._sum.inventoryValue || 0;
      
      const turnoverRate = categoryAvgInventory > 0 ? categoryCostOfGoods / categoryAvgInventory : 0;
      
      turnoverByCategory.push({
        category: category.name,
        rate: turnoverRate
      });
    }
    
    // Ambil data historical turnover
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const months = Array.from({ length: 5 }, (_, i) => {
      const monthIndex = currentDate.getMonth() - 4 + i;
      // Mengatasi month index negative (tahun sebelumnya)
      return monthIndex < 0 ? { month: monthIndex + 12, year: currentYear - 1 } : { month: monthIndex, year: currentYear };
    });
    
    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const historicalTurnover = [];
    
    for (const { month, year } of months) {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      const monthlySales = await prisma.sale.aggregate({
        _sum: { totalCost: true },
        where: {
          saleDate: {
            gte: startDate,
            lte: endDate
          }
        }
      });
      
      const monthlyInventory = await prisma.inventory.findFirst({
        where: {
          recordDate: {
            gte: startDate,
            lte: endDate
          }
        },
        orderBy: {
          recordDate: 'desc'
        },
        select: {
          totalValue: true
        }
      });
      
      const monthlyCostOfGoods = monthlySales._sum.totalCost || 0;
      const monthlyAvgInventory = monthlyInventory?.totalValue || 0;
      
      const turnoverRate = monthlyAvgInventory > 0 ? monthlyCostOfGoods / monthlyAvgInventory : 0;
      
      historicalTurnover.push({
        month: monthLabels[month],
        rate: turnoverRate
      });
    }
    
    // Ambil data inventory health
    const totalProductCount = await prisma.product.count();
    
    const lowStockCount = await prisma.product.count({
      where: {
        currentStock: {
          lte: prisma.product.fields.minimumStock
        },
        currentStock: {
          gt: 0
        }
      }
    });
    
    const outOfStockCount = await prisma.product.count({
      where: {
        currentStock: 0
      }
    });
    
    const currentDate30DaysAhead = new Date();
    currentDate30DaysAhead.setDate(currentDate30DaysAhead.getDate() + 30);
    
    const expiringCount = await prisma.productBatch.count({
      where: {
        expiryDate: {
          lte: currentDate30DaysAhead,
          gt: currentDate
        }
      },
      distinct: ['productId']
    });
    
    const expiredCount = await prisma.productBatch.count({
      where: {
        expiryDate: {
          lte: currentDate
        }
      },
      distinct: ['productId']
    });
    
    const optimalStockCount = totalProductCount - lowStockCount - outOfStockCount;
    
    // Ambil top performing products
    const topProducts = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        currentStock: true,
        minimumStock: true,
        maximumStock: true,
        profitMargin: true,
        sales: {
          select: {
            quantity: true,
            unitPrice: true,
            saleDate: true
          },
          orderBy: {
            saleDate: 'desc'
          },
          take: 30 // Ambil 30 hari terakhir penjualan
        }
      },
      take: 5,
      orderBy: {
        sales: {
          _count: 'desc'
        }
      }
    });
    
    const topPerformingProducts = topProducts.map(product => {
      // Hitung turnover rate berdasarkan 30 hari penjualan
      const totalSales = product.sales.reduce((sum, sale) => sum + (sale.quantity * sale.unitPrice), 0);
      const inventoryValue = (product.currentStock * product.sales[0]?.unitPrice) || 0;
      const turnoverRate = inventoryValue > 0 ? totalSales / inventoryValue : 0;
      
      // Tentukan stock level
      let stockLevel = 'Optimal';
      if (product.currentStock <= product.minimumStock && product.currentStock > 0) {
        stockLevel = 'Low';
      } else if (product.currentStock === 0) {
        stockLevel = 'Out of Stock';
      } else if (product.currentStock > product.maximumStock) {
        stockLevel = 'Overstocked';
      }
      
      return {
        id: product.id,
        name: product.name,
        turnoverRate,
        profitMargin: product.profitMargin,
        stockLevel
      };
    });
    
    // Ambil poor performing products
    const poorProducts = await prisma.product.findMany({
      select: {
        id: true,
        name: true,
        currentStock: true,
        minimumStock: true,
        maximumStock: true,
        profitMargin: true,
        lastRestockDate: true,
        sales: {
          select: {
            quantity: true,
            unitPrice: true,
            saleDate: true
          },
          orderBy: {
            saleDate: 'desc'
          },
          take: 30 // Ambil 30 hari terakhir penjualan
        }
      },
      take: 5,
      orderBy: {
        sales: {
          _count: 'asc'
        }
      }
    });
    
    const poorPerformingProducts = poorProducts.map(product => {
      // Hitung turnover rate berdasarkan 30 hari penjualan
      const totalSales = product.sales.reduce((sum, sale) => sum + (sale.quantity * sale.unitPrice), 0);
      const inventoryValue = (product.currentStock * product.sales[0]?.unitPrice) || 0;
      const turnoverRate = inventoryValue > 0 ? totalSales / inventoryValue : 0;
      
      // Tentukan stock level
      let stockLevel = 'Optimal';
      if (product.currentStock <= product.minimumStock && product.currentStock > 0) {
        stockLevel = 'Low';
      } else if (product.currentStock === 0) {
        stockLevel = 'Out of Stock';
      } else if (product.currentStock > product.maximumStock) {
        stockLevel = 'Overstocked';
      }
      
      // Hitung hari dalam inventory
      const daysInInventory = product.lastRestockDate 
        ? Math.floor((currentDate.getTime() - new Date(product.lastRestockDate).getTime()) / (1000 * 60 * 60 * 24)) 
        : 0;
      
      return {
        id: product.id,
        name: product.name,
        turnoverRate,
        profitMargin: product.profitMargin,
        stockLevel,
        daysInInventory
      };
    });
    
    // Ambil stock movement trends
    const stockMovementTrend = {
      labels: [],
      inflow: [],
      outflow: []
    };
    
    for (const { month, year } of months) {
      const startDate = new Date(year, month, 1);
      const endDate = new Date(year, month + 1, 0);
      
      // Inflow dari purchase orders
      const monthlyInflow = await prisma.purchaseOrderItem.aggregate({
        _sum: { quantity: true },
        where: {
          purchaseOrder: {
            receivedDate: {
              gte: startDate,
              lte: endDate
            },
            status: 'RECEIVED'
          }
        }
      });
      
      // Outflow dari sales
      const monthlyOutflow = await prisma.saleItem.aggregate({
        _sum: { quantity: true },
        where: {
          sale: {
            saleDate: {
              gte: startDate,
              lte: endDate
            }
          }
        }
      });
      
      stockMovementTrend.labels.push(monthLabels[month]);
      stockMovementTrend.inflow.push(monthlyInflow._sum.quantity || 0);
      stockMovementTrend.outflow.push(monthlyOutflow._sum.quantity || 0);
    }
    
    return {
      stockTurnoverRate: {
        overall: overallTurnoverRate,
        byCategory: turnoverByCategory.sort((a, b) => b.rate - a.rate).slice(0, 5),
        historicalData: historicalTurnover
      },
      inventoryHealth: {
        totalProducts: totalProductCount,
        lowStock: lowStockCount,
        outOfStock: outOfStockCount,
        expiringWithin30Days: expiringCount,
        expired: expiredCount,
        optimalStock: optimalStockCount
      },
      topPerformingProducts,
      poorPerformingProducts,
      stockMovementTrend,
      isLive: true
    };
  } catch (error) {
    console.error('Error fetching stock performance analytics:', error);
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
      
      const dataPromise = getStockPerformanceFromDatabase();
      
      // Gunakan Promise.race untuk menerapkan timeout
      const stockData = await Promise.race([dataPromise, timeoutPromise]);
      
      return res.status(200).json(stockData);
    } catch (error) {
      console.error('Error in inventory stock performance analytics:', error);
      
      // Fallback ke mock data
      return res.status(200).json(mockStockPerformance);
    }
  }
  
  return res.status(405).json({ message: 'Method not allowed' });
}
