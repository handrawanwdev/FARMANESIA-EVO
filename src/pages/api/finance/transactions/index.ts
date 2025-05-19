import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { transactionAdapter } from '@/adapters/finance/transaction.adapter';
import { logger } from '@/utils/logger';

// GET /api/finance/transactions - Get all transactions with filters
// POST /api/finance/transactions - Create a new transaction
const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { tenantId, id: userId } = session.user as { tenantId: string; id: string };

  try {
    // GET - Get all transactions with filters
    if (req.method === 'GET') {
      const {
        startDate,
        endDate,
        type,
        categoryId,
        accountId,
        paymentMethodId,
        status,
        search,
        page = '1',
        limit = '10',
        orderBy = 'date',
        orderDir = 'DESC',
      } = req.query;

      const result = await transactionAdapter.getTransactions({
        tenantId,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        type: type as 'INCOME' | 'EXPENSE' | 'TRANSFER' | undefined,
        categoryId: categoryId as string | undefined,
        accountId: accountId as string | undefined,
        paymentMethodId: paymentMethodId as string | undefined,
        status: status as string | undefined,
        search: search as string | undefined,
        limit: parseInt(limit as string, 10),
        offset: (parseInt(page as string, 10) - 1) * parseInt(limit as string, 10),
        orderBy: orderBy as string,
        orderDir: orderDir as 'ASC' | 'DESC',
      });

      return res.status(200).json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    }

    // POST - Create a new transaction
    if (req.method === 'POST') {
      const transaction = await transactionAdapter.createTransaction(
        req.body,
        tenantId,
        userId
      );

      return res.status(201).json({
        success: true,
        data: transaction,
      });
    }

    // Method not allowed
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} not allowed` });
  } catch (error) {
    logger.error('Error in /api/finance/transactions:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to process request',
    });
  }
};

export default handler;
