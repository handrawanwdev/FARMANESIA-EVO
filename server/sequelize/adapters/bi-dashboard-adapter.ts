import { Sequelize, DataTypes, Op, QueryTypes } from 'sequelize';
import { getSequelizeConnection } from '../connection';
import logger from '../../../lib/logger';
import NodeCache from 'node-cache';

// Cache untuk menyimpan hasil query yang sering digunakan
// TTL 5 menit untuk balance antara real-time dan performa
const dashboardCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

/**
 * Mendapatkan data dashboard terintegrasi dari database
 * @param tenantId - ID tenant untuk multi-tenant support
 * @param module - Modul spesifik yang diminta (finance, inventory, sales, dll)
 * @returns Data dashboard terintegrasi atau subset berdasarkan modul
 */
export async function getIntegratedDashboardData(tenantId: string, module?: string) {
  try {
    // Generate cache key berdasarkan tenant dan module
    const cacheKey = `dashboard_${tenantId}_${module || 'all'}`;

    // Check cache first
    const cachedData = dashboardCache.get(cacheKey);
    if (cachedData) {
      logger.info(`[BI Dashboard] Returning cached data for ${module || 'all modules'}`);
      return {
        ...cachedData,
        isFromCache: true
      };
    }

    // Get database connection
    const sequelize = await getSequelizeConnection(tenantId);
    if (!sequelize) {
      logger.error(`[BI Dashboard] Tidak dapat terhubung ke database untuk tenant ${tenantId}`);
      return null;
    }

    // Struktur hasil dashboard
    const dashboardData: any = {};

    // Fetch data berdasarkan modul yang diminta atau semua modul
    const modules = module ? [module] : ['finance', 'inventory', 'purchasing', 'sales', 'employees', 'schedule'];

    // Proses setiap modul secara paralel untuk kinerja yang lebih baik
    await Promise.all(modules.map(async (mod) => {
      switch (mod) {
        case 'finance':
          dashboardData.finance = await getFinanceData(sequelize, tenantId);
          break;
        case 'inventory':
          dashboardData.inventory = await getInventoryData(sequelize, tenantId);
          break;
        case 'purchasing':
          dashboardData.purchasing = await getPurchasingData(sequelize, tenantId);
          break;
        case 'sales':
          dashboardData.sales = await getSalesData(sequelize, tenantId);
          break;
        case 'employees':
          dashboardData.employees = await getEmployeesData(sequelize, tenantId);
          break;
        case 'schedule':
          dashboardData.schedule = await getScheduleData(sequelize, tenantId);
          break;
        default:
          logger.warn(`[BI Dashboard] Unknown module requested: ${mod}`);
      }
    }));

    // Cache hasil untuk penggunaan selanjutnya
    if (Object.keys(dashboardData).length > 0) {
      dashboardCache.set(cacheKey, dashboardData);
    }

    return dashboardData;
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching dashboard data: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan data finance dari database
 */
async function getFinanceData(sequelize: Sequelize, tenantId: string) {
  try {
    // Query untuk total pendapatan
    const revenueResult = await sequelize.query(
      `SELECT SUM(amount) as total_revenue 
       FROM transactions 
       WHERE transaction_type = 'REVENUE' 
       AND tenant_id = :tenantId
       AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk total pengeluaran
    const expensesResult = await sequelize.query(
      `SELECT SUM(amount) as total_expenses 
       FROM transactions 
       WHERE transaction_type = 'EXPENSE' 
       AND tenant_id = :tenantId
       AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk piutang
    const receivableResult = await sequelize.query(
      `SELECT SUM(amount) as total_receivable 
       FROM receivables 
       WHERE status = 'UNPAID' 
       AND tenant_id = :tenantId`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk utang
    const payableResult = await sequelize.query(
      `SELECT SUM(amount) as total_payable 
       FROM payables 
       WHERE status = 'UNPAID' 
       AND tenant_id = :tenantId`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk data bulanan
    const monthlyData = await sequelize.query(
      `SELECT 
         DATE_FORMAT(created_at, '%b') as month,
         SUM(CASE WHEN transaction_type = 'REVENUE' THEN amount ELSE 0 END) as revenue,
         SUM(CASE WHEN transaction_type = 'EXPENSE' THEN amount ELSE 0 END) as expenses
       FROM transactions
       WHERE tenant_id = :tenantId
       AND created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
       GROUP BY DATE_FORMAT(created_at, '%b')
       ORDER BY MIN(created_at)`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk kategori pengeluaran teratas
    const topExpenses = await sequelize.query(
      `SELECT 
         category,
         SUM(amount) as amount,
         (SUM(amount) / (SELECT SUM(amount) FROM transactions WHERE transaction_type = 'EXPENSE' AND tenant_id = :tenantId)) * 100 as percentage
       FROM transactions
       WHERE transaction_type = 'EXPENSE'
       AND tenant_id = :tenantId
       GROUP BY category
       ORDER BY amount DESC
       LIMIT 5`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Menghitung profit dan cashflow
    const totalRevenue = revenueResult[0]?.total_revenue || 0;
    const totalExpenses = expensesResult[0]?.total_expenses || 0;
    const profit = totalRevenue - totalExpenses;
    const cashflow = profit - (payableResult[0]?.total_payable || 0);

    return {
      totalRevenue,
      totalExpenses,
      profit,
      cashflow,
      accounts: {
        receivable: receivableResult[0]?.total_receivable || 0,
        payable: payableResult[0]?.total_payable || 0
      },
      monthlyData: monthlyData || [],
      topExpenseCategories: topExpenses.map((item: any) => ({
        category: item.category,
        amount: Number(item.amount),
        percentage: Number(item.percentage)
      }))
    };
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching finance data: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan data inventory dari database
 */
async function getInventoryData(sequelize: Sequelize, tenantId: string) {
  try {
    // Query untuk total nilai inventory
    const inventoryValueResult = await sequelize.query(
      `SELECT SUM(stock * purchase_price) as total_value 
       FROM products 
       WHERE tenant_id = :tenantId`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk total item
    const totalItemsResult = await sequelize.query(
      `SELECT COUNT(*) as total_items 
       FROM products 
       WHERE tenant_id = :tenantId`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk item dengan stok rendah
    const lowStockItemsResult = await sequelize.query(
      `SELECT COUNT(*) as low_stock_items 
       FROM products 
       WHERE stock <= min_stock 
       AND tenant_id = :tenantId`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk item yang akan kedaluwarsa
    const expiringSoonResult = await sequelize.query(
      `SELECT COUNT(*) as expiring_soon 
       FROM product_batches 
       WHERE expiry_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) 
       AND expiry_date > CURDATE()
       AND tenant_id = :tenantId`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk produk dengan pergerakan tertinggi
    const mostMovingResult = await sequelize.query(
      `SELECT 
         p.id as product_id, 
         p.name, 
         SUM(td.quantity) as quantity,
         SUM(td.quantity * p.selling_price) as value
       FROM transaction_details td
       JOIN products p ON td.product_id = p.id
       WHERE p.tenant_id = :tenantId
       AND td.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
       GROUP BY p.id, p.name
       ORDER BY quantity DESC
       LIMIT 5`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    // Query untuk distribusi inventory berdasarkan kategori
    const inventoryDistributionResult = await sequelize.query(
      `SELECT 
         c.name as category, 
         SUM(p.stock * p.purchase_price) as value,
         (SUM(p.stock * p.purchase_price) / (SELECT SUM(stock * purchase_price) FROM products WHERE tenant_id = :tenantId)) * 100 as percentage
       FROM products p
       JOIN categories c ON p.category_id = c.id
       WHERE p.tenant_id = :tenantId
       GROUP BY c.id, c.name
       ORDER BY value DESC
       LIMIT 5`,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT
      }
    );

    return {
      totalValue: inventoryValueResult[0]?.total_value || 0,
      totalItems: totalItemsResult[0]?.total_items || 0,
      lowStockItems: lowStockItemsResult[0]?.low_stock_items || 0,
      expiringSoon: expiringSoonResult[0]?.expiring_soon || 0,
      mostMoving: mostMovingResult.map((item: any) => ({
        productId: item.product_id,
        name: item.name,
        quantity: Number(item.quantity),
        value: Number(item.value)
      })),
      inventoryDistribution: inventoryDistributionResult.map((item: any) => ({
        category: item.category,
        value: Number(item.value),
        percentage: Number(item.percentage)
      }))
    };
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching inventory data: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan data purchasing dari database
 */
async function getPurchasingData(sequelize: Sequelize, tenantId: string) {
  try {
    // Implementasi untuk mendapatkan data purchasing dari database
    // Mirip dengan fungsi di atas, tetapi untuk modul purchasing
    // Gunakan query SQL yang sesuai dengan struktur tabel purchasing
    
    // Contoh implementasi minimal untuk demo
    return {
      totalOrders: 0,
      pendingOrders: 0,
      orderValue: 0,
      pendingDeliveries: 0,
      topSuppliers: [],
      monthlyPurchases: []
    };
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching purchasing data: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan data sales dari database
 */
async function getSalesData(sequelize: Sequelize, tenantId: string) {
  try {
    // Implementasi untuk mendapatkan data sales dari database
    // Mirip dengan fungsi di atas, tetapi untuk modul sales
    // Gunakan query SQL yang sesuai dengan struktur tabel sales
    
    // Contoh implementasi minimal untuk demo
    return {
      totalSales: 0,
      salesCount: 0,
      averageTransactionValue: 0,
      topProducts: [],
      dailySales: []
    };
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching sales data: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan data employees dari database
 */
async function getEmployeesData(sequelize: Sequelize, tenantId: string) {
  try {
    // Implementasi untuk mendapatkan data employees dari database
    // Mirip dengan fungsi di atas, tetapi untuk modul employees
    // Gunakan query SQL yang sesuai dengan struktur tabel employees
    
    // Contoh implementasi minimal untuk demo
    return {
      totalEmployees: 0,
      attendance: {
        present: 0,
        absent: 0,
        leave: 0,
        percentage: 0
      },
      departmentDistribution: [],
      topPerformers: []
    };
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching employees data: ${error}`);
    return null;
  }
}

/**
 * Mendapatkan data schedule dari database
 */
async function getScheduleData(sequelize: Sequelize, tenantId: string) {
  try {
    // Implementasi untuk mendapatkan data schedule dari database
    // Mirip dengan fungsi di atas, tetapi untuk modul schedule
    // Gunakan query SQL yang sesuai dengan struktur tabel schedule
    
    // Contoh implementasi minimal untuk demo
    return {
      todayAppointments: 0,
      upcomingAppointments: 0,
      completedAppointments: 0,
      cancellationRate: 0,
      appointmentsByDay: []
    };
  } catch (error) {
    logger.error(`[BI Dashboard] Error fetching schedule data: ${error}`);
    return null;
  }
}

/**
 * Flush cache untuk modul tertentu atau semua modul
 * Berguna untuk memaksa refresh data setelah perubahan penting
 */
export function flushDashboardCache(tenantId: string, module?: string) {
  if (module) {
    const cacheKey = `dashboard_${tenantId}_${module}`;
    dashboardCache.del(cacheKey);
    logger.info(`[BI Dashboard] Cache flushed for module ${module}`);
  } else {
    // Flush all dashboard cache for this tenant
    dashboardCache.keys().forEach(key => {
      if (key.startsWith(`dashboard_${tenantId}`)) {
        dashboardCache.del(key);
      }
    });
    logger.info(`[BI Dashboard] All cache flushed for tenant ${tenantId}`);
  }
}
