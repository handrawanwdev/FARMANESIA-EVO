import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { BankAccount } from '@/models';
import { logger } from '@/utils/logger';

// GET /api/finance/accounts - Get all bank accounts
// POST /api/finance/accounts - Create a new bank account
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { tenantId } = session.user as { tenantId: string };

  try {
    // GET - Get all bank accounts
    if (req.method === 'GET') {
      const { activeOnly } = req.query;
      
      const where: any = { tenantId };
      if (activeOnly === 'true') where.isActive = true;

      const accounts = await BankAccount.findAll({
        where,
        order: [['name', 'ASC']],
      });

      return res.status(200).json({
        success: true,
        data: accounts,
      });
    }

    // POST - Create a new bank account
    if (req.method === 'POST') {
      const account = await BankAccount.create({
        ...req.body,
        tenantId,
        currentBalance: req.body.initialBalance || 0,
      });

      return res.status(201).json({
        success: true,
        data: account,
      });
    }

    // Method not allowed
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (error) {
    logger.error('Error in /api/finance/accounts:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process request',
    });
  }
};

export default handler;
