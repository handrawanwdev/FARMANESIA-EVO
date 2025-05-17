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

  if (req.method !== 'PATCH') {
    res.setHeader('Allow', ['PATCH']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }

  try {
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be a boolean' });
    }

    // Check if category exists
    const category = await prisma.category.findUnique({
      where: { id: id as string },
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Update category status
    const updatedCategory = await prisma.category.update({
      where: { id: id as string },
      data: { isActive },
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
    console.error('Error updating category status:', error);
    res.status(500).json({ message: 'Failed to update category status' });
  }
}
