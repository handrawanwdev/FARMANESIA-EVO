import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { PaginatedResponse } from '@/types';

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
    if (req.method === 'GET') {
      await handleGetCategories(req, res);
    } else if (req.method === 'POST') {
      await handleCreateCategory(req, res);
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function handleGetCategories(
  req: NextApiRequest,
  res: NextApiResponse<PaginatedResponse<any> | { message: string }>
) {
  const { page = '1', limit = '10', search, isActive } = req.query as CategoryQueryParams;
  const pageNum = parseInt(page, 10);
  const limitNum = Math.min(parseInt(limit, 10), 100); // Max 100 items per page
  const skip = (pageNum - 1) * limitNum;

  try {
    const where: any = {};
    
    // Add search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Add active status filter
    if (isActive !== undefined) {
      where.isActive = isActive === 'true';
    }

    // Get total count for pagination
    const total = await prisma.category.count({ where });
    
    // Get paginated results
    const categories = await prisma.category.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    // Format response to include product count
    const formattedCategories = categories.map(category => ({
      ...category,
      productCount: category._count.products,
      _count: undefined, // Remove the _count field
    }));

    res.status(200).json({
      data: formattedCategories,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
}

async function handleCreateCategory(
  req: NextApiRequest,
  res: NextApiResponse<any | { message: string }>
) {
  const { name, description, color, isActive = true } = req.body;

  // Basic validation
  if (!name) {
    return res.status(400).json({ message: 'Name is required' });
  }

  try {
    // Check if category with same name already exists
    const existingCategory = await prisma.category.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
      },
    });

    if (existingCategory) {
      return res.status(409).json({ message: 'A category with this name already exists' });
    }

    // Create new category
    const newCategory = await prisma.category.create({
      data: {
        name,
        description,
        color,
        isActive: Boolean(isActive),
      },
    });

    res.status(201).json({
      ...newCategory,
      productCount: 0, // New category has 0 products
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ message: 'Failed to create category' });
  }
}
