/**
 * API Pencarian Stok Inventaris
 * Menggunakan Sequelize adapter untuk operasi database
 * Operasi dengan timeout protection untuk database produksi
 */
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import logger from '@/lib/logger';
import stockAdapter, { StockSearchResult } from '@/server/sequelize/adapters/inventory-stock-adapter';
import cacheManager from '@/lib/cache-manager';

// Konstanta untuk optimasi
const STOCK_SEARCH_CACHE_KEY = '/api/inventory/stock/search';
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100; // Batasi ukuran halaman untuk mencegah overload

// Define allowed query params and their types
const querySchema: Record<string, { type: "string" | "number" | "boolean" | "array"; required?: boolean; default?: any }> = {
  term: { type: "string" },
  category: { type: "string" },
  lowStock: { type: "boolean" },
  outOfStock: { type: "boolean" },
  nearExpiry: { type: "boolean" },
  location: { type: "string" },
  page: { type: "number", default: 1 },
  limit: { type: "number", default: 20 },
  sortBy: { type: "string", default: "name" },
  sortOrder: { type: "string", default: "asc" }
};

// Define interface for parsed params
interface QueryParams {
  term?: string;
  category?: string;
  lowStock?: boolean | string;
  outOfStock?: boolean | string;
  nearExpiry?: boolean | string;
  location?: string;
  page?: number | string;
  limit?: number | string;
  sortBy?: string;
  sortOrder?: string;
}

/**
 * Handle stock search requests
 */
export default withApiHandler(async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Validate method
  if (req.method !== 'GET') {
    logger.warn('Method not allowed', {
      endpoint: '/api/inventory/stock/search',
      method: req.method
    });
    return error(res, 'Method not allowed', 405);
  }
  
  try {
    // Get authenticated session
    const session = await getServerSession(req, res, authOptions);
    
    // Allow anonymous access in development
    const isProduction = process.env.NODE_ENV === 'production';
    
    if (!session?.user && isProduction) {
      logger.warn('Unauthorized access attempt', {
        endpoint: '/api/inventory/stock/search'
      });
      return error(res, 'Unauthorized access', 401);
    }
    
    // Extract user info from session
    const user = session?.user;
    
    // Parse query parameters
    const params = parseQueryParams(req.query, querySchema) as QueryParams;
    const searchTerm = params.term || '';
    
    // Validate search term
    if (!searchTerm && !params.category && !params.lowStock && !params.outOfStock && !params.nearExpiry && !params.location) {
      logger.warn('No search criteria provided', {
        endpoint: '/api/inventory/stock/search'
      });
      return error(res, 'Please provide at least one search criteria', 400);
    }
    
    // Setup pagination
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, Number(params.limit) || DEFAULT_PAGE_SIZE));
    
    // Create cache key
    const tenantId = user?.tenantId;
    const cacheKey = `${STOCK_SEARCH_CACHE_KEY}:${tenantId || 'global'}:${searchTerm}:${params.category || ''}:${params.lowStock || 'false'}:${params.outOfStock || 'false'}:${params.nearExpiry || 'false'}:${params.location || ''}:${page}:${limit}:${params.sortBy || 'name'}:${params.sortOrder || 'asc'}`;
    
    // Check cache first for optimized performance
    const cachedData = await cacheManager.getCachedData<StockSearchResult | null>(STOCK_SEARCH_CACHE_KEY, {
      cacheKey
    }, async () => null);
    
    if (cachedData && cachedData.data) {
      logger.info('Returning cached stock search results', {
        endpoint: '/api/inventory/stock/search',
        searchTerm
      });
      return success(res, {
        message: 'Cached stock search results retrieved successfully',
        data: cachedData.data.items,
        meta: {
          total: cachedData.data.total,
          page: cachedData.data.page,
          limit: cachedData.data.limit,
          totalPages: cachedData.data.totalPages
        }
      });
    }
    
    // Setup timeout protection - increased for production environment
    const TIMEOUT_MS = 10000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Database operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    // Search stock items with timeout protection
    const searchPromise = stockAdapter.searchStockItems({
      search: searchTerm,
      category: params.category,
      lowStock: params.lowStock === 'true' || params.lowStock === true,
      outOfStock: params.outOfStock === 'true' || params.outOfStock === true,
      nearExpiry: params.nearExpiry === 'true' || params.nearExpiry === true,
      location: params.location,
      page,
      limit,
      sortBy: params.sortBy || 'name',
      sortOrder: params.sortOrder?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC',
      tenantId
    });
    
    try {
      const result = await Promise.race([searchPromise, timeoutPromise]) as StockSearchResult;
      
      // Store in cache for future requests
      await cacheManager.getCachedData(STOCK_SEARCH_CACHE_KEY, {
        cacheKey
      }, async () => result);
      
      logger.info('Stock search completed successfully', { 
        endpoint: '/api/inventory/stock/search',
        searchTerm,
        count: result.items.length
      });
      
      return success(res, {
        message: 'Stock data retrieved successfully',
        data: result.items,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages
        }
      });
    } catch (dbErr) {
      logger.error('Error searching stock items:', { 
        endpoint: '/api/inventory/stock/search',
        error: String(dbErr) 
      });
      return error(res, 'Database error searching stock items', 500);
    }
  } catch (err: any) {
    logger.error('Error in stock search handler:', { 
      endpoint: '/api/inventory/stock/search',
      error: String(err) 
    });
    return error(res, err.message || 'Error searching stock items', err.statusCode || 500);
  }
});
