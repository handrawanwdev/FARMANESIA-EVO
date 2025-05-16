/**
 * Inventory Movement Adapter for Sequelize
 * 
 * Provides operations for inventory movement tracking with robust error handling
 * and fallback to mock data when database operations fail
 */

import { Op, WhereOptions, Model, ModelStatic, Transaction } from 'sequelize';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import { createExtendedGenerator } from '@/utils/dummy-data-generator-extension';

// Models
const { Product, StockMovement, User } = sequelize.models as {
  Product: ModelStatic<Model<any, any>>;
  StockMovement: ModelStatic<Model<any, any>>;
  User: ModelStatic<Model<any, any>>;
};

// Default error timeout
const DB_TIMEOUT = 5000;

// Interface for movement item
export interface MovementItem {
  id: string;
  productId: string;
  productName: string;
  type: 'in' | 'out';
  typeColor: string;
  quantity: number;
  unitPrice?: number;
  totalValue: number;
  date: string;
  description: string;
  referenceNumber?: string;
  batchNumber?: string;
  stockBefore?: number;
  stockAfter?: number;
  location?: string;
  userId: string;
  userName: string;
  createdAt: string;
  updatedAt: string;
  tenantId: string;
}

// Interface for movement filter
export interface MovementFilter {
  type?: string;
  productId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
  tenantId?: string;
}

// Interface for stats
export interface MovementStats {
  totalIn: number;
  totalOut: number;
  totalInCount: number;
  totalOutCount: number;
}

// Interface for movement list result
export interface MovementListResult {
  movements: MovementItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  stats: MovementStats;
  isMock: boolean;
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
 * Generate mock inventory movements
 */
const generateMockMovements = (count: number, tenantId: string): MovementItem[] => {
  const generator = createExtendedGenerator(tenantId);
  return generator.generateInventoryMovements(count);
};

/**
 * Get inventory movements with filtering
 */
export const getMovements = async (
  filter: MovementFilter = {}
): Promise<MovementListResult> => {
  const logContext = { 
    module: 'inventory-movement-adapter', 
    method: 'getMovements',
    filter: JSON.stringify(filter)
  };

  try {
    // Create query filters
    const where: WhereOptions<any> = {};
    
    // Add tenant filter if provided
    if (filter.tenantId) {
      where.tenantId = filter.tenantId;
    }
    
    // Add type filter
    if (filter.type) {
      where.type = filter.type;
    }
    
    // Add product ID filter
    if (filter.productId) {
      where.productId = filter.productId;
    }
    
    // Add date range filters
    if (filter.startDate) {
      where.date = {
        ...(where.date || {}),
        [Op.gte]: new Date(filter.startDate)
      };
    }
    
    if (filter.endDate) {
      where.date = {
        ...(where.date || {}),
        [Op.lte]: new Date(filter.endDate)
      };
    }
    
    // Add search filter
    if (filter.search) {
      const searchConditions: any[] = [];
      
      // Get product IDs that match the search term
      const productIds = await Product.findAll({
        attributes: ['id'],
        where: {
          name: { [Op.iLike]: `%${filter.search}%` }
        }
      }).then(products => products.map(p => p.get('id')));
      
      // Search in description, reference number, or batch number
      searchConditions.push({ description: { [Op.iLike]: `%${filter.search}%` } });
      searchConditions.push({ referenceNumber: { [Op.iLike]: `%${filter.search}%` } });
      searchConditions.push({ batchNumber: { [Op.iLike]: `%${filter.search}%` } });
      
      // Add product IDs to search conditions
      if (productIds.length > 0) {
        searchConditions.push({ productId: { [Op.in]: productIds } });
      }
      
      where[Op.or] = searchConditions;
    }
    
    // Set up pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const offset = (page - 1) * limit;
    
    // Execute query with timeout
    try {
      if (!StockMovement) {
        throw new Error('StockMovement model not found in Sequelize');
      }
      
      const movementsQuery = Promise.race([
        StockMovement.findAndCountAll({
          where,
          limit,
          offset,
          order: [['date', 'DESC']],
          include: [
            {
              model: Product,
              as: 'product',
              attributes: ['id', 'name'],
              required: false
            },
            {
              model: User,
              as: 'user',
              attributes: ['id', 'name'],
              required: false
            }
          ]
        }),
        createTimeout(DB_TIMEOUT)
      ]) as Promise<{ rows: Model<any, any>[]; count: number }>;
      
      // Calculate stats separately
      const statsQuery = Promise.race([
        StockMovement.findAll({
          where: {
            ...where,
            type: { [Op.in]: ['in', 'out'] }
          },
          attributes: [
            'type',
            [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
            [sequelize.fn('SUM', sequelize.col('totalValue')), 'totalValue']
          ],
          group: ['type'],
          raw: true
        }),
        createTimeout(DB_TIMEOUT)
      ]) as Promise<any[]>;
      
      // Execute both queries in parallel
      const [movementsResult, statsResult] = await Promise.all([movementsQuery, statsQuery]);
      
      // Initialize stats object
      const stats: MovementStats = {
        totalIn: 0,
        totalOut: 0,
        totalInCount: 0,
        totalOutCount: 0
      };
      
      // Calculate stats from query result
      statsResult.forEach((stat: any) => {
        if (stat.type === 'in') {
          stats.totalIn = parseFloat(stat.totalValue || '0');
          stats.totalInCount = parseInt(stat.count || '0', 10);
        } else if (stat.type === 'out') {
          stats.totalOut = parseFloat(stat.totalValue || '0');
          stats.totalOutCount = parseInt(stat.count || '0', 10);
        }
      });
      
      // Map movements to result format
      const movements = movementsResult.rows.map(movement => {
        const plainMovement = movement.get({ plain: true });
        const typeColors = {
          in: '#ef4444',   // Red color
          out: '#f97316'   // Orange color
        };
        
        return {
          id: plainMovement.id,
          productId: plainMovement.productId,
          productName: plainMovement.product?.name || 'Unknown Product',
          type: plainMovement.type,
          typeColor: typeColors[plainMovement.type] || '#ef4444',
          quantity: plainMovement.quantity,
          unitPrice: plainMovement.unitPrice,
          totalValue: plainMovement.totalValue,
          date: plainMovement.date,
          description: plainMovement.description,
          referenceNumber: plainMovement.referenceNumber,
          batchNumber: plainMovement.batchNumber,
          stockBefore: plainMovement.stockBefore,
          stockAfter: plainMovement.stockAfter,
          location: plainMovement.location,
          userId: plainMovement.userId,
          userName: plainMovement.user?.name || 'Unknown User',
          createdAt: plainMovement.createdAt,
          updatedAt: plainMovement.updatedAt,
          tenantId: plainMovement.tenantId
        };
      });
      
      return {
        movements,
        total: movementsResult.count,
        page,
        limit,
        totalPages: Math.ceil(movementsResult.count / limit),
        stats,
        isMock: false
      };
    } catch (queryError) {
      logger.error('Database query for inventory movements failed:', { ...logContext, error: String(queryError) });
      throw queryError;
    }
  } catch (error) {
    logger.error('Error getting inventory movements from database:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    let mockMovements = generateMockMovements(100, filter.tenantId || 'default-tenant');
    
    // Apply filters to mock data
    if (filter.type) {
      mockMovements = mockMovements.filter(mov => mov.type === filter.type);
    }
    
    if (filter.productId) {
      mockMovements = mockMovements.filter(mov => mov.productId === filter.productId);
    }
    
    if (filter.startDate) {
      const start = new Date(filter.startDate);
      mockMovements = mockMovements.filter(mov => new Date(mov.date) >= start);
    }
    
    if (filter.endDate) {
      const end = new Date(filter.endDate);
      mockMovements = mockMovements.filter(mov => new Date(mov.date) <= end);
    }
    
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      mockMovements = mockMovements.filter(mov => 
        mov.productName.toLowerCase().includes(searchLower) ||
        mov.description.toLowerCase().includes(searchLower) ||
        (mov.referenceNumber && mov.referenceNumber.toLowerCase().includes(searchLower)) ||
        (mov.batchNumber && mov.batchNumber.toLowerCase().includes(searchLower))
      );
    }
    
    // Calculate stats
    const inMovements = mockMovements.filter(mov => mov.type === 'in');
    const outMovements = mockMovements.filter(mov => mov.type === 'out');
    const stats: MovementStats = {
      totalIn: inMovements.reduce((sum, mov) => sum + mov.totalValue, 0),
      totalOut: outMovements.reduce((sum, mov) => sum + mov.totalValue, 0),
      totalInCount: inMovements.length,
      totalOutCount: outMovements.length
    };
    
    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedMovements = mockMovements.slice(startIndex, endIndex);
    
    return {
      movements: paginatedMovements,
      total: mockMovements.length,
      page,
      limit,
      totalPages: Math.ceil(mockMovements.length / limit),
      stats,
      isMock: true
    };
  }
};

/**
 * Create a new inventory movement
 */
export const createMovement = async (
  movementData: Partial<MovementItem>
): Promise<{ movement: MovementItem; isMock: boolean }> => {
  const logContext = { 
    module: 'inventory-movement-adapter', 
    method: 'createMovement',
    productId: movementData.productId,
    type: movementData.type
  };

  try {
    if (!StockMovement || !Product) {
      throw new Error('Required models not found in Sequelize');
    }
    
    // Start a transaction
    const transaction = await sequelize.transaction();
    
    try {
      // Get product for stock update
      const product = await Product.findOne({
        where: { 
          id: movementData.productId,
          deleted: false
        },
        transaction
      });
      
      if (!product) {
        await transaction.rollback();
        throw new Error(`Product with ID ${movementData.productId} not found`);
      }
      
      const plainProduct = product.get({ plain: true });
      const stockBefore = plainProduct.stock || 0;
      
      // Calculate stock after based on movement type
      let stockAfter = stockBefore;
      
      if (movementData.type === 'in') {
        stockAfter = stockBefore + (movementData.quantity || 0);
      } else if (movementData.type === 'out') {
        stockAfter = Math.max(0, stockBefore - (movementData.quantity || 0));
      }
      
      // Set type color
      const typeColors = {
        in: '#ef4444',   // Red color
        out: '#f97316'   // Orange color
      };
      
      // Create movement record
      const newMovementData = {
        ...movementData,
        stockBefore,
        stockAfter,
        typeColor: typeColors[movementData.type || 'in'] || '#ef4444',
        totalValue: movementData.totalValue || 
                    (movementData.unitPrice && movementData.quantity) 
                      ? (movementData.unitPrice || 0) * (movementData.quantity || 0) 
                      : 0,
        date: movementData.date || new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const newMovement = await StockMovement.create(newMovementData, { transaction });
      
      // Update product stock
      await product.update({ 
        stock: stockAfter,
        updatedAt: new Date()
      }, { transaction });
      
      // Get user info if available
      let userName = 'Unknown User';
      if (movementData.userId && User) {
        const user = await User.findByPk(movementData.userId);
        if (user) {
          userName = user.get('name') || 'Unknown User';
        }
      }
      
      // Commit transaction
      await transaction.commit();
      
      const result = {
        ...newMovement.get({ plain: true }),
        productName: plainProduct.name || 'Unknown Product',
        userName
      };
      
      return {
        movement: result as MovementItem,
        isMock: false
      };
    } catch (error) {
      // Rollback transaction
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Error creating inventory movement:', { ...logContext, error: String(error) });
    
    // Fallback to mock behavior
    const generator = createExtendedGenerator(movementData.tenantId || 'default-tenant');
    const now = new Date().toISOString();
    
    // Generate mock movement
    const mockMovement: MovementItem = {
      id: `MV-${Math.random().toString(36).substring(2, 10)}`,
      productId: movementData.productId || 'unknown',
      productName: movementData.productName || 'Unknown Product',
      type: movementData.type || 'in',
      typeColor: movementData.type === 'out' ? '#f97316' : '#ef4444',
      quantity: movementData.quantity || 0,
      unitPrice: movementData.unitPrice || 0,
      totalValue: movementData.totalValue || 
                 (movementData.unitPrice && movementData.quantity) 
                   ? (movementData.unitPrice || 0) * (movementData.quantity || 0) 
                   : 0,
      date: movementData.date || now,
      description: movementData.description || 'Mock movement generated due to database error',
      referenceNumber: movementData.referenceNumber,
      batchNumber: movementData.batchNumber,
      stockBefore: movementData.stockBefore || 0,
      stockAfter: movementData.type === 'in' 
                   ? (movementData.stockBefore || 0) + (movementData.quantity || 0)
                   : Math.max(0, (movementData.stockBefore || 0) - (movementData.quantity || 0)),
      location: movementData.location,
      userId: movementData.userId || 'unknown',
      userName: movementData.userName || 'Unknown User',
      createdAt: now,
      updatedAt: now,
      tenantId: movementData.tenantId || 'default-tenant'
    };
    
    return {
      movement: mockMovement,
      isMock: true
    };
  }
};

export default {
  getMovements,
  createMovement
};
