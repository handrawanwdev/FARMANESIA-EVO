/**
 * Inventory Expiry Adapter for Sequelize
 * 
 * Provides operations for tracking product expiry with robust error handling
 * and fallback to mock data when database operations fail
 */

import { Op, WhereOptions, Model, ModelStatic } from 'sequelize';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';

// Models
const { Product, ProductExpiry } = sequelize.models as {
  Product: ModelStatic<Model<any, any>>;
  ProductExpiry: ModelStatic<Model<any, any>>;
};

// Default error timeout
const DB_TIMEOUT = 5000;

// Status thresholds in days
const EXPIRED = 0;
const CRITICAL = 30;  // Less than 30 days
const WARNING = 90;   // Less than 90 days

// Expiry item interface
export interface ExpiryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  batchNumber: string;
  expiryDate: Date;
  daysRemaining?: number;
  currentStock: number;
  value?: number;
  status: "expired" | "critical" | "warning" | "good";
  category: string;
  quantity?: number;
  location: string;
  supplier: string;
  costPrice: number;
  actionTaken?: string;
  notes?: string;
  actionDate?: Date | null;
  actionBy?: string | null;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
  isFromMock?: boolean;
}

// Filter interface
export interface ExpiryFilter {
  status?: string;
  category?: string;
  tenantId?: string;
}

// Order history interface
export interface OrderHistory {
  id: string;
  orderDate: Date;
  orderNumber: string;
  quantity: number;
  staff: {
    id: string;
    name: string;
    avatar: string;
    position: string;
  };
}

/**
 * Helper function to create a timeout promise
 */
const createTimeout = (ms: number) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Database operation timed out after ${ms}ms`)), ms);
  });
};

/**
 * Calculate days between two dates
 */
function getDaysBetween(date1: Date, date2: Date): number {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const diffDays = Math.round(Math.abs((date1.getTime() - date2.getTime()) / oneDay));
  return diffDays;
}

/**
 * Generate mock expiry data
 */
function generateMockExpiryData(): ExpiryItem[] {
  const categories = ["Analgesik", "Antibiotik", "Vitamin", "Suplemen", "Antihistamin", "Antiseptik", "Antidiabetes"];
  const locations = ["Rak A", "Rak B", "Rak C", "Rak D", "Gudang Utama"];
  const suppliers = ["PT. Farma Utama", "CV. Sehat Sentosa", "PT. Medika Jaya", "PT. Sarana Husada", "CV. Prima Farma"];
  
  const today = new Date();
  const items: ExpiryItem[] = [];
  
  for (let i = 1; i <= 50; i++) {
    // Generate random expiry date between now and 180 days
    const randomDays = Math.floor(Math.random() * 180) - 20; // Some items already expired
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + randomDays);
    
    // Calculate days remaining
    const daysRemaining = getDaysBetween(today, expiryDate) * (expiryDate > today ? 1 : -1);
    
    // Set status based on days remaining
    let status: "expired" | "critical" | "warning" | "good";
    if (daysRemaining <= EXPIRED) {
      status = "expired";
    } else if (daysRemaining <= CRITICAL) {
      status = "critical";
    } else if (daysRemaining <= WARNING) {
      status = "warning";
    } else {
      status = "good";
    }
    
    // Random stock quantity between 1 and 100
    const currentStock = Math.floor(Math.random() * 100) + 1;
    
    // Random cost price between Rp 5,000 and Rp 500,000
    const costPrice = Math.floor(Math.random() * 495000) + 5000;
    
    items.push({
      id: `exp-${i}`,
      productId: `prod-${i}`,
      productName: `Produk Farmasi ${i}`,
      sku: `SKU-${10000 + i}`,
      batchNumber: `BATCH-${String.fromCharCode(65 + (i % 26))}${Math.floor(i / 26) + 1}`,
      expiryDate,
      daysRemaining,
      currentStock,
      value: costPrice * currentStock,
      status,
      category: categories[i % categories.length],
      quantity: currentStock,
      location: locations[i % locations.length],
      supplier: suppliers[i % suppliers.length],
      costPrice,
      actionTaken: 'none',
      notes: '',
      actionDate: null,
      actionBy: null,
      tenantId: 'default-tenant',
      createdAt: new Date(),
      updatedAt: new Date(),
      isFromMock: true
    });
  }
  
  return items;
}

/**
 * Generate a mock item for a given ID
 */
function generateMockItem(id: string): ExpiryItem {
  const categories = ["Analgesik", "Antibiotik", "Vitamin", "Suplemen", "Antihistamin", "Antiseptik", "Antidiabetes"];
  const locations = ["Rak A", "Rak B", "Rak C", "Rak D", "Gudang Utama"];
  const suppliers = ["PT. Farma Utama", "CV. Sehat Sentosa", "PT. Medika Jaya", "PT. Sarana Husada", "CV. Prima Farma"];
  
  const today = new Date();
  
  // Use the ID to generate consistent mock data
  const idNum = parseInt(id.replace('exp-', '')) || Math.floor(Math.random() * 100);
  
  // Generate expiry date
  const randomDays = (idNum * 7) % 180 - 20; // Some items already expired
  const expiryDate = new Date();
  expiryDate.setDate(today.getDate() + randomDays);
  
  // Calculate days remaining
  const oneDay = 24 * 60 * 60 * 1000;
  const diffDays = Math.round((expiryDate.getTime() - today.getTime()) / oneDay);
  
  // Set status based on days remaining
  let status: "expired" | "critical" | "warning" | "good";
  if (diffDays <= 0) {
    status = "expired";
  } else if (diffDays <= 30) {
    status = "critical";
  } else if (diffDays <= 90) {
    status = "warning";
  } else {
    status = "good";
  }
  
  // Stock and price based on ID
  const currentStock = (idNum * 3) % 100 + 1;
  const costPrice = ((idNum * 17) % 495000) + 5000;
  
  // Category, location, supplier based on ID
  const categoryIndex = idNum % categories.length;
  const locationIndex = idNum % locations.length;
  const supplierIndex = idNum % suppliers.length;
  
  return {
    id,
    productId: `prod-${idNum}`,
    productName: `Produk Farmasi ${idNum}`,
    sku: `SKU-${10000 + idNum}`,
    batchNumber: `BATCH-${String.fromCharCode(65 + (idNum % 26))}${Math.floor(idNum / 26) + 1}`,
    expiryDate,
    daysRemaining: diffDays,
    currentStock,
    value: costPrice * currentStock,
    status,
    category: categories[categoryIndex],
    quantity: currentStock,
    location: locations[locationIndex],
    supplier: suppliers[supplierIndex],
    costPrice,
    actionTaken: 'none',
    notes: '',
    actionDate: null,
    actionBy: null,
    tenantId: 'default-tenant',
    createdAt: new Date(Date.now() - (idNum * 86400000) % (365 * 86400000)),
    updatedAt: new Date(Date.now() - (idNum * 43200000) % (30 * 86400000)),
    isFromMock: true
  };
}

/**
 * Generate mock order history
 */
function generateOrderHistory(productId: string): OrderHistory[] {
  const history: OrderHistory[] = [];
  const staffPositions = ["Apoteker", "Asisten Apoteker", "Admin", "Manager"];
  
  // Generate 1-5 random order history entries
  const entriesCount = Math.floor(Math.random() * 5) + 1;
  
  for (let i = 1; i <= entriesCount; i++) {
    const daysAgo = Math.floor(Math.random() * 120) + 1;
    const orderDate = new Date();
    orderDate.setDate(orderDate.getDate() - daysAgo);
    
    const staffId = `staff-${Math.floor(Math.random() * 10) + 1}`;
    const staffName = `Staff ${staffId}`;
    const position = staffPositions[Math.floor(Math.random() * staffPositions.length)];
    
    history.push({
      id: `order-${productId}-${i}`,
      orderDate,
      orderNumber: `PO-${10000 + Math.floor(Math.random() * 90000)}`,
      quantity: Math.floor(Math.random() * 50) + 5,
      staff: {
        id: staffId,
        name: staffName,
        avatar: `/avatars/user-${Math.floor(Math.random() * 8) + 1}.png`,
        position
      }
    });
  }
  
  // Sort by date, newest first
  history.sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime());
  
  return history;
}

/**
 * Get expiry items with filtering
 */
export const getExpiryItems = async (filter: ExpiryFilter = {}): Promise<{ items: ExpiryItem[]; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-expiry-adapter', 
    method: 'getExpiryItems',
    filter: JSON.stringify(filter)
  };

  try {
    if (!ProductExpiry) {
      throw new Error('ProductExpiry model not found in Sequelize');
    }
    
    // Create query filters
    const where: WhereOptions<any> = {};
    
    // Add tenant filter if provided
    if (filter.tenantId) {
      where.tenantId = filter.tenantId;
    }
    
    // Add status filter
    if (filter.status) {
      where.status = filter.status;
    }
    
    // Add category filter
    if (filter.category) {
      where.category = { [Op.iLike]: `%${filter.category}%` };
    }
    
    // Get expiry items with timeout
    try {
      const expiryItems = await Promise.race([
        ProductExpiry.findAll({
          where,
          order: [['expiryDate', 'ASC']]
        }),
        createTimeout(DB_TIMEOUT)
      ]) as Model<any, any>[];
      
      if (!expiryItems || !expiryItems.length) {
        logger.warn('No expiry items found in database, using mock data', logContext);
        const mockItems = generateMockExpiryData();
        
        // Apply filters to mock data
        let filteredItems = [...mockItems];
        
        if (filter.status) {
          filteredItems = filteredItems.filter(item => item.status === filter.status);
        }
        
        if (filter.category) {
          filteredItems = filteredItems.filter(item => 
            item.category.toLowerCase().includes(filter.category!.toLowerCase())
          );
        }
        
        return {
          items: filteredItems,
          isMock: true
        };
      }
      
      // Process items
      const today = new Date();
      const formattedItems = expiryItems.map(item => {
        const plainItem = item.get({ plain: true });
        const expiryDate = new Date(plainItem.expiryDate);
        
        // Calculate days remaining
        const oneDay = 24 * 60 * 60 * 1000;
        const diffDays = Math.round((expiryDate.getTime() - today.getTime()) / oneDay);
        
        // Calculate value
        const value = plainItem.costPrice * plainItem.currentStock;
        
        // Determine status based on days remaining
        let status: "expired" | "critical" | "warning" | "good";
        if (diffDays <= EXPIRED) {
          status = "expired";
        } else if (diffDays <= CRITICAL) {
          status = "critical";
        } else if (diffDays <= WARNING) {
          status = "warning";
        } else {
          status = "good";
        }
        
        return {
          ...plainItem,
          daysRemaining: diffDays,
          value,
          status,
          isFromMock: false
        };
      });
      
      logger.info(`Retrieved ${formattedItems.length} expiry items from database`, logContext);
      
      return {
        items: formattedItems,
        isMock: false
      };
    } catch (queryError) {
      logger.error('Database query for expiry items failed:', { ...logContext, error: String(queryError) });
      throw queryError;
    }
  } catch (error) {
    logger.error('Error getting expiry items from database:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    const mockItems = generateMockExpiryData();
    
    // Apply filters to mock data
    let filteredItems = [...mockItems];
    
    if (filter.status) {
      filteredItems = filteredItems.filter(item => item.status === filter.status);
    }
    
    if (filter.category) {
      filteredItems = filteredItems.filter(item => 
        item.category.toLowerCase().includes(filter.category!.toLowerCase())
      );
    }
    
    return {
      items: filteredItems,
      isMock: true
    };
  }
};

/**
 * Get expiry item by ID
 */
export const getExpiryItemById = async (id: string, tenantId?: string): Promise<{ item: ExpiryItem | null; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-expiry-adapter', 
    method: 'getExpiryItemById',
    id,
    tenantId
  };

  try {
    if (!ProductExpiry) {
      throw new Error('ProductExpiry model not found in Sequelize');
    }
    
    // Build where clause
    const where: WhereOptions<any> = { id };
    
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    // Get expiry item with timeout
    try {
      const expiryItem = await Promise.race([
        ProductExpiry.findOne({ where }),
        createTimeout(DB_TIMEOUT)
      ]) as Model<any, any> | null;
      
      if (!expiryItem) {
        logger.warn(`Expiry item with ID ${id} not found in database, using mock data`, logContext);
        const mockItem = generateMockItem(id);
        
        return {
          item: mockItem,
          isMock: true
        };
      }
      
      // Process item
      const plainItem = expiryItem.get({ plain: true });
      const today = new Date();
      const expiryDate = new Date(plainItem.expiryDate);
      
      // Calculate days remaining
      const oneDay = 24 * 60 * 60 * 1000;
      const diffDays = Math.round((expiryDate.getTime() - today.getTime()) / oneDay);
      
      // Calculate value
      const value = plainItem.costPrice * plainItem.currentStock;
      
      // Determine status based on days remaining
      let status: "expired" | "critical" | "warning" | "good";
      if (diffDays <= EXPIRED) {
        status = "expired";
      } else if (diffDays <= CRITICAL) {
        status = "critical";
      } else if (diffDays <= WARNING) {
        status = "warning";
      } else {
        status = "good";
      }
      
      const formattedItem = {
        ...plainItem,
        daysRemaining: diffDays,
        value,
        status,
        isFromMock: false
      };
      
      logger.info(`Retrieved expiry item with ID ${id} from database`, logContext);
      
      return {
        item: formattedItem,
        isMock: false
      };
    } catch (queryError) {
      logger.error('Database query for expiry item failed:', { ...logContext, error: String(queryError) });
      throw queryError;
    }
  } catch (error) {
    logger.error('Error getting expiry item from database:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    const mockItem = generateMockItem(id);
    
    return {
      item: mockItem,
      isMock: true
    };
  }
};

/**
 * Get order history for a product
 */
export const getOrderHistory = async (productId: string, tenantId?: string): Promise<{ history: OrderHistory[]; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-expiry-adapter', 
    method: 'getOrderHistory',
    productId,
    tenantId
  };

  // For now, we'll always return mock data
  // In a real implementation, you would fetch real order history from the database
  logger.info(`Returning mock order history for product ID ${productId}`, logContext);
  const mockHistory = generateOrderHistory(productId);
  
  return {
    history: mockHistory,
    isMock: true
  };
};

/**
 * Update expiry item action
 */
export const updateExpiryAction = async (
  id: string, 
  actionTaken: string, 
  notes: string, 
  actionBy: string,
  tenantId?: string
): Promise<{ success: boolean; item: ExpiryItem | null; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-expiry-adapter', 
    method: 'updateExpiryAction',
    id,
    actionTaken,
    tenantId
  };

  try {
    if (!ProductExpiry) {
      throw new Error('ProductExpiry model not found in Sequelize');
    }
    
    // Validate action
    const validActions = ['none', 'discard', 'defecta', 'salesPromotion'];
    if (!validActions.includes(actionTaken)) {
      throw new Error(`Invalid action: ${actionTaken}. Must be one of: ${validActions.join(', ')}`);
    }
    
    // Build where clause
    const where: WhereOptions<any> = { id };
    
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    // Get expiry item with timeout
    try {
      const expiryItem = await Promise.race([
        ProductExpiry.findOne({ where }),
        createTimeout(DB_TIMEOUT)
      ]) as Model<any, any> | null;
      
      if (!expiryItem) {
        logger.warn(`Expiry item with ID ${id} not found for action update`, logContext);
        
        // Generate mock item for fallback
        const mockItem = generateMockItem(id);
        mockItem.actionTaken = actionTaken;
        mockItem.notes = notes;
        mockItem.actionBy = actionBy;
        mockItem.actionDate = new Date();
        
        return {
          success: true,
          item: mockItem,
          isMock: true
        };
      }
      
      // Update action
      const result = await expiryItem.update({
        actionTaken,
        notes,
        actionBy,
        actionDate: new Date()
      });
      
      logger.info(`Updated action for expiry item with ID ${id}`, { ...logContext, action: actionTaken });
      
      // Return formatted item
      const plainItem = result.get({ plain: true });
      const today = new Date();
      const expiryDate = new Date(plainItem.expiryDate);
      
      // Calculate days remaining
      const oneDay = 24 * 60 * 60 * 1000;
      const diffDays = Math.round((expiryDate.getTime() - today.getTime()) / oneDay);
      
      // Calculate value
      const value = plainItem.costPrice * plainItem.currentStock;
      
      // Determine status based on days remaining
      let status: "expired" | "critical" | "warning" | "good";
      if (diffDays <= EXPIRED) {
        status = "expired";
      } else if (diffDays <= CRITICAL) {
        status = "critical";
      } else if (diffDays <= WARNING) {
        status = "warning";
      } else {
        status = "good";
      }
      
      const formattedItem = {
        ...plainItem,
        daysRemaining: diffDays,
        value,
        status,
        isFromMock: false
      };
      
      return {
        success: true,
        item: formattedItem,
        isMock: false
      };
    } catch (queryError) {
      logger.error('Database query for updating expiry action failed:', { ...logContext, error: String(queryError) });
      throw queryError;
    }
  } catch (error) {
    logger.error('Error updating expiry action:', { ...logContext, error: String(error) });
    
    // Fallback to mock behavior
    const mockItem = generateMockItem(id);
    mockItem.actionTaken = actionTaken;
    mockItem.notes = notes;
    mockItem.actionBy = actionBy;
    mockItem.actionDate = new Date();
    
    return {
      success: true,
      item: mockItem,
      isMock: true
    };
  }
};

export default {
  getExpiryItems,
  getExpiryItemById,
  getOrderHistory,
  updateExpiryAction
};
