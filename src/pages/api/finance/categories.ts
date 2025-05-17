import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { TransactionCategory } from '@/models';
import { logger } from '@/utils/logger';

// GET /api/finance/categories - Get all transaction categories
// POST /api/finance/categories - Create a new category
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { tenantId } = session.user as { tenantId: string };

  try {
    // GET - Get all categories with optional type filter
    if (req.method === 'GET') {
      const { type } = req.query;
      
      const where: any = { tenantId };
      if (type) where.type = type;

      const categories = await TransactionCategory.findAll({
        where,
        order: [['name', 'ASC']],
      });

      return res.status(200).json({
        success: true,
        data: categories,
      });
    }

    // POST - Create a new category
    if (req.method === 'POST') {
      const category = await TransactionCategory.create({
        ...req.body,
        tenantId,
      });

      return res.status(201).json({
        success: true,
        data: category,
      });
    }

    // Method not allowed
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (error) {
    logger.error('Error in /api/finance/categories:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process request',
    });
  }
};

export default handler;
