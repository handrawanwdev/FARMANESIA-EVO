import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { PaymentMethod } from '@/models';
import { logger } from '@/utils/logger';

// GET /api/finance/payment-methods - Get all payment methods
// POST /api/finance/payment-methods - Create a new payment method
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { tenantId } = session.user as { tenantId: string };

  try {
    // GET - Get all payment methods
    if (req.method === 'GET') {
      const { activeOnly, type } = req.query;
      
      const where: any = { tenantId };
      if (activeOnly === 'true') where.status = 'ACTIVE';
      if (type) where.type = type;

      const paymentMethods = await PaymentMethod.findAll({
        where,
        order: [['name', 'ASC']],
      });

      return res.status(200).json({
        success: true,
        data: paymentMethods,
      });
    }

    // POST - Create a new payment method
    if (req.method === 'POST') {
      const paymentMethod = await PaymentMethod.create({
        ...req.body,
        tenantId,
      });

      return res.status(201).json({
        success: true,
        data: paymentMethod,
      });
    }

    // Method not allowed
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (error) {
    logger.error('Error in /api/finance/payment-methods:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process request',
    });
  }
};

export default handler;
