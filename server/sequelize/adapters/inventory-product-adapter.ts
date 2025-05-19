/**
 * Inventory Product Adapter for Sequelize
 * 
 * Provides CRUD operations for Inventory Products with robust error handling
 * and fallback to mock data when database operations fail
 */

import { Op, WhereOptions, Model, ModelStatic } from 'sequelize';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import { mockProducts } from '@/modules/inventory/types';
import { Logger } from 'winston';

// Models
const { Product, ProductCategory, Supplier, ShelfPosition } = sequelize.models as {
  Product: ModelStatic<Model<any, any>>;
  ProductCategory: ModelStatic<Model<any, any>>;
  Supplier: ModelStatic<Model<any, any>>;
  ShelfPosition: ModelStatic<Model<any, any>>;
};

// Default error timeout
const DB_TIMEOUT = 5000;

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
  isMock: boolean;
}

interface SingleProductResult {
  product: any | null;
  isMock: boolean;
}

interface UpdateResult {
  product: any | null;
  success: boolean;
  isMock: boolean;
}

interface DeleteResult {
  success: boolean;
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
 * Get products with filtering and pagination
 */
export const getProducts = async (filter: ProductFilter = {}): Promise<ProductResult> => {
  // Create log context
  const logContext = { 
    module: 'inventory-product-adapter', 
    method: 'getProducts',
    filter: JSON.stringify(filter)
  };

  try {
    // Create query filters
    const where: WhereOptions<any> = { 
      deleted: false 
    };
    
    // Add tenant filter if provided
    if (filter.tenantId) {
      where.tenantId = filter.tenantId;
    }
    
    // Add toling filter if specified
    if (filter.isToling !== undefined) {
      where.isToling = filter.isToling;
    }
    
    // Add search filter
    if (filter.search) {
      const searchConditions: any[] = [
        { name: { [Op.iLike]: `%${filter.search}%` } }
      ];
      
      // Only add these conditions if these fields exist
      searchConditions.push({ sku: { [Op.iLike]: `%${filter.search}%` } });
      searchConditions.push({ description: { [Op.iLike]: `%${filter.search}%` } });
      
      where[Op.or] = searchConditions;
    }
    
    // Add category filter
    if (filter.category) {
      where.categoryId = filter.category;
    }
    
    // Add low stock filter
    if (filter.lowStock) {
      where.stock = { [Op.lte]: sequelize.literal('"reorderPoint"') };
    }
    
    // Add supplier filter
    if (filter.supplierId) {
      where.supplierId = filter.supplierId;
    }
    
    // Add shelf position filter
    if (filter.shelfPositionId) {
      where.shelfPositionId = filter.shelfPositionId;
    }
    
    // Set up pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const offset = (page - 1) * limit;
    
    // Set up sorting
    const order: any = [];
    if (filter.sortBy) {
      order.push([filter.sortBy, filter.sortOrder || 'ASC']);
    } else {
      order.push(['createdAt', 'DESC']);
    }
    
    // Execute query with timeout
    try {
      if (!Product) {
        throw new Error('Product model not found in Sequelize');
      }
      
      const result = await Promise.race([
        Product.findAndCountAll({
          where,
          limit,
          offset,
          order,
          include: [
            { 
              model: ProductCategory, 
              as: 'category',
              required: false
            },
            {
              model: Supplier,
              as: 'supplier',
              required: false
            },
            {
              model: ShelfPosition,
              as: 'shelfPosition',
              required: false
            }
          ]
        }),
        createTimeout(DB_TIMEOUT)
      ]) as { rows: Model<any, any>[]; count: number };
      
      return {
        products: result.rows.map(product => product.get({ plain: true })),
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
        isMock: false
      };
    } catch (queryError) {
      logger.error('Database query for products failed:', { ...logContext, error: String(queryError) });
      throw queryError;
    }
  } catch (error) {
    logger.error('Error getting products from database:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    let filteredProducts = [...mockProducts];
    
    // Apply filters to mock data
    if (filter.isToling !== undefined) {
      filteredProducts = filteredProducts.filter(p => !!p.isToling === filter.isToling);
    }
    
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(searchLower) || 
        (p.sku && p.sku.toLowerCase().includes(searchLower)) || 
        (p.description && p.description.toLowerCase().includes(searchLower))
      );
    }
    
    if (filter.category) {
      filteredProducts = filteredProducts.filter(p => p.categoryId === filter.category);
    }
    
    if (filter.lowStock) {
      filteredProducts = filteredProducts.filter(p => p.stock <= (p.reorderPoint || 0));
    }
    
    if (filter.supplierId) {
      filteredProducts = filteredProducts.filter(p => p.supplierId === filter.supplierId);
    }
    
    if (filter.shelfPositionId) {
      filteredProducts = filteredProducts.filter(p => p.shelfPositionId === filter.shelfPositionId);
    }
    
    // Apply sorting
    if (filter.sortBy) {
      const sortKey = filter.sortBy as keyof typeof filteredProducts[0];
      const sortOrder = filter.sortOrder === 'DESC' ? -1 : 1;
      
      filteredProducts.sort((a, b) => {
        if (a[sortKey] < b[sortKey]) return -1 * sortOrder;
        if (a[sortKey] > b[sortKey]) return 1 * sortOrder;
        return 0;
      });
    } else {
      // Default sort by createdAt DESC
      filteredProducts.sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }
    
    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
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
};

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
      return { product: null, isMock: false };
    }
    
    return { 
      product: product.get({ plain: true }),
      isMock: false
    };
  } catch (error) {
    logger.error('Error getting product by ID:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    const mockProduct = mockProducts.find(p => p.id === id);
    
    return {
      product: mockProduct || null,
      isMock: !!mockProduct
    };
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
      product: newProduct.get({ plain: true }),
      isMock: false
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
      return { product: null, success: false, isMock: false };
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
      success: true,
      isMock: false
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
      success: updated > 0,
      isMock: false
    };
  } catch (error) {
    logger.error('Error deleting product:', { ...logContext, error: String(error) });
    throw error;
  }
};

/**
 * Get all products with low stock (below reorder point)
 */
export const getLowStockProducts = async (tenantId?: string): Promise<{ products: any[], isMock: boolean }> => {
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
      products: products.map((p: Model<any, any>) => p.get({ plain: true })),
      isMock: false
    };
  } catch (error) {
    logger.error('Error getting low stock products:', { ...logContext, error: String(error) });
    
    // Fallback to mock data
    const lowStockProducts = mockProducts
      .filter(p => (p.stock !== undefined) && (p.stock <= (p.reorderPoint || 10)))
      .map(p => ({
        ...p,
        categoryColor: p.categoryColor || '#ef4444' // Maintain the red-orange color scheme
      }));
    
    return {
      products: lowStockProducts,
      isMock: true
    };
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
