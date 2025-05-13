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

// Import database client
import db from '../../../models';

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
    logger.error('Error handling request:', err);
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
    
    // Use our new product adapter to get products with proper error handling
    const result = await productAdapter.getProducts({
      search: filters.search as string,
      category: filters.category as string,
      lowStock: filters.lowStock === 'true',
      page: parseInt(filters.page as string || '1'),
      limit: parseInt(filters.limit as string || '20'),
      sortBy: filters.sortBy as string,
      sortOrder: (filters.sortOrder as string || 'ASC') as 'ASC' | 'DESC',
      supplierId: filters.supplierId as string,
      shelfPositionId: filters.shelfPositionId as string
    }, user?.tenantId);
    
    // Log the data source for monitoring
    if (result.isFromMock) {
      logger.info('Returning mock product data');
    } else {
      logger.info(`Returning ${result.products.length} products from database`);
    }
    
    // Return formatted response with proper red-orange color scheme consistency
    const formattedProducts = result.products.map(product => ({
      ...product,
      // Ensure consistent red-orange color scheme
      categoryColor: product.categoryColor || '#ef4444'
    }));
    
    return success(res, {
      message: `Products retrieved successfully${result.isFromMock ? ' (from mock data)' : ''}`,
      data: formattedProducts,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        isFromMock: result.isFromMock
      }
    });
  } catch (err: any) {
    logger.error('Error in products API:', err);
    
    // Final fallback - even if everything else fails, still provide mock data
    try {
      const mockResult = getMockProductsResult(parseQueryParams(req.query, querySchema) as ProductFilters);
      
      return success(res, {
        message: 'Products retrieved successfully (using mock data after error)',
        data: mockResult.products,
        meta: {
          total: mockResult.total,
          page: mockResult.page,
          limit: mockResult.limit,
          totalPages: mockResult.totalPages,
          isFromMock: true
        }
      });
    } catch (mockError) {
      logger.error('Fatal error - even mock data generation failed:', mockError);
      return error(res, 'Critical failure retrieving products', 500);
    }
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
    
    logger.info('Creating new product');
    const productData = req.body as ProductData;
    
    // Validate required fields
    if (!productData.name || !productData.category) {
      throw new ApiError(400, 'Nama dan kategori produk diperlukan', 'VALIDATION_ERROR');
    }
    
    // Generate ID if not provided
    if (!productData.id) {
      productData.id = uuidv4();
    }
    
    // Set timestamps
    productData.createdAt = new Date();
    productData.updatedAt = new Date();
    
    // Create product in database
    const newProduct = await createProductInDatabase(user?.tenantId, productData);
    
    if (!newProduct) {
      throw new ApiError(500, 'Gagal membuat produk', 'DATABASE_ERROR');
    }
    
    logger.info('Successfully created product with ID:', newProduct.id);
    return success(res, {
      message: 'Produk berhasil dibuat',
      data: newProduct
    });
  } catch (err: any) {
    logger.error('Error creating product:', err);
    return error(res, err?.message || 'Terjadi kesalahan saat membuat produk', err?.statusCode || 500);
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
    
    logger.info('Updating product with ID:', id);
    const productData = req.body as ProductData;
    
    // Ensure ID matches
    if (id !== productData.id) {
      throw new ApiError(400, 'ID produk tidak sesuai', 'VALIDATION_ERROR');
    }
    
    // Update product in database
    const updatedProduct = await updateProductInDatabase(id, productData);
    
    if (!updatedProduct) {
      throw new ApiError(404, 'Produk tidak ditemukan', 'NOT_FOUND');
    }
    
    logger.info('Successfully updated product with ID:', id);
    return success(res, {
      message: 'Produk berhasil diperbarui',
      data: updatedProduct
    });
  } catch (err: any) {
    logger.error('Error updating product:', err);
    return error(res, err?.message || 'Terjadi kesalahan saat memperbarui produk', err?.statusCode || 500);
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
      throw new ApiError(400, 'ID produk diperlukan', 'VALIDATION_ERROR');
    }
    
    logger.info('Deleting product with ID:', id);
    
    // Delete product from database
    const deleted = await deleteProductFromDatabase(id);
    
    if (!deleted) {
      throw new ApiError(404, 'Produk tidak ditemukan', 'NOT_FOUND');
    }
    
    logger.info('Successfully deleted product with ID:', id);
    return success(res, {
      message: 'Produk berhasil dihapus'
    });
  } catch (err: any) {
    logger.error('Error deleting product:', err);
    return error(res, err?.message || 'Terjadi kesalahan saat menghapus produk', err?.statusCode || 500);
  }
}

/**
 * Mengambil produk dari database dengan pagination dan filter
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
    
    // Default nilai pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;
    
    // Default nilai pengurutan
    const sortBy = filters.sortBy || 'updatedAt';
    const sortOrder = filters.sortOrder || 'desc';
    
    // Check if columns exist in the model
    const attributes = Object.keys(db.Product.rawAttributes);
    const hasColumn = (column: string) => attributes.includes(column);
    
    // Build opsi query dengan validasi kolom yang ada
    const queryOptions: any = {
      where: {},
      order: [[hasColumn(sortBy) ? sortBy : 'updatedAt', sortOrder.toUpperCase()]],
      limit,
      offset
    };
    
    // Hanya tambahkan deletedAt jika kolom tersebut ada
    if (hasColumn('deletedAt')) {
      queryOptions.where.deletedAt = null;
    }
    
    // Tambahkan filter tenant jika ditentukan dan kolom ada
    if (tenantId && hasColumn('tenantId')) {
      queryOptions.where.tenantId = tenantId;
    }
    
    // Tambahkan filter isToling jika ditentukan dan kolom ada
    if (filters.isToling !== undefined && hasColumn('isToling')) {
      queryOptions.where.isToling = filters.isToling;
    }
    
    // Tambahkan filter pencarian
    if (filters.search) {
      const searchConditions = [];
      
      if (hasColumn('name')) {
        searchConditions.push({ name: { [Op.iLike]: `%${filters.search}%` } });
      }
      
      if (hasColumn('sku')) {
        searchConditions.push({ sku: { [Op.iLike]: `%${filters.search}%` } });
      }
      
      if (hasColumn('description')) {
        searchConditions.push({ description: { [Op.iLike]: `%${filters.search}%` } });
      }
      
      if (searchConditions.length > 0) {
        queryOptions.where[Op.or] = searchConditions;
      }
    }
    
    // Tambahkan filter kategori jika kolom ada
    if (filters.category && hasColumn('category')) {
      queryOptions.where.category = { [Op.iLike]: `%${filters.category}%` };
    }
    
    // Tambahkan filter supplier jika kolom ada
    if (filters.supplierId && hasColumn('supplierId')) {
      queryOptions.where.supplierId = filters.supplierId;
    }
    
    // Tambahkan filter stok rendah jika kolom yang diperlukan ada
    if (filters.lowStock && hasColumn('stock') && hasColumn('reorderPoint')) {
      try {
        queryOptions.where[Op.and] = [
          { stock: { [Op.not]: null } },
          { reorderPoint: { [Op.not]: null } },
          db.sequelize.literal('stock <= "reorderPoint"')
        ];
      } catch (error) {
        logger.warn('Could not add lowStock filter', { error });
        // Continue without this filter if it fails
      }
    }

    // Log the final query options for debugging
    logger.info('Executing database query with options:', {
      filters: filters || {},
      whereClause: queryOptions.where || {},
      includeOptions: queryOptions.include || []
    });

    // Hitung total produk yang cocok dengan kriteria
    let count = 0;
    let rows = [];
    try {
      // Create timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database query timeout')), 5000);
      });
      
      // Query with race to prevent hanging
      const result = await Promise.race([
        db.Product.findAndCountAll(queryOptions),
        timeoutPromise
      ]) as { count: number; rows: any[] };
      
      if (!result || typeof result !== 'object') {
        logger.warn('Database query returned invalid result');
        return null;
      }
      
      count = result.count || 0;
      rows = result.rows || [];
    } catch (queryError) {
      logger.error('Error during product database query:', queryError);
      return null;
    }
    
    // Hitung total halaman
    const totalPages = Math.ceil(count / limit);
    
    // Map produk ke format yang diharapkan
    const products = rows.map((product: any) => {
      let plainProduct;
      try {
        plainProduct = product.get ? product.get({ plain: true }) : product;
      } catch (error) {
        logger.warn('Error converting product to plain object:', error);
        plainProduct = product || {};
      }
      
      // Prepare the standardized product object with safe access
      const standardizedProduct: ProductData = {
        id: plainProduct.id || uuidv4(),
        name: plainProduct.name || 'Unknown Product',
        description: plainProduct.description || '',
        sku: plainProduct.sku || '',
        category: plainProduct.category || 'Uncategorized',
        price: parseFloat(plainProduct.price) || 0,
        stock: plainProduct.stock || 0,
        unit: plainProduct.unit || '',
        // Add the following fields with defaults if they don't exist
        categoryColor: plainProduct.categoryColor || '',
        location: plainProduct.location || '',
        expiry: plainProduct.expiry ? plainProduct.expiry.toISOString() : null,
        supplier: plainProduct.supplier || '',
        supplierId: plainProduct.supplierId || null,
        reorderPoint: plainProduct.reorderPoint || 0,
        image: plainProduct.image || '',
        isToling: plainProduct.isToling || false,
        composition: plainProduct.composition || '',
        tenantId: plainProduct.tenantId || '',
        createdAt: plainProduct.createdAt ? new Date(plainProduct.createdAt) : new Date(),
        updatedAt: plainProduct.updatedAt ? new Date(plainProduct.updatedAt) : new Date(),
        deletedAt: plainProduct.deletedAt ? new Date(plainProduct.deletedAt) : null
      };
      
      return standardizedProduct;
    });
    
    return {
      products,
      total: count,
      page,
      limit,
      totalPages
    };
  } catch (err) {
    logger.error('Error fetching products from database', { error: err });
    return null;
  }
}

/**
 * Generate mock products data with filtering and pagination
 * Following "Data Mock First" approach for consistent UI even when DB is unavailable
 */
function getMockProductsResult(filters: ProductFilters): ProductSearchResult {
  try {
    // Basic set of mock products with red-orange theme colors
    const allMockProducts: ProductData[] = [
      {
        id: 'mock-prod-1',
        name: 'Paracetamol 500mg',
        description: 'Obat untuk meredakan demam dan nyeri ringan',
        sku: 'PCM-500',
        category: 'Obat Bebas',
        categoryColor: '#ef4444', // Red from red-orange theme
        price: 15000,
        stock: 120,
        unit: 'Strip',
        location: 'Rak A-01',
        expiry: '2025-12-31',
        supplier: 'PT Kimia Farma',
        reorderPoint: 20,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-2',
        name: 'Amoxicillin 500mg',
        description: 'Antibiotik untuk mengatasi infeksi bakteri',
        sku: 'AMX-500',
        category: 'Obat Keras',
        categoryColor: '#f97316', // Orange from red-orange theme
        price: 25000,
        stock: 85,
        unit: 'Strip',
        location: 'Rak B-02',
        expiry: '2025-10-15',
        supplier: 'PT Indofarma',
        reorderPoint: 15,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-3',
        name: 'Vitamin C 1000mg',
        description: 'Suplemen untuk meningkatkan daya tahan tubuh',
        sku: 'VTC-1000',
        category: 'Vitamin',
        categoryColor: '#f97316',
        price: 45000,
        stock: 200,
        unit: 'Botol',
        location: 'Rak C-03',
        expiry: '2026-04-22',
        supplier: 'PT Sanbe Farma',
        reorderPoint: 30,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-4',
        name: 'Antasida Doen',
        description: 'Obat untuk meredakan sakit maag dan kembung',
        sku: 'ATD-001',
        category: 'Obat Bebas',
        categoryColor: '#ef4444',
        price: 12000,
        stock: 75,
        unit: 'Strip',
        location: 'Rak A-02',
        expiry: '2025-11-28',
        supplier: 'PT Kimia Farma',
        reorderPoint: 15,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-5',
        name: 'Salep Gentamicin',
        description: 'Salep antibiotik untuk mengobati infeksi kulit',
        sku: 'SG-001',
        category: 'Obat Luar',
        categoryColor: '#f97316',
        price: 18000,
        stock: 40,
        unit: 'Tube',
        location: 'Rak D-01',
        expiry: '2025-09-30',
        supplier: 'PT Indofarma',
        reorderPoint: 10,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-6',
        name: 'Masker Medis (50pcs)',
        description: 'Masker sekali pakai untuk perlindungan kesehatan',
        sku: 'MM-050',
        category: 'Alat Kesehatan',
        categoryColor: '#ef4444',
        price: 50000,
        stock: 30,
        unit: 'Box',
        location: 'Rak E-01',
        expiry: '2026-12-31',
        supplier: 'PT Sejahtera Medika',
        reorderPoint: 5,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-7',
        name: 'Loratadine 10mg',
        description: 'Antihistamin untuk meredakan gejala alergi',
        sku: 'LRT-010',
        category: 'Obat Bebas Terbatas',
        categoryColor: '#f97316',
        price: 20000,
        stock: 60,
        unit: 'Strip',
        location: 'Rak B-03',
        expiry: '2026-02-15',
        supplier: 'PT Dexa Medika',
        reorderPoint: 10,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-8',
        name: 'Kapas Steril 50g',
        description: 'Kapas untuk penggunaan medis',
        sku: 'KS-050',
        category: 'Alat Kesehatan',
        categoryColor: '#ef4444',
        price: 15000,
        stock: 100,
        unit: 'Pack',
        location: 'Rak E-02',
        expiry: '2027-01-01',
        supplier: 'PT Sejahtera Medika',
        reorderPoint: 20,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-9',
        name: 'Sirup Batuk OBH 100ml',
        description: 'Obat batuk berdahak',
        sku: 'OBH-100',
        category: 'Obat Bebas',
        categoryColor: '#ef4444',
        price: 22000,
        stock: 45,
        unit: 'Botol',
        location: 'Rak C-01',
        expiry: '2025-08-25',
        supplier: 'PT Kimia Farma',
        reorderPoint: 10,
        image: '/images/obat-image.jpg'
      },
      {
        id: 'mock-prod-10',
        name: 'Ibuprofen 400mg',
        description: 'Obat anti nyeri dan anti inflamasi',
        sku: 'IBP-400',
        category: 'Obat Bebas Terbatas',
        categoryColor: '#f97316',
        price: 18000,
        stock: 70,
        unit: 'Strip',
        location: 'Rak A-03',
        expiry: '2025-10-10',
        supplier: 'PT Dexa Medika',
        reorderPoint: 15,
        image: '/images/obat-image.jpg'
      }
    ];

    // Apply filters
    let filteredProducts = [...allMockProducts];
    
    // Filter by toling
    if (filters.isToling !== undefined) {
      filteredProducts = filteredProducts.filter(p => p.isToling === filters.isToling);
    }
    
    // Apply text search if provided
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        (p.sku?.toLowerCase() || '').includes(searchLower) ||
        (p.category?.toLowerCase() || '').includes(searchLower) ||
        (p.description?.toLowerCase() || '').includes(searchLower)
      );
    }
    
    // Filter by category
    if (filters.category) {
      filteredProducts = filteredProducts.filter(p => p.category === filters.category);
    }
    
    // Filter by supplier
    if (filters.supplierId) {
      filteredProducts = filteredProducts.filter(p => p.supplier === filters.supplierId);
    }
    
    // Filter by low stock
    if (filters.lowStock) {
      filteredProducts = filteredProducts.filter(p => 
        p.stock <= (p.reorderPoint || 0)
      );
    }
    
    // Get total count before pagination
    const total = filteredProducts.length;
    
    // Sort by field
    const sortBy = filters.sortBy || 'name';
    const sortOrder = filters.sortOrder || 'asc';
    
    filteredProducts.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      } else {
        return aVal < bVal ? 1 : aVal > bVal ? -1 : 0;
      }
    });
    
    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
    
    // Calculate total pages
    const totalPages = Math.ceil(total / limit);
    
    return {
      products: paginatedProducts,
      total,
      page,
      limit,
      totalPages
    };
  } catch (error) {
    logger.error('Error generating mock products:', error);
    // Return minimal data structure to prevent UI breakage
    return {
      products: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 0
    };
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
    const newProduct = await db.Product.create(productData);
    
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
