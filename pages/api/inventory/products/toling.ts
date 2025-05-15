import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser } from '@/middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import productAdapter from '@/lib/adapters/product-adapter';
import cacheManager from '@/lib/cache-manager';

// Constants for optimization
const TOLING_PRODUCTS_CACHE_KEY = '/api/inventory/products/toling';
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

// Import Sequelize operators
let Sequelize: any;
let Op: any;
try {
  const sequelizeImport = require('sequelize');
  Sequelize = sequelizeImport.Sequelize;
  Op = sequelizeImport.Op;
} catch (err) {
  logger.warn('Failed to import Sequelize library:', { error: String(err) });
  Op = {
    or: 'or',
    iLike: 'iLike',
    lte: 'lte',
    gt: 'gt'
  };
}

// Sample mock data for fallback
const staticMockTolingProducts = [
  {
    id: 'TL001',
    name: 'Toling Paracetamol Bubuk',
    sku: 'TL-PAR-BUK',
    category: 'Bahan Baku',
    categoryColor: '#ef4444',
    price: 150000,
    stock: 3500,
    unit: 'Gram',
    reorderPoint: 1000,
    isToling: true,
    composition: '100% Paracetamol',
    purity: '99.5%',
    updatedAt: new Date(),
    createdAt: new Date()
  },
  {
    id: 'TL002',
    name: 'Toling Salbutamol',
    sku: 'TL-SLB-BUK',
    category: 'Bahan Baku',
    categoryColor: '#f97316',
    price: 275000,
    stock: 1200,
    unit: 'Gram',
    reorderPoint: 500,
    isToling: true,
    composition: '100% Salbutamol',
    purity: '98.7%',
    updatedAt: new Date(),
    createdAt: new Date()
  },
  {
    id: 'TL003',
    name: 'Toling Amoksisilin',
    sku: 'TL-AMX-BUK',
    category: 'Bahan Baku',
    categoryColor: '#ef4444',
    price: 320000,
    stock: 2000,
    unit: 'Gram',
    reorderPoint: 750,
    isToling: true,
    composition: '100% Amoksisilin',
    purity: '99.2%',
    updatedAt: new Date(),
    createdAt: new Date()
  }
];

// Helper function to enhance mock data
function enhanceStaticMockData(data: any[]) {
  return data.map(item => ({
    ...item,
    id: item.id || `TL${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
    categoryColor: item.categoryColor || '#ef4444',
    updatedAt: item.updatedAt || new Date(),
    createdAt: item.createdAt || new Date(),
    isToling: true
  }));
}

// Define query parameters schema
const querySchema = {
  search: { type: 'string' as const },
  category: { type: 'string' as const },
  lowStock: { type: 'boolean' as const },
  page: { type: 'number' as const },
  limit: { type: 'number' as const },
  sortBy: { type: 'string' as const },
  sortOrder: { type: 'string' as const }
};

/**
 * Main API handler for toling products
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  try {
    // Authenticate user
    const user = await authenticateUser(req);
    
    // Allow anonymous access in development
    const isProduction = process.env.NODE_ENV === 'production';
    
    if (!user && isProduction && req.method !== 'GET') {
      return error(res, 'Unauthorized access to toling products', 401);
    }
    
    // Extract product ID from query if present
    const id = req.query.id as string;
    
    // Handle different HTTP methods
    switch (req.method) {
      case 'GET':
        return await getTolingProducts(req, res, context, user);
      case 'POST':
        const newProduct = await createTolingProduct(req, res, context, user);
        // Invalidate cache on successful creation
        if (newProduct) {
          await cacheManager.invalidateEndpointCache(TOLING_PRODUCTS_CACHE_KEY);
        }
        return newProduct;
      case 'PUT':
        const updatedProduct = await updateTolingProduct(req, res, context, user);
        // Invalidate cache on successful update
        if (updatedProduct) {
          await cacheManager.invalidateEndpointCache(TOLING_PRODUCTS_CACHE_KEY);
        }
        return updatedProduct;
      case 'DELETE':
        const deleteResult = await deleteTolingProduct(req, res, context, user);
        // Invalidate cache on successful deletion
        if (deleteResult) {
          await cacheManager.invalidateEndpointCache(TOLING_PRODUCTS_CACHE_KEY);
        }
        return deleteResult;
      default:
        return error(res, 'Method not allowed for toling products', 405);
    }
  } catch (err: any) {
    logger.error('Error in toling products handler:', { error: String(err) });
    return error(res, 'Internal server error processing toling products request', 500);
  }
}

/**
 * GET - Retrieves toling products with optimization, caching and pagination
 */
async function getTolingProducts(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    logger.info('Getting toling products with query parameters');
    
    // Parse and sanitize query parameters
    const params = parseQueryParams(req.query, querySchema);
    
    // Sanitize pagination parameters to prevent overload
    const page = Math.max(1, parseInt(params.page as string || '1'));
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(params.limit as string || String(DEFAULT_PAGE_SIZE))));
    
    // Use cache if available
    try {
      const { data: result, isFromCache } = await cacheManager.getCachedData(
        TOLING_PRODUCTS_CACHE_KEY,
        {
          ...params,
          page,
          limit,
          tenantId: user?.tenantId || 'default'
        },
        async () => {
          // Fetch from database only on cache miss
          const dbResult = await fetchTolingProductsFromDatabase(context, {
            ...params,
            page: page.toString(),
            limit: limit.toString()
          });
          
          if (!dbResult) {
            throw new Error('Database fetch returned null');
          }
          
          return {
            data: dbResult.data,
            meta: {
              ...dbResult.meta,
              isFromMock: false
            }
          };
        }
      );
      
      // Return optimized response with cache info
      return success(res, {
        message: `Retrieved ${result.data.length} toling products${result.meta.isFromMock ? ' (from mock data)' : (isFromCache ? ' (from cache)' : '')}`,
        data: result.data,
        meta: {
          ...result.meta,
          isFromCache
        }
      });
    } catch (cacheError) {
      logger.warn('Cache or database error, falling back to mock data:', { error: String(cacheError) });
      
      // Final fallback to static mock data
      const mockData = enhanceStaticMockData([...staticMockTolingProducts]);
      
      return success(res, {
        message: 'Retrieved toling products (from fallback mock data)',
        data: mockData,
        meta: {
          total: mockData.length,
          page,
          limit,
          totalPages: Math.ceil(mockData.length / limit),
          isFromMock: true,
          isFromCache: false
        }
      });
    }
  } catch (err: any) {
    logger.error('Error retrieving toling products:', { error: String(err) });
    return error(res, 'Internal server error retrieving toling products', 500);
  }
}

/**
 * Optimized database query for toling products
 */
async function fetchTolingProductsFromDatabase(context: ApiContext, params: Record<string, any>) {
  try {
    // Get Sequelize instance
    const db = sequelize;
    if (!db) {
      logger.error('Database connection not available for toling products');
      return null;
    }
    
    // Build where condition for query
    const whereCondition: any = {
      isToling: true,
      deleted: false
    };
    
    // Add search filter if provided - use indexed columns
    if (params.search) {
      const searchTerm = `%${params.search}%`;
      whereCondition[Op.or] = [
        { name: { [Op.iLike]: searchTerm } },
        { sku: { [Op.iLike]: searchTerm } },
        { description: { [Op.iLike]: searchTerm } }
      ];
    }
    
    // Add category filter if provided
    if (params.category) {
      whereCondition.category = params.category;
    }
    
    // Add low stock filter if provided
    if (params.lowStock === 'true') {
      whereCondition.stock = { [Op.lte]: db.literal('"reorderPoint"') };
    }
    
    // Helper to check if field exists
    const hasField = function(field: string) {
      try {
        return !!db.models.Product.rawAttributes[field];
      } catch (err) {
        return false;
      }
    };
    
    // Set up pagination with validation
    const page = Math.max(1, parseInt(params.page || '1'));
    const limit = Math.min(parseInt(params.limit || '20'), MAX_PAGE_SIZE);
    const offset = (page - 1) * limit;
    
    // Select only necessary columns for optimization
    const attributes = [
      'id', 'name', 'sku', 'category', 'categoryColor', 'price', 
      'stock', 'unit', 'location', 'expiry', 'supplier', 'supplierId',
      'reorderPoint', 'image', 'composition', 'purity', 'isToling', 
      'createdAt', 'updatedAt'
    ];
    
    // Set up sorting - use indexed columns when possible
    let order: any = [];
    if (params.sortBy) {
      // Check if sort field is valid
      if (hasField(params.sortBy)) {
        order.push([params.sortBy, params.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']);
      } else {
        order.push(['updatedAt', 'DESC']);
      }
    } else {
      order.push(['updatedAt', 'DESC']);
    }
    
    try {
      // Execute optimized query with timeout handling
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database query timeout after 5 seconds')), 5000);
      });
      
      // Use findAndCountAll to get data and count in a single query
      const queryPromise = db.models.Product.findAndCountAll({
        attributes,
        where: whereCondition,
        order,
        limit,
        offset,
        // Only include related models if they exist and are needed
        include: [
          ...(db.models.Category ? [{ model: db.models.Category, as: 'category', required: false }] : []),
          ...(db.models.Supplier ? [{ model: db.models.Supplier, as: 'supplier', required: false }] : []),
          ...(db.models.ShelfPosition ? [{ model: db.models.ShelfPosition, as: 'shelfPosition', required: false }] : [])
        ]
      });
      
      // Race between query and timeout
      const result = await Promise.race([queryPromise, timeoutPromise]) as any;
      
      if (!result || !result.rows) {
        logger.warn('Query returned invalid result structure');
        return null;
      }
      
      // Format products with enhanced defensive coding
      const products = result.rows.map((product: any) => {
        let plainProduct;
        try {
          plainProduct = product.get({ plain: true });
        } catch (error) {
          logger.warn('Error converting toling product to plain object, using raw:', { error: String(error) });
          plainProduct = product || {};
        }
        
        // Process with null safety
        const categoryInfo = plainProduct.category || {};
        const supplierInfo = plainProduct.supplier || {};
        const shelfPositionInfo = plainProduct.shelfPosition || {};
        
        // Return formatted product with consistent structure
        return {
          id: plainProduct.id || '',
          name: plainProduct.name || 'Unknown Toling Product',
          sku: plainProduct.sku || '',
          description: plainProduct.description || '',
          category: categoryInfo.name || plainProduct.category || 'Bahan Baku',
          // Maintain red-orange color scheme
          categoryColor: categoryInfo.color || plainProduct.categoryColor || '#f97316',
          price: parseFloat(plainProduct.price) || 0,
          stock: plainProduct.stock || 0,
          unit: plainProduct.unit || 'Gram',
          location: plainProduct.location || '',
          supplier: supplierInfo.name || plainProduct.supplier || '',
          supplierId: plainProduct.supplierId || null,
          reorderPoint: plainProduct.reorderPoint || 0,
          image: plainProduct.image || '',
          composition: plainProduct.composition || '100% Active Ingredient',
          purity: plainProduct.purity || '99%',
          shelfPosition: shelfPositionInfo || null,
          createdAt: plainProduct.createdAt || new Date(),
          updatedAt: plainProduct.updatedAt || new Date(),
          isToling: true
        };
      });
      
      // Return optimized response
      return {
        data: products,
        meta: {
          total: result.count,
          page,
          limit,
          totalPages: Math.ceil(result.count / limit),
          isFromMock: false
        }
      };
    } catch (err) {
      logger.error('Database query failed for toling products:', { error: String(err) });
      return null;
    }
  } catch (err) {
    logger.error('Error fetching toling products from database:', { error: String(err) });
    return null;
  }
}

/**
 * POST - Create a new toling product
 */
async function createTolingProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get product data from request body
    const productData = req.body;
    
    // Set isToling flag
    productData.isToling = true;
    
    // Set categoryColor based on product category with red-orange theme
    const categoryColors: Record<string, string> = {
      'Bahan Baku': '#ef4444',
      'Bahan Aktif': '#f97316',
      'Bahan Tambahan': '#f59e0b'
    };
    
    // Default to red if category doesn't match
    productData.categoryColor = productData.category && categoryColors[productData.category]
      ? categoryColors[productData.category]
      : '#ef4444';
    
    // Create product in database
    try {
      const db = sequelize;
      if (!db || !db.models || !db.models.Product) {
        throw new Error('Database connection or Product model not available');
      }
      
      // Ensure product has isActive field
      const productToCreate = {
        ...productData,
        isActive: true,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Create in database
      const newProduct = await db.models.Product.create(productToCreate);
      const plainProduct = newProduct.get({ plain: true });
      
      return success(res, {
        message: 'Toling product created successfully',
        data: {
          ...plainProduct,
          isToling: true
        }
      });
    } catch (dbError) {
      logger.error('Error creating toling product in database:', { error: String(dbError) });
      throw new ApiError(500, 'Failed to create toling product', 'DATABASE_ERROR');
    }
  } catch (err: any) {
    logger.error('Error in createTolingProduct:', { error: String(err) });
    return error(res, err.message || 'Error creating toling product', err.statusCode || 500);
  }
}

/**
 * PUT - Update an existing toling product
 */
async function updateTolingProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get ID from query parameters
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      return error(res, 'Product ID is required', 400);
    }
    
    // Get product data from request body
    const productData = req.body;
    
    // Ensure ID matches
    if (productData.id !== id) {
      return error(res, 'Product ID in body does not match query parameter', 400);
    }
    
    // Ensure this is a toling product
    productData.isToling = true;
    
    // Update in database
    try {
      const db = sequelize;
      if (!db || !db.models || !db.models.Product) {
        throw new Error('Database connection or Product model not available');
      }
      
      // Find product first
      const existingProduct = await db.models.Product.findOne({
        where: { id, isToling: true, deleted: false }
      });
      
      if (!existingProduct) {
        return error(res, 'Toling product not found', 404);
      }
      
      // Update product
      productData.updatedAt = new Date();
      const [updated] = await db.models.Product.update(productData, {
        where: { id },
        returning: true
      });
      
      if (updated === 0) {
        return error(res, 'Failed to update toling product', 500);
      }
      
      // Get updated product
      const updatedProduct = await db.models.Product.findOne({
        where: { id },
        include: [
          { model: db.models.Category, as: 'category', required: false },
          { model: db.models.Supplier, as: 'supplier', required: false }
        ]
      });
      
      const plainProduct = updatedProduct.get({ plain: true });
      
      return success(res, {
        message: 'Toling product updated successfully',
        data: {
          ...plainProduct,
          isToling: true
        }
      });
    } catch (dbError) {
      logger.error('Error updating toling product in database:', { error: String(dbError) });
      throw new ApiError(500, 'Failed to update toling product', 'DATABASE_ERROR');
    }
  } catch (err: any) {
    logger.error('Error in updateTolingProduct:', { error: String(err) });
    return error(res, err.message || 'Error updating toling product', err.statusCode || 500);
  }
}

/**
 * DELETE - Delete a toling product (soft delete)
 */
async function deleteTolingProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get ID from query parameters
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      return error(res, 'Product ID is required', 400);
    }
    
    // Delete from database (soft delete)
    try {
      const db = sequelize;
      if (!db || !db.models || !db.models.Product) {
        throw new Error('Database connection or Product model not available');
      }
      
      // Find product first
      const existingProduct = await db.models.Product.findOne({
        where: { id, isToling: true, deleted: false }
      });
      
      if (!existingProduct) {
        return error(res, 'Toling product not found', 404);
      }
      
      // Soft delete
      const [updated] = await db.models.Product.update(
        { deleted: true, updatedAt: new Date() },
        { where: { id } }
      );
      
      if (updated === 0) {
        return error(res, 'Failed to delete toling product', 500);
      }
      
      return success(res, {
        message: 'Toling product deleted successfully',
        data: { id }
      });
    } catch (dbError) {
      logger.error('Error deleting toling product from database:', { error: String(dbError) });
      throw new ApiError(500, 'Failed to delete toling product', 'DATABASE_ERROR');
    }
  } catch (err: any) {
    logger.error('Error in deleteTolingProduct:', { error: String(err) });
    return error(res, err.message || 'Error deleting toling product', err.statusCode || 500);
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
