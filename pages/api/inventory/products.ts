/**
 * API Produk Inventaris
 * Menggunakan Sequelize untuk operasi database
 * Operasi langsung ke database tanpa fallback
 * Konsisten dengan skema warna merah-oranye
 */
import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import productAdapter from '@/lib/adapters/product-adapter';
import { v4 as uuidv4 } from 'uuid';
import { Op } from 'sequelize';
import cacheManager from '@/lib/cache-manager';

// Import database client
import db from '../../../models';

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

// Empty mock products array
// Tidak lagi menggunakan mock data

/**
 * Handle inventory products requests
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  try {
    // Authenticate user
    const user = await authenticateUser(req, res);
    
    // Only allow GET requests without authentication
    if (!user && req.method !== 'GET') {
      return error(res, 'Unauthorized', 401);
    }
    
    // Extract product ID from query if present
    const id = req.query.id as string;
    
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
    logger.warn('Error in database query:', { error: String(err) });
    return error(res, 'Internal server error', 500);
  }
}

/**
 * GET - get all products with filtering and pagination
 */
async function getProducts(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    logger.info('Getting products with query parameters');
    
    // Parse query parameters to correct types using type assertion for safety
    const filters = parseQueryParams(req.query, querySchema) as Record<string, any>;
    
    // Sanitasi parameter pagination untuk mencegah overload
    const page = Math.max(1, parseInt(filters.page as string || '1'));
    const limit = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(filters.limit as string || String(DEFAULT_PAGE_SIZE))));
    
    // Gunakan cache jika tersedia
    try {
      const { data: result, isFromCache } = await cacheManager.getCachedData(
        PRODUCTS_CACHE_KEY,
        {
          ...filters,
          page,
          limit,
          tenantId: user?.tenantId || 'default'
        },
        async () => {
          // Jalankan query hanya jika cache miss
          return await productAdapter.getProducts({
            search: filters.search as string,
            category: filters.category as string,
            lowStock: filters.lowStock === 'true',
            page,
            limit,
            sortBy: filters.sortBy as string,
            sortOrder: filters.sortOrder as 'asc' | 'desc',
            isToling: filters.isToling === 'true'
          }, user?.tenantId);
        }
      );
      
      // Tambahkan informasi cache ke response
      return success(res, {
        products: result.products,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          isFromMock: result.isFromMock,
          isFromCache
        }
      });
    } catch (cacheError) {
      logger.error('Cache error, falling back to direct query:', cacheError);
      
      // Fallback ke query langsung jika cache gagal
      const result = await productAdapter.getProducts({
        search: filters.search as string,
        category: filters.category as string,
        lowStock: filters.lowStock === 'true',
        page,
        limit,
        sortBy: filters.sortBy as string,
        sortOrder: filters.sortOrder as 'asc' | 'desc',
        isToling: filters.isToling === 'true'
      }, user?.tenantId);
      
      return success(res, {
        products: result.products,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
          isFromMock: result.isFromMock,
          isFromCache: false
        }
      });
    }
  } catch (err: any) {
    logger.error('Error getting products:', err);
    return error(res, 'Error getting products', 500);
  }
}

/**
 * POST - create a new product
 */
async function createProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Ensure user is authorized to create products
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Tidak memiliki izin untuk membuat produk', 403);
    }
    
    const productData = req.body as ProductData;
    
    // Validasi dasar
    if (!productData.name || !productData.category || !productData.price) {
      return error(res, 'Missing required fields', 400);
    }
    
    // Tambahkan ID jika tidak ada
    if (!productData.id) {
      productData.id = uuidv4();
    }
    
    // Tambahkan tenantId jika ada user
    if (user?.tenantId) {
      productData.tenantId = user.tenantId;
    }
    
    // Buat produk baru di database
    const newProduct = await createProductInDatabase(user?.tenantId, productData);
    
    if (!newProduct) {
      return error(res, 'Failed to create product', 500);
    }
    
    // Invalidasi cache produk untuk memastikan data terbaru ditampilkan
    cacheManager.invalidateEndpointCache(PRODUCTS_CACHE_KEY);
    
    return success(res, { product: newProduct });
  } catch (err: any) {
    logger.error('Error creating product:', err);
    return error(res, 'Error creating product', 500);
  }
}

/**
 * PUT - update an existing product
 */
async function updateProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any, id: string) {
  try {
    // Ensure user is authorized to update products
    if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST'])) {
      return error(res, 'Tidak memiliki izin untuk memperbarui produk', 403);
    }
    
    const productData = req.body as ProductData;
    
    // Pastikan ID konsisten
    if (productData.id && productData.id !== id) {
      return error(res, 'Product ID in body does not match URL parameter', 400);
    }
    
    // Update produk di database
    const updatedProduct = await updateProductInDatabase(id, productData);
    
    if (!updatedProduct) {
      return error(res, 'Product not found or update failed', 404);
    }
    
    // Invalidasi cache produk
    cacheManager.invalidateEndpointCache(PRODUCTS_CACHE_KEY);
    
    return success(res, { product: updatedProduct });
  } catch (err: any) {
    logger.error('Error updating product:', err);
    return error(res, 'Error updating product', 500);
  }
}

/**
 * DELETE - delete a product
 */
async function deleteProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Ensure user is authorized to delete products
    if (!isAuthorized(user, ['ADMIN', 'MANAGER'])) {
      return error(res, 'Tidak memiliki izin untuk menghapus produk', 403);
    }
    
    const id = req.query.id as string;
    
    if (!id) {
      return error(res, 'Product ID is required', 400);
    }
    
    // Hapus produk dari database
    const deleteSuccess = await deleteProductFromDatabase(id);
    
    if (!deleteSuccess) {
      return error(res, 'Product not found or delete failed', 404);
    }
    
    // Invalidasi cache produk
    cacheManager.invalidateEndpointCache(PRODUCTS_CACHE_KEY);
    
    return success(res, { message: 'Product deleted successfully' });
  } catch (err: any) {
    logger.error('Error deleting product:', err);
    return error(res, 'Error deleting product', 500);
  }
}

/**
 * Mengambil produk dari database dengan pagination dan filter
 * Dioptimasi untuk performa dengan select kolom yang dibutuhkan saja
 * dan penggunaan indeks database
 */
async function getProductsFromDatabase(
  tenantId: string | undefined,
  filters: ProductFilters
): Promise<ProductSearchResult | null> {
  try {
    // Create timeout promise for database operations
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timeout')), 5000);
    });
    
    // Check if database is properly initialized
    if (!db) {
      logger.warn('Database connection not available');
      return null;
    }
    
    // Try to authenticate with the database
    try {
      if (typeof db.authenticate === 'function') {
        await Promise.race([
          db.authenticate({ timeout: 2000 }),
          timeoutPromise
        ]);
      }
    } catch (authError) {
      logger.error('Database authentication failed:', authError);
      return null;
    }
    
    // Pastikan model database tersedia
    if (!db.Product) {
      logger.warn('Product model not available in database');
      return null;
    }
    
    // Siapkan kondisi dasar (hanya produk yang tidak dihapus)
    const whereCondition: any = {
      deletedAt: null
    };
    
    // Tambahkan kondisi tenant ID jika ada
    if (tenantId) {
      whereCondition.tenantId = tenantId;
    }
    
    // Tambahkan filter search jika ada - gunakan operator iLike untuk case-insensitive search
    if (filters.search) {
      // Optimasi: Gunakan indeks untuk pencarian
      const searchTerm = `%${filters.search}%`;
      whereCondition[Op.or] = [
        { name: { [Op.iLike]: searchTerm } },
        { sku: { [Op.iLike]: searchTerm } },
        // Description jarang digunakan untuk pencarian, pertimbangkan untuk menghilangkan jika performa menjadi masalah
        { description: { [Op.iLike]: searchTerm } }
      ];
    }
    
    // Tambahkan filter kategori jika ada - gunakan indeks kategori
    if (filters.category) {
      whereCondition.category = filters.category;
    }
    
    // Tambahkan filter stok rendah jika diminta
    if (filters.lowStock) {
      whereCondition.stock = {
        [Op.lte]: db.sequelize.col('reorderPoint')
      };
    }
    
    // Tambahkan filter Toling jika ada - gunakan indeks isToling
    if (filters.isToling !== undefined) {
      whereCondition.isToling = filters.isToling;
    }
    
    // Siapkan options untuk query dengan pagination server-side
    const page = filters.page || 1;
    const limit = Math.min(filters.limit || 20, MAX_PAGE_SIZE);
    const offset = (page - 1) * limit;
    
    // Optimasi: Hanya pilih kolom yang dibutuhkan untuk mengurangi data transfer
    const attributes = [
      'id', 'name', 'sku', 'category', 'categoryColor', 'price', 
      'stock', 'unit', 'location', 'expiry', 'supplier', 'supplierId',
      'reorderPoint', 'image', 'isToling', 'createdAt', 'updatedAt'
    ];
    
    // Siapkan sort order - gunakan indeks untuk kolom yang sering digunakan untuk sorting
    let order: any = [];
    if (filters.sortBy) {
      // Check if it's a valid column to prevent SQL injection
      const hasColumn = function(column: string) {
        const validColumns = Object.keys(db.Product.getAttributes());
        return validColumns.includes(column);
      };
      
      if (hasColumn(filters.sortBy)) {
        order.push([filters.sortBy, filters.sortOrder?.toUpperCase() || 'ASC']);
      } else {
        // Default fallback jika kolom tidak valid
        order.push(['updatedAt', 'DESC']);
      }
    } else {
      // Default sort berdasarkan updated_at yang sudah terindeks
      order.push(['updatedAt', 'DESC']);
    }
    
    // Optimasi: Gunakan findAndCountAll untuk mendapatkan total dan data dalam satu query
    // Ini lebih efisien daripada melakukan dua query terpisah
    const result = await db.Product.findAndCountAll({
      attributes,  // Hanya pilih kolom yang dibutuhkan
      where: whereCondition,
      order,
      limit,
      offset,
      // Tanpa include untuk performa yang lebih baik
    });
    
    const count = result.count;
    const products = result.rows;
    
    // Format hasil query untuk response
    // Optimasi: Gunakan result.rows dan result.count dari findAndCountAll
    return {
      products: products.map(product => {
        const plainProduct = product.get({ plain: true });
        // Pastikan warna kategori konsisten dengan skema merah-oranye
        if (!plainProduct.categoryColor) {
          plainProduct.categoryColor = plainProduct.category === 'Bahan Baku' ? '#f97316' : '#ef4444';
        }
        return plainProduct;
      }),
      total: count,
      page: page,
      limit: limit,
      totalPages: Math.ceil(count / limit)
    };
  } catch (err) {
    logger.error('Error getting products from database:', err);
    return null;
  }
}

/**
 * Membuat produk baru di database
 */
async function createProductInDatabase(
  tenantId: string | undefined,
  productData: ProductData
): Promise<ProductData | null> {
  try {
    // Pastikan model database tersedia
    if (!db || !db.Product) {
      logger.warn('Database model not available');
      return null;
    }
    
    // Generate UUID jika tidak disediakan
    if (!productData.id) {
      productData.id = uuidv4();
    }
    
    // Tambahkan tenantId jika ditentukan
    if (tenantId) {
      productData.tenantId = tenantId;
    }
    
    // Set timestamp default
    productData.createdAt = new Date();
    productData.updatedAt = new Date();
    productData.deletedAt = null;
    
    // Buat produk baru di database
    const productToCreate = {
      ...productData,
      isActive: true // Añadir campo requerido isActive
    };
    const newProduct = await db.models.Product.create(productToCreate);
    
    // Dapatkan data produk yang simple
    const plainProduct = newProduct.get ? newProduct.get({ plain: true }) : newProduct;
    
    return plainProduct;
  } catch (err) {
    logger.error('Error creating product in database', { error: err });
    return null;
  }
}

/**
 * Memperbarui produk yang ada di database
 */
async function updateProductInDatabase(
  id: string,
  productData: ProductData
): Promise<ProductData | null> {
  try {
    // Pastikan model database tersedia
    if (!db || !db.Product) {
      logger.warn('Database model not available');
      return null;
    }
    
    // Set waktu update
    productData.updatedAt = new Date();
    
    // Temukan produk
    const product = await db.Product.findOne({
      where: {
        id: id,
        deletedAt: null
      }
    });
    
    if (!product) {
      logger.warn('Product not found for update', { id });
      return null;
    }
    
    // Update field produk
    await product.update(productData);
    
    // Return produk yang diperbarui
    return product.get({ plain: true });
  } catch (err) {
    logger.error('Error updating product in database', { error: err });
    return null;
  }
}

/**
 * Menghapus (soft delete) produk dari database
 */
async function deleteProductFromDatabase(id: string): Promise<boolean> {
  try {
    // Pastikan model database tersedia
    if (!db || !db.Product) {
      logger.warn('Database model not available');
      return false;
    }
    
    // Temukan produk
    const product = await db.Product.findOne({
      where: {
        id: id,
        deletedAt: null
      }
    });
    
    if (!product) {
      logger.warn('Product not found for deletion', { id });
      return false;
    }
    
    // Soft delete dengan mengatur deletedAt
    await product.update({
      deletedAt: new Date()
    });
    
    return true;
  } catch (err) {
    logger.error('Error deleting product from database', { error: err });
    return false;
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
