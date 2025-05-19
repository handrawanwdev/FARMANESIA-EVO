import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../auth/[...nextauth]';
import { Op, Sequelize, fn, col, literal } from 'sequelize';
import db from '@/models';

// Definisi tipe untuk Session
interface UserSession {
  user: {
    role?: string;
    [key: string]: any;
  };
}

type ExtendedSession = UserSession;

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
    const totalCostOfGoodsSold = await db.sequelize.query(
      "SELECT SUM(totalCost) as totalCost FROM Sales",
      { type: db.sequelize.QueryTypes.SELECT }
    );
    
    const averageInventoryValue = await db.sequelize.query(
      "SELECT AVG(inventoryValue) as avgInventoryValue, COUNT(id) as totalCount FROM Products",
      { type: db.sequelize.QueryTypes.SELECT }
    );
    
    const totalProductsVal = (averageInventoryValue[0] as any)?.totalCount || 0;
    const costOfGoodsSoldVal = (totalCostOfGoodsSold[0] as any)?.totalCost || 0;
    const avgInventoryValueVal = ((averageInventoryValue[0] as any)?.avgInventoryValue || 0) * parseInt(totalProductsVal);
    
    const overallTurnoverRate = avgInventoryValueVal > 0 ? parseFloat(costOfGoodsSoldVal) / avgInventoryValueVal : 0;
    
    // Ambil data turnover rate berdasarkan kategori
    const categories = await db.sequelize.query(
      "SELECT id, name FROM ProductCategories",
      { type: db.sequelize.QueryTypes.SELECT }
    );
    
    const turnoverByCategory = [];
    for (const category of categories) {
      const categorySales = await db.sequelize.query(
        `SELECT SUM(s.totalCost) as totalCost 
         FROM Sales s 
         JOIN Products p ON s.productId = p.id 
         WHERE p.categoryId = :categoryId`,
        { 
          replacements: { categoryId: category.id },
          type: db.sequelize.QueryTypes.SELECT 
        }
      );
      
      const categoryInventory = await db.sequelize.query(
        "SELECT SUM(inventoryValue) as totalInventoryValue FROM Products WHERE categoryId = :categoryId",
        { 
          replacements: { categoryId: category.id },
          type: db.sequelize.QueryTypes.SELECT 
        }
      );
      
      const categoryCostOfGoods = categorySales?.totalCost || 0;
      const categoryAvgInventory = categoryInventory?.totalInventoryValue || 0;
      
      const turnoverRate = parseFloat(categoryAvgInventory) > 0 ? 
        parseFloat(categoryCostOfGoods) / parseFloat(categoryAvgInventory) : 0;
      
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
      
      const monthlySales = await db.Sale.findOne({
        attributes: [
          [fn('SUM', col('totalCost')), 'totalCost']
        ],
        where: {
          saleDate: {
            [Op.gte]: startDate,
            [Op.lte]: endDate
          }
        },
        raw: true
      });
      
      const monthlyInventory = await db.Inventory.findOne({
        where: {
          recordDate: {
            [Op.gte]: startDate,
            [Op.lte]: endDate
          }
        },
        order: [['recordDate', 'DESC']],
        attributes: ['totalValue'],
        raw: true
      });
      
      const monthlyCostOfGoods = monthlySales?.totalCost || 0;
      const monthlyAvgInventory = monthlyInventory?.totalValue || 0;
      
      const turnoverRate = parseFloat(monthlyAvgInventory) > 0 ? 
        parseFloat(monthlyCostOfGoods) / parseFloat(monthlyAvgInventory) : 0;
      
      historicalTurnover.push({
        month: monthLabels[month],
        rate: turnoverRate
      });
    }
    
    // Ambil data inventory health menggunakan SQL native untuk menghindari error tipe
    const [{ totalProductCount }] = await db.sequelize.query(
      "SELECT COUNT(*) as totalProductCount FROM Products",
      { type: db.sequelize.QueryTypes.SELECT }
    ) as any[];
    
    const [{ lowStockCount }] = await db.sequelize.query(
      "SELECT COUNT(*) as lowStockCount FROM Products WHERE currentStock <= minimumStock AND currentStock > 0",
      { type: db.sequelize.QueryTypes.SELECT }
    ) as any[];
    
    const [{ outOfStockCount }] = await db.sequelize.query(
      "SELECT COUNT(*) as outOfStockCount FROM Products WHERE currentStock = 0",
      { type: db.sequelize.QueryTypes.SELECT }
    ) as any[];
    
    const currentDate30DaysAhead = new Date();
    currentDate30DaysAhead.setDate(currentDate30DaysAhead.getDate() + 30);
    
    const [{ expiringCount }] = await db.sequelize.query(
      "SELECT COUNT(DISTINCT productId) as expiringCount FROM ProductBatches WHERE expiryDate <= :futureDate AND expiryDate > :currentDate",
      { 
        replacements: { futureDate: currentDate30DaysAhead, currentDate },
        type: db.sequelize.QueryTypes.SELECT 
      }
    ) as any[];
    
    const [{ expiredCount }] = await db.sequelize.query(
      "SELECT COUNT(DISTINCT productId) as expiredCount FROM ProductBatches WHERE expiryDate <= :currentDate",
      { 
        replacements: { currentDate },
        type: db.sequelize.QueryTypes.SELECT
      }
    ) as any[];
    
    const optimalStockCount = totalProductCount - lowStockCount - outOfStockCount;
    
    // Ambil top performing products
    // Sequelize tidak memiliki fitur langsung untuk count relations dalam ordering
    // Kita gunakan raw query
    const topProductsQuery = `
      SELECT p.id, p.name, p.currentStock, p.minimumStock, p.maximumStock, p.profitMargin,
             COUNT(s.id) as salesCount
      FROM Products p
      LEFT JOIN Sales s ON p.id = s.productId
      GROUP BY p.id
      ORDER BY salesCount DESC
      LIMIT 5
    `;
    
    const topProductsRaw = await db.sequelize.query(topProductsQuery, {
      type: db.sequelize.QueryTypes.SELECT
    });
    
    // Untuk setiap produk, ambil 30 hari penjualan terakhir
    const topPerformingProducts = await Promise.all(topProductsRaw.map(async (product: any) => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const sales = await db.sequelize.query(
        `SELECT quantity, unitPrice, saleDate FROM Sales 
         WHERE productId = :productId AND saleDate >= :thirtyDaysAgo 
         ORDER BY saleDate DESC`,
        { 
          replacements: { productId: product.id, thirtyDaysAgo },
          type: db.sequelize.QueryTypes.SELECT 
        }
      );
      
      // Hitung turnover rate berdasarkan 30 hari penjualan
      const totalSales = sales.reduce((sum: number, sale: any) => sum + (sale.quantity * sale.unitPrice), 0);
      const inventoryValue = (parseFloat(product.currentStock) * (sales[0]?.unitPrice || 0));
      const turnoverRate = inventoryValue > 0 ? totalSales / inventoryValue : 0;
      
      // Tentukan stock level
      let stockLevel = 'Optimal';
      if (parseFloat(product.currentStock) <= parseFloat(product.minimumStock) && parseFloat(product.currentStock) > 0) {
        stockLevel = 'Low';
      } else if (parseFloat(product.currentStock) === 0) {
        stockLevel = 'Out of Stock';
      } else if (parseFloat(product.currentStock) > parseFloat(product.maximumStock)) {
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
    // Kita gunakan raw query seperti untuk top products
    const poorProductsQuery = `
      SELECT p.id, p.name, p.currentStock, p.minimumStock, p.maximumStock, p.profitMargin, p.lastRestockDate,
             COUNT(s.id) as salesCount
      FROM Products p
      LEFT JOIN Sales s ON p.id = s.productId
      GROUP BY p.id
      ORDER BY salesCount ASC
      LIMIT 5
    `;
    
    const poorProductsRaw = await db.sequelize.query(poorProductsQuery, {
      type: db.sequelize.QueryTypes.SELECT
    });
    
    // Untuk setiap produk, ambil 30 hari penjualan terakhir
    const poorPerformingProducts = await Promise.all(poorProductsRaw.map(async (product: any) => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const sales = await db.sequelize.query(
        `SELECT quantity, unitPrice, saleDate FROM Sales 
         WHERE productId = :productId AND saleDate >= :thirtyDaysAgo 
         ORDER BY saleDate DESC`,
        { 
          replacements: { productId: product.id, thirtyDaysAgo },
          type: db.sequelize.QueryTypes.SELECT 
        }
      );
      
      // Hitung turnover rate berdasarkan 30 hari penjualan
      const totalSales = sales.reduce((sum: number, sale: any) => sum + (sale.quantity * sale.unitPrice), 0);
      const inventoryValue = (parseFloat(product.currentStock) * (sales[0]?.unitPrice || 0));
      const turnoverRate = inventoryValue > 0 ? totalSales / inventoryValue : 0;
      
      // Tentukan stock level
      let stockLevel = 'Optimal';
      if (parseFloat(product.currentStock) <= parseFloat(product.minimumStock) && parseFloat(product.currentStock) > 0) {
        stockLevel = 'Low';
      } else if (parseFloat(product.currentStock) === 0) {
        stockLevel = 'Out of Stock';
      } else if (parseFloat(product.currentStock) > parseFloat(product.maximumStock)) {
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
      const [monthlyInflow] = await db.sequelize.query(
        `SELECT SUM(poi.quantity) as totalQuantity 
         FROM PurchaseOrderItems poi 
         JOIN PurchaseOrders po ON poi.purchaseOrderId = po.id 
         WHERE po.receivedDate >= :startDate AND po.receivedDate <= :endDate 
         AND po.status = 'RECEIVED'`,
        {
          replacements: { startDate, endDate },
          type: db.sequelize.QueryTypes.SELECT
        }
      ) as any[];
      
      // Outflow dari sales
      const [monthlyOutflow] = await db.sequelize.query(
        `SELECT SUM(si.quantity) as totalQuantity 
         FROM SaleItems si 
         JOIN Sales s ON si.saleId = s.id 
         WHERE s.saleDate >= :startDate AND s.saleDate <= :endDate`,
        {
          replacements: { startDate, endDate },
          type: db.sequelize.QueryTypes.SELECT
        }
      ) as any[];
      
      stockMovementTrend.labels.push(monthLabels[month]);
      stockMovementTrend.inflow.push(parseInt(monthlyInflow?.totalQuantity || '0', 10));
      stockMovementTrend.outflow.push(parseInt(monthlyOutflow?.totalQuantity || '0', 10));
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
  const session = await getServerSession(req, res, authOptions) as ExtendedSession | null;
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
