import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { logger } from '@/server/monitoring';
import categoryAdapter from '@/server/sequelize/adapters/inventory-category-adapter';
import { PaginatedResponse } from '@/types';

const apiLogger = logger.child({ service: 'categories-api' });

// Type for category request query parameters
interface CategoryQueryParams {
  page?: string;
  limit?: string;
  search?: string;
  isActive?: string;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    // Get tenant ID from session
    const tenantId = (session?.user as any)?.tenantId || 'default';
    
    // Setup timeout protection
    const TIMEOUT_MS = 5000;
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`Database operation timed out after ${TIMEOUT_MS}ms`)), TIMEOUT_MS)
    );
    
    if (req.method === 'GET') {
      await handleGetCategories(req, res, tenantId, timeoutPromise);
    } else if (req.method === 'POST') {
      await handleCreateCategory(req, res, tenantId, timeoutPromise);
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    apiLogger.error('API Error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
}

async function handleGetCategories(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<any> | { success: boolean, message: string }>,
  tenantId: string,
  timeoutPromise: Promise<never>
) {
  const { page = '1', limit = '10', search, isActive } = req.query as CategoryQueryParams;
  const pageNum = parseInt(page, 10);
  const limitNum = Math.min(parseInt(limit, 10), 100); // Max 100 items per page

  apiLogger.info('Getting categories', { page: pageNum, limit: limitNum, search, isActive, tenantId });

  try {
    // Use the adapter with timeout protection
    const getCategoriesPromise = categoryAdapter.getCategories({
      page: pageNum,
      limit: limitNum,
      search: search as string,
      isActive: isActive === 'true' ? true : isActive === 'false' ? false : undefined,
      tenantId
    });
    
    const result = await Promise.race([getCategoriesPromise, timeoutPromise]) as any;
    
    apiLogger.info(`Retrieved ${result.categories.length} categories`, {
      total: result.total,
      isMock: result.isMock
    });
    
    res.status(200).json({
      success: true,
      data: result.categories,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      meta: {
        isMock: result.isMock || false
      }
    });
  } catch (error) {
    apiLogger.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch categories' });
  }
}

async function handleCreateCategory(
  req: NextApiRequest,
  res: NextApiResponse<any | { success: boolean, message: string }>,
  tenantId: string,
  timeoutPromise: Promise<never>
) {
  const { name, description, color, isActive = true } = req.body;

  // Basic validation
  if (!name) {
    return res.status(400).json({ success: false, message: 'Name is required' });
  }

  apiLogger.info('Creating category', { name, tenantId });

  try {
    // Use the adapter with timeout protection
    const createCategoryPromise = categoryAdapter.createCategory({
      name,
      description,
      color,
      isActive: Boolean(isActive)
    }, tenantId);
    
    const result = await Promise.race([createCategoryPromise, timeoutPromise]) as any;
    
    if (!result.success) {
      apiLogger.warn('Failed to create category', { error: result.error });
      return res.status(409).json({
        success: false,
        message: result.error || 'Failed to create category'
      });
    }
    
    apiLogger.info('Category created successfully', { id: result.category.id, isMock: result.isMock });
    
    res.status(201).json({
      success: true,
      data: result.category,
      meta: {
        isMock: result.isMock || false
      }
    });
  } catch (error) {
    apiLogger.error('Error creating category:', error);
    res.status(500).json({ success: false, message: 'Failed to create category' });
  }
}
