import { Sequelize, QueryTypes } from 'sequelize';
import { createLogger } from '../../../lib/logger-factory';

const logger = createLogger('inventory-reports-adapter');

// Types for reports data
export interface StockValueSummary {
  totalValue: number;
  previousTotalValue: number;
  categories: CategoryValue[];
  generatedAt: string;
  period: string;
  branch: string;
}

export interface CategoryValue {
  id: string;
  name: string;
  itemCount: number;
  value: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
  trendPercentage: number;
}

export interface StockMovement {
  id: string;
  date: Date;
  type: 'in' | 'out' | 'adjustment';
  reference: string;
  productName: string;
  productId: string;
  sku: string;
  quantity: number;
  fromTo: string;
  notes: string;
  staff: string;
  batchNumber?: string;
  expiryDate?: string;
}

export interface LowStockProduct {
  id: string;
  productName: string;
  sku: string;
  categoryName: string;
  currentStock: number;
  minStock: number;
  maxStock: number;
  reorderPoint: number;
  price: number;
  supplier: string;
  location: string;
  lastRestockDate: string;
  status: 'critical' | 'warning';
}

export interface ProductAnalysis {
  topSellingProducts: TopSellingProduct[];
  slowMovingProducts: SlowMovingProduct[];
}

export interface TopSellingProduct {
  id: string;
  productName: string;
  sku: string;
  totalSold: number;
  revenue: number;
  profit: number;
  profitMargin: number;
  trend: 'up' | 'down' | 'stable';
}

export interface SlowMovingProduct {
  id: string;
  productName: string;
  sku: string;
  currentStock: number;
  lastSaleDate: string;
  daysSinceLastSale: number;
  value: number;
  recommendation: string;
}

export class InventoryReportsAdapter {
  private sequelize: Sequelize;
  private childLogger: any;

  constructor(sequelize: Sequelize) {
    this.sequelize = sequelize;
    this.childLogger = logger.child({ adapter: 'inventory-reports' });
  }

  // Get stock value summary report
  async getStockValueReport(filters: {
    branch?: string;
    period?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<StockValueSummary> {
    const operationLogger = this.childLogger.child({ operation: 'getStockValueReport', filters });
    
    try {
      operationLogger.info('Starting stock value report generation');

      // Build date filter
      let dateFilter = '';
      if (filters.dateFrom && filters.dateTo) {
        dateFilter = `AND p.created_at BETWEEN '${filters.dateFrom}' AND '${filters.dateTo}'`;
      } else if (filters.period === 'this-month') {
        dateFilter = `AND p.created_at >= DATE_TRUNC('month', CURRENT_DATE)`;
      } else if (filters.period === 'last-month') {
        dateFilter = `AND p.created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month') 
                     AND p.created_at < DATE_TRUNC('month', CURRENT_DATE)`;
      }

      // Build branch filter
      let branchFilter = '';
      if (filters.branch && filters.branch !== 'all') {
        branchFilter = `AND p.branch_id = '${filters.branch}'`;
      }

      // Query for current stock values by category
      const currentStockQuery = `
        SELECT 
          c.id,
          c.name as category_name,
          COUNT(p.id) as item_count,
          COALESCE(SUM(p.current_stock * p.buy_price), 0) as total_value
        FROM product_categories c
        LEFT JOIN products p ON c.id = p.category_id 
        WHERE p.is_active = true ${branchFilter} ${dateFilter}
        GROUP BY c.id, c.name
        ORDER BY total_value DESC
      `;

      // Query for previous period comparison
      const previousPeriodQuery = `
        SELECT 
          COALESCE(SUM(p.current_stock * p.buy_price), 0) as previous_total_value
        FROM products p
        JOIN product_categories c ON c.id = p.category_id
        WHERE p.is_active = true 
        AND p.updated_at < CURRENT_DATE - INTERVAL '1 month'
        ${branchFilter}
      `;

      const [currentResults, previousResults] = await Promise.all([
        this.sequelize.query(currentStockQuery, { type: QueryTypes.SELECT }),
        this.sequelize.query(previousPeriodQuery, { type: QueryTypes.SELECT })
      ]);

      const totalValue = (currentResults as any[]).reduce((sum, row) => sum + parseFloat(row.total_value || 0), 0);
      const previousTotalValue = parseFloat((previousResults as any[])[0]?.previous_total_value || 0);

      // Calculate categories with trends
      const categories: CategoryValue[] = (currentResults as any[]).map((row, index) => {
        const value = parseFloat(row.total_value || 0);
        const percentage = totalValue > 0 ? (value / totalValue) * 100 : 0;
        
        // Calculate trend (simplified - in real scenario, you'd compare with previous period data)
        const trendPercentage = Math.random() * 10 - 5; // Placeholder for real trend calculation
        const trend = trendPercentage > 2 ? 'up' : trendPercentage < -2 ? 'down' : 'stable';

        return {
          id: row.id,
          name: row.category_name,
          itemCount: parseInt(row.item_count || 0),
          value: value,
          percentage: percentage,
          trend: trend as 'up' | 'down' | 'stable',
          trendPercentage: Math.abs(trendPercentage)
        };
      });

      operationLogger.info('Stock value report generated successfully', { 
        totalValue, 
        categoriesCount: categories.length 
      });

      return {
        totalValue,
        previousTotalValue,
        categories,
        generatedAt: new Date().toISOString(),
        period: filters.period || 'all-time',
        branch: filters.branch || 'all'
      };

    } catch (error) {
      operationLogger.error('Error generating stock value report', { error: (error as Error).message });
      throw error;
    }
  }

  // Get stock movement report
  async getStockMovementReport(filters: {
    branch?: string;
    period?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }): Promise<{ movements: StockMovement[]; pagination: any }> {
    const operationLogger = this.childLogger.child({ operation: 'getStockMovementReport', filters });
    
    try {
      operationLogger.info('Starting stock movement report generation');

      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const offset = (page - 1) * limit;

      // Build filters
      let dateFilter = '';
      if (filters.dateFrom && filters.dateTo) {
        dateFilter = `AND sm.movement_date BETWEEN '${filters.dateFrom}' AND '${filters.dateTo}'`;
      }

      let branchFilter = '';
      if (filters.branch && filters.branch !== 'all') {
        branchFilter = `AND p.branch_id = '${filters.branch}'`;
      }

      // Query for stock movements
      const movementsQuery = `
        SELECT 
          sm.id,
          sm.movement_date as date,
          sm.movement_type as type,
          sm.reference_number as reference,
          p.name as product_name,
          p.id as product_id,
          p.sku,
          sm.quantity,
          sm.source_destination as from_to,
          sm.notes,
          u.name as staff,
          sm.batch_number,
          sm.expiry_date
        FROM stock_movements sm
        JOIN products p ON sm.product_id = p.id
        LEFT JOIN users u ON sm.created_by = u.id
        WHERE 1=1 ${dateFilter} ${branchFilter}
        ORDER BY sm.movement_date DESC
        LIMIT ${limit} OFFSET ${offset}
      `;

      // Count query for pagination
      const countQuery = `
        SELECT COUNT(*) as total
        FROM stock_movements sm
        JOIN products p ON sm.product_id = p.id
        WHERE 1=1 ${dateFilter} ${branchFilter}
      `;

      const [movementsResults, countResults] = await Promise.all([
        this.sequelize.query(movementsQuery, { type: QueryTypes.SELECT }),
        this.sequelize.query(countQuery, { type: QueryTypes.SELECT })
      ]);

      const movements: StockMovement[] = (movementsResults as any[]).map(row => ({
        id: row.id,
        date: new Date(row.date),
        type: row.type,
        reference: row.reference,
        productName: row.product_name,
        productId: row.product_id,
        sku: row.sku,
        quantity: parseInt(row.quantity),
        fromTo: row.from_to,
        notes: row.notes,
        staff: row.staff,
        batchNumber: row.batch_number,
        expiryDate: row.expiry_date
      }));

      const total = parseInt((countResults as any[])[0]?.total || 0);
      const totalPages = Math.ceil(total / limit);

      operationLogger.info('Stock movement report generated successfully', { 
        movementsCount: movements.length,
        total 
      });

      return {
        movements,
        pagination: {
          total,
          page,
          limit,
          totalPages
        }
      };

    } catch (error) {
      operationLogger.error('Error generating stock movement report', { error: (error as Error).message });
      throw error;
    }
  }

  // Get low stock report
  async getLowStockReport(filters: {
    branch?: string;
  }): Promise<{ products: LowStockProduct[]; summary: any }> {
    const operationLogger = this.childLogger.child({ operation: 'getLowStockReport', filters });
    
    try {
      operationLogger.info('Starting low stock report generation');

      let branchFilter = '';
      if (filters.branch && filters.branch !== 'all') {
        branchFilter = `AND p.branch_id = '${filters.branch}'`;
      }

      // Query for low stock products
      const lowStockQuery = `
        SELECT 
          p.id,
          p.name as product_name,
          p.sku,
          c.name as category_name,
          p.current_stock,
          p.min_stock,
          p.max_stock,
          p.reorder_point,
          p.buy_price as price,
          s.name as supplier,
          p.location,
          p.last_restock_date,
          CASE 
            WHEN p.current_stock = 0 THEN 'critical'
            WHEN p.current_stock <= p.min_stock THEN 'critical'
            WHEN p.current_stock <= p.reorder_point THEN 'warning'
            ELSE 'normal'
          END as status
        FROM products p
        JOIN product_categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.is_active = true 
        AND (p.current_stock <= p.min_stock OR p.current_stock <= p.reorder_point)
        ${branchFilter}
        ORDER BY 
          CASE 
            WHEN p.current_stock = 0 THEN 1
            WHEN p.current_stock <= p.min_stock THEN 2
            ELSE 3
          END,
          p.current_stock ASC
      `;

      const results = await this.sequelize.query(lowStockQuery, { type: QueryTypes.SELECT });

      const products: LowStockProduct[] = (results as any[]).map(row => ({
        id: row.id,
        productName: row.product_name,
        sku: row.sku,
        categoryName: row.category_name,
        currentStock: parseInt(row.current_stock || 0),
        minStock: parseInt(row.min_stock || 0),
        maxStock: parseInt(row.max_stock || 0),
        reorderPoint: parseInt(row.reorder_point || 0),
        price: parseFloat(row.price || 0),
        supplier: row.supplier || 'Unknown',
        location: row.location || 'Unknown',
        lastRestockDate: row.last_restock_date || 'Unknown',
        status: row.status as 'critical' | 'warning'
      }));

      // Calculate summary
      const criticalCount = products.filter(p => p.status === 'critical').length;
      const warningCount = products.filter(p => p.status === 'warning').length;
      const totalValue = products.reduce((sum, p) => sum + (p.price * p.currentStock), 0);

      const summary = {
        totalLowStock: products.length,
        criticalCount,
        warningCount,
        totalValue
      };

      operationLogger.info('Low stock report generated successfully', { 
        productsCount: products.length,
        criticalCount,
        warningCount 
      });

      return { products, summary };

    } catch (error) {
      operationLogger.error('Error generating low stock report', { error: (error as Error).message });
      throw error;
    }
  }

  // Get product analysis report
  async getProductAnalysisReport(filters: {
    branch?: string;
    period?: string;
  }): Promise<ProductAnalysis> {
    const operationLogger = this.childLogger.child({ operation: 'getProductAnalysisReport', filters });
    
    try {
      operationLogger.info('Starting product analysis report generation');

      let branchFilter = '';
      if (filters.branch && filters.branch !== 'all') {
        branchFilter = `AND p.branch_id = '${filters.branch}'`;
      }

      // Build date filter for sales period
      let dateFilter = '';
      if (filters.period === 'this-month') {
        dateFilter = `AND si.created_at >= DATE_TRUNC('month', CURRENT_DATE)`;
      } else if (filters.period === 'last-month') {
        dateFilter = `AND si.created_at >= DATE_TRUNC('month', CURRENT_DATE - INTERVAL '1 month') 
                     AND si.created_at < DATE_TRUNC('month', CURRENT_DATE)`;
      } else {
        dateFilter = `AND si.created_at >= CURRENT_DATE - INTERVAL '3 months'`;
      }

      // Query for top selling products
      const topSellingQuery = `
        SELECT 
          p.id,
          p.name as product_name,
          p.sku,
          COALESCE(SUM(si.quantity), 0) as total_sold,
          COALESCE(SUM(si.quantity * si.unit_price), 0) as revenue,
          COALESCE(SUM(si.quantity * (si.unit_price - p.buy_price)), 0) as profit,
          CASE 
            WHEN SUM(si.quantity * si.unit_price) > 0 
            THEN (SUM(si.quantity * (si.unit_price - p.buy_price)) / SUM(si.quantity * si.unit_price)) * 100
            ELSE 0 
          END as profit_margin
        FROM products p
        LEFT JOIN sale_items si ON p.id = si.product_id
        WHERE p.is_active = true ${branchFilter} ${dateFilter}
        GROUP BY p.id, p.name, p.sku, p.buy_price
        HAVING SUM(si.quantity) > 0
        ORDER BY total_sold DESC
        LIMIT 10
      `;

      // Query for slow moving products
      const slowMovingQuery = `
        SELECT 
          p.id,
          p.name as product_name,
          p.sku,
          p.current_stock,
          COALESCE(MAX(si.created_at), p.created_at) as last_sale_date,
          COALESCE(EXTRACT(DAY FROM CURRENT_DATE - MAX(si.created_at)), 
                   EXTRACT(DAY FROM CURRENT_DATE - p.created_at)) as days_since_last_sale,
          p.current_stock * p.buy_price as value
        FROM products p
        LEFT JOIN sale_items si ON p.id = si.product_id
        WHERE p.is_active = true 
        AND p.current_stock > 0
        ${branchFilter}
        GROUP BY p.id, p.name, p.sku, p.current_stock, p.buy_price, p.created_at
        HAVING COALESCE(EXTRACT(DAY FROM CURRENT_DATE - MAX(si.created_at)), 
                        EXTRACT(DAY FROM CURRENT_DATE - p.created_at)) > 30
        ORDER BY days_since_last_sale DESC
        LIMIT 10
      `;

      const [topSellingResults, slowMovingResults] = await Promise.all([
        this.sequelize.query(topSellingQuery, { type: QueryTypes.SELECT }),
        this.sequelize.query(slowMovingQuery, { type: QueryTypes.SELECT })
      ]);

      const topSellingProducts: TopSellingProduct[] = (topSellingResults as any[]).map(row => ({
        id: row.id,
        productName: row.product_name,
        sku: row.sku,
        totalSold: parseInt(row.total_sold || 0),
        revenue: parseFloat(row.revenue || 0),
        profit: parseFloat(row.profit || 0),
        profitMargin: parseFloat(row.profit_margin || 0),
        trend: 'up' as 'up' | 'down' | 'stable' // Simplified - would need historical comparison
      }));

      const slowMovingProducts: SlowMovingProduct[] = (slowMovingResults as any[]).map(row => {
        const daysSinceLastSale = parseInt(row.days_since_last_sale || 0);
        let recommendation = 'Monitor closely';
        
        if (daysSinceLastSale > 90) {
          recommendation = 'Consider discount or return to supplier';
        } else if (daysSinceLastSale > 60) {
          recommendation = 'Consider promotional pricing';
        } else if (daysSinceLastSale > 30) {
          recommendation = 'Review marketing strategy';
        }

        return {
          id: row.id,
          productName: row.product_name,
          sku: row.sku,
          currentStock: parseInt(row.current_stock || 0),
          lastSaleDate: row.last_sale_date ? new Date(row.last_sale_date).toISOString().split('T')[0] : 'Never',
          daysSinceLastSale,
          value: parseFloat(row.value || 0),
          recommendation
        };
      });

      operationLogger.info('Product analysis report generated successfully', { 
        topSellingCount: topSellingProducts.length,
        slowMovingCount: slowMovingProducts.length 
      });

      return {
        topSellingProducts,
        slowMovingProducts
      };

    } catch (error) {
      operationLogger.error('Error generating product analysis report', { error: (error as Error).message });
      throw error;
    }
  }
}

export default InventoryReportsAdapter;
