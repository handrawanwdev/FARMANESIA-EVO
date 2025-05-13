/**
 * Product Adapter for Sequelize
 * 
 * Provides CRUD operations for Products with robust error handling
 * and fallback to mock data when database operations fail
 */

import { Op } from 'sequelize';
import sequelize from '@/lib/db';
import logger from '@/lib/logger';
import { mockProducts } from '@/modules/inventory/types';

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
}

// Helper function to create a timeout promise
const createTimeout = (ms: number) => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Database operation timed out after ${ms}ms`)), ms);
  });
};

/**
 * Get products with filtering and pagination
 */
export const getProducts = async (filter: ProductFilter = {}, tenantId?: string) => {
  try {
    // Create query filters
    const where: any = {};
    
    // Add tenant filter if provided
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    // Add toling filter if specified
    if (filter.isToling !== undefined) {
      where.isToling = filter.isToling;
    }
    
    // Add search filter
    if (filter.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${filter.search}%` } },
        { sku: { [Op.iLike]: `%${filter.search}%` } },
        { description: { [Op.iLike]: `%${filter.search}%` } }
      ];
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
      const Product = sequelize.models.Product;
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
              model: sequelize.models.ProductCategory, 
              as: 'productCategory',
              required: false
            },
            {
              model: sequelize.models.Supplier,
              as: 'productSupplier',
              required: false
            }
          ]
        }),
        createTimeout(DB_TIMEOUT)
      ]);
      
      return {
        products: result.rows.map(product => product.get({ plain: true })),
        total: result.count,
        page,
        limit,
        totalPages: Math.ceil(result.count / limit),
        isFromMock: false
      };
    } catch (queryError) {
      logger.error('Database query for products failed:', queryError);
      throw queryError;
    }
  } catch (error) {
    logger.error('Error getting products from database:', error);
    
    // Fallback to mock data - following the "Data Mock First" approach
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
      filteredProducts = filteredProducts.filter(p => p.stock <= (p.reorderPoint || 10));
    }
    
    // Apply pagination
    const page = filter.page || 1;
    const limit = filter.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    // Ensure red-orange color scheme consistency
    const productsWithCorrectColors = filteredProducts.map(p => ({
      ...p,
      categoryColor: p.categoryColor || '#ef4444' // Default to red if not specified
    }));
    
    return {
      products: productsWithCorrectColors.slice(startIndex, endIndex),
      total: filteredProducts.length,
      page,
      limit,
      totalPages: Math.ceil(filteredProducts.length / limit),
      isFromMock: true
    };
  }
};

/**
 * Get a single product by ID
 */
export const getProductById = async (id: string) => {
  try {
    const Product = sequelize.models.Product;
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    const product = await Promise.race([
      Product.findByPk(id, {
        include: [
          { 
            model: sequelize.models.ProductCategory, 
            as: 'productCategory',
            required: false
          },
          {
            model: sequelize.models.Supplier,
            as: 'productSupplier',
            required: false
          }
        ]
      }),
      createTimeout(DB_TIMEOUT)
    ]);
    
    if (!product) {
      return null;
    }
    
    return {
      ...product.get({ plain: true }),
      isFromMock: false
    };
  } catch (error) {
    logger.error(`Error getting product by ID ${id}:`, error);
    
    // Fallback to mock data
    const mockProduct = mockProducts.find(p => p.id === id);
    
    if (!mockProduct) {
      return null;
    }
    
    return {
      ...mockProduct,
      categoryColor: mockProduct.categoryColor || '#ef4444', // Enforce red-orange color scheme
      isFromMock: true
    };
  }
};

/**
 * Create a new product
 */
export const createProduct = async (productData: any) => {
  try {
    const Product = sequelize.models.Product;
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    const product = await Promise.race([
      Product.create({
        ...productData,
        categoryColor: productData.categoryColor || '#ef4444' // Default red color from red-orange scheme
      }),
      createTimeout(DB_TIMEOUT)
    ]);
    
    return {
      ...product.get({ plain: true }),
      isFromMock: false
    };
  } catch (error) {
    logger.error('Error creating product:', error);
    throw error; // For creation, we don't fallback to mock - we want to know if it failed
  }
};

/**
 * Update an existing product
 */
export const updateProduct = async (id: string, productData: any) => {
  try {
    const Product = sequelize.models.Product;
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    const product = await Product.findByPk(id);
    
    if (!product) {
      return null;
    }
    
    await Promise.race([
      product.update(productData),
      createTimeout(DB_TIMEOUT)
    ]);
    
    const updatedProduct = await Product.findByPk(id, {
      include: [
        { 
          model: sequelize.models.ProductCategory, 
          as: 'productCategory',
          required: false
        },
        {
          model: sequelize.models.Supplier,
          as: 'productSupplier',
          required: false
        }
      ]
    });
    
    return {
      ...updatedProduct!.get({ plain: true }),
      isFromMock: false
    };
  } catch (error) {
    logger.error(`Error updating product ${id}:`, error);
    throw error; // For updates, we don't fallback to mock - we want to know if it failed
  }
};

/**
 * Delete a product (soft delete)
 */
export const deleteProduct = async (id: string) => {
  try {
    const Product = sequelize.models.Product;
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    const product = await Product.findByPk(id);
    
    if (!product) {
      return false;
    }
    
    await Promise.race([
      product.destroy(),
      createTimeout(DB_TIMEOUT)
    ]);
    
    return true;
  } catch (error) {
    logger.error(`Error deleting product ${id}:`, error);
    throw error; // For deletion, we don't fallback to mock - we want to know if it failed
  }
};

/**
 * Get all products with low stock (below reorder point)
 */
export const getLowStockProducts = async (tenantId?: string) => {
  try {
    const Product = sequelize.models.Product;
    if (!Product) {
      throw new Error('Product model not found in Sequelize');
    }
    
    const where: any = {
      stock: { [Op.lte]: sequelize.literal('"reorderPoint"') }
    };
    
    if (tenantId) {
      where.tenantId = tenantId;
    }
    
    const products = await Promise.race([
      Product.findAll({
        where,
        include: [
          { 
            model: sequelize.models.ProductCategory, 
            as: 'productCategory',
            required: false
          },
          {
            model: sequelize.models.Supplier,
            as: 'productSupplier',
            required: false
          }
        ],
        order: [['stock', 'ASC']]
      }),
      createTimeout(DB_TIMEOUT)
    ]);
    
    return {
      products: products.map(product => product.get({ plain: true })),
      isFromMock: false
    };
  } catch (error) {
    logger.error('Error getting low stock products:', error);
    
    // Fallback to mock data
    const lowStockProducts = mockProducts
      .filter(p => p.stock <= (p.reorderPoint || 10))
      .map(p => ({
        ...p,
        categoryColor: p.categoryColor || '#ef4444' // Maintain the red-orange color scheme
      }));
    
    return {
      products: lowStockProducts,
      isFromMock: true
    };
  }
};

/**
 * Get toling products with filtering and enhanced features specific to toling products
 * 
 * This method integrates with the specialized toling products API endpoint
 * which provides additional fields like composition, purity, and categoryColor
 * in the red-orange color palette, handling timeouts and fallbacks gracefully.
 */
export const getTolingProducts = async (filter: ProductFilter = {}, tenantId?: string) => {
  try {
    // Create API request with specialized timeout for toling products
    const timeoutPromise = createTimeout(DB_TIMEOUT);
    const tolingQueryParams = new URLSearchParams();
    
    // Add all valid filter parameters to query
    if (filter.search) tolingQueryParams.append('search', filter.search);
    if (filter.category) tolingQueryParams.append('category', filter.category);
    if (filter.lowStock) tolingQueryParams.append('lowStock', 'true');
    if (filter.page) tolingQueryParams.append('page', filter.page.toString());
    if (filter.limit) tolingQueryParams.append('limit', filter.limit.toString());
    if (filter.sortBy) tolingQueryParams.append('sortBy', filter.sortBy);
    if (filter.sortOrder) tolingQueryParams.append('sortOrder', filter.sortOrder);
    if (filter.supplierId) tolingQueryParams.append('supplierId', filter.supplierId);
    if (filter.shelfPositionId) tolingQueryParams.append('shelfPositionId', filter.shelfPositionId);
    
    // Add tenant ID for multi-tenant support
    if (tenantId) tolingQueryParams.append('tenantId', tenantId);
    
    // Use the dedicated toling products API endpoint for specialized processing
    const apiPath = `/api/inventory/products/toling?${tolingQueryParams.toString()}`;
    
    // Use fetch API with timeout race
    const fetchPromise = fetch(apiPath)
      .then(response => {
        if (!response.ok) {
          throw new Error(`API request failed with status: ${response.status}`);
        }
        return response.json();
      });
      
    // Race between fetch and timeout
    const result = await Promise.race([fetchPromise, timeoutPromise]) as any;
    
    if (!result || !result.data) {
      logger.error('Invalid response format from toling API');
      // Fallback to regular product function with toling filter
      return getProducts({
        ...filter,
        isToling: true
      }, tenantId);
    }
    
    // Process and enhance data if needed
    const products = result.data.map((product: any) => {
      // Ensure red-orange category colors for consistency
      let categoryColor = product.categoryColor;
      if (!categoryColor) {
        categoryColor = '#ef4444'; // Default to red
      }
      
      return {
        ...product,
        categoryColor,
        isToling: true
      };
    });
    
    return {
      products,
      total: result.meta?.total || products.length,
      page: result.meta?.page || filter.page || 1,
      limit: result.meta?.limit || filter.limit || 20,
      totalPages: result.meta?.totalPages || 1,
      isFromMock: result.meta?.isFromMock || false,
      message: result.message || 'Toling products retrieved successfully'
    };
  } catch (error) {
    logger.error('Error fetching toling products:', error);
    
    // Fallback to general product retrieval with toling filter
    logger.info('Falling back to general product retrieval for toling products');
    return getProducts({
      ...filter,
      isToling: true
    }, tenantId);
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
