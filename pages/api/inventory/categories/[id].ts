import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { id } = req.query;

  try {
    switch (req.method) {
      case 'GET':
        await handleGetCategory(id as string, res);
        break;
      case 'PATCH':
        await handleUpdateCategory(id as string, req, res);
        break;
      case 'DELETE':
        await handleDeleteCategory(id as string, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'PATCH', 'DELETE']);
        res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
}

async function handleGetCategory(
  id: string,
  res: NextApiResponse
) {
  try {
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Format response to include product count
    const { _count, ...categoryData } = category;
    res.status(200).json({
      ...categoryData,
      productCount: _count.products,
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ message: 'Failed to fetch category' });
  }
}

async function handleUpdateCategory(
  id: string,
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { name, description, color, isActive } = req.body;

  try {
    // Check if category exists
    const existingCategory = await prisma.category.findUnique({
      where: { id },
    });

    if (!existingCategory) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if name is being updated and if it's already taken
    if (name && name !== existingCategory.name) {
      const nameExists = await prisma.category.findFirst({
        where: {
          name: { equals: name, mode: 'insensitive' },
          NOT: { id },
        },
      });

      if (nameExists) {
        return res.status(409).json({ message: 'A category with this name already exists' });
      }
    }

    // Update category
    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(color && { color }),
        ...(isActive !== undefined && { isActive: Boolean(isActive) }),
      },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    // Format response
    const { _count, ...categoryData } = updatedCategory;
    res.status(200).json({
      ...categoryData,
      productCount: _count.products,
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ message: 'Failed to update category' });
  }
}

async function handleDeleteCategory(
  id: string,
  res: NextApiResponse
) {
  try {
    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if category has products
    if (category._count.products > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category that has products assigned to it' 
      });
    }

    // Delete category
    await prisma.category.delete({
      where: { id },
    });

    res.status(204).end();
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ message: 'Failed to delete category' });
  }
}
