import type { NextApiRequest, NextApiResponse } from 'next';
import { authenticateUser, isAuthorized } from '../../../../middleware/auth';
import { withApiHandler, success, error, parseQueryParams, ApiContext } from '@/utils/api-utils';
import { ApiError } from '@/middleware/error-handler';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import productAdapter from '@/lib/adapters/product-adapter';
// Using product adapter for consistent backend-frontend integration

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
const getMockTolingProducts = (tenantId: string = 'default-tenant', count: number = 10) => {
  try {
    // Safely check if DummyDataGenerator is available
    if (typeof DummyDataGenerator !== 'function') {
      logger.warn('DummyDataGenerator is not a constructor, using static mock data');
      return enhanceStaticMockData(staticMockTolingProducts);
    }
    
    const generator = new DummyDataGenerator(tenantId);
    
    // Check if generator is properly initialized
    if (!generator || typeof generator.generateProducts !== 'function') {
      logger.warn('DummyDataGenerator missing generateProducts method');
      return enhanceStaticMockData(staticMockTolingProducts);
    }
    
    // Generate toling products with robust error handling
    let products;
    try {
      products = generator.generateProducts(count);
      if (!Array.isArray(products) || products.length === 0) {
        logger.warn('Generated products is not an array or is empty');
        return enhanceStaticMockData(staticMockTolingProducts);
      }
    } catch (genError) {
      logger.error('Error calling generateProducts:', { error: genError instanceof Error ? genError.message : String(genError) });
      return enhanceStaticMockData(staticMockTolingProducts);
    }
    
    // Transform to toling products with consistent red-orange scheme
    try {
      const categories = ['Bahan Baku', 'Bahan Aktif', 'Bahan Tambahan', 'Kemasan'];
      const categoryColors = ['#ef4444', '#f97316', '#f59e0b', '#d97706']; // Red, orange, amber variations
      
      return products.map((product, index) => {
        // Ensure each product has a categoryIndex within bounds
        const categoryIndex = index % categories.length;
        
        // Extract product name parts safely
        const nameParts = (product.name || 'Produk Toling').split(' ');
        const baseName = nameParts.length > 1 ? nameParts[1] : 'Bahan';
        
        // Generate a realistic purity value (95-99.9%)
        const purity = (95 + (Math.random() * 4.9)).toFixed(1);
        
        // Calculate realistic price based on purity
        const purityFactor = Number(purity) / 100;
        const basePrice = product.price || 100000;
        const adjustedPrice = Math.round(basePrice * (0.8 + purityFactor * 0.4));
        
        return {
          ...product,
          id: `TL${(index + 1).toString().padStart(3, '0')}`,
          name: product.name ? `Toling ${product.name}` : `Toling Bahan ${index + 1}`,
          sku: `TL-${product.sku || `BAH${(index + 1).toString().padStart(3, '0')}`}`,
          category: categories[categoryIndex],
          categoryColor: categoryColors[categoryIndex],
          price: adjustedPrice,
          isToling: true,
          composition: `${purity}% ${baseName}`,
          purity: `${purity}%`,
          usageInstructions: `Gunakan untuk pembuatan racikan ${product.category || categories[categoryIndex].toLowerCase()}`,
          reorderPoint: Math.round((product.stock || 1000) * 0.3), // Set reorder point to 30% of stock
          supplier: product.supplier || 'PT Kimia Farma',
          expiry: formatExpiryDate(new Date(), Math.floor(180 + Math.random() * 540)) // 6-24 months
        };
      });
    } catch (mapError) {
      logger.error('Error mapping products to toling format:', { error: mapError instanceof Error ? mapError.message : String(mapError) });
      return enhanceStaticMockData(staticMockTolingProducts);
    }
  } catch (err) {
    logger.error('Error generating mock toling products:', { error: err instanceof Error ? err.message : String(err) });
    return enhanceStaticMockData(staticMockTolingProducts);
  }
};

// Enhanced static mock data with consistent formatting
const enhanceStaticMockData = (data: any[]) => {
  try {
    if (!Array.isArray(data) || data.length === 0) {
      return staticMockTolingProducts; 
    }
    
    return data.map((item, index) => ({
      ...item,
      id: item.id || `TL${(index + 1).toString().padStart(3, '0')}`,
      category: item.category || 'Bahan Baku',
      categoryColor: item.categoryColor || (index % 2 === 0 ? '#ef4444' : '#f97316'), // Alternate red-orange
      isToling: true,
      composition: item.composition || `100% Bahan Farmasi`,
      purity: item.purity || `${(95 + Math.random() * 5).toFixed(1)}%`,
    }));
  } catch (err) {
    logger.error('Error enhancing static mock data:', { error: err instanceof Error ? err.message : String(err) });
    return staticMockTolingProducts;
  }
};

// Helper to format expiry date string
const formatExpiryDate = (date: Date, daysToAdd: number): string => {
  try {
    const expiryDate = new Date(date);
    expiryDate.setDate(expiryDate.getDate() + daysToAdd);
    return expiryDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  } catch (err) {
    logger.error('Error formatting expiry date:', { error: err instanceof Error ? err.message : String(err) });
    return new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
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
  const startTime = Date.now();
  const requestId = `toling-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  
  try {
    logger.info(`[${requestId}] Getting toling products with query parameters`, { query: req.query });
    
    // Parse query parameters to correct types with enhanced type safety
    const filters = parseQueryParams(req.query, querySchema) as Record<string, any>;
    
    // Set default values for pagination to ensure consistency
    const page = Math.max(1, parseInt(filters.page as string || '1'));
    const limit = Math.min(100, Math.max(1, parseInt(filters.limit as string || '20'))); // Ensure reasonable limit
    
    // Define timeout for database operations
    const timeoutMs = 10000; // 10 seconds timeout for better reliability
    const dbTimeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Database operation timed out')), timeoutMs);
    });
    
    // Race between actual DB operation and timeout
    const resultPromise = productAdapter.getTolingProducts({
      search: (filters.search as string || '').trim(),
      category: (filters.category as string || '').trim(),
      lowStock: filters.lowStock === true || filters.lowStock === 'true',
      page,
      limit,
      sortBy: (filters.sortBy as string || 'name').trim(),
      sortOrder: ((filters.sortOrder as string || 'ASC').toUpperCase() as 'ASC' | 'DESC'),
      supplierId: (filters.supplierId as string || '').trim(),
      shelfPositionId: (filters.shelfPositionId as string || '').trim()
    }, user?.tenantId);
    
    // Wait for either result or timeout
    const result = await Promise.race([resultPromise, dbTimeoutPromise])
      .catch(error => {
        logger.warn(`[${requestId}] Database operation error or timeout:`, error);
        // Create fallback response with enhanced mock data
        const mockCount = limit;
        const mockData = getMockTolingProducts(user?.tenantId, mockCount);
        
        return {
          products: mockData,
          total: mockData.length * 3, // Simulate more data available
          page,
          limit,
          totalPages: Math.ceil((mockData.length * 3) / limit),
          isFromMock: true,
          message: error.message || 'Database operation failed, using fallback data'
        };
      }) as any;
    
    // Log the data source for monitoring and analytics
    if (result.isFromMock) {
      logger.info(`[${requestId}] Returning mock toling product data`);
    } else {
      logger.info(`[${requestId}] Returning ${result.products.length} toling products from database`);
    }
    
    // Process products to ensure consistent format and color scheme
    const formattedProducts = result.products.map((product: any) => {
      // Define fallback category colors if missing
      let categoryColor = product.categoryColor;
      if (!categoryColor) {
        // Match category to specific color in red-orange palette
        if (product.category === 'Bahan Baku') categoryColor = '#ef4444';
        else if (product.category === 'Bahan Aktif') categoryColor = '#f97316';
        else if (product.category === 'Bahan Tambahan') categoryColor = '#f59e0b';
        else if (product.category === 'Kemasan') categoryColor = '#d97706';
        else categoryColor = '#ef4444'; // Default red
      }
      
      return {
        ...product,
        categoryColor,
        isToling: true, // Ensure all products are marked as toling
        // Add useful default fields if missing
        composition: product.composition || `100% ${product.name?.split(' ')[1] || 'Bahan Aktif'}`,
        purity: product.purity || '98.0%',
        // Ensure critical fields exist
        id: product.id || `TL${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        name: product.name || 'Produk Toling',
        sku: product.sku || `TL-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        stock: product.stock || 0,
        price: product.price || 0,
        unit: product.unit || 'Gram'
      };
    });
    
    // Performance tracking
    const requestDuration = Date.now() - startTime;
    logger.info(`[${requestId}] Request completed in ${requestDuration}ms`);
    
    // Return success with comprehensive metadata
    return success(res, {
      message: result.message || `Toling products retrieved successfully${result.isFromMock ? ' (from mock data)' : ''}`,
      data: formattedProducts,
      meta: {
        total: result.total || formattedProducts.length,
        page: result.page || page,
        limit: result.limit || limit,
        totalPages: result.totalPages || Math.ceil((result.total || formattedProducts.length) / (result.limit || limit)),
        isFromMock: result.isFromMock || false,
        responseTime: requestDuration,
        requestId
      }
    });
  } catch (err: any) {
    const requestDuration = Date.now() - startTime;
    logger.error(`[${requestId}] Critical error in toling products API after ${requestDuration}ms:`, { error: err instanceof Error ? err.message : String(err) });
    
    // Generate enhanced emergency fallback data
    const fallbackData = enhanceStaticMockData(staticMockTolingProducts);
    
    // Always return a valid response even in catastrophic failure
    return success(res, {
      message: 'Emergency fallback toling products data',
      data: fallbackData,
      meta: {
        total: fallbackData.length,
        page: 1,
        limit: 20,
        totalPages: 1,
        isFromMock: true,
        emergency: true,
        responseTime: requestDuration,
        requestId,
        error: err.message || 'Unknown error'
      }
    });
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
    logger.error('Error creating toling product:', { error: err instanceof Error ? err.message : String(err) });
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
    logger.error('Error updating toling product:', { error: err instanceof Error ? err.message : String(err) });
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
    logger.error('Error deleting toling product:', { error: err instanceof Error ? err.message : String(err) });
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
        logger.error('Database query failed:', { error: queryError instanceof Error ? queryError.message : String(queryError) });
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
      logger.error('Database query failed for toling products:', { error: err instanceof Error ? err.message : String(err) });
      return null;
    }
  } catch (err) {
    logger.error('Error fetching toling products from database:', { error: err instanceof Error ? err.message : String(err) });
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
    logger.error('Error creating toling product in database:', { error: err instanceof Error ? err.message : String(err) });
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
    logger.error('Error updating toling product in database:', { error: err instanceof Error ? err.message : String(err) });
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
    logger.error('Error deleting toling product from database:', { error: err instanceof Error ? err.message : String(err) });
    throw new ApiError(500, 'Gagal menghapus produk toling dari database', 'DATABASE_ERROR');
  }
}

// Export the handler with API utilities
export default withApiHandler(handler);
