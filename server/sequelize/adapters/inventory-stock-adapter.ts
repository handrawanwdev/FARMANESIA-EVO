/**
 * Inventory Stock Adapter for Sequelize
 * 
 * Provides operations for inventory stock management with robust error handling
 * and fallback to mock data when database operations fail
 */

import { Op, WhereOptions, Model, ModelStatic } from 'sequelize';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';

// Models
const { Product, ProductCategory, Supplier, ShelfPosition, StockMovement } = sequelize.models as {
  Product: ModelStatic<Model<any, any>>;
  ProductCategory: ModelStatic<Model<any, any>>;
  Supplier: ModelStatic<Model<any, any>>;
  ShelfPosition: ModelStatic<Model<any, any>>;
  StockMovement: ModelStatic<Model<any, any>>;
};

// Default error timeout
const DB_TIMEOUT = 5000;

// Interface for stock item
export interface StockItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  location: string;
  expiryDate?: string;
  boxQuantity?: number;
  minStockLevel: number;
  reorderPoint: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
  isNearExpiry: boolean;
  alternativeLocations?: string[];
}

// Interface for stock search filter
export interface StockFilter {
  search?: string;
  category?: string;
  lowStock?: boolean;
  outOfStock?: boolean;
  nearExpiry?: boolean;
  location?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  tenantId?: string;
}

// Interface for stock search result
export interface StockSearchResult {
  items: StockItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  isMock: boolean;
}

// Mock stock data for fallback
const mockStockItems: StockItem[] = [
  {
    id: 'p001',
    name: 'Paracetamol 500mg',
    category: 'Analgesik & Antipiretik',
    currentStock: 45,
    location: 'Rak A3-02',
    expiryDate: '2026-05-20',
    boxQuantity: 3,
    minStockLevel: 10,
    reorderPoint: 15,
    isLowStock: false,
    isOutOfStock: false,
    isNearExpiry: false
  },
  {
    id: 'p002',
    name: 'Pseudoephedrine HCl',
    category: 'Dekongestan',
    currentStock: 8,
    location: 'Rak B2-04',
    expiryDate: '2025-12-15',
    boxQuantity: 1,
    minStockLevel: 10,
    reorderPoint: 15,
    isLowStock: true,
    isOutOfStock: false,
    isNearExpiry: false,
    alternativeLocations: ['Gudang Utama C2-08']
  },
  {
    id: 'p003',
    name: 'Cetirizine 10mg',
    category: 'Antihistamin',
    currentStock: 30,
    location: 'Rak A5-01',
    expiryDate: '2026-08-10',
    boxQuantity: 2,
    minStockLevel: 15,
    reorderPoint: 20,
    isLowStock: false,
    isOutOfStock: false,
    isNearExpiry: false
  },
  {
    id: 'p004',
    name: 'Loratadine 10mg',
    category: 'Antihistamin',
    currentStock: 25,
    location: 'Rak A5-03',
    expiryDate: '2026-04-30',
    boxQuantity: 2,
    minStockLevel: 15,
    reorderPoint: 20,
    isLowStock: false,
    isOutOfStock: false,
    isNearExpiry: false
  },
  {
    id: 'p005',
    name: 'Ibuprofen 400mg',
    category: 'NSAID',
    currentStock: 0,
    location: 'Rak A4-02',
    expiryDate: '2026-02-28',
    boxQuantity: 0,
    minStockLevel: 15,
    reorderPoint: 20,
    isLowStock: false,
    isOutOfStock: true,
    isNearExpiry: false,
    alternativeLocations: []
  },
  {
    id: 'p006',
    name: 'Ambroxol Sirup',
    category: 'Ekspektoran',
    currentStock: 12,
    location: 'Rak B4-03',
    expiryDate: '2025-08-15',
    boxQuantity: 1,
    minStockLevel: 10,
    reorderPoint: 15,
    isLowStock: false,
    isOutOfStock: false,
    isNearExpiry: true,
    alternativeLocations: []
  }
];

/**
 * Helper function to create a timeout promise
 */
const createTimeout = (ms: number) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Database operation timed out after ${ms}ms`)), ms);
  });
};

/**
 * Calculate stock status flags
 */
const calculateStockStatus = (item: any): Partial<StockItem> => {
  // Calculate stock status flags
  const isLowStock = item.stock <= (item.reorderPoint || 10);
  const isOutOfStock = item.stock <= 0;
  
  // Calculate expiry status
  const expiryDate = item.expiryDate ? new Date(item.expiryDate) : null;
  const today = new Date();
  const threeMonthsFromNow = new Date();
  threeMonthsFromNow.setMonth(today.getMonth() + 3);
  
  const isNearExpiry = expiryDate ? expiryDate < threeMonthsFromNow : false;
  
  return {
    isLowStock,
    isOutOfStock,
    isNearExpiry
  };
};

/**
 * Search for stock items with filtering
 */
export const searchStockItems = async (filter: StockFilter = {}): Promise<StockSearchResult> => {
  const logContext = { 
    module: 'inventory-stock-adapter', 
    method: 'searchStockItems',
    filter: JSON.stringify(filter)
  };

  try {
    // Create query filters
    const where: WhereOptions<any> = { 
      deleted: false 
    };
    
    // Add tenant filter if provided
    if (filter.tenantId) {
      where.tenantId = filter.tenantId;
    }
    
    // Add search filter
    if (filter.search) {
      const searchConditions: any[] = [
        { name: { [Op.iLike]: `%${filter.search}%` } }
      ];
      
      // Add more search conditions
      searchConditions.push({ sku: { [Op.iLike]: `%${filter.search}%` } });
      searchConditions.push({ id: { [Op.iLike]: `%${filter.search}%` } });
      
      where[Op.or] = searchConditions;
    }
    
    // Add category filter
    if (filter.category) {
      where.categoryId = filter.category;
    }
    
    // Add low stock filter
    if (filter.lowStock) {
      where.stock = { [Op.lte]: sequelize.literal('"reorderPoint"') };
    }
    
    // Add out of stock filter
    if (filter.outOfStock) {
      where.stock = { [Op.lte]: 0 };
    }
    
    // Add location filter
    if (filter.location) {
      where['$shelfPosition.name$'] = { [Op.iLike]: `%${filter.location}%` };
    }
    
    // Set up pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const offset = (page - 1) * limit;
    
    // Set up sorting
    const order: any = [];
    if (filter.sortBy) {
      order.push([filter.sortBy, filter.sortOrder || 'ASC']);
    } else {
      order.push(['updatedAt', 'DESC']);
    }
    
    // Execute query with timeout
    try {
      if (!Product) {
        throw new Error('Product model not found in Sequelize');
      }
      
      const result = await Promise.race([
        Product.findAndCountAll({
          where,
          limit,
          offset,
          order,
          include: [
            { 
              model: ProductCategory, 
              as: 'category',
              required: false
            },
            {
              model: ShelfPosition,
              as: 'shelfPosition',
              required: false
            }
          ]
        }),
        createTimeout(DB_TIMEOUT)
      ]) as { rows: Model<any, any>[]; count: number };
      
      // Map products to stock items
      const items = result.rows.map(product => {
        const plainProduct = product.get({ plain: true });
        const status = calculateStockStatus(plainProduct);
        
        // Build stock item from product
        return {
          id: plainProduct.id,
          name: plainProduct.name,
          category: plainProduct.category?.name || 'Tidak Dikategorikan',
          currentStock: plainProduct.stock || 0,
          location: plainProduct.shelfPosition?.name || 'Lokasi tidak tersedia',
          expiryDate: plainProduct.expiryDate,
          boxQuantity: plainProduct.boxQuantity || 0,
          minStockLevel: plainProduct.minStockLevel || 10,
          reorderPoint: plainProduct.reorderPoint || 15,
          isLowStock: status.isLowStock || false,
          isOutOfStock: status.isOutOfStock || false,
          isNearExpiry: status.isNearExpiry || false,
          alternativeLocations: plainProduct.alternativeLocations || []
        };
      });
      
      return {
        items,
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
        isMock: false
      };
    } catch (queryError) {
      logger.error('Database query for stock items failed:', { ...logContext, error: String(queryError) });
      throw queryError;
    }
  } catch (error) {
    logger.error('Error getting stock items from database:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    let filteredItems = [...mockStockItems];
    
    // Apply filters to mock data
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filteredItems = filteredItems.filter(item => 
        item.name.toLowerCase().includes(searchLower) || 
        item.category.toLowerCase().includes(searchLower) ||
        item.id.toLowerCase().includes(searchLower)
      );
    }
    
    if (filter.category) {
      filteredItems = filteredItems.filter(item => 
        item.category.toLowerCase() === filter.category?.toLowerCase()
      );
    }
    
    if (filter.lowStock) {
      filteredItems = filteredItems.filter(item => item.isLowStock);
    }
    
    if (filter.outOfStock) {
      filteredItems = filteredItems.filter(item => item.isOutOfStock);
    }
    
    if (filter.nearExpiry) {
      filteredItems = filteredItems.filter(item => item.isNearExpiry);
    }
    
    if (filter.location) {
      filteredItems = filteredItems.filter(item => 
        item.location.toLowerCase().includes(filter.location!.toLowerCase())
      );
    }
    
    // Apply sorting
    if (filter.sortBy) {
      const sortKey = filter.sortBy as keyof typeof filteredItems[0];
      const sortOrder = filter.sortOrder === 'DESC' ? -1 : 1;
      
      filteredItems.sort((a, b) => {
        if (a[sortKey] < b[sortKey]) return -1 * sortOrder;
        if (a[sortKey] > b[sortKey]) return 1 * sortOrder;
        return 0;
      });
    }
    
    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedItems = filteredItems.slice(startIndex, endIndex);
    
    return {
      items: paginatedItems,
      total: filteredItems.length,
      page,
      limit,
      totalPages: Math.ceil(filteredItems.length / limit),
      isMock: true
    };
  }
};

/**
 * Get a single stock item by ID
 */
export const getStockItemById = async (id: string, tenantId?: string): Promise<{ item: StockItem | null; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-stock-adapter', 
    method: 'getStockItemById',
    id,
    tenantId
  };

  try {
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    // Build where clause
    const where: WhereOptions<any> = { 
      id,
      deleted: false 
    };
    
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    // Get product with timeout
    const product = await Promise.race([
      Product.findOne({
        where,
        include: [
          { model: ProductCategory, as: 'category', required: false },
          { model: ShelfPosition, as: 'shelfPosition', required: false }
        ]
      }),
      createTimeout(DB_TIMEOUT)
    ]) as Model<any, any> | null;
    
    if (!product) {
      // Try fallback to mock data
      const mockItem = mockStockItems.find(item => item.id === id);
      return { 
        item: mockItem || null,
        isMock: !!mockItem
      };
    }
    
    const plainProduct = product.get({ plain: true });
    const status = calculateStockStatus(plainProduct);
    
    const stockItem: StockItem = {
      id: plainProduct.id,
      name: plainProduct.name,
      category: plainProduct.category?.name || 'Tidak Dikategorikan',
      currentStock: plainProduct.stock || 0,
      location: plainProduct.shelfPosition?.name || 'Lokasi tidak tersedia',
      expiryDate: plainProduct.expiryDate,
      boxQuantity: plainProduct.boxQuantity || 0,
      minStockLevel: plainProduct.minStockLevel || 10,
      reorderPoint: plainProduct.reorderPoint || 15,
      isLowStock: status.isLowStock || false,
      isOutOfStock: status.isOutOfStock || false,
      isNearExpiry: status.isNearExpiry || false,
      alternativeLocations: plainProduct.alternativeLocations || []
    };
    
    return { 
      item: stockItem,
      isMock: false
    };
  } catch (error) {
    logger.error('Error getting stock item by ID:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    const mockItem = mockStockItems.find(item => item.id === id);
    
    return {
      item: mockItem || null,
      isMock: !!mockItem
    };
  }
};

/**
 * Update stock quantity
 */
export const updateStockQuantity = async (
  id: string, 
  quantity: number, 
  reason: string,
  tenantId?: string
): Promise<{ success: boolean; currentStock: number; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-stock-adapter', 
    method: 'updateStockQuantity',
    id,
    quantity,
    reason,
    tenantId
  };

  try {
    if (!Product || !StockMovement) {
      throw new Error('Required models not found in Sequelize');
    }
    
    // Start a transaction
    const transaction = await sequelize.transaction();
    
    try {
      // Find product first
      const product = await Product.findOne({
        where: { 
          id,
          deleted: false,
          ...(tenantId ? { tenantId } : {})
        },
        transaction
      });
      
      if (!product) {
        await transaction.rollback();
        return { success: false, currentStock: 0, isMock: false };
      }
      
      const plainProduct = product.get({ plain: true });
      const currentStock = plainProduct.stock || 0;
      const newStock = currentStock + quantity;
      
      // Update product stock
      await product.update({ 
        stock: newStock,
        updatedAt: new Date()
      }, { transaction });
      
      // Record stock movement
      await StockMovement.create({
        productId: id,
        quantity,
        previousStock: currentStock,
        currentStock: newStock,
        reason,
        tenantId: plainProduct.tenantId,
        createdAt: new Date(),
        updatedAt: new Date()
      }, { transaction });
      
      // Commit transaction
      await transaction.commit();
      
      return {
        success: true,
        currentStock: newStock,
        isMock: false
      };
    } catch (error) {
      // Rollback transaction
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error updating stock quantity:', { ...logContext, error: String(error) });
    
    // Fallback with mock behavior
    const mockItem = mockStockItems.find(item => item.id === id);
    if (mockItem) {
      mockItem.currentStock += quantity;
      return {
        success: true,
        currentStock: mockItem.currentStock,
        isMock: true
      };
    }
    
    return {
      success: false,
      currentStock: 0,
      isMock: true
    };
  }
};

/**
 * Get low stock items
 */
export const getLowStockItems = async (tenantId?: string): Promise<{ items: StockItem[]; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-stock-adapter', 
    method: 'getLowStockItems',
    tenantId
  };

  try {
    const result = await searchStockItems({
      lowStock: true,
      tenantId
    });
    
    return {
      items: result.items,
      isMock: result.isMock
    };
  } catch (error) {
    logger.error('Error getting low stock items:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    const lowStockItems = mockStockItems.filter(item => item.isLowStock);
    
    return {
      items: lowStockItems,
      isMock: true
    };
  }
};

export default {
  searchStockItems,
  getStockItemById,
  updateStockQuantity,
  getLowStockItems
};
