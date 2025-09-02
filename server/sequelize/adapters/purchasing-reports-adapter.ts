import db from '@/models';
import { QueryTypes } from 'sequelize';

// Simple logger
const log = {
  info: (msg: string, data?: any) => console.log(`[purchasing-reports] ${msg}`, data || ''),
  error: (msg: string, data?: any) => console.error(`[purchasing-reports] ${msg}`, data || ''),
  warn: (msg: string, data?: any) => console.warn(`[purchasing-reports] ${msg}`, data || '')
};

// Mock data untuk fallback
const mockPurchaseReports = [
  {
    id: "PO-20250315-0001",
    date: "30/03/2025",
    supplier: "PT Kimia Farma",
    items: 12,
    total: 18750000,
    status: "completed"
  },
  {
    id: "PO-20250310-0002",
    date: "25/03/2025",
    supplier: "PT Phapros",
    items: 8,
    total: 15620000,
    status: "completed"
  },
  {
    id: "PO-20250305-0003",
    date: "20/03/2025",
    supplier: "PT Kalbe Farma",
    items: 15,
    total: 23750000,
    status: "completed"
  },
  {
    id: "PO-20250228-0004",
    date: "15/03/2025",
    supplier: "PT Dexa Medica",
    items: 5,
    total: 12500000,
    status: "completed"
  },
  {
    id: "PO-20250220-0105",
    date: "10/03/2025",
    supplier: "PT Sanbe Farma",
    items: 10,
    total: 16800000,
    status: "returned"
  }
];

const mockSupplierReports = [
  {
    id: "S001",
    name: "PT Kimia Farma",
    totalOrders: 28,
    totalAmount: 18750000,
    onTimeDelivery: 92,
    qualityIssues: 1
  },
  {
    id: "S002",
    name: "PT Phapros",
    totalOrders: 23,
    totalAmount: 15620000,
    onTimeDelivery: 89,
    qualityIssues: 2
  },
  {
    id: "S003",
    name: "PT Kalbe Farma",
    totalOrders: 31,
    totalAmount: 23750000,
    onTimeDelivery: 95,
    qualityIssues: 1
  },
  {
    id: "S004",
    name: "PT Dexa Medica",
    totalOrders: 18,
    totalAmount: 12500000,
    onTimeDelivery: 85,
    qualityIssues: 2
  },
  {
    id: "S005",
    name: "PT Sanbe Farma",
    totalOrders: 25,
    totalAmount: 16800000,
    onTimeDelivery: 91,
    qualityIssues: 1
  }
];

const mockProductReports = [
  {
    id: "P001",
    name: "Paracetamol 500mg",
    totalOrdered: 5000,
    totalCost: 5900000,
    averagePrice: 1180,
    supplier: "PT Kimia Farma"
  },
  {
    id: "P002",
    name: "Amoxicillin 500mg",
    totalOrdered: 3000,
    totalCost: 7650000,
    averagePrice: 2550,
    supplier: "PT Kalbe Farma"
  },
  {
    id: "P003",
    name: "Omeprazole 20mg",
    totalOrdered: 2000,
    totalCost: 6300000,
    averagePrice: 3150,
    supplier: "PT Dexa Medica"
  },
  {
    id: "P004",
    name: "Codeine 15mg",
    totalOrdered: 1000,
    totalCost: 5450000,
    averagePrice: 5450,
    supplier: "PT Kimia Farma"
  },
  {
    id: "P005",
    name: "Morphine 10mg",
    totalOrdered: 800,
    totalCost: 9760000,
    averagePrice: 12200,
    supplier: "PT Kalbe Farma"
  }
];

const mockAnalyticsData = {
  monthlyPurchases: [65, 48, 72, 81, 56, 93, 88, 45, 53, 92, 76, 84],
  supplierDistribution: [
    { name: 'PT Kimia Farma', value: 30, color: 'from-red-600 to-red-400' },
    { name: 'PT Phapros', value: 25, color: 'from-orange-500 to-orange-300' },
    { name: 'PT Kalbe Farma', value: 20, color: 'from-amber-500 to-amber-300' },
    { name: 'PT Dexa Medica', value: 15, color: 'from-yellow-500 to-yellow-300' },
    { name: 'PT Sanbe Farma', value: 10, color: 'from-lime-500 to-lime-300' }
  ],
  upcomingDeliveries: [
    { id: 'PO-20250401-0001', date: '02/05/2025', supplier: 'PT Kimia Farma', status: 'on-time' },
    { id: 'PO-20250405-0002', date: '05/05/2025', supplier: 'PT Phapros', status: 'delayed' },
    { id: 'PO-20250410-0003', date: '08/05/2025', supplier: 'PT Kalbe Farma', status: 'on-time' },
    { id: 'PO-20250412-0004', date: '10/05/2025', supplier: 'PT Dexa Medica', status: 'on-time' },
    { id: 'PO-20250415-0005', date: '15/05/2025', supplier: 'PT Sanbe Farma', status: 'on-time' },
    { id: 'PO-20250418-0006', date: '17/05/2025', supplier: 'PT Kimia Farma', status: 'on-time' }
  ]
};

interface ReportFilters {
  startDate?: string;
  endDate?: string;
  supplierId?: string;
  status?: string;
}

export class PurchasingReportsAdapter {
  private static instance: PurchasingReportsAdapter;

  public static getInstance(): PurchasingReportsAdapter {
    if (!PurchasingReportsAdapter.instance) {
      PurchasingReportsAdapter.instance = new PurchasingReportsAdapter();
    }
    return PurchasingReportsAdapter.instance;
  }

  /**
   * Get purchase order reports
   */
  async getPurchaseReports(filters: ReportFilters = {}, tenantId?: string): Promise<any> {
    try {
      log.info('Fetching purchase reports', { tenantId, filters });

      // Build SQL query with filters
      let whereClause = 'WHERE po."tenantId" = :tenantId';
      const replacements: any = { tenantId: tenantId || 'default' };

      if (filters.startDate) {
        whereClause += ' AND po."createdAt" >= :startDate';
        replacements.startDate = new Date(filters.startDate);
      }

      if (filters.endDate) {
        whereClause += ' AND po."createdAt" <= :endDate';
        replacements.endDate = new Date(filters.endDate);
      }

      if (filters.status) {
        whereClause += ' AND po.status = :status';
        replacements.status = filters.status.toUpperCase();
      }

      if (filters.supplierId) {
        whereClause += ' AND po."supplierId" = :supplierId';
        replacements.supplierId = filters.supplierId;
      }

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      const queryPromise = db.sequelize.query(`
        SELECT 
          po.id,
          po."createdAt",
          po.status,
          s.name as supplier,
          COUNT(poi.id) as items,
          SUM(poi.price * poi.quantity) as total
        FROM 
          "PurchaseOrders" po
        LEFT JOIN 
          "Suppliers" s ON po."supplierId" = s.id
        LEFT JOIN 
          "PurchaseOrderItems" poi ON po.id = poi."purchaseOrderId"
        ${whereClause}
        GROUP BY 
          po.id, po."createdAt", po.status, s.name
        ORDER BY 
          po."createdAt" DESC
        LIMIT 50
      `, {
        replacements,
        type: QueryTypes.SELECT
      });

      const purchaseOrders = await Promise.race([queryPromise, timeoutPromise]);

      // Transform data to match frontend format
      const formattedPurchases = (purchaseOrders as any[]).map((order: any) => {
        const date = new Date(order.createdAt);
        const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
        
        return {
          id: order.id,
          date: formattedDate,
          supplier: order.supplier || 'Unknown Supplier',
          items: parseInt(order.items) || 0,
          total: parseFloat(order.total) || 0,
          status: order.status?.toLowerCase() || 'unknown'
        };
      });

      log.info('Purchase reports fetched successfully', { count: formattedPurchases.length });
      return { data: formattedPurchases, isFromMock: false };

    } catch (error: any) {
      log.error('Error fetching purchase reports', { error: error.message });
      
      // Fallback to mock data
      log.info('Using mock purchase reports as fallback');
      return { data: mockPurchaseReports, isFromMock: true };
    }
  }

  /**
   * Get supplier performance reports
   */
  async getSupplierReports(filters: ReportFilters = {}, tenantId?: string): Promise<any> {
    const operationLogger = this.childLogger.child({ 
      operation: 'getSupplierReports',
      tenantId,
      filters 
    });

    try {
      operationLogger.info('Fetching supplier reports');

      const whereConditions: any = {};
      if (tenantId) {
        whereConditions.tenantId = tenantId;
      }

      if (filters.startDate || filters.endDate) {
        whereConditions.createdAt = {};
        if (filters.startDate) {
          whereConditions.createdAt[Op.gte] = new Date(filters.startDate);
        }
        if (filters.endDate) {
          whereConditions.createdAt[Op.lte] = new Date(filters.endDate);
        }
      }

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      // Query to get supplier analytics
      const queryPromise = db.sequelize.query(`
        SELECT 
          s.id,
          s.name,
          COUNT(po.id) as "totalOrders",
          SUM(poi.price * poi.quantity) as "totalAmount",
          COUNT(CASE WHEN po.status = 'COMPLETED' THEN 1 END) as "completedOrders",
          COUNT(CASE WHEN po.status = 'CANCELLED' OR po.status = 'RETURNED' THEN 1 END) as "qualityIssues"
        FROM 
          "Suppliers" s
        LEFT JOIN 
          "PurchaseOrders" po ON s.id = po."supplierId"
        LEFT JOIN 
          "PurchaseOrderItems" poi ON po.id = poi."purchaseOrderId"
        WHERE 
          s."tenantId" = :tenantId
        GROUP BY 
          s.id, s.name
        ORDER BY 
          "totalAmount" DESC
        LIMIT 20
      `, {
        replacements: { tenantId: tenantId || 'default' },
        type: QueryTypes.SELECT
      });

      const supplierAnalytics = await Promise.race([queryPromise, timeoutPromise]);

      const formattedSuppliers = (supplierAnalytics as any[]).map((supplier: any) => ({
        id: supplier.id,
        name: supplier.name,
        totalOrders: parseInt(supplier.totalOrders) || 0,
        totalAmount: parseFloat(supplier.totalAmount) || 0,
        onTimeDelivery: Math.round(
          (parseInt(supplier.completedOrders) / Math.max(parseInt(supplier.totalOrders), 1)) * 100
        ),
        qualityIssues: parseInt(supplier.qualityIssues) || 0
      }));

      operationLogger.info('Supplier reports fetched successfully', { 
        count: formattedSuppliers.length 
      });

      return { data: formattedSuppliers, isFromMock: false };

    } catch (error) {
      operationLogger.error('Error fetching supplier reports', { error: error.message });
      
      // Fallback to mock data
      operationLogger.info('Using mock supplier reports as fallback');
      return { data: mockSupplierReports, isFromMock: true };
    }
  }

  /**
   * Get product purchasing reports
   */
  async getProductReports(filters: ReportFilters = {}, tenantId?: string): Promise<any> {
    const operationLogger = this.childLogger.child({ 
      operation: 'getProductReports',
      tenantId,
      filters 
    });

    try {
      operationLogger.info('Fetching product reports');

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      // Query to get product analytics
      const queryPromise = db.sequelize.query(`
        SELECT 
          p.id, 
          p.name, 
          SUM(poi.quantity) as "totalOrdered", 
          SUM(poi.price * poi.quantity) as "totalCost",
          AVG(poi.price) as "averagePrice",
          s.name as supplier
        FROM 
          "Products" p
        JOIN 
          "PurchaseOrderItems" poi ON p.id = poi."productId"
        JOIN 
          "PurchaseOrders" po ON poi."purchaseOrderId" = po.id
        JOIN 
          "Suppliers" s ON po."supplierId" = s.id
        WHERE 
          po."tenantId" = :tenantId
          ${filters.startDate ? 'AND po."createdAt" >= :startDate' : ''}
          ${filters.endDate ? 'AND po."createdAt" <= :endDate' : ''}
        GROUP BY 
          p.id, p.name, s.name
        ORDER BY 
          "totalCost" DESC
        LIMIT 20
      `, {
        replacements: { 
          tenantId: tenantId || 'default',
          ...(filters.startDate && { startDate: new Date(filters.startDate) }),
          ...(filters.endDate && { endDate: new Date(filters.endDate) })
        },
        type: QueryTypes.SELECT
      });

      const productAnalytics = await Promise.race([queryPromise, timeoutPromise]);

      const formattedProducts = (productAnalytics as any[]).map((product: any) => ({
        id: product.id,
        name: product.name,
        totalOrdered: parseInt(product.totalOrdered) || 0,
        totalCost: parseFloat(product.totalCost) || 0,
        averagePrice: Math.round(parseFloat(product.averagePrice)) || 0,
        supplier: product.supplier
      }));

      operationLogger.info('Product reports fetched successfully', { 
        count: formattedProducts.length 
      });

      return { data: formattedProducts, isFromMock: false };

    } catch (error) {
      operationLogger.error('Error fetching product reports', { error: error.message });
      
      // Fallback to mock data
      operationLogger.info('Using mock product reports as fallback');
      return { data: mockProductReports, isFromMock: true };
    }
  }

  /**
   * Get purchasing analytics data
   */
  async getAnalyticsData(filters: ReportFilters = {}, tenantId?: string): Promise<any> {
    const operationLogger = this.childLogger.child({ 
      operation: 'getAnalyticsData',
      tenantId,
      filters 
    });

    try {
      operationLogger.info('Fetching analytics data');

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      // Query for monthly purchases
      const monthlyQueryPromise = db.sequelize.query(`
        SELECT 
          EXTRACT(MONTH FROM "createdAt") as month,
          COUNT(*) as count
        FROM 
          "PurchaseOrders"
        WHERE 
          "tenantId" = :tenantId
          AND "createdAt" >= :startDate
        GROUP BY 
          EXTRACT(MONTH FROM "createdAt")
        ORDER BY 
          month
      `, {
        replacements: { 
          tenantId: tenantId || 'default',
          startDate: new Date(new Date().getFullYear(), 0, 1) // Start of current year
        },
        type: QueryTypes.SELECT
      });

      // Query for supplier distribution
      const supplierQueryPromise = db.sequelize.query(`
        SELECT 
          s.name,
          COUNT(po.id) as value
        FROM 
          "Suppliers" s
        LEFT JOIN 
          "PurchaseOrders" po ON s.id = po."supplierId"
        WHERE 
          s."tenantId" = :tenantId
        GROUP BY 
          s.id, s.name
        ORDER BY 
          value DESC
        LIMIT 5
      `, {
        replacements: { tenantId: tenantId || 'default' },
        type: QueryTypes.SELECT
      });

      const [monthlyData, supplierData] = await Promise.race([
        Promise.all([monthlyQueryPromise, supplierQueryPromise]),
        timeoutPromise
      ]);

      // Process monthly data
      const monthlyPurchases = Array(12).fill(0);
      (monthlyData as any[]).forEach((item: any) => {
        monthlyPurchases[parseInt(item.month) - 1] = parseInt(item.count);
      });

      // Process supplier data
      const colors = [
        'from-red-600 to-red-400',
        'from-orange-500 to-orange-300',
        'from-amber-500 to-amber-300',
        'from-yellow-500 to-yellow-300',
        'from-lime-500 to-lime-300'
      ];

      const supplierDistribution = (supplierData as any[]).map((supplier: any, index: number) => ({
        name: supplier.name,
        value: parseInt(supplier.value),
        color: colors[index] || 'from-gray-500 to-gray-300'
      }));

      const analyticsData = {
        monthlyPurchases,
        supplierDistribution,
        upcomingDeliveries: mockAnalyticsData.upcomingDeliveries // Use mock for complex delivery tracking
      };

      operationLogger.info('Analytics data fetched successfully');
      return { data: analyticsData, isFromMock: false };

    } catch (error) {
      operationLogger.error('Error fetching analytics data', { error: error.message });
      
      // Fallback to mock data
      operationLogger.info('Using mock analytics data as fallback');
      return { data: mockAnalyticsData, isFromMock: true };
    }
  }

  /**
   * Get purchasing summary statistics
   */
  async getPurchasingSummary(filters: ReportFilters = {}, tenantId?: string): Promise<any> {
    const operationLogger = this.childLogger.child({ 
      operation: 'getPurchasingSummary',
      tenantId,
      filters 
    });

    try {
      operationLogger.info('Fetching purchasing summary');

      const whereConditions: any = {};
      if (tenantId) {
        whereConditions.tenantId = tenantId;
      }

      if (filters.startDate || filters.endDate) {
        whereConditions.createdAt = {};
        if (filters.startDate) {
          whereConditions.createdAt[Op.gte] = new Date(filters.startDate);
        }
        if (filters.endDate) {
          whereConditions.createdAt[Op.lte] = new Date(filters.endDate);
        }
      }

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database operation timeout')), 10000);
      });

      const queryPromise = Promise.all([
        PurchaseOrder.count({ where: whereConditions }),
        PurchaseOrder.count({ where: { ...whereConditions, status: 'COMPLETED' } }),
        PurchaseOrder.count({ where: { ...whereConditions, status: 'PENDING' } }),
        db.sequelize.query(`
          SELECT SUM(poi.price * poi.quantity) as total
          FROM "PurchaseOrders" po
          JOIN "PurchaseOrderItems" poi ON po.id = poi."purchaseOrderId"
          WHERE po."tenantId" = :tenantId
        `, {
          replacements: { tenantId: tenantId || 'default' },
          type: QueryTypes.SELECT
        })
      ]);

      const [totalOrders, completedOrders, pendingOrders, totalAmountResult] = 
        await Promise.race([queryPromise, timeoutPromise]);

      const totalAmount = (totalAmountResult as any[])[0]?.total || 0;

      const summary = {
        totalOrders,
        completedOrders,
        pendingOrders,
        totalAmount: parseFloat(totalAmount),
        completionRate: totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0,
        isFromMock: false
      };

      operationLogger.info('Purchasing summary fetched successfully', summary);
      return summary;

    } catch (error) {
      operationLogger.error('Error fetching purchasing summary', { error: error.message });
      
      // Fallback to mock summary
      operationLogger.info('Using mock purchasing summary as fallback');
      return {
        totalOrders: 125,
        completedOrders: 98,
        pendingOrders: 27,
        totalAmount: 87420000,
        completionRate: 78,
        isFromMock: true
      };
    }
  }
}

export const purchasingReportsAdapter = PurchasingReportsAdapter.getInstance();
