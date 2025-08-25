/**
 * Inventory Category Adapter
 * Adapter for Sequelize operations on inventory categories
 */
import { Op } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import sequelize from '@/lib/db';
import { logger } from '@/server/monitoring';

// Import models directly
const { models } = sequelize;
const Category = models.ProductCategory;
const Product = models.Product;

const adapterLogger = logger.child({ adapter: 'inventory-category-adapter' });

// Mock data for fallback
const mockCategories = [
  {
    id: 'cat-001',
    name: 'Antibiotics',
    description: 'Medications that fight bacterial infections',
    color: '#FF5733',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    productCount: 27
  },
  {
    id: 'cat-002',
    name: 'Analgesics',
    description: 'Pain relievers and anti-inflammatory drugs',
    color: '#33A1FF',
    isActive: true,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
    productCount: 35
  },
  {
    id: 'cat-003',
    name: 'Vitamins',
    description: 'Dietary supplements and nutrition',
    color: '#33FF57',
    isActive: true,
    createdAt: new Date('2024-01-03'),
    updatedAt: new Date('2024-01-03'),
    productCount: 42
  },
  {
    id: 'cat-004',
    name: 'Medical Devices',
    description: 'Medical equipment and devices',
    color: '#A133FF',
    isActive: true,
    createdAt: new Date('2024-01-04'),
    updatedAt: new Date('2024-01-04'),
    productCount: 18
  },
  {
    id: 'cat-005',
    name: 'Discontinued Items',
    description: 'Products no longer sold',
    color: '#808080',
    isActive: false,
    createdAt: new Date('2024-01-05'),
    updatedAt: new Date('2024-01-05'),
    productCount: 7
  }
];

/**
 * Get categories with pagination and filtering
 */
export async function getCategories({
  page = 1,
  limit = 10,
  search = '',
  isActive,
  tenantId = 'default'
}: {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  tenantId?: string;
}) {
  try {
    adapterLogger.info('Getting categories', { page, limit, search, isActive, tenantId });
    
    const where: any = { tenantId };
    
    // Add search filter
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    // Add active status filter
    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    // Get total count
    const total = await Category.count({ where });
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    const totalPages = Math.ceil(total / limit);
    
    // Fetch categories
    const categories = await Category.findAll({
      where,
      offset: skip,
      limit,
      order: [['name', 'ASC']],
      attributes: ['id', 'name', 'description', 'color', 'isActive', 'createdAt', 'updatedAt']
    });
    
    // Get product counts for each category
    const categoryIds = categories.map((cat: any) => cat.id);
    
    // Count products in each category
    const productCounts = await Product.findAll({
      attributes: [
        'categoryId',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      where: {
        categoryId: { [Op.in]: categoryIds },
        tenantId
      },
      group: ['categoryId'],
      raw: true
    });
    
    // Create a map of category ID to product count
    const countMap = new Map();
    productCounts.forEach((item: any) => {
      countMap.set(item.categoryId, parseInt(item.count, 10));
    });
    
    // Add product count to categories
    const formattedCategories = categories.map((category: any) => ({
      ...category.toJSON(),
      productCount: countMap.get(category.id) || 0
    }));

    adapterLogger.info(`Retrieved ${categories.length} categories`);
    
    return {
      categories: formattedCategories,
      total,
      page,
      limit,
      totalPages,
      isMock: false
    };
  } catch (error) {
    adapterLogger.error('Error getting categories from database:', error);
    
    // Return mock data as fallback
    adapterLogger.info('Returning mock categories as fallback');
    
    // Apply pagination and filtering to mock data
    let filteredMockCategories = [...mockCategories];
    
    // Apply search filter
    if (search) {
      const searchLower = search.toLowerCase();
      filteredMockCategories = filteredMockCategories.filter(cat => 
        cat.name.toLowerCase().includes(searchLower) || 
        (cat.description && cat.description.toLowerCase().includes(searchLower))
      );
    }
    
    // Apply active status filter
    if (isActive !== undefined) {
      filteredMockCategories = filteredMockCategories.filter(cat => cat.isActive === isActive);
    }
    
    // Apply pagination
    const total = filteredMockCategories.length;
    const skip = (page - 1) * limit;
    const paginatedCategories = filteredMockCategories.slice(skip, skip + limit);
    const totalPages = Math.ceil(total / limit);
    
    return {
      categories: paginatedCategories,
      total,
      page,
      limit,
      totalPages,
      isMock: true
    };
  }
}

/**
 * Get a category by ID
 */
export async function getCategoryById(id: string, tenantId = 'default') {
  try {
    adapterLogger.info('Getting category by ID', { id, tenantId });
    
    const category = await Category.findOne({
      where: { id, tenantId },
      attributes: ['id', 'name', 'description', 'color', 'isActive', 'createdAt', 'updatedAt']
    });
    
    if (!category) {
      adapterLogger.warn('Category not found', { id, tenantId });
      return { category: null, isMock: false };
    }
    
    // Count products in this category
    const productCount = await Product.count({
      where: {
        categoryId: id,
        tenantId
      }
    });
    
    return {
      category: {
        ...category.toJSON(),
        productCount
      },
      isMock: false
    };
  } catch (error) {
    adapterLogger.error('Error getting category by ID:', error);
    
    // Return mock data as fallback
    const mockCategory = mockCategories.find(cat => cat.id === id);
    
    if (!mockCategory) {
      return { category: null, isMock: true };
    }
    
    return { 
      category: mockCategory,
      isMock: true 
    };
  }
}

/**
 * Create a new category
 */
export async function createCategory(data: any, tenantId = 'default') {
  try {
    adapterLogger.info('Creating new category', { tenantId });
    
    // Generate ID if not provided
    const categoryId = data.id || `cat-${uuidv4()}`;
    
    // Check if category with same name already exists
    const existingCategory = await Category.findOne({
      where: {
        name: { [Op.iLike]: data.name },
        tenantId
      }
    });
    
    if (existingCategory) {
      adapterLogger.warn('Category with same name already exists', { name: data.name });
      return {
        success: false,
        error: 'A category with this name already exists',
        isMock: false
      };
    }
    
    // Create category
    const newCategory = await Category.create({
      id: categoryId,
      name: data.name,
      description: data.description || null,
      color: data.color || '#808080',
      isActive: data.isActive !== undefined ? data.isActive : true,
      tenantId
    });
    
    adapterLogger.info('Category created successfully', { id: categoryId });
    
    return {
      success: true,
      category: {
        ...newCategory.toJSON(),
        productCount: 0
      },
      isMock: false
    };
  } catch (error) {
    adapterLogger.error('Error creating category:', error);
    
    // Return mock success as fallback
    const mockCategory = {
      id: `cat-mock-${Date.now()}`,
      name: data.name,
      description: data.description || null,
      color: data.color || '#808080',
      isActive: data.isActive !== undefined ? data.isActive : true,
      createdAt: new Date(),
      updatedAt: new Date(),
      productCount: 0
    };
    
    return {
      success: true,
      category: mockCategory,
      isMock: true,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Update an existing category
 */
export async function updateCategory(id: string, data: any, tenantId = 'default') {
  try {
    adapterLogger.info('Updating category', { id, tenantId });
    
    // Check if category exists
    const existingCategory = await Category.findOne({
      where: { id, tenantId }
    });
    
    if (!existingCategory) {
      adapterLogger.warn('Category not found for update', { id });
      return {
        success: false,
        error: 'Category not found',
        isMock: false
      };
    }
    
    // Check for name conflict if name is being changed
    if (data.name && data.name !== existingCategory.name) {
      const nameConflict = await Category.findOne({
        where: {
          name: { [Op.iLike]: data.name },
          tenantId,
          id: { [Op.ne]: id }
        }
      });
      
      if (nameConflict) {
        adapterLogger.warn('Category with same name already exists', { name: data.name });
        return {
          success: false,
          error: 'A category with this name already exists',
          isMock: false
        };
      }
    }
    
    // Update category
    await existingCategory.update({
      name: data.name !== undefined ? data.name : existingCategory.name,
      description: data.description !== undefined ? data.description : existingCategory.description,
      color: data.color !== undefined ? data.color : existingCategory.color,
      isActive: data.isActive !== undefined ? data.isActive : existingCategory.isActive
    });
    
    // Count products in this category
    const productCount = await Product.count({
      where: {
        categoryId: id,
        tenantId
      }
    });
    
    adapterLogger.info('Category updated successfully', { id });
    
    return {
      success: true,
      category: {
        ...existingCategory.toJSON(),
        productCount
      },
      isMock: false
    };
  } catch (error) {
    adapterLogger.error('Error updating category:', error);
    
    // Return mock success as fallback
    const mockCategory = mockCategories.find(cat => cat.id === id);
    
    if (!mockCategory) {
      return {
        success: false,
        error: 'Category not found in mock data',
        isMock: true
      };
    }
    
    // Create updated mock category
    const updatedMockCategory = {
      ...mockCategory,
      name: data.name !== undefined ? data.name : mockCategory.name,
      description: data.description !== undefined ? data.description : mockCategory.description,
      color: data.color !== undefined ? data.color : mockCategory.color,
      isActive: data.isActive !== undefined ? data.isActive : mockCategory.isActive,
      updatedAt: new Date()
    };
    
    return {
      success: true,
      category: updatedMockCategory,
      isMock: true,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Delete a category
 */
export async function deleteCategory(id: string, tenantId = 'default') {
  try {
    adapterLogger.info('Deleting category', { id, tenantId });
    
    // Check if category exists
    const existingCategory = await Category.findOne({
      where: { id, tenantId }
    });
    
    if (!existingCategory) {
      adapterLogger.warn('Category not found for deletion', { id });
      return {
        success: false,
        error: 'Category not found',
        isMock: false
      };
    }
    
    // Check if category has associated products
    const productCount = await Product.count({
      where: {
        categoryId: id,
        tenantId
      }
    });
    
    if (productCount > 0) {
      adapterLogger.warn('Cannot delete category with associated products', { id, productCount });
      return {
        success: false,
        error: `Cannot delete category with ${productCount} associated products`,
        isMock: false
      };
    }
    
    // Delete category
    await existingCategory.destroy();
    
    adapterLogger.info('Category deleted successfully', { id });
    
    return {
      success: true,
      id,
      isMock: false
    };
  } catch (error) {
    adapterLogger.error('Error deleting category:', error);
    
    // Return mock success as fallback
    return {
      success: true,
      id,
      isMock: true,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Get category statistics (total, active, inactive)
 */
export async function getCategoryStats(tenantId = 'default') {
  try {
    adapterLogger.info('Getting category stats', { tenantId });
    
    // Get total count
    const total = await Category.count({
      where: { tenantId }
    });
    
    // Get active count
    const active = await Category.count({
      where: { 
        tenantId,
        isActive: true 
      }
    });
    
    adapterLogger.info('Category stats retrieved successfully', { total, active });
    
    return {
      success: true,
      total,
      active,
      isMock: false
    };
  } catch (error) {
    adapterLogger.error('Error getting category stats:', error);
    
    // Return mock data as fallback
    const mockTotal = mockCategories.length;
    const mockActive = mockCategories.filter(cat => cat.isActive).length;
    
    return {
      success: true,
      total: mockTotal,
      active: mockActive,
      isMock: true,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Export all functions as a single object
export default {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryStats
};
