import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';

// Handle potential Sequelize import issues
let Sequelize: any;
let Op: any;
try {
  const sequelizeImport = require('sequelize');
  Sequelize = sequelizeImport.Sequelize;
  Op = sequelizeImport.Op;
} catch (err) {
  logger.warn('Failed to import Sequelize library:', { error: err });
  // Create fallback Op object to prevent null reference errors
  Op = {
    or: 'or',
    iLike: 'iLike',
    lte: 'lte',
    gt: 'gt'
  };
}
import DummyDataGenerator from '@/utils/dummy-data-generator';

// Sample toling product data with red-orange category indicators (used for fallback when database is unavailable)
const staticMockTolingProducts = [
  {
    id: 'TL001',
    name: 'Toling Paracetamol Bubuk',
    description: 'Bahan baku Paracetamol untuk pembuatan obat racikan',
    sku: 'TL-PAR-BUK',
    category: 'Bahan Baku',
    categoryColor: '#ef4444', // Red color for this category
    price: 150000,
    stock: 3500,
    unit: 'Gram',
    location: 'Gudang B-02',
    expiry: '2025-12-15',
    supplier: 'PT Kimia Farma',
    reorderPoint: 1000,
    image: '/images/products/paracetamol-powder.jpg',
    shelfPositionId: 'shelf-t001',
    shelfPosition: {
      id: 'shelf-t001',
      code: 'B-02',
      shelfName: 'Gudang Bahan Baku',
      level: 1,
      section: 'Khusus',
      capacity: 5000,
      currentOccupancy: 3500
    },
    isToling: true,
    composition: '100% Paracetamol',
    purity: '99.5%',
    usageInstructions: 'Gunakan untuk pembuatan racikan obat pereda nyeri dan demam'
  },
  {
    id: 'TL002',
    name: 'Toling Salbutamol',
    description: 'Bahan baku Salbutamol untuk pembuatan obat asma',
    sku: 'TL-SLB-BUK',
    category: 'Bahan Baku',
    categoryColor: '#f97316', // Orange color for this category
    price: 275000,
    stock: 1200,
    unit: 'Gram',
    location: 'Gudang B-03',
    expiry: '2025-10-20',
    supplier: 'PT Medika Bahan',
    reorderPoint: 500,
    image: '/images/products/salbutamol-powder.jpg',
    shelfPositionId: 'shelf-t002',
    shelfPosition: {
      id: 'shelf-t002',
      code: 'B-03',
      shelfName: 'Gudang Bahan Aktif',
      level: 1,
      section: 'Khusus',
      capacity: 3000,
      currentOccupancy: 1200
    },
    isToling: true,
    composition: '100% Salbutamol',
    purity: '98.7%',
    usageInstructions: 'Gunakan untuk pembuatan racikan obat asma'
  },
  {
    id: 'TL003',
    name: 'Toling Amoksisilin',
    description: 'Bahan baku Amoksisilin untuk pembuatan antibiotik',
    sku: 'TL-AMX-BUK',
    category: 'Bahan Baku',
    categoryColor: '#ef4444', // Red color for this category
    price: 320000,
    stock: 2000,
    unit: 'Gram',
    location: 'Gudang B-04',
    expiry: '2026-02-10',
    supplier: 'PT Pharma Ingredients',
    reorderPoint: 750,
    image: '/images/products/amoxicillin-powder.jpg',
    shelfPositionId: 'shelf-t003',
    shelfPosition: {
      id: 'shelf-t003',
      code: 'B-04',
      shelfName: 'Gudang Antibiotik',
      level: 1,
      section: 'Khusus',
      capacity: 4000,
      currentOccupancy: 2000
    },
    isToling: true,
    composition: '100% Amoksisilin',
    purity: '99.2%',
    usageInstructions: 'Gunakan untuk pembuatan racikan antibiotik'
  }
];

// Menggunakan data generator untuk konsistensi dengan skema warna red-orange (#ef4444, #f97316)
const getMockTolingProducts = (tenantId: string = 'default-tenant') => {
  try {
    // Safely check if DummyDataGenerator is available
    if (typeof DummyDataGenerator !== 'function') {
      logger.warn('DummyDataGenerator is not a constructor, using static mock data');
      return staticMockTolingProducts;
    }
    
    const generator = new DummyDataGenerator(tenantId);
    
    // Check if generator is properly initialized
    if (!generator || typeof generator.generateProducts !== 'function') {
      logger.warn('DummyDataGenerator missing generateProducts method');
      return staticMockTolingProducts;
    }
    
    // Membuat 8 produk toling menggunakan generator dengan safe try/catch
    let products;
    try {
      products = generator.generateProducts(8);
      if (!Array.isArray(products) || products.length === 0) {
        logger.warn('Generated products is not an array or is empty');
        return staticMockTolingProducts;
      }
    } catch (genError) {
      logger.error('Error calling generateProducts:', genError);
      return staticMockTolingProducts;
    }
    
    // Mengubah data supaya menjadi produk toling dengan safe operation
    try {
      return products.map((product, index) => ({
        ...product,
        id: `TL${(index + 1).toString().padStart(3, '0')}`,
        sku: `TL-${product.sku || 'UNKNOWN'}`,
        category: 'Bahan Baku',
        categoryColor: '#ef4444', // Ensuring red color for consistency
        isToling: true,
        composition: `100% ${(product.name || '').split(' ')[1] || 'Bahan Aktif'}`,
        purity: `${(95 + Math.random() * 5).toFixed(1)}%`,
        usageInstructions: `Gunakan untuk pembuatan racikan ${product.category || 'farmasi'}`
      }));
    } catch (mapError) {
      logger.error('Error mapping products to toling format:', mapError);
      return staticMockTolingProducts;
    }
  } catch (err) {
    logger.error('Error generating mock toling products:', err);
    return staticMockTolingProducts;
  }
};

// Define allowed query params and their types
const querySchema = {
  search: { type: 'string' as const },
  category: { type: 'string' as const },
  lowStock: { type: 'boolean' as const },
  page: { type: 'number' as const },
  limit: { type: 'number' as const },
  sortBy: { type: 'string' as const },
  sortOrder: { type: 'string' as const },
  shelfPositionId: { type: 'string' as const }
};

/**
 * Handle toling products requests
 */
async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
  context: ApiContext
) {
  // Authenticate user for all requests
  const user = await authenticateUser(req);
  
  // Ensure user is authorized
  const isReadOnlyUser = user.role === 'CASHIER' || user.role === 'STAFF';
  
  if (!isAuthorized(user, ['ADMIN', 'MANAGER', 'PHARMACIST', 'CASHIER', 'STAFF'])) {
    throw new ApiError(403, 'Anda tidak memiliki akses ke modul inventory', 'FORBIDDEN');
  }
  
  // Handle different HTTP methods
  switch (req.method) {
    case 'GET':
      return await getTolingProducts(req, res, context, user);
    case 'POST':
      if (isReadOnlyUser) {
        throw new ApiError(403, 'Anda hanya memiliki akses baca', 'FORBIDDEN');
      }
      return await createTolingProduct(req, res, context, user);
    case 'PUT':
      if (isReadOnlyUser) {
        throw new ApiError(403, 'Anda hanya memiliki akses baca', 'FORBIDDEN');
      }
      return await updateTolingProduct(req, res, context, user);
    case 'DELETE':
      if (isReadOnlyUser) {
        throw new ApiError(403, 'Anda hanya memiliki akses baca', 'FORBIDDEN');
      }
      return await deleteTolingProduct(req, res, context, user);
    default:
      throw new ApiError(405, 'Metode tidak diizinkan', 'METHOD_NOT_ALLOWED');
  }
}

/**
 * GET - get all toling products with filtering and pagination
 */
async function getTolingProducts(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Main try block for handling the entire function
    const params = parseQueryParams(req.query, querySchema);
    
    // Attempt to fetch from database first
    let dbResults;
    try {
      dbResults = await fetchTolingProductsFromDatabase(context, params);
    } catch (dbErr) {
      logger.error('Error fetching toling products from database:', dbErr);
      dbResults = null;
    }
    
    if (dbResults) {
      return success(res, {
        message: 'Toling products retrieved successfully',
        data: dbResults.products,
        meta: {
          total: dbResults.total,
          page: dbResults.page,
          limit: dbResults.limit,
          totalPages: dbResults.totalPages,
          isFromMock: false
        }
      });
    } else {
      // Fall back to mock data if no database results
      const mockData = getMockTolingProducts(user?.tenantId);
      logger.info('Using mock data for toling products');
      
      // Apply filters to mock data (simplified version of filtering)
      let filteredProducts = mockData;
      
      if (params.search) {
        const searchLower = params.search.toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
          p.name.toLowerCase().includes(searchLower) || 
          (p.sku && p.sku.toLowerCase().includes(searchLower)) ||
          (p.description && p.description.toLowerCase().includes(searchLower))
        );
      }
      
      // Apply pagination to mock data
      const page = parseInt(params.page as string || '1');
      const limit = parseInt(params.limit as string || '20');
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedProducts = filteredProducts.slice(startIndex, endIndex);
      
      return success(res, {
        message: 'Toling products retrieved from mock data',
        data: paginatedProducts,
        meta: {
          total: filteredProducts.length,
          page: page,
          limit: limit,
          totalPages: Math.ceil(filteredProducts.length / limit),
          isFromMock: true
        }
      });
    }
  } catch (primaryError) {
    // First level fallback - try to use mock data
    logger.error('Error getting toling products:', primaryError);
    
    try {
      // Second try block - attempt to use generated mock data
      const mockData = getMockTolingProducts(user?.tenantId || 'default');
      logger.info('Using mock data as error fallback for toling products');
      
      return success(res, {
        message: 'Toling products retrieved from mock data (error fallback)',
        data: mockData.slice(0, 20),
        meta: {
          total: mockData.length,
          page: 1,
          limit: 20,
          totalPages: Math.ceil(mockData.length / 20),
          isFromMock: true,
          hasError: true
        }
      });
    } catch (secondaryError) {
      // Second level fallback - use static mock data
      logger.error('Failed to get mock toling products:', secondaryError);
      
      try {
        // Last resort - use hardcoded static data
        return success(res, {
          message: 'Minimal toling products returned (emergency fallback)',
          data: staticMockTolingProducts.slice(0, 3),
          meta: {
            total: 3,
            page: 1,
            limit: 20,
            totalPages: 1,
            isFromMock: true,
            isEmergencyFallback: true
          }
        });
      } catch (finalError) {
        // Absolute final error handler - guaranteed to return something
        logger.error('Critical error in toling products API:', finalError);
        return success(res, {
          message: 'Emergency fallback toling products',
          data: [staticMockTolingProducts[0]],
          meta: {
            total: 1,
            page: 1,
            limit: 20,
            totalPages: 1,
            isFromMock: true,
            isEmergencyFallback: true
          }
        });
      }
    }
  }
}

/**
 * POST - create a new toling product
 */
async function createTolingProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get product data from request body
    const productData = req.body;
    
    // Set isToling flag
    productData.isToling = true;
    
    // Set categoryColor based on product category
    const categoryColors = {
      'Bahan Baku': '#ef4444',
      'Bahan Aktif': '#f97316',
      'Bahan Tambahan': '#f59e0b'
    };
    
    productData.categoryColor = productData.category && categoryColors[productData.category as keyof typeof categoryColors] 
      ? categoryColors[productData.category as keyof typeof categoryColors] 
      : '#ef4444';
    
    // Create the product in the database
    const newProduct = await createTolingProductInDatabase(context, productData);
    
    return success(res, {
      message: 'Produk toling berhasil ditambahkan',
      data: newProduct
    });
  } catch (err: any) {
    logger.error('Error creating toling product:', err);
    return error(res, err?.message || 'Terjadi kesalahan saat menambahkan produk toling', err?.statusCode || 500);
  }
}

/**
 * PUT - update an existing toling product
 */
async function updateTolingProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get ID from query parameters
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      throw new ApiError(400, 'ID produk toling harus disediakan', 'VALIDATION_ERROR');
    }
    
    // Get product data from request body
    const productData = req.body;
    
    // Ensure ID matches
    if (id !== productData.id) {
      throw new ApiError(400, 'ID produk tidak sesuai', 'VALIDATION_ERROR');
    }
    
    // Ensure this is a toling product
    productData.isToling = true;
    
    // Update product in database
    const updatedProduct = await updateTolingProductInDatabase(context, id, productData);
    
    if (!updatedProduct) {
      throw new ApiError(404, 'Produk toling tidak ditemukan', 'NOT_FOUND');
    }
    
    return success(res, {
      message: 'Produk toling berhasil diperbarui',
      data: updatedProduct
    });
  } catch (err: any) {
    logger.error('Error updating toling product:', err);
    return error(res, err?.message || 'Terjadi kesalahan saat memperbarui produk toling', err?.statusCode || 500);
  }
}

/**
 * DELETE - delete a toling product
 */
async function deleteTolingProduct(req: NextApiRequest, res: NextApiResponse, context: ApiContext, user: any) {
  try {
    // Get ID from query parameters
    const { id } = req.query;
    
    if (!id || typeof id !== 'string') {
      throw new ApiError(400, 'ID produk toling harus disediakan', 'VALIDATION_ERROR');
    }
    
    // Delete product from database (soft delete)
    const deleted = await deleteTolingProductFromDatabase(context, id);
    
    if (!deleted) {
      throw new ApiError(404, 'Produk toling tidak ditemukan', 'NOT_FOUND');
    }
    
    return success(res, {
      message: 'Produk toling berhasil dihapus',
      data: { id }
    });
  } catch (err: any) {
    logger.error('Error deleting toling product:', err);
    return error(res, err?.message || 'Terjadi kesalahan saat menghapus produk toling', err?.statusCode || 500);
  }
}

/**
 * Fetch toling products from database
 */
async function fetchTolingProductsFromDatabase(context: ApiContext, params: Record<string, any>) {
  try {
    // Get Sequelize instance
    const db = sequelize;
    
    // Create timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database query timeout')), 5000);
    });

    // Check if sequelize is connected
    if (!db || typeof db.authenticate !== 'function') {
      logger.warn('Sequelize instance not properly initialized');
      return null;
    }
    
    // Check database connection
    try {
      await db.authenticate({ timeout: 2000 });
    } catch (connErr) {
      logger.warn('Database connection failed:', connErr);
      return null;
    }

    // Check if Product model exists
    if (!db.models || !db.models.Product) {
      logger.warn('Product model not found in database');
      return null;
    }

    // Get list of available fields in the Product model
    const availableFields = Object.keys(db.models.Product.rawAttributes || {});
    const hasField = (field: string) => availableFields.includes(field);
    
    // Build query filters based on parameters with field verification
    const queryFilters: any = {};
    
    // Only add isToling filter if the field exists
    if (hasField('isToling')) {
      queryFilters.isToling = true;
    }
    
    // Check for either deletedAt or deleted field
    if (hasField('deletedAt')) {
      queryFilters.deletedAt = null;
    } else if (hasField('deleted')) {
      queryFilters.deleted = false;
    }

    // Add search filters for existing fields only
    if (params.search) {
      const searchConditions = [];
      
      if (hasField('name')) {
        searchConditions.push({ name: { [Op.iLike]: `%${params.search}%` } });
      }
      
      if (hasField('sku')) {
        searchConditions.push({ sku: { [Op.iLike]: `%${params.search}%` } });
      }
      
      if (hasField('description')) {
        searchConditions.push({ description: { [Op.iLike]: `%${params.search}%` } });
      }
      
      if (searchConditions.length > 0) {
        queryFilters[Op.or] = searchConditions;
      }
    }

    // Filter by category if provided and field exists
    if (params.category && hasField('categoryId')) {
      queryFilters.categoryId = params.category;
    }

    // Filter by low stock if requested and fields exist
    if (params.lowStock === true && hasField('stockQty') && hasField('reorderPoint')) {
      try {
        queryFilters.stockQty = { [Op.lte]: db.literal('"reorderPoint"') };
      } catch (error) {
        logger.warn('Could not add lowStock filter for toling products', { error });
      }
    }

    // Filter by shelf position if provided and field exists
    if (params.shelfPositionId && hasField('shelfPositionId')) {
      queryFilters.shelfPositionId = params.shelfPositionId;
    }

    // Set up query options with safe includes
    const queryOptions: any = {
      where: queryFilters,
      limit: parseInt(params.limit || 20),
      offset: ((parseInt(params.page || 1) - 1) * parseInt(params.limit || 20)),
    };
    
    // Add order with field verification
    const sortField = params.sortBy || 'name';
    if (hasField(sortField)) {
      queryOptions.order = [[sortField, params.sortOrder || 'ASC']];
    } else {
      // Fall back to a field we know exists
      queryOptions.order = [[hasField('name') ? 'name' : 'id', params.sortOrder || 'ASC']];
    }

    // Add includes for relations that exist
    const includes = [];
    
    if (db.models.Category && hasField('categoryId')) {
      includes.push({ model: db.models.Category, as: 'category', required: false });
    }
    
    if (db.models.Supplier && hasField('supplierId')) {
      includes.push({ model: db.models.Supplier, as: 'supplier', required: false });
    }
    
    if (db.models.ShelfPosition && hasField('shelfPositionId')) {
      includes.push({ model: db.models.ShelfPosition, as: 'shelfPosition', required: false });
    }
    
    if (includes.length > 0) {
      queryOptions.include = includes;
    }

    logger.info('Toling products query options:', queryOptions);

    // Race between DB query and timeout
    try {
      // Add a try-catch for the database query itself
      let result;
      try {
        result = await Promise.race([
          db.models.Product.findAndCountAll(queryOptions),
          timeoutPromise
        ]);
      } catch (queryError) {
        logger.error('Database query failed:', queryError);
        return null;
      }
      
      if (!result || !result.rows) {
        logger.warn('Query returned invalid result structure');
        return null;
      }

      // Format products for consistency
      return {
        products: result.rows.map((product: any) => {
          // Convert Sequelize instance to plain object
          const plainProduct = product.get ? product.get({ plain: true }) : product;
          
          // Return a standardized product object with safe accesses
          return {
            id: plainProduct.id,
            name: plainProduct.name || 'Unnamed Product',
            description: plainProduct.description || '',
            sku: plainProduct.sku || '',
            // Use either stock or stockQty depending on what's available
            stock: plainProduct.stock || plainProduct.stockQty || 0,
            price: parseFloat(plainProduct.price) || 0,
            unit: plainProduct.unit || '',
            // Handle category data safely
            category: plainProduct.category?.name || plainProduct.categoryName || '',
            categoryColor: plainProduct.category?.color || '#ef4444',
            // Handle supplier data safely
            supplier: plainProduct.supplier?.name || plainProduct.supplierName || '',
            supplierId: plainProduct.supplierId || null,
            // Handle shelf position data safely
            location: plainProduct.location || plainProduct.shelfPosition?.code || '',
            shelfPositionId: plainProduct.shelfPositionId || null,
            // Other fields with safe defaults
            reorderPoint: plainProduct.reorderPoint || 0,
            image: plainProduct.image || '',
            expiry: plainProduct.expiry || null,
            isToling: true,
            // Add timestamps with safe handling
            createdAt: plainProduct.createdAt || new Date(),
            updatedAt: plainProduct.updatedAt || new Date()
          };
        }),
        total: result.count,
        page: parseInt(params.page || 1),
        limit: parseInt(params.limit || 20),
        totalPages: Math.ceil(result.count / (parseInt(params.limit || 20))),
        isFromMock: false
      };
    } catch (err) {
      logger.error('Database query failed for toling products:', err);
      return null;
    }
  } catch (err) {
    logger.error('Error fetching toling products from database:', err);
    return null;
  }
}

/**
 * Create toling product in database
 */
async function createTolingProductInDatabase(context: ApiContext, productData: any) {
  try {
    // Get Sequelize instance
    const db = sequelize;
    
    // Mark as toling product
    productData.isToling = true;
    
    // Create the product
    const newProduct = await db.models.Product.create({
      ...productData,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    
    // Get the plain object
    const plainProduct = newProduct.get({ plain: true });
    
    return {
      ...plainProduct,
      stock: plainProduct.stockQty || 0,
      isToling: true
    };
  } catch (err) {
    logger.error('Error creating toling product in database:', err);
    throw new ApiError(500, 'Gagal membuat produk toling di database', 'DATABASE_ERROR');
  }
}

/**
 * Update toling product in database
 */
async function updateTolingProductInDatabase(context: ApiContext, id: string, productData: any) {
  try {
    // Get Sequelize instance
    const db = sequelize;
    
    // Find the product first
    const existingProduct = await db.models.Product.findOne({
      where: { id, isToling: true, deleted: false }
    });
    
    if (!existingProduct) {
      return null;
    }
    
    // Mark as toling product
    productData.isToling = true;
    productData.updatedAt = new Date();
    
    // Update the product
    const [updated] = await db.models.Product.update(productData, {
      where: { id },
      returning: true
    });
    
    if (updated === 0) {
      return null;
    }
    
    // Get the updated product
    const updatedProduct = await db.models.Product.findOne({
      where: { id },
      include: [
        { model: db.models.Category, as: 'category' },
        { model: db.models.Supplier, as: 'supplier' },
      ]
    });
    
    // Get the plain object
    const plainProduct = updatedProduct ? updatedProduct.get({ plain: true }) : null;
    
    if (!plainProduct) {
      return null;
    }
    
    return {
      ...plainProduct,
      stock: plainProduct.stockQty || 0,
      category: plainProduct.category?.name || plainProduct.categoryName || '',
      categoryColor: plainProduct.category?.color || '#ef4444',
      supplier: plainProduct.supplier?.name || plainProduct.supplierName || '',
      isToling: true
    };
  } catch (err) {
    logger.error('Error updating toling product in database:', err);
    throw new ApiError(500, 'Gagal memperbarui produk toling di database', 'DATABASE_ERROR');
  }
}

/**
 * Delete toling product from database
 */
async function deleteTolingProductFromDatabase(context: ApiContext, id: string) {
  try {
    // Get Sequelize instance
    const db = sequelize;
    
    // Find the product first
    const existingProduct = await db.models.Product.findOne({
      where: { id, isToling: true, deleted: false }
    });
    
    if (!existingProduct) {
      return false;
    }
    
    // Soft delete the product
    const [updated] = await db.models.Product.update(
      { deleted: true, updatedAt: new Date() },
      { where: { id } }
    );
    
    return updated > 0;
  } catch (err) {
    logger.error('Error deleting toling product from database:', err);
    throw new ApiError(500, 'Gagal menghapus produk toling dari database', 'DATABASE_ERROR');
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
