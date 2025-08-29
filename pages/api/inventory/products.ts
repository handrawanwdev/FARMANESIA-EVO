/**
 * API Produk Inventaris
 * Menggunakan Sequelize adapter untuk operasi database
 * Operasi dengan timeout protection dan fallback ke mock data
 * Konsisten dengan skema warna merah-oranye
 */
import type { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import logger from '@/lib/logger';
import productAdapter from '@/server/sequelize/adapters/inventory-product-adapter';
import { v4 as uuidv4 } from 'uuid';
import cacheManager from '@/lib/cache-manager';

// Konstanta untuk optimasi
const PRODUCTS_CACHE_KEY = '/api/inventory/products';
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100; // Batasi ukuran halaman untuk mencegah overload

// Type untuk data produk
interface ProductData {
  id: string;
  name: string;
  description?: string;
  sku?: string;
  category: string;
  categoryColor?: string;
  price: number;
  stock: number;
  unit?: string;
  location?: string;
  expiry?: string;
  supplier?: string;
  reorderPoint?: number;
  image?: string;
  isToling?: boolean;
  composition?: string;
  tenantId?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  [key: string]: any;
}

// Type untuk filter pencarian
interface ProductFilters {
  search?: string;
  category?: string;
  supplierId?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  isToling?: boolean;
}

// Type untuk hasil pencarian
interface ProductSearchResult {
  products: ProductData[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Define allowed query params and their types
const querySchema: Record<string, { type: "string" | "number" | "boolean" | "array"; required?: boolean; default?: any }> = {
  search: { type: "string" },
  category: { type: "string" },
  supplierId: { type: "string" },
  lowStock: { type: "boolean" },
  page: { type: "number", default: 1 },
  limit: { type: "number", default: 20 },
  sortBy: { type: "string", default: "updatedAt" },
  sortOrder: { type: "string", default: "desc" },
  isToling: { type: "boolean" },
  shelfPositionId: { type: "string" }
};

/**
 * Handle inventory products requests
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  try {
    // Get authenticated session with improved security
    const session = await getServerSession(req, res, authOptions);
    
    // Only allow GET requests without authentication
    if (!session?.user && req.method !== 'GET') {
      logger.warn('Unauthorized access attempt', { 
        endpoint: '/api/inventory/products',
        method: req.method 
      });
      return error(res, 'Unauthorized', 401);
    }
    
    // Extract user from session
    const user = session?.user;
    
    // Extract product ID from query if present
    const id = req.query.id as string;
    
    // Setup timeout promise to prevent blocking operations
    const TIMEOUT_MS = 10000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    switch (req.method) {
      case 'GET':
        return getProducts(req, res, context, user);
      case 'POST':
        return createProduct(req, res, context, user);
      case 'PUT':
        if (!id) {
          return error(res, 'Product ID is required', 400);
        }
        return updateProduct(req, res, context, user, id);
      case 'DELETE':
        return deleteProduct(req, res, context, user);
      default:
        return error(res, 'Method not allowed', 405);
    }
  } catch (err: any) {
    logger.error('Error in inventory products handler:', { 
      endpoint: '/api/inventory/products',
      error: String(err) 
    });
    return error(res, err.message || 'Internal server error', err.statusCode || 500);
  }
}

/**
 * GET - get all products with filtering and pagination
 */
async function getProducts(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    logger.info('Getting products with query parameters', {
      endpoint: '/api/inventory/products',
      method: 'GET'
    });
    
    // Parse query parameters safely
    const filters: Record<string, any> = {};
    
    // Extract and validate query parameters
    filters.search = req.query.search as string || '';
    filters.category = req.query.category as string || '';
    filters.supplierId = req.query.supplierId as string || '';
    filters.lowStock = req.query.lowStock === 'true';
    filters.page = parseInt(req.query.page as string) || 1;
    filters.limit = parseInt(req.query.limit as string) || DEFAULT_PAGE_SIZE;
    filters.sortBy = req.query.sortBy as string || 'updatedAt';
    filters.sortOrder = req.query.sortOrder as string || 'desc';
    filters.isToling = req.query.isToling === 'true';
    
    // Sanitasi parameter pagination untuk mencegah overload
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, filters.limit || DEFAULT_PAGE_SIZE));
    
    // Get tenant ID from session for multi-tenant support
    const tenantId = user?.tenantId;
    
    // Create cache key based on all parameters
    const cacheKey = `${PRODUCTS_CACHE_KEY}:${tenantId || 'global'}:${page}:${limit}:${filters.search || ''}:${filters.category || ''}:${filters.lowStock || 'false'}:${filters.sortBy || 'updatedAt'}:${filters.sortOrder || 'desc'}:${filters.isToling || 'false'}`;
    
    // Check cache first for optimized performance
    let cachedData: any = null;
    try {
      cachedData = await cacheManager.getCachedData(PRODUCTS_CACHE_KEY, {
        cacheKey
      }, async () => null);
    } catch (cacheError) {
      logger.warn('Cache error, proceeding without cache', { error: cacheError });
    }
    
    if (cachedData && cachedData.data) {
      logger.info('Returning cached products', {
        endpoint: '/api/inventory/products',
        method: 'GET'
      });
      return success(res, {
        message: 'Cached products retrieved successfully',
        data: cachedData.data.data || cachedData.data,
        meta: cachedData.data.meta || { total: 0, page: 1, limit: DEFAULT_PAGE_SIZE, totalPages: 0 }
      });
    }
    
    // Setup timeout protection
    const TIMEOUT_MS = 5000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Database operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    // Use adapter with built-in fallback to mock data and race with timeout
    const productPromise = productAdapter.getProducts({
      search: filters.search,
      category: filters.category,
      supplierId: filters.supplierId,
      lowStock: filters.lowStock === 'true' || filters.lowStock === true,
      page,
      limit,
      sortBy: filters.sortBy || 'updatedAt',
      sortOrder: filters.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC',
      isToling: filters.isToling === 'true' || filters.isToling === true,
      tenantId
    });
    
    try {
      const result = await Promise.race([productPromise, timeoutPromise]) as any;
      
      const { products, total, totalPages, isMock } = result;
      
      // Prepare response data
      const responseData = {
        data: products,
        meta: {
          total,
          page,
          limit,
          totalPages,
          isMock: isMock || false
        }
      };
      
      // Store in cache for future requests
      await cacheManager.getCachedData(PRODUCTS_CACHE_KEY, {
        cacheKey
      }, async () => responseData);
      
      logger.info('Retrieved products', { 
        endpoint: '/api/inventory/products',
        count: products.length,
        isMock: isMock || false
      });
      
      return success(res, {
        message: isMock 
          ? 'Mock products retrieved successfully (fallback mode)' 
          : 'Products retrieved successfully',
        data: products,
        meta: {
          total,
          page,
          limit,
          totalPages,
          isMock: isMock || false
        }
      });
    } catch (dbErr) {
      logger.error('Error fetching products from database:', { 
        endpoint: '/api/inventory/products',
        error: String(dbErr) 
      });
      return error(res, 'Database error retrieving products', 500);
    }
  } catch (err: any) {
    logger.error('Error in getProducts handler:', { 
      endpoint: '/api/inventory/products',
      error: String(err) 
    });
    return error(res, err.message || 'Error retrieving products', err.statusCode || 500);
  }
}

/**
 * POST - create a new product
 */
async function createProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get product data from request body
    const productData = req.body;
    
    // Validator: Ensure required fields
    if (!productData.name) {
      logger.warn('Attempted to create product without name', {
        endpoint: '/api/inventory/products',
        method: 'POST'
      });
      return error(res, 'Product name is required', 400);
    }
    
    // Get tenant ID from session
    const tenantId = user?.tenantId;
    
    // Setup timeout protection
    const TIMEOUT_MS = 5000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Database operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    // Generate ID if not provided
    if (!productData.id) {
      productData.id = uuidv4();
    }
    
    // Create product using adapter with timeout protection
    const createPromise = productAdapter.createProduct(productData, tenantId);
    const result = await Promise.race([createPromise, timeoutPromise]) as any;
    
    if (!result.product) {
      logger.error('Failed to create product', {
        endpoint: '/api/inventory/products',
        method: 'POST'
      });
      return error(res, 'Error creating product', 500);
    }
    
    // Clear cache after creating products
    await cacheManager.invalidateEndpointCache(PRODUCTS_CACHE_KEY);
    
    logger.info('Created new product', { 
      endpoint: '/api/inventory/products',
      id: result.product.id 
    });
    
    return success(res, {
      message: 'Product created successfully',
      data: result.product
    });
  } catch (err: any) {
    logger.error('Error in createProduct handler:', { 
      endpoint: '/api/inventory/products',
      error: String(err) 
    });
    return error(res, err.message || 'Error creating product', err.statusCode || 500);
  }
}

/**
 * PUT - update an existing product
 */
async function updateProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any, id: string) {
  try {
    // Get product data from request body
    const productData = req.body;
    
    // Ensure ID consistency
    if (productData.id && productData.id !== id) {
      logger.warn('Product ID mismatch', { 
        endpoint: '/api/inventory/products',
        bodyId: productData.id, 
        routeId: id 
      });
      return error(res, 'Product ID in body does not match route parameter', 400);
    }
    
    // Set ID
    productData.id = id;
    
    // Get tenant ID from session
    const tenantId = user?.tenantId;
    
    // Setup timeout protection
    const TIMEOUT_MS = 5000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Database operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    // Check if product exists first
    const getProductPromise = productAdapter.getProductById(id, tenantId);
    const existingResult = await Promise.race([getProductPromise, timeoutPromise]) as any;
    
    if (!existingResult.product) {
      logger.warn('Attempted to update non-existent product', { 
        endpoint: '/api/inventory/products',
        id 
      });
      return error(res, 'Product not found', 404);
    }
    
    // Update product with timeout protection
    const updatePromise = productAdapter.updateProduct(id, productData, tenantId);
    const result = await Promise.race([updatePromise, timeoutPromise]) as any;
    
    if (!result.success) {
      logger.error('Failed to update product', { 
        endpoint: '/api/inventory/products',
        id 
      });
      return error(res, 'Error updating product', 500);
    }
    
    // Clear cache after updating products
    await cacheManager.invalidateEndpointCache(PRODUCTS_CACHE_KEY);
    
    logger.info('Updated product', { 
      endpoint: '/api/inventory/products',
      id 
    });
    
    return success(res, {
      message: 'Product updated successfully',
      data: result.product
    });
  } catch (err: any) {
    logger.error('Error in updateProduct handler:', { 
      endpoint: '/api/inventory/products',
      error: String(err) 
    });
    return error(res, err.message || 'Error updating product', err.statusCode || 500);
  }
}

/**
 * DELETE - delete a product
 */
async function deleteProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get ID from query parameters
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      logger.warn('Attempted to delete product without ID', {
        endpoint: '/api/inventory/products',
        method: 'DELETE'
      });
      return error(res, 'Product ID is required', 400);
    }
    
    // Get tenant ID from session
    const tenantId = user?.tenantId;
    
    // Setup timeout protection
    const TIMEOUT_MS = 5000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Database operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    // Check if product exists first
    const getProductPromise = productAdapter.getProductById(id, tenantId);
    const existingResult = await Promise.race([getProductPromise, timeoutPromise]) as any;
    
    if (!existingResult.product) {
      logger.warn('Attempted to delete non-existent product', { 
        endpoint: '/api/inventory/products',
        id 
      });
      return error(res, 'Product not found', 404);
    }
    
    // Delete product with timeout protection
    const deletePromise = productAdapter.deleteProduct(id, tenantId);
    const result = await Promise.race([deletePromise, timeoutPromise]) as any;
    
    if (!result.success) {
      logger.error('Failed to delete product', { 
        endpoint: '/api/inventory/products',
        id 
      });
      return error(res, 'Error deleting product', 500);
    }
    
    // Clear cache after deleting products
    await cacheManager.invalidateEndpointCache(PRODUCTS_CACHE_KEY);
    
    logger.info('Deleted product', { 
      endpoint: '/api/inventory/products',
      id 
    });
    
    return success(res, {
      message: 'Product deleted successfully',
      data: { id }
    });
  } catch (err: any) {
    logger.error('Error in deleteProduct handler:', { 
      endpoint: '/api/inventory/products',
      error: String(err) 
    });
    return error(res, err.message || 'Error deleting product', err.statusCode || 500);
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
