/**
 * Inventory Product Adapter for Sequelize
 * 
 * Provides CRUD operations for Inventory Products with robust error handling
 * and fallback to mock data when database operations fail
 */

import { Op, WhereOptions, Model, ModelStatic } from 'sequelize';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import { Logger } from 'winston';

// Models - with null checks
const models = sequelize?.models || {};
const Product = models.Product as ModelStatic<Model<any, any>> | undefined;
const ProductCategory = models.ProductCategory as ModelStatic<Model<any, any>> | undefined;
const Supplier = models.Supplier as ModelStatic<Model<any, any>> | undefined;
const ShelfPosition = models.ShelfPosition as ModelStatic<Model<any, any>> | undefined;

// Default error timeout - increased for production environment
const DB_TIMEOUT = 10000;

export interface ProductFilter {
  search?: string;
  category?: string;
  lowStock?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  isToling?: boolean;
  supplierId?: string;
  shelfPositionId?: string;
  tenantId?: string;
}

interface ProductResult {
  products: any[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface SingleProductResult {
  product: any | null;
}

interface UpdateResult {
  product: any | null;
  success: boolean;
}

interface DeleteResult {
  success: boolean;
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
 * Get products with filtering and pagination
 */
export async function getProducts(filter: ProductFilter = {}): Promise<ProductResult & { isMock: boolean }> {
  const childLogger = {
    info: (msg: string, data?: any) => logger.info(msg, { adapter: 'inventory-product-adapter', operation: 'getProducts', ...data }),
    warn: (msg: string, data?: any) => logger.warn(msg, { adapter: 'inventory-product-adapter', operation: 'getProducts', ...data }),
    error: (msg: string, data?: any) => logger.error(msg, { adapter: 'inventory-product-adapter', operation: 'getProducts', ...data })
  };

  try {
    // Check if models are available
    if (!Product) {
      childLogger.warn('Product model not available, using mock data');
      return generateMockProducts(filter);
    }

    const {
      search = '',
      category = '',
      lowStock = false,
      page = 1,
      limit = 20,
      sortBy = 'updatedAt',
      sortOrder = 'DESC',
      isToling = false,
      supplierId = '',
      shelfPositionId = '',
      tenantId = ''
    } = filter;

    // Build where conditions
    const whereConditions: any = {};

    // Add tenant filtering if provided
    if (tenantId) {
      whereConditions.tenantId = tenantId;
    }

    // Search functionality
    if (search) {
      whereConditions[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { sku: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }

    // Category filter
    if (category) {
      whereConditions.category = category;
    }

    // Low stock filter
    if (lowStock) {
      whereConditions.stock = { [Op.lt]: sequelize.col('reorderPoint') };
    }

    // Toling filter
    if (isToling !== undefined) {
      whereConditions.isToling = isToling;
    }

    // Supplier filter
    if (supplierId) {
      whereConditions.supplierId = supplierId;
    }

    // Shelf position filter
    if (shelfPositionId) {
      whereConditions.shelfPositionId = shelfPositionId;
    }

    // Calculate offset for pagination
    const offset = (page - 1) * limit;

    // Execute query with timeout protection
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Database query timeout')), DB_TIMEOUT)
    );

    const includeOptions = [];
    
    if (ProductCategory) {
      includeOptions.push({
        model: ProductCategory,
        as: 'categoryInfo',
        required: false,
        attributes: ['id', 'name', 'color']
      });
    }
    
    if (Supplier) {
      includeOptions.push({
        model: Supplier,
        as: 'supplierInfo',
        required: false,
        attributes: ['id', 'name', 'contactPerson', 'phone']
      });
    }
    
    if (ShelfPosition) {
      includeOptions.push({
        model: ShelfPosition,
        as: 'shelfInfo',
        required: false,
        attributes: ['id', 'name', 'location']
      });
    }

    const queryPromise = Product.findAndCountAll({
      where: whereConditions,
      include: includeOptions,
      limit,
      offset,
      order: [[sortBy, sortOrder]],
      distinct: true
    });

    const result = await Promise.race([queryPromise, timeoutPromise]) as any;
    
    const totalPages = Math.ceil(result.count / limit);

    childLogger.info(`Retrieved ${result.rows.length} products from database`);

    return {
      products: result.rows,
      total: result.count,
      page,
      limit,
      totalPages,
      isMock: false
    };

  } catch (error) {
    childLogger.error('Database error retrieving products:', error);
    
    // Fallback to mock data
    return generateMockProducts(filter);
  }
}

// Mock data generator function
function generateMockProducts(filter: ProductFilter = {}): ProductResult & { isMock: boolean } {
  const mockProducts = [
    {
      id: '1',
      name: 'Paracetamol 500mg',
      description: 'Obat penurun panas dan pereda nyeri',
      sku: 'PAR-500',
      category: 'Obat Bebas',
      categoryColor: '#10B981',
      price: 5000,
      stock: 150,
      unit: 'Strip',
      location: 'Rak A-1',
      expiry: '2025-12-31',
      supplier: 'PT Kimia Farma',
      reorderPoint: 50,
      isToling: false,
      composition: 'Paracetamol 500mg',
      tenantId: 'default-tenant'
    },
    {
      id: '2',
      name: 'Amoxicillin 500mg',
      description: 'Antibiotik untuk infeksi bakteri',
      sku: 'AMX-500',
      category: 'Obat Keras',
      categoryColor: '#EF4444',
      price: 15000,
      stock: 75,
      unit: 'Strip',
      location: 'Rak B-2',
      expiry: '2025-10-15',
      supplier: 'PT Sanbe Farma',
      reorderPoint: 30,
      isToling: false,
      composition: 'Amoxicillin 500mg',
      tenantId: 'default-tenant'
    },
    {
      id: '3',
      name: 'Vitamin C 1000mg',
      description: 'Suplemen vitamin C untuk daya tahan tubuh',
      sku: 'VIT-C-1000',
      category: 'Suplemen',
      categoryColor: '#F59E0B',
      price: 25000,
      stock: 200,
      unit: 'Botol',
      location: 'Rak C-3',
      expiry: '2026-03-20',
      supplier: 'PT Kalbe Farma',
      reorderPoint: 20,
      isToling: false,
      composition: 'Ascorbic Acid 1000mg',
      tenantId: 'default-tenant'
    }
  ];

  const { page = 1, limit = 20, search = '' } = filter;
  
  // Apply search filter
  let filteredProducts = mockProducts;
  if (search) {
    filteredProducts = mockProducts.filter(product => 
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase()) ||
      product.description.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Apply pagination
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  return {
    products: paginatedProducts,
    total: filteredProducts.length,
    page,
    limit,
    totalPages: Math.ceil(filteredProducts.length / limit),
    isMock: true
  };
}

/**
 * Get a single product by ID
 */
export const getProductById = async (id: string, tenantId?: string): Promise<SingleProductResult> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'getProductById',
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
          { model: Supplier, as: 'supplier', required: false },
          { model: ShelfPosition, as: 'shelfPosition', required: false }
        ]
      }),
      createTimeout(DB_TIMEOUT)
    ]) as Model<any, any> | null;
    
    if (!product) {
      return { product: null };
    }
    
    return { 
      product: product.get({ plain: true })
    };
  } catch (error) {
    logger.error('Error getting product by ID:', { ...logContext, error: String(error) });
    throw error;
  }
};

/**
 * Create a new product
 */
export const createProduct = async (productData: any, tenantId?: string): Promise<SingleProductResult> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'createProduct',
    tenantId
  };

  try {
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    // Add tenant ID if provided
    if (tenantId) {
      productData.tenantId = tenantId;
    }
    
    // Add timestamps
    const now = new Date();
    productData.createdAt = now;
    productData.updatedAt = now;
    
    // Create product with timeout
    const newProduct = await Promise.race([
      Product.create(productData),
      createTimeout(DB_TIMEOUT)
    ]) as Model<any, any>;
    
    return { 
      product: newProduct.get({ plain: true })
    };
  } catch (error) {
    logger.error('Error creating product:', { ...logContext, error: String(error) });
    throw error;
  }
};

/**
 * Update an existing product
 */
export const updateProduct = async (id: string, productData: any, tenantId?: string): Promise<UpdateResult> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'updateProduct',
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
    
    // Update timestamp
    productData.updatedAt = new Date();
    
    // Update product with timeout
    const result = await Promise.race([
      Product.update(productData, {
        where,
        returning: true
      }),
      createTimeout(DB_TIMEOUT)
    ]) as [number, Model<any, any>[]];
    
    const [updated] = result;
    
    if (updated === 0) {
      return { product: null, success: false };
    }
    
    // Get updated product
    const updatedProduct = await Product.findOne({
      where: { id },
      include: [
        { model: ProductCategory, as: 'category', required: false },
        { model: Supplier, as: 'supplier', required: false },
        { model: ShelfPosition, as: 'shelfPosition', required: false }
      ]
    });
    
    return { 
      product: updatedProduct?.get({ plain: true }) || null,
      success: true
    };
  } catch (error) {
    logger.error('Error updating product:', { ...logContext, error: String(error) });
    throw error;
  }
};

/**
 * Delete a product (soft delete)
 */
export const deleteProduct = async (id: string, tenantId?: string): Promise<DeleteResult> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'deleteProduct',
    id,
    tenantId
  };

  try {
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    // Build where clause
    const where: WhereOptions<any> = { id };
    
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    // Soft delete
    const result = await Promise.race([
      Product.update(
        { deleted: true, updatedAt: new Date() },
        { where }
      ),
      createTimeout(DB_TIMEOUT)
    ]) as [number, Model<any, any>[]];
    
    const [updated] = result;
    
    return { 
      success: updated > 0
    };
  } catch (error) {
    logger.error('Error deleting product:', { ...logContext, error: String(error) });
    throw error;
  }
};

/**
 * Get all products with low stock (below reorder point)
 */
export const getLowStockProducts = async (tenantId?: string): Promise<{ products: any[] }> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'getLowStockProducts',
    tenantId
  };

  try {
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    // Build where clause
    const where: WhereOptions<any> = {
      deleted: false,
      stock: { [Op.lte]: sequelize.literal('"reorderPoint"') }
    };
    
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    // Get low stock products with timeout
    const products = await Promise.race([
      Product.findAll({
        where,
        include: [
          { model: ProductCategory, as: 'category', required: false },
          { model: Supplier, as: 'supplier', required: false }
        ],
        order: [['stock', 'ASC']]
      }),
      createTimeout(DB_TIMEOUT)
    ]) as Model<any, any>[];
    
    return {
      products: products.map((p: Model<any, any>) => p.get({ plain: true }))
    };
  } catch (error) {
    logger.error('Error getting low stock products:', { ...logContext, error: String(error) });
    throw error;
  }
};

/**
 * Get toling products with filtering and enhanced features
 */
export const getTolingProducts = async (filter: ProductFilter = {}): Promise<ProductResult> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'getTolingProducts',
    filter: JSON.stringify(filter)
  };

  try {
    // Add toling filter
    return getProducts({
      ...filter,
      isToling: true
    });
  } catch (error) {
    logger.error('Error fetching toling products:', { ...logContext, error: String(error) });
    throw error;
  }
};

export default {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  getTolingProducts
};
